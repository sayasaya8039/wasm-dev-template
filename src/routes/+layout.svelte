<script lang="ts">
  let { children } = $props();
</script>

<div class="app">
  <header>
    <h1>Wasm Dev Template</h1>
    <nav>
      <a href="/">Home</a>
      <a href="/ffmpeg">FFmpeg</a>
      <a href="/pdf">PDF.js</a>
      <a href="/sql">SQL.js</a>
      <a href="/python">Pyodide</a>
      <a href="/custom">Custom</a>
      <a href="/assemblyscript">ASC</a>
    </nav>
  </header>

  <main>
    {@render children()}
  </main>

  <footer>
    <p>Version 0.1.0 | Wasm Libraries Demo</p>
  </footer>
</div>

<style>
  :global(body) {
    margin: 0;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
    background: #1a1a2e;
    color: #eee;
    min-height: 100vh;
  }

  .app {
    display: flex;
    flex-direction: column;
    min-height: 100vh;
  }

  header {
    background: #16213e;
    padding: 1rem 2rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1px solid #0f3460;
  }

  header h1 {
    margin: 0;
    font-size: 1.5rem;
    color: #e94560;
  }

  nav {
    display: flex;
    gap: 1.5rem;
  }

  nav a {
    color: #eee;
    text-decoration: none;
    padding: 0.5rem 1rem;
    border-radius: 4px;
    transition: background 0.2s;
  }

  nav a:hover {
    background: #0f3460;
  }

  main {
    flex: 1;
    padding: 2rem;
    max-width: 1200px;
    margin: 0 auto;
    width: 100%;
    box-sizing: border-box;
  }

  footer {
    background: #16213e;
    padding: 1rem 2rem;
    text-align: center;
    border-top: 1px solid #0f3460;
  }

  footer p {
    margin: 0;
    color: #888;
    font-size: 0.9rem;
  }
</style>
