/**
 * Custom Rust Wasm Module Wrapper
 * 
 * This module provides TypeScript bindings for the custom Rust Wasm module.
 * Build the Rust project first: cd rust-wasm && wasm-pack build --target web
 */

let wasmModule: typeof import('../../../rust-wasm/pkg/custom_wasm') | null = null;

/**
 * Initialize the custom Wasm module
 */
export async function initCustomWasm(): Promise<void> {
  if (wasmModule) return;
  
  try {
    // Dynamic import for the built Wasm module
    const wasm = await import('../../../rust-wasm/pkg/custom_wasm');
    await wasm.default();
    wasmModule = wasm;
    console.log('Custom Wasm module loaded, version:', wasm.version());
  } catch (error) {
    console.error('Failed to load custom Wasm module:', error);
    console.log('Make sure to build the Rust project first:');
    console.log('  cd rust-wasm && wasm-pack build --target web');
    throw error;
  }
}

/**
 * Check if module is loaded
 */
export function isLoaded(): boolean {
  return wasmModule !== null;
}

// ============================================
// Math Operations
// ============================================

export function add(a: number, b: number): number {
  if (!wasmModule) throw new Error('Wasm module not initialized');
  return wasmModule.add(a, b);
}

export function multiply(a: number, b: number): number {
  if (!wasmModule) throw new Error('Wasm module not initialized');
  return wasmModule.multiply(a, b);
}

export function factorial(n: number): bigint {
  if (!wasmModule) throw new Error('Wasm module not initialized');
  return wasmModule.factorial(BigInt(n));
}

export function fibonacci(n: number): bigint {
  if (!wasmModule) throw new Error('Wasm module not initialized');
  return wasmModule.fibonacci(n);
}

// ============================================
// Array Operations
// ============================================

export function arraySum(arr: Int32Array | number[]): bigint {
  if (!wasmModule) throw new Error('Wasm module not initialized');
  const int32Arr = arr instanceof Int32Array ? arr : new Int32Array(arr);
  return wasmModule.array_sum(int32Arr);
}

export function arrayMax(arr: Int32Array | number[]): number | undefined {
  if (!wasmModule) throw new Error('Wasm module not initialized');
  const int32Arr = arr instanceof Int32Array ? arr : new Int32Array(arr);
  return wasmModule.array_max(int32Arr);
}

export function arrayMin(arr: Int32Array | number[]): number | undefined {
  if (!wasmModule) throw new Error('Wasm module not initialized');
  const int32Arr = arr instanceof Int32Array ? arr : new Int32Array(arr);
  return wasmModule.array_min(int32Arr);
}

export function arraySort(arr: Int32Array | number[]): Int32Array {
  if (!wasmModule) throw new Error('Wasm module not initialized');
  const int32Arr = arr instanceof Int32Array ? arr : new Int32Array(arr);
  return wasmModule.array_sort(int32Arr);
}

export function arrayFilterGt(arr: Int32Array | number[], threshold: number): Int32Array {
  if (!wasmModule) throw new Error('Wasm module not initialized');
  const int32Arr = arr instanceof Int32Array ? arr : new Int32Array(arr);
  return wasmModule.array_filter_gt(int32Arr, threshold);
}

// ============================================
// String Operations
// ============================================

export function stringReverse(s: string): string {
  if (!wasmModule) throw new Error('Wasm module not initialized');
  return wasmModule.string_reverse(s);
}

export function stringCountChar(s: string, c: string): number {
  if (!wasmModule) throw new Error('Wasm module not initialized');
  return wasmModule.string_count_char(s, c);
}

export function stringUppercase(s: string): string {
  if (!wasmModule) throw new Error('Wasm module not initialized');
  return wasmModule.string_uppercase(s);
}

export function stringLowercase(s: string): string {
  if (!wasmModule) throw new Error('Wasm module not initialized');
  return wasmModule.string_lowercase(s);
}

// ============================================
// Image Processing
// ============================================

export function imageGrayscale(data: Uint8ClampedArray): void {
  if (!wasmModule) throw new Error('Wasm module not initialized');
  wasmModule.image_grayscale(new Uint8Array(data.buffer, data.byteOffset, data.byteLength));
}

export function imageInvert(data: Uint8ClampedArray): void {
  if (!wasmModule) throw new Error('Wasm module not initialized');
  wasmModule.image_invert(new Uint8Array(data.buffer, data.byteOffset, data.byteLength));
}

export function imageBrightness(data: Uint8ClampedArray, factor: number): void {
  if (!wasmModule) throw new Error('Wasm module not initialized');
  wasmModule.image_brightness(new Uint8Array(data.buffer, data.byteOffset, data.byteLength), factor);
}

export function imageSepia(data: Uint8ClampedArray): void {
  if (!wasmModule) throw new Error('Wasm module not initialized');
  wasmModule.image_sepia(new Uint8Array(data.buffer, data.byteOffset, data.byteLength));
}

// ============================================
// Benchmarks
// ============================================

export function isPrime(n: number): boolean {
  if (!wasmModule) throw new Error('Wasm module not initialized');
  return wasmModule.is_prime(BigInt(n));
}

export function countPrimes(n: number): bigint {
  if (!wasmModule) throw new Error('Wasm module not initialized');
  return wasmModule.count_primes(BigInt(n));
}

// ============================================
// Utility
// ============================================

export function version(): string {
  if (!wasmModule) throw new Error('Wasm module not initialized');
  return wasmModule.version();
}
