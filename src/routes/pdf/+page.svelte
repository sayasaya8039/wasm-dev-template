<script lang="ts">
  import { browser } from '$app/environment';
  import type { PDFDocumentProxy } from 'pdfjs-dist';
  
  let pdfFile = $state<File | null>(null);
  let pdf = $state<PDFDocumentProxy | null>(null);
  let loading = $state(false);
  let currentPage = $state(1);
  let totalPages = $state(0);
  let extractedText = $state<string | null>(null);
  let error = $state<string | null>(null);
  
  let canvasRef = $state<HTMLCanvasElement | null>(null);

  async function handleFileChange(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files?.[0]) {
      pdfFile = input.files[0];
      await loadPDF();
    }
  }

  async function loadPDF() {
    if (!pdfFile || !browser) return;

    loading = true;
    error = null;
    extractedText = null;

    try {
      const { loadPDF: load } = await import('$lib/wasm/pdf');
      pdf = await load(pdfFile);
      totalPages = pdf.numPages;
      currentPage = 1;
      await renderPage(1);
    } catch (e) {
      error = e instanceof Error ? e.message : 'Unknown error';
    } finally {
      loading = false;
    }
  }

  async function renderPage(pageNum: number) {
    if (!pdf || !canvasRef || !browser) return;

    try {
      const { renderPageToCanvas } = await import('$lib/wasm/pdf');
      await renderPageToCanvas(pdf, pageNum, canvasRef, 1.5);
      currentPage = pageNum;
    } catch (e) {
      error = e instanceof Error ? e.message : 'Unknown error';
    }
  }

  async function extractText() {
    if (!pdf || !browser) return;

    try {
      const { extractPageText } = await import('$lib/wasm/pdf');
      extractedText = await extractPageText(pdf, currentPage);
    } catch (e) {
      error = e instanceof Error ? e.message : 'Unknown error';
    }
  }

  function prevPage() {
    if (currentPage > 1) {
      renderPage(currentPage - 1);
    }
  }

  function nextPage() {
    if (currentPage < totalPages) {
      renderPage(currentPage + 1);
    }
  }
</script>

<svelte:head>
  <title>PDF.js Demo</title>
</svelte:head>

<div class="demo">
  <h2>📄 PDF.js Demo</h2>
  <p class="description">PDFファイルをアップロードして、表示やテキスト抽出を試してください。</p>

  <div class="upload-area">
    <input type="file" accept=".pdf" onchange={handleFileChange} />
    {#if pdfFile}
      <p class="file-info">選択: {pdfFile.name}</p>
    {/if}
  </div>

  {#if loading}
    <div class="loading">読み込み中...</div>
  {/if}

  {#if error}
    <div class="error">❌ エラー: {error}</div>
  {/if}

  {#if pdf}
    <div class="viewer">
      <div class="controls">
        <button onclick={prevPage} disabled={currentPage <= 1}>← 前</button>
        <span>ページ {currentPage} / {totalPages}</span>
        <button onclick={nextPage} disabled={currentPage >= totalPages}>次 →</button>
        <button onclick={extractText} class="extract-btn">テキスト抽出</button>
      </div>

      <div class="canvas-container">
        <canvas bind:this={canvasRef}></canvas>
      </div>

      {#if extractedText !== null}
        <div class="extracted-text">
          <h3>抽出されたテキスト（ページ {currentPage}）</h3>
          <pre>{extractedText}</pre>
        </div>
      {/if}
    </div>
  {/if}
</div>

<style>
  .demo {
    max-width: 900px;
  }

  h2 {
    color: #e94560;
    margin: 0 0 0.5rem 0;
  }

  .description {
    color: #888;
    margin-bottom: 2rem;
  }

  .upload-area {
    background: #16213e;
    padding: 2rem;
    border-radius: 8px;
    border: 2px dashed #0f3460;
    text-align: center;
    margin-bottom: 1rem;
  }

  .file-info {
    margin: 1rem 0 0 0;
    color: #4ade80;
  }

  .loading {
    text-align: center;
    padding: 2rem;
    color: #888;
  }

  .error {
    background: rgba(248, 113, 113, 0.1);
    border-left: 3px solid #f87171;
    padding: 1rem;
    color: #f87171;
    margin-bottom: 1rem;
  }

  .viewer {
    background: #16213e;
    padding: 1.5rem;
    border-radius: 8px;
    border: 1px solid #0f3460;
  }

  .controls {
    display: flex;
    align-items: center;
    gap: 1rem;
    margin-bottom: 1rem;
    flex-wrap: wrap;
  }

  button {
    padding: 0.5rem 1rem;
    background: #0f3460;
    color: white;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    transition: background 0.2s;
  }

  button:hover:not(:disabled) {
    background: #1a4a7c;
  }

  button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .extract-btn {
    background: #e94560;
    margin-left: auto;
  }

  .extract-btn:hover {
    background: #d63850;
  }

  .canvas-container {
    background: #fff;
    border-radius: 4px;
    padding: 1rem;
    overflow: auto;
    max-height: 600px;
  }

  canvas {
    display: block;
    margin: 0 auto;
  }

  .extracted-text {
    margin-top: 1rem;
    background: #0d1b2a;
    padding: 1rem;
    border-radius: 4px;
  }

  .extracted-text h3 {
    margin: 0 0 0.5rem 0;
    color: #ddd;
    font-size: 1rem;
  }

  .extracted-text pre {
    margin: 0;
    white-space: pre-wrap;
    word-break: break-word;
    color: #a5d6ff;
    font-size: 0.85rem;
    max-height: 300px;
    overflow-y: auto;
  }
</style>
