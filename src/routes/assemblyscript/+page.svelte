<script lang="ts">
  import { loadAssemblyScript, type AssemblyScriptModule } from '$lib/wasm/assemblyscript';
  import { browser } from '$app/environment';

  let wasmModule: AssemblyScriptModule | null = $state(null);
  let loading = $state(true);
  let error = $state<string | null>(null);
  let mathResults = $state<Record<string, string>>({});
  let arrayResults = $state<Record<string, string>>({});
  let stringInput = $state('Hello AssemblyScript WebAssembly!');
  let stringResults = $state<Record<string, string>>({});
  let benchmarkResult = $state<string | null>(null);
  let benchmarking = $state(false);

  $effect(() => {
    if (!browser) return;
    console.log('Effect running, loading wasm...');
    loadAssemblyScript()
      .then((wasm) => {
        console.log('Wasm loaded successfully');
        wasmModule = wasm;
        loading = false;
        runMathTests();
        runArrayTests();
        runStringTests();
      })
      .catch((e) => {
        console.error('Wasm load error:', e);
        error = e instanceof Error ? e.message : String(e);
        loading = false;
      });
  });

  function runMathTests() {
    if (!wasmModule) return;
    mathResults = {
      add: wasmModule.add(42, 58).toString(),
      multiply: wasmModule.multiply(7, 8).toString(),
      factorial: wasmModule.factorial(20).toString(),
      fibonacci: wasmModule.fibonacci(40).toString(),
      isPrime: wasmModule.isPrime(97) ? 'true (97 is prime)' : 'false',
      gcd: wasmModule.gcd(48, 18).toString(),
      lcm: wasmModule.lcm(12, 18).toString(),
    };
  }

  function runArrayTests() {
    if (!wasmModule) return;
    const testArray = [1.5, 2.5, 3.5, 4.5, 5.5, 6.5, 7.5, 8.5, 9.5, 10.5];
    arrayResults = {
      sum: wasmModule.sumArray(testArray).toFixed(2),
      avg: wasmModule.avgArray(testArray).toFixed(2),
      min: wasmModule.minArray(testArray).toFixed(2),
      max: wasmModule.maxArray(testArray).toFixed(2),
    };
  }

  function runStringTests() {
    if (!wasmModule) return;
    stringResults = {
      length: wasmModule.stringLength(stringInput).toString(),
      vowels: wasmModule.countVowels(stringInput).toString(),
    };
  }

  async function runBenchmark() {
    if (!wasmModule) return;
    benchmarking = true;
    benchmarkResult = null;
    await new Promise(resolve => setTimeout(resolve, 10));
    const result = wasmModule.benchFibonacci(40, 100);
    benchmarkResult = result.avgTime.toFixed(3) + ' ms (avg of ' + result.iterations + ' iterations)';
    benchmarking = false;
  }
</script>

<svelte:head>
  <title>AssemblyScript Wasm Demo</title>
</svelte:head>

<div class="container">
  <h1>AssemblyScript WebAssembly Demo</h1>
  <p class="subtitle">TypeScript-like syntax compiled to WebAssembly</p>

  {#if loading}
    <div class="loading">Loading AssemblyScript Wasm module...</div>
  {:else if error}
    <div class="error">Error: {error}</div>
  {:else}
    <section class="demo-section">
      <h2>Math Functions</h2>
      <div class="results-grid">
        <div class="result-item"><span class="label">add(42, 58):</span><span class="value">{mathResults.add}</span></div>
        <div class="result-item"><span class="label">multiply(7, 8):</span><span class="value">{mathResults.multiply}</span></div>
        <div class="result-item"><span class="label">factorial(20):</span><span class="value">{mathResults.factorial}</span></div>
        <div class="result-item"><span class="label">fibonacci(40):</span><span class="value">{mathResults.fibonacci}</span></div>
        <div class="result-item"><span class="label">isPrime(97):</span><span class="value">{mathResults.isPrime}</span></div>
        <div class="result-item"><span class="label">gcd(48, 18):</span><span class="value">{mathResults.gcd}</span></div>
        <div class="result-item"><span class="label">lcm(12, 18):</span><span class="value">{mathResults.lcm}</span></div>
      </div>
    </section>

    <section class="demo-section">
      <h2>Array Functions</h2>
      <p class="note">Test array: [1.5, 2.5, 3.5, 4.5, 5.5, 6.5, 7.5, 8.5, 9.5, 10.5]</p>
      <div class="results-grid">
        <div class="result-item"><span class="label">Sum:</span><span class="value">{arrayResults.sum}</span></div>
        <div class="result-item"><span class="label">Average:</span><span class="value">{arrayResults.avg}</span></div>
        <div class="result-item"><span class="label">Min:</span><span class="value">{arrayResults.min}</span></div>
        <div class="result-item"><span class="label">Max:</span><span class="value">{arrayResults.max}</span></div>
      </div>
    </section>

    <section class="demo-section">
      <h2>String Functions</h2>
      <div class="string-input">
        <label for="stringInput">Test string:</label>
        <input id="stringInput" type="text" bind:value={stringInput} oninput={runStringTests} />
      </div>
      <div class="results-grid">
        <div class="result-item"><span class="label">Length:</span><span class="value">{stringResults.length}</span></div>
        <div class="result-item"><span class="label">Vowel count:</span><span class="value">{stringResults.vowels}</span></div>
      </div>
    </section>

    <section class="demo-section">
      <h2>Performance Benchmark</h2>
      <p class="note">Fibonacci(40) x 100 iterations</p>
      <button onclick={runBenchmark} disabled={benchmarking}>
        {benchmarking ? 'Running...' : 'Run Benchmark'}
      </button>
      {#if benchmarkResult}
        <div class="benchmark-result"><strong>Result:</strong> {benchmarkResult}</div>
      {/if}
    </section>
  {/if}

  <div class="back-link"><a href="/">Back to Home</a></div>
</div>

<style>
  .container { max-width: 800px; margin: 0 auto; padding: 2rem; }
  h1 { color: #007acc; margin-bottom: 0.5rem; }
  .subtitle { color: #666; margin-bottom: 2rem; }
  .loading { text-align: center; padding: 2rem; color: #666; }
  .error { background: #fee; border: 1px solid #fcc; padding: 1rem; border-radius: 8px; color: #c00; }
  .demo-section { background: #f9f9f9; border-radius: 8px; padding: 1.5rem; margin-bottom: 1.5rem; }
  .demo-section h2 { margin-top: 0; color: #333; border-bottom: 2px solid #007acc; padding-bottom: 0.5rem; }
  .note { color: #666; font-size: 0.9rem; margin-bottom: 1rem; }
  .results-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 1rem; }
  .result-item { background: white; padding: 0.75rem; border-radius: 4px; border: 1px solid #ddd; }
  .label { color: #666; font-size: 0.85rem; display: block; }
  .value { color: #007acc; font-weight: bold; font-family: monospace; }
  .string-input { margin-bottom: 1rem; }
  .string-input label { display: block; margin-bottom: 0.5rem; color: #666; }
  .string-input input { width: 100%; padding: 0.5rem; border: 1px solid #ddd; border-radius: 4px; font-size: 1rem; }
  button { background: #007acc; color: white; border: none; padding: 0.75rem 1.5rem; border-radius: 4px; cursor: pointer; font-size: 1rem; }
  button:hover:not(:disabled) { background: #005a9e; }
  button:disabled { background: #ccc; cursor: not-allowed; }
  .benchmark-result { margin-top: 1rem; padding: 1rem; background: #e8f4fc; border-radius: 4px; font-family: monospace; }
  .back-link { margin-top: 2rem; text-align: center; }
  .back-link a { color: #007acc; text-decoration: none; }
  .back-link a:hover { text-decoration: underline; }
</style>
