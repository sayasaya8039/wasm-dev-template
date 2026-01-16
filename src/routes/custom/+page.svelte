<script lang="ts">
  import { onMount } from "svelte";
  
  let isLoaded = $state(false);
  let error = $state<string | null>(null);
  let output = $state<string[]>([]);
  
  let numA = $state(10);
  let numB = $state(5);
  let fibN = $state(40);
  let primeN = $state(10000);
  let inputString = $state("Hello, WebAssembly!");
  let benchmarkResult = $state("");
  
  let customWasm: typeof import("$lib/wasm/custom") | null = null;
  
  onMount(async () => {
    try {
      customWasm = await import("$lib/wasm/custom");
      await customWasm.initCustomWasm();
      isLoaded = true;
      log("Custom Wasm module loaded! Version: " + customWasm.version());
    } catch (e) {
      error = e instanceof Error ? e.message : String(e);
      log("Error: " + error);
    }
  });
  
  function log(msg: string) {
    output = [...output, `[${new Date().toLocaleTimeString()}] ${msg}`];
  }
  
  function runMath() {
    if (!customWasm) return;
    log(`add(${numA}, ${numB}) = ${customWasm.add(numA, numB)}`);
    log(`multiply(${numA}, ${numB}) = ${customWasm.multiply(numA, numB)}`);
    log(`factorial(10) = ${customWasm.factorial(10)}`);
  }
  
  function runFibonacci() {
    if (!customWasm) return;
    const start = performance.now();
    const result = customWasm.fibonacci(fibN);
    const time = (performance.now() - start).toFixed(2);
    log(`fibonacci(${fibN}) = ${result} (${time}ms)`);
  }
  
  function runStringOps() {
    if (!customWasm) return;
    log(`reverse = "${customWasm.stringReverse(inputString)}"`);
    log(`uppercase = "${customWasm.stringUppercase(inputString)}"`);
  }
  
  function runArrayOps() {
    if (!customWasm) return;
    const arr = [5, 2, 8, 1, 9, 3, 7, 4, 6];
    log(`array = [${arr.join(", ")}]`);
    log(`sum = ${customWasm.arraySum(arr)}`);
    log(`sorted = [${Array.from(customWasm.arraySort(arr)).join(", ")}]`);
  }
  
  async function runBenchmark() {
    if (!customWasm) return;
    benchmarkResult = "Running...";
    await new Promise(r => setTimeout(r, 10));
    
    const wasmStart = performance.now();
    const wasmResult = customWasm.countPrimes(primeN);
    const wasmTime = performance.now() - wasmStart;
    
    const jsStart = performance.now();
    let jsCount = 0;
    for (let i = 2; i <= primeN; i++) {
      if (isPrimeJS(i)) jsCount++;
    }
    const jsTime = performance.now() - jsStart;
    
    benchmarkResult = `Wasm: ${wasmResult} primes in ${wasmTime.toFixed(2)}ms\nJS: ${jsCount} primes in ${jsTime.toFixed(2)}ms\nSpeedup: ${(jsTime / wasmTime).toFixed(2)}x`;
  }
  
  function isPrimeJS(n: number): boolean {
    if (n < 2) return false;
    if (n === 2) return true;
    if (n % 2 === 0) return false;
    const sqrt = Math.sqrt(n);
    for (let i = 3; i <= sqrt; i += 2) {
      if (n % i === 0) return false;
    }
    return true;
  }
</script>

<div class="container">
  <h1>🦦 Custom Rust Wasm</h1>
  
  {#if error}
    <div class="error">
      <h3>Module Not Built</h3>
      <p>Build the Rust project first:</p>
      <pre>cd rust-wasm && wasm-pack build --target web</pre>
    </div>
  {:else if !isLoaded}
    <p>Loading...</p>
  {:else}
    <div class="sections">
      <section>
        <h2>Math</h2>
        <input type="number" bind:value={numA} /> + 
        <input type="number" bind:value={numB} />
        <button onclick={runMath}>Run</button>
      </section>
      
      <section>
        <h2>Fibonacci</h2>
        <input type="number" bind:value={fibN} min="0" max="90" />
        <button onclick={runFibonacci}>Calculate</button>
      </section>
      
      <section>
        <h2>String</h2>
        <input type="text" bind:value={inputString} />
        <button onclick={runStringOps}>Run</button>
      </section>
      
      <section>
        <h2>Array</h2>
        <button onclick={runArrayOps}>Run Array Ops</button>
      </section>
      
      <section class="benchmark">
        <h2>Benchmark: Wasm vs JS</h2>
        <input type="number" bind:value={primeN} min="100" max="1000000" />
        <button onclick={runBenchmark}>Run Benchmark</button>
        {#if benchmarkResult}
          <pre>{benchmarkResult}</pre>
        {/if}
      </section>
    </div>
    
    <div class="output">
      <h3>Output</h3>
      <div class="log">
        {#each output as line}
          <div>{line}</div>
        {/each}
      </div>
    </div>
  {/if}
</div>

<style>
  .container { max-width: 900px; margin: 0 auto; padding: 2rem; }
  h1 { color: #dea584; }
  .error { background: #2d1f1f; border: 1px solid #ff6b6b; padding: 1.5rem; border-radius: 8px; color: #ff6b6b; }
  .error pre { background: #1a1a1a; padding: 1rem; border-radius: 4px; color: #e0e0e0; }
  .sections { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1rem; margin-bottom: 2rem; }
  section { background: #1e1e1e; border: 1px solid #333; border-radius: 8px; padding: 1rem; }
  section.benchmark { grid-column: 1 / -1; }
  h2 { font-size: 1rem; color: #dea584; margin-bottom: 0.5rem; }
  input { padding: 0.5rem; border: 1px solid #444; border-radius: 4px; background: #2a2a2a; color: #fff; width: 80px; }
  input[type="text"] { width: 200px; }
  button { padding: 0.5rem 1rem; border: none; border-radius: 4px; background: #dea584; color: #000; cursor: pointer; margin-left: 0.5rem; }
  button:hover { background: #e8b89d; }
  pre { background: #1a1a1a; padding: 1rem; border-radius: 4px; margin-top: 1rem; color: #4fc3f7; white-space: pre-wrap; }
  .output { background: #1e1e1e; border: 1px solid #333; border-radius: 8px; padding: 1rem; }
  .output h3 { color: #888; margin-bottom: 0.5rem; }
  .log { max-height: 200px; overflow-y: auto; font-family: monospace; font-size: 0.85rem; }
  .log div { padding: 0.2rem 0; border-bottom: 1px solid #2a2a2a; color: #b0b0b0; }
</style>