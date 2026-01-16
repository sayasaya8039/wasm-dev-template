<script lang="ts">
  import { browser } from '$app/environment';
  
  let videoFile = $state<File | null>(null);
  let processing = $state(false);
  let progress = $state(0);
  let result = $state<{ url: string; type: string } | null>(null);
  let error = $state<string | null>(null);

  async function handleFileChange(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files?.[0]) {
      videoFile = input.files[0];
      result = null;
      error = null;
    }
  }

  async function convertToGif() {
    if (!videoFile || !browser) return;

    processing = true;
    progress = 0;
    error = null;

    try {
      const { initFFmpeg, convertToGif: convert } = await import('$lib/wasm/ffmpeg');
      
      await initFFmpeg((p) => {
        progress = p;
      });

      const blob = await convert(videoFile, { fps: 10, width: 320 });
      result = {
        url: URL.createObjectURL(blob),
        type: 'image/gif'
      };
    } catch (e) {
      error = e instanceof Error ? e.message : 'Unknown error';
    } finally {
      processing = false;
    }
  }

  async function extractAudio() {
    if (!videoFile || !browser) return;

    processing = true;
    progress = 0;
    error = null;

    try {
      const { initFFmpeg, extractAudio: extract } = await import('$lib/wasm/ffmpeg');
      
      await initFFmpeg((p) => {
        progress = p;
      });

      const blob = await extract(videoFile, 'mp3');
      result = {
        url: URL.createObjectURL(blob),
        type: 'audio/mpeg'
      };
    } catch (e) {
      error = e instanceof Error ? e.message : 'Unknown error';
    } finally {
      processing = false;
    }
  }
</script>

<svelte:head>
  <title>FFmpeg.wasm Demo</title>
</svelte:head>

<div class="demo">
  <h2>🎬 FFmpeg.wasm Demo</h2>
  <p class="description">動画ファイルをアップロードして、GIF変換や音声抽出を試してください。</p>

  <div class="upload-area">
    <input type="file" accept="video/*" onchange={handleFileChange} />
    {#if videoFile}
      <p class="file-info">選択: {videoFile.name} ({(videoFile.size / 1024 / 1024).toFixed(2)} MB)</p>
    {/if}
  </div>

  <div class="actions">
    <button onclick={convertToGif} disabled={!videoFile || processing}>
      {processing ? 'Processing...' : 'GIFに変換'}
    </button>
    <button onclick={extractAudio} disabled={!videoFile || processing}>
      {processing ? 'Processing...' : '音声を抽出 (MP3)'}
    </button>
  </div>

  {#if processing}
    <div class="progress">
      <div class="progress-bar" style="width: {progress}%"></div>
      <span>{progress}%</span>
    </div>
  {/if}

  {#if error}
    <div class="error">
      ❌ エラー: {error}
    </div>
  {/if}

  {#if result}
    <div class="result">
      <h3>結果</h3>
      {#if result.type === 'image/gif'}
        <img src={result.url} alt="Generated GIF" />
      {:else if result.type.startsWith('audio/')}
        <audio controls src={result.url}></audio>
      {/if}
      <a href={result.url} download class="download-btn">ダウンロード</a>
    </div>
  {/if}
</div>

<style>
  .demo {
    max-width: 800px;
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

  .upload-area input {
    cursor: pointer;
  }

  .file-info {
    margin: 1rem 0 0 0;
    color: #4ade80;
  }

  .actions {
    display: flex;
    gap: 1rem;
    margin-bottom: 1rem;
  }

  button {
    padding: 0.75rem 1.5rem;
    background: #e94560;
    color: white;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    font-size: 1rem;
    transition: background 0.2s;
  }

  button:hover:not(:disabled) {
    background: #d63850;
  }

  button:disabled {
    background: #444;
    cursor: not-allowed;
  }

  .progress {
    background: #0f3460;
    border-radius: 4px;
    height: 24px;
    position: relative;
    overflow: hidden;
    margin-bottom: 1rem;
  }

  .progress-bar {
    background: #4ade80;
    height: 100%;
    transition: width 0.3s;
  }

  .progress span {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    color: white;
    font-size: 0.85rem;
  }

  .error {
    background: rgba(248, 113, 113, 0.1);
    border-left: 3px solid #f87171;
    padding: 1rem;
    color: #f87171;
    margin-bottom: 1rem;
  }

  .result {
    background: #16213e;
    padding: 1.5rem;
    border-radius: 8px;
    border: 1px solid #0f3460;
  }

  .result h3 {
    margin: 0 0 1rem 0;
    color: #ddd;
  }

  .result img {
    max-width: 100%;
    border-radius: 4px;
    margin-bottom: 1rem;
  }

  .result audio {
    width: 100%;
    margin-bottom: 1rem;
  }

  .download-btn {
    display: inline-block;
    padding: 0.5rem 1rem;
    background: #4ade80;
    color: #1a1a2e;
    text-decoration: none;
    border-radius: 4px;
    font-weight: bold;
  }
</style>
