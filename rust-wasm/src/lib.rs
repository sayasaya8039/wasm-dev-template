//! Custom WebAssembly modules for high-performance operations
//! 
//! This crate provides WebAssembly functions that can be called from JavaScript/TypeScript.

use wasm_bindgen::prelude::*;
use js_sys::{Array, Uint8Array};
use web_sys::console;

// ============================================
// Basic Math Operations
// ============================================

/// Add two numbers
#[wasm_bindgen]
pub fn add(a: i32, b: i32) -> i32 {
    a + b
}

/// Multiply two numbers
#[wasm_bindgen]
pub fn multiply(a: i32, b: i32) -> i32 {
    a * b
}

/// Calculate factorial
#[wasm_bindgen]
pub fn factorial(n: u64) -> u64 {
    if n <= 1 {
        1
    } else {
        n * factorial(n - 1)
    }
}

/// Calculate fibonacci number (iterative for performance)
#[wasm_bindgen]
pub fn fibonacci(n: u32) -> u64 {
    if n <= 1 {
        return n as u64;
    }
    
    let mut a: u64 = 0;
    let mut b: u64 = 1;
    
    for _ in 2..=n {
        let temp = a + b;
        a = b;
        b = temp;
    }
    
    b
}

// ============================================
// Array Operations (High Performance)
// ============================================

/// Sum all numbers in an array
#[wasm_bindgen]
pub fn array_sum(arr: &[i32]) -> i64 {
    arr.iter().map(|&x| x as i64).sum()
}

/// Find the maximum value in an array
#[wasm_bindgen]
pub fn array_max(arr: &[i32]) -> Option<i32> {
    arr.iter().copied().max()
}

/// Find the minimum value in an array
#[wasm_bindgen]
pub fn array_min(arr: &[i32]) -> Option<i32> {
    arr.iter().copied().min()
}

/// Sort an array (returns new sorted array)
#[wasm_bindgen]
pub fn array_sort(arr: &[i32]) -> Vec<i32> {
    let mut result = arr.to_vec();
    result.sort();
    result
}

/// Filter array to keep only values greater than threshold
#[wasm_bindgen]
pub fn array_filter_gt(arr: &[i32], threshold: i32) -> Vec<i32> {
    arr.iter().filter(|&&x| x > threshold).copied().collect()
}

// ============================================
// String Operations
// ============================================

/// Reverse a string
#[wasm_bindgen]
pub fn string_reverse(s: &str) -> String {
    s.chars().rev().collect()
}

/// Count occurrences of a character in a string
#[wasm_bindgen]
pub fn string_count_char(s: &str, c: char) -> usize {
    s.chars().filter(|&ch| ch == c).count()
}

/// Convert string to uppercase
#[wasm_bindgen]
pub fn string_uppercase(s: &str) -> String {
    s.to_uppercase()
}

/// Convert string to lowercase
#[wasm_bindgen]
pub fn string_lowercase(s: &str) -> String {
    s.to_lowercase()
}

// ============================================
// Image Processing (Grayscale, Invert, etc.)
// ============================================

/// Convert RGBA image data to grayscale
#[wasm_bindgen]
pub fn image_grayscale(data: &mut [u8]) {
    for i in (0..data.len()).step_by(4) {
        let r = data[i] as f32;
        let g = data[i + 1] as f32;
        let b = data[i + 2] as f32;
        
        // Luminosity method
        let gray = (0.299 * r + 0.587 * g + 0.114 * b) as u8;
        
        data[i] = gray;
        data[i + 1] = gray;
        data[i + 2] = gray;
        // Alpha channel (data[i + 3]) remains unchanged
    }
}

/// Invert colors of RGBA image data
#[wasm_bindgen]
pub fn image_invert(data: &mut [u8]) {
    for i in (0..data.len()).step_by(4) {
        data[i] = 255 - data[i];         // R
        data[i + 1] = 255 - data[i + 1]; // G
        data[i + 2] = 255 - data[i + 2]; // B
        // Alpha channel remains unchanged
    }
}

/// Adjust brightness of RGBA image data
#[wasm_bindgen]
pub fn image_brightness(data: &mut [u8], factor: f32) {
    for i in (0..data.len()).step_by(4) {
        data[i] = ((data[i] as f32 * factor).min(255.0).max(0.0)) as u8;
        data[i + 1] = ((data[i + 1] as f32 * factor).min(255.0).max(0.0)) as u8;
        data[i + 2] = ((data[i + 2] as f32 * factor).min(255.0).max(0.0)) as u8;
    }
}

/// Apply sepia filter to RGBA image data
#[wasm_bindgen]
pub fn image_sepia(data: &mut [u8]) {
    for i in (0..data.len()).step_by(4) {
        let r = data[i] as f32;
        let g = data[i + 1] as f32;
        let b = data[i + 2] as f32;
        
        let new_r = (0.393 * r + 0.769 * g + 0.189 * b).min(255.0);
        let new_g = (0.349 * r + 0.686 * g + 0.168 * b).min(255.0);
        let new_b = (0.272 * r + 0.534 * g + 0.131 * b).min(255.0);
        
        data[i] = new_r as u8;
        data[i + 1] = new_g as u8;
        data[i + 2] = new_b as u8;
    }
}

// ============================================
// Performance Benchmarks
// ============================================

/// Prime number check (for benchmarking)
#[wasm_bindgen]
pub fn is_prime(n: u64) -> bool {
    if n < 2 {
        return false;
    }
    if n == 2 {
        return true;
    }
    if n % 2 == 0 {
        return false;
    }
    
    let sqrt = (n as f64).sqrt() as u64;
    for i in (3..=sqrt).step_by(2) {
        if n % i == 0 {
            return false;
        }
    }
    true
}

/// Count primes up to n (for benchmarking Wasm vs JS performance)
#[wasm_bindgen]
pub fn count_primes(n: u64) -> u64 {
    (2..=n).filter(|&x| is_prime(x)).count() as u64
}

// ============================================
// Utility Functions
// ============================================

/// Initialize the module (called automatically)
#[wasm_bindgen(start)]
pub fn init() {
    // Set up panic hook for better error messages
    #[cfg(feature = "console_error_panic_hook")]
    console_error_panic_hook::set_once();
    
    console::log_1(&"Custom Wasm module initialized!".into());
}

/// Get version information
#[wasm_bindgen]
pub fn version() -> String {
    env!("CARGO_PKG_VERSION").to_string()
}
