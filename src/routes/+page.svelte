<script lang="ts">
  import { browser } from '$app/environment';

  let crossOriginIsolated = $state(false);

  $effect(() => {
    if (browser) {
      crossOriginIsolated = window.crossOriginIsolated ?? false;
    }
  });

  const codeExample = `// FFmpegで動画をGIFに変換
import { convertToGif } from '$lib/wasm';
const gif = await convertToGif(videoFile);

// PDF.jsでテキスト抽出
import { extractText } from '$lib/wasm';
const text = await extractText(pdfFile);

// SQL.jsでクエリ実行
import { executeQuery } from '$lib/wasm';
const results = await executeQuery('SELECT * FROM users');

// PyodideでPython実行
import { runPython } from '$lib/wasm';
const result = await runPython('import numpy as np; np.mean([1,2,3])');

// Custom Rust Wasmで高速計算
import { loadCustomWasm } from '$lib/wasm';
const wasm = await loadCustomWasm();
const sum = wasm.sum_array(new Float64Array([1, 2, 3, 4, 5]));`;
</script>

<svelte:head>
  <title>Wasm Dev Template - Home</title>
</svelte:head>

<div class="home">
  <h2>WebAssembly Development Template</h2>
  
  <div class="status-card">
    <h3>環境ステータス</h3>
    <div class="status-item">
      <span class="label">Cross-Origin Isolated:</span>
      <span class="value" class:success={crossOriginIsolated} class:error={!crossOriginIsolated}>
        {crossOriginIsolated ? '✅ 有効' : '❌ 無効'}
      </span>
    </div>
    {#if !crossOriginIsolated}
      <p class="warning">
        ⚠️ SharedArrayBufferが無効です。FFmpeg.wasmとPyodideの一部機能が制限されます。
        サーバーでCOOP/COEPヘッダーが設定されているか確認してください。
      </p>
    {/if}
  </div>

  <div class="libraries">
    <h3>利用可能なライブラリ</h3>
    
    <div class="library-grid">
      <a href="/ffmpeg" class="library-card">
        <div class="icon">🎬</div>
        <h4>FFmpeg.wasm</h4>
        <p>動画・音声の変換、トリミング、GIF生成</p>
        <span class="badge">動画処理</span>
      </a>

      <a href="/pdf" class="library-card">
        <div class="icon">📄</div>
        <h4>PDF.js</h4>
        <p>PDFの表示、テキスト抽出、画像変換</p>
        <span class="badge">PDF処理</span>
      </a>

      <a href="/sql" class="library-card">
        <div class="icon">🗃️</div>
        <h4>SQL.js</h4>
        <p>ブラウザ内SQLite、データベース操作</p>
        <span class="badge">データベース</span>
      </a>

      <a href="/python" class="library-card">
        <div class="icon">🐍</div>
        <h4>Pyodide</h4>
        <p>ブラウザ内Python、NumPy、pandas対応</p>
        <span class="badge">Python</span>
      </a>

      <a href="/custom" class="library-card">
        <div class="icon">🦀</div>
        <h4>Custom Rust Wasm</h4>
        <p>高速な数学演算、画像処理、ベンチマーク</p>
        <span class="badge rust">Rust</span>
      </a>
    </div>
  </div>

  <div class="quick-start">
    <h3>クイックスタート</h3>
    <pre><code>{codeExample}</code></pre>
  </div>
</div>

<style>
  .home {
    display: flex;
    flex-direction: column;
    gap: 2rem;
  }

  h2 {
    color: #e94560;
    margin: 0;
  }

  h3 {
    color: #ddd;
    margin: 0 0 1rem 0;
  }

  .status-card {
    background: #16213e;
    padding: 1.5rem;
    border-radius: 8px;
    border: 1px solid #0f3460;
  }

  .status-item {
    display: flex;
    align-items: center;
    gap: 1rem;
  }

  .label {
    color: #888;
  }

  .value {
    font-weight: bold;
  }

  .value.success {
    color: #4ade80;
  }

  .value.error {
    color: #f87171;
  }

  .warning {
    margin-top: 1rem;
    padding: 0.75rem;
    background: rgba(234, 179, 8, 0.1);
    border-left: 3px solid #eab308;
    color: #eab308;
    font-size: 0.9rem;
  }

  .library-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 1rem;
  }

  .library-card {
    background: #16213e;
    padding: 1.5rem;
    border-radius: 8px;
    border: 1px solid #0f3460;
    text-decoration: none;
    color: inherit;
    transition: transform 0.2s, box-shadow 0.2s;
  }

  .library-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
    border-color: #e94560;
  }

  .library-card .icon {
    font-size: 2rem;
    margin-bottom: 0.5rem;
  }

  .library-card h4 {
    margin: 0 0 0.5rem 0;
    color: #e94560;
  }

  .library-card p {
    margin: 0 0 1rem 0;
    color: #aaa;
    font-size: 0.9rem;
  }

  .badge {
    display: inline-block;
    padding: 0.25rem 0.75rem;
    background: #0f3460;
    color: #ddd;
    border-radius: 999px;
    font-size: 0.75rem;
  }

  .badge.rust {
    background: #b7410e;
    color: #fff;
  }

  .quick-start {
    background: #16213e;
    padding: 1.5rem;
    border-radius: 8px;
    border: 1px solid #0f3460;
  }

  pre {
    margin: 0;
    padding: 1rem;
    background: #0d1b2a;
    border-radius: 4px;
    overflow-x: auto;
  }

  code {
    font-family: 'Fira Code', 'Consolas', monospace;
    font-size: 0.85rem;
    color: #a5d6ff;
  }
</style>
