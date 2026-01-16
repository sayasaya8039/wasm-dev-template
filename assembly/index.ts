// AssemblyScript WebAssembly Module
// TypeScript-like syntax compiled to Wasm

// ============================================================
// Math Functions
// ============================================================

export function add(a: i32, b: i32): i32 {
  return a + b;
}

export function multiply(a: i32, b: i32): i32 {
  return a * b;
}

export function factorial(n: i32): i64 {
  if (n <= 1) return 1;
  let result: i64 = 1;
  for (let i: i32 = 2; i <= n; i++) {
    result *= i;
  }
  return result;
}

export function fibonacci(n: i32): i64 {
  if (n <= 1) return n;
  let a: i64 = 0;
  let b: i64 = 1;
  for (let i: i32 = 2; i <= n; i++) {
    let temp = a + b;
    a = b;
    b = temp;
  }
  return b;
}

export function isPrime(n: i32): bool {
  if (n < 2) return false;
  if (n == 2) return true;
  if (n % 2 == 0) return false;
  let sqrt = i32(Math.sqrt(f64(n)));
  for (let i: i32 = 3; i <= sqrt; i += 2) {
    if (n % i == 0) return false;
  }
  return true;
}

export function gcd(a: i32, b: i32): i32 {
  while (b != 0) {
    let temp = b;
    b = a % b;
    a = temp;
  }
  return a;
}

export function lcm(a: i32, b: i32): i32 {
  return (a / gcd(a, b)) * b;
}

// ============================================================
// Array Functions (using memory pointers)
// ============================================================

export function sumArray(ptr: usize, len: i32): f64 {
  let sum: f64 = 0;
  for (let i: i32 = 0; i < len; i++) {
    sum += load<f64>(ptr + i * 8);
  }
  return sum;
}

export function avgArray(ptr: usize, len: i32): f64 {
  if (len == 0) return 0;
  return sumArray(ptr, len) / f64(len);
}

export function minArray(ptr: usize, len: i32): f64 {
  if (len == 0) return 0;
  let minVal = load<f64>(ptr);
  for (let i: i32 = 1; i < len; i++) {
    let val = load<f64>(ptr + i * 8);
    if (val < minVal) minVal = val;
  }
  return minVal;
}

export function maxArray(ptr: usize, len: i32): f64 {
  if (len == 0) return 0;
  let maxVal = load<f64>(ptr);
  for (let i: i32 = 1; i < len; i++) {
    let val = load<f64>(ptr + i * 8);
    if (val > maxVal) maxVal = val;
  }
  return maxVal;
}

// ============================================================
// String Functions
// ============================================================

export function stringLength(ptr: usize): i32 {
  let len: i32 = 0;
  while (load<u8>(ptr + len) != 0) {
    len++;
  }
  return len;
}

export function countVowels(ptr: usize): i32 {
  let count: i32 = 0;
  let i: i32 = 0;
  while (true) {
    let c = load<u8>(ptr + i);
    if (c == 0) break;
    // Convert to lowercase
    if (c >= 65 && c <= 90) c += 32;
    // Check vowels
    if (c == 97 || c == 101 || c == 105 || c == 111 || c == 117) {
      count++;
    }
    i++;
  }
  return count;
}

// ============================================================
// Image Processing Functions
// ============================================================

export function imageGrayscale(ptr: usize, len: i32): void {
  for (let i: i32 = 0; i < len; i += 4) {
    let r = load<u8>(ptr + i);
    let g = load<u8>(ptr + i + 1);
    let b = load<u8>(ptr + i + 2);
    let gray = u8((r * 299 + g * 587 + b * 114) / 1000);
    store<u8>(ptr + i, gray);
    store<u8>(ptr + i + 1, gray);
    store<u8>(ptr + i + 2, gray);
  }
}

export function imageInvert(ptr: usize, len: i32): void {
  for (let i: i32 = 0; i < len; i += 4) {
    store<u8>(ptr + i, 255 - load<u8>(ptr + i));
    store<u8>(ptr + i + 1, 255 - load<u8>(ptr + i + 1));
    store<u8>(ptr + i + 2, 255 - load<u8>(ptr + i + 2));
  }
}

export function imageBrightness(ptr: usize, len: i32, factor: f32): void {
  for (let i: i32 = 0; i < len; i += 4) {
    let r = i32(f32(load<u8>(ptr + i)) * factor);
    let g = i32(f32(load<u8>(ptr + i + 1)) * factor);
    let b = i32(f32(load<u8>(ptr + i + 2)) * factor);
    store<u8>(ptr + i, u8(min(255, max(0, r))));
    store<u8>(ptr + i + 1, u8(min(255, max(0, g))));
    store<u8>(ptr + i + 2, u8(min(255, max(0, b))));
  }
}

export function imageSepia(ptr: usize, len: i32): void {
  for (let i: i32 = 0; i < len; i += 4) {
    let r = f32(load<u8>(ptr + i));
    let g = f32(load<u8>(ptr + i + 1));
    let b = f32(load<u8>(ptr + i + 2));
    let newR = i32(r * 0.393 + g * 0.769 + b * 0.189);
    let newG = i32(r * 0.349 + g * 0.686 + b * 0.168);
    let newB = i32(r * 0.272 + g * 0.534 + b * 0.131);
    store<u8>(ptr + i, u8(min(255, newR)));
    store<u8>(ptr + i + 1, u8(min(255, newG)));
    store<u8>(ptr + i + 2, u8(min(255, newB)));
  }
}

// ============================================================
// Memory Management
// ============================================================

export function allocate(size: i32): usize {
  return heap.alloc(size);
}

export function deallocate(ptr: usize, size: i32): void {
  heap.free(ptr);
}
