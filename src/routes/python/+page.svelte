<script lang="ts">
  import { browser } from '$app/environment';

  let loading = $state(false);
  let initialized = $state(false);
  let code = $state(`import math
result = math.sqrt(16)
print(f"Square root of 16 is {result}")
result`);
  let output = $state<string | null>(null);
  let stdout = $state('');
  let error = $state<string | null>(null);

  async function initPyodide() {
    if (!browser) return;
    loading = true;
    error = null;
    try {
      const { initPyodide: init } = await import('$lib/wasm/pyodide');
      await init((msg) => { stdout = msg; });
      initialized = true;
    } catch (e) {
      error = e instanceof Error ? e.message : 'Unknown error';
    } finally {
      loading = false;
    }
  }

  async function runCode() {
    if (!browser || !initialized) return;
    error = null;
    stdout = '';
    try {
      const { runPythonWithOutput } = await import('$lib/wasm/pyodide');
      const res = await runPythonWithOutput(code);
      output = String(res.result);
      stdout = res.stdout;
      if (res.stderr) error = res.stderr;
    } catch (e) {
      error = e instanceof Error ? e.message : 'Unknown error';
    }
  }

  function handleKeydown(event: KeyboardEvent) {
    if (event.key === 'Enter' && event.ctrlKey) runCode();
  }
</script>

<svelte:head>
  <title>Pyodide Demo</title>
</svelte:head>

<div class="demo">
  <h2>Pyodide Demo</h2>
  <p>Browser-based Python execution</p>
  
  {#if !initialized}
    <button onclick={initPyodide} disabled={loading}>
      {loading ? 'Loading Pyodide...' : 'Initialize Pyodide'}
    </button>
    {#if loading}
      <p class="status">{stdout}</p>
    {/if}
  {:else}
    <div class="editor">
      <textarea bind:value={code} onkeydown={handleKeydown} rows="8"></textarea>
      <button onclick={runCode}>Run (Ctrl+Enter)</button>
    </div>

    {#if stdout}
      <div class="stdout-output">
        <h3>stdout</h3>
        <pre>{stdout}</pre>
      </div>
    {/if}

    {#if output !== null}
      <div class="result">
        <h3>Result</h3>
        <pre>{output}</pre>
      </div>
    {/if}

    {#if error}
      <div class="error">{error}</div>
    {/if}
  {/if}
</div>

<style>
  .demo { max-width: 800px; }
  h2 { color: #e94560; margin-bottom: 0.5rem; }
  p { color: #888; }
  .status { color: #4ade80; }
  .editor { margin: 1rem 0; }
  textarea { width: 100%; padding: 0.75rem; background: #0d1b2a; color: #a5d6ff; border: 1px solid #0f3460; font-family: monospace; box-sizing: border-box; }
  button { padding: 0.5rem 1rem; background: #e94560; color: white; border: none; cursor: pointer; margin-top: 0.5rem; }
  button:disabled { background: #444; cursor: wait; }
  .stdout-output, .result { background: #16213e; padding: 1rem; border-radius: 4px; margin-top: 1rem; }
  h3 { margin: 0 0 0.5rem 0; color: #ddd; font-size: 0.9rem; }
  pre { margin: 0; color: #4ade80; font-size: 0.9rem; white-space: pre-wrap; }
  .error { color: #f87171; padding: 1rem; background: rgba(248,113,113,0.1); margin-top: 1rem; }
</style>
