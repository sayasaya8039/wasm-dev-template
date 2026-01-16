/**
 * Pyodide Wrapper
 * ブラウザ内Pythonのためのラッパー
 */
import { loadPyodide, type PyodideInterface } from 'pyodide';

let pyodide: PyodideInterface | null = null;

/**
 * Pyodideを初期化
 */
export async function initPyodide(
  onProgress?: (message: string) => void
): Promise<PyodideInterface> {
  if (pyodide) return pyodide;

  onProgress?.('Loading Pyodide...');

  pyodide = await loadPyodide({
    indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.27.0/full/'
  });

  onProgress?.('Pyodide loaded');
  return pyodide;
}

/**
 * Pythonコードを実行
 */
export async function runPython<T = unknown>(code: string): Promise<T> {
  const py = await initPyodide();
  return py.runPython(code) as T;
}

/**
 * Pythonコードを非同期で実行
 */
export async function runPythonAsync<T = unknown>(code: string): Promise<T> {
  const py = await initPyodide();
  return await py.runPythonAsync(code) as T;
}

/**
 * パッケージをインストール
 */
export async function installPackages(
  packages: string[],
  onProgress?: (message: string) => void
): Promise<void> {
  const py = await initPyodide();
  
  onProgress?.(`Installing: ${packages.join(', ')}`);
  await py.loadPackagesFromImports(`import ${packages.join(', ')}`);
  onProgress?.('Packages installed');
}

/**
 * micropipでパッケージをインストール
 */
export async function micropipInstall(
  packages: string[],
  onProgress?: (message: string) => void
): Promise<void> {
  const py = await initPyodide();

  onProgress?.('Loading micropip...');
  await py.loadPackage('micropip');
  
  const micropip = py.pyimport('micropip');
  
  for (const pkg of packages) {
    onProgress?.(`Installing ${pkg}...`);
    await micropip.install(pkg);
  }
  
  onProgress?.('All packages installed');
}

/**
 * JavaScriptオブジェクトをPython変数として設定
 */
export async function setGlobal(
  name: string,
  value: unknown
): Promise<void> {
  const py = await initPyodide();
  py.globals.set(name, value);
}

/**
 * Python変数を取得
 */
export async function getGlobal<T = unknown>(name: string): Promise<T> {
  const py = await initPyodide();
  return py.globals.get(name) as T;
}

/**
 * Pythonの標準出力をキャプチャして実行
 */
export async function runPythonWithOutput(code: string): Promise<{
  result: unknown;
  stdout: string;
  stderr: string;
}> {
  const py = await initPyodide();

  // stdout/stderrをキャプチャ
  py.runPython(`
import sys
from io import StringIO
_stdout_capture = StringIO()
_stderr_capture = StringIO()
sys.stdout = _stdout_capture
sys.stderr = _stderr_capture
`);

  let result: unknown;
  try {
    result = py.runPython(code);
  } catch (error) {
    // エラーもキャプチャ
    result = error;
  }

  const stdout = py.runPython('_stdout_capture.getvalue()') as string;
  const stderr = py.runPython('_stderr_capture.getvalue()') as string;

  // 元に戻す
  py.runPython(`
import sys
sys.stdout = sys.__stdout__
sys.stderr = sys.__stderr__
`);

  return { result, stdout, stderr };
}

/**
 * NumPy配列をJavaScript配列に変換
 */
export async function numpyToArray(arrayName: string): Promise<number[]> {
  const py = await initPyodide();
  return py.runPython(`${arrayName}.tolist()`) as number[];
}

/**
 * JavaScript配列をNumPy配列に変換
 */
export async function arrayToNumpy(
  jsArray: number[],
  varName: string
): Promise<void> {
  const py = await initPyodide();
  await py.loadPackage('numpy');
  
  py.globals.set('_temp_array', jsArray);
  py.runPython(`
import numpy as np
${varName} = np.array(_temp_array)
del _temp_array
`);
}

/**
 * Pythonバージョンを取得
 */
export async function getPythonVersion(): Promise<string> {
  const py = await initPyodide();
  return py.runPython('import sys; sys.version') as string;
}

/**
 * インストール済みパッケージ一覧
 */
export async function getInstalledPackages(): Promise<string[]> {
  const py = await initPyodide();
  await py.loadPackage('micropip');
  
  return py.runPython(`
import micropip
list(micropip.list().keys())
`) as string[];
}
