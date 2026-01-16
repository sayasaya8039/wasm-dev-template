<script lang="ts">
  import { browser } from '$app/environment';
  import type { Database } from 'sql.js';

  let db = $state<Database | null>(null);
  let loading = $state(false);
  let query = $state('SELECT * FROM users');
  let results = $state<Record<string, unknown>[] | null>(null);
  let error = $state<string | null>(null);
  let tables = $state<string[]>([]);

  async function initDatabase() {
    if (!browser) return;
    
    loading = true;
    error = null;

    try {
      const { createDatabase, exec, getTables, query: runQuery } = await import('$lib/wasm/sql');
      
      db = await createDatabase();
      
      exec(db, `CREATE TABLE users (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, email TEXT UNIQUE)`);
      exec(db, `CREATE TABLE posts (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER, title TEXT NOT NULL)`);
      
      exec(db, `INSERT INTO users (name, email) VALUES ('Alice', 'alice@example.com')`);
      exec(db, `INSERT INTO users (name, email) VALUES ('Bob', 'bob@example.com')`);
      exec(db, `INSERT INTO posts (user_id, title) VALUES (1, 'Hello World')`);
      exec(db, `INSERT INTO posts (user_id, title) VALUES (2, 'SQL in browser')`);

      tables = getTables(db);
      executeQuery();
    } catch (e) {
      error = e instanceof Error ? e.message : 'Unknown error';
    } finally {
      loading = false;
    }
  }

  async function executeQuery() {
    if (!db || !browser) return;
    error = null;
    try {
      const { query: runQuery } = await import('$lib/wasm/sql');
      results = runQuery(db, query);
    } catch (e) {
      error = e instanceof Error ? e.message : 'Unknown error';
      results = null;
    }
  }

  function handleKeydown(event: KeyboardEvent) {
    if (event.key === 'Enter' && event.ctrlKey) executeQuery();
  }
</script>

<svelte:head>
  <title>SQL.js Demo</title>
</svelte:head>

<div class="demo">
  <h2>SQL.js Demo</h2>
  
  {#if !db}
    <button onclick={initDatabase} disabled={loading}>
      {loading ? 'Loading...' : 'Initialize Database'}
    </button>
  {:else}
    <div class="query-area">
      <textarea bind:value={query} onkeydown={handleKeydown} rows="3"></textarea>
      <button onclick={executeQuery}>Execute</button>
    </div>

    {#if error}
      <div class="error">{error}</div>
    {/if}

    {#if results && results.length > 0}
      <table>
        <thead>
          <tr>
            {#each Object.keys(results[0]) as col}
              <th>{col}</th>
            {/each}
          </tr>
        </thead>
        <tbody>
          {#each results as row}
            <tr>
              {#each Object.values(row) as value}
                <td>{value}</td>
              {/each}
            </tr>
          {/each}
        </tbody>
      </table>
    {/if}
  {/if}
</div>

<style>
  .demo { max-width: 800px; }
  h2 { color: #e94560; }
  .query-area { margin: 1rem 0; }
  textarea { width: 100%; padding: 0.5rem; background: #16213e; color: #fff; border: 1px solid #0f3460; }
  button { padding: 0.5rem 1rem; background: #e94560; color: white; border: none; cursor: pointer; margin-top: 0.5rem; }
  .error { color: #f87171; padding: 0.5rem; background: rgba(248,113,113,0.1); }
  table { width: 100%; border-collapse: collapse; margin-top: 1rem; }
  th, td { padding: 0.5rem; border: 1px solid #0f3460; text-align: left; }
  th { background: #0f3460; }
</style>
