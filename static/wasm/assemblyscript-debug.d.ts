/** Exported memory */
export declare const memory: WebAssembly.Memory;
/**
 * assembly/index/add
 * @param a `i32`
 * @param b `i32`
 * @returns `i32`
 */
export declare function add(a: number, b: number): number;
/**
 * assembly/index/multiply
 * @param a `i32`
 * @param b `i32`
 * @returns `i32`
 */
export declare function multiply(a: number, b: number): number;
/**
 * assembly/index/factorial
 * @param n `i32`
 * @returns `i64`
 */
export declare function factorial(n: number): bigint;
/**
 * assembly/index/fibonacci
 * @param n `i32`
 * @returns `i64`
 */
export declare function fibonacci(n: number): bigint;
/**
 * assembly/index/isPrime
 * @param n `i32`
 * @returns `bool`
 */
export declare function isPrime(n: number): boolean;
/**
 * assembly/index/gcd
 * @param a `i32`
 * @param b `i32`
 * @returns `i32`
 */
export declare function gcd(a: number, b: number): number;
/**
 * assembly/index/lcm
 * @param a `i32`
 * @param b `i32`
 * @returns `i32`
 */
export declare function lcm(a: number, b: number): number;
/**
 * assembly/index/sumArray
 * @param ptr `usize`
 * @param len `i32`
 * @returns `f64`
 */
export declare function sumArray(ptr: number, len: number): number;
/**
 * assembly/index/avgArray
 * @param ptr `usize`
 * @param len `i32`
 * @returns `f64`
 */
export declare function avgArray(ptr: number, len: number): number;
/**
 * assembly/index/minArray
 * @param ptr `usize`
 * @param len `i32`
 * @returns `f64`
 */
export declare function minArray(ptr: number, len: number): number;
/**
 * assembly/index/maxArray
 * @param ptr `usize`
 * @param len `i32`
 * @returns `f64`
 */
export declare function maxArray(ptr: number, len: number): number;
/**
 * assembly/index/stringLength
 * @param ptr `usize`
 * @returns `i32`
 */
export declare function stringLength(ptr: number): number;
/**
 * assembly/index/countVowels
 * @param ptr `usize`
 * @returns `i32`
 */
export declare function countVowels(ptr: number): number;
/**
 * assembly/index/imageGrayscale
 * @param ptr `usize`
 * @param len `i32`
 */
export declare function imageGrayscale(ptr: number, len: number): void;
/**
 * assembly/index/imageInvert
 * @param ptr `usize`
 * @param len `i32`
 */
export declare function imageInvert(ptr: number, len: number): void;
/**
 * assembly/index/imageBrightness
 * @param ptr `usize`
 * @param len `i32`
 * @param factor `f32`
 */
export declare function imageBrightness(ptr: number, len: number, factor: number): void;
/**
 * assembly/index/imageSepia
 * @param ptr `usize`
 * @param len `i32`
 */
export declare function imageSepia(ptr: number, len: number): void;
/**
 * assembly/index/allocate
 * @param size `i32`
 * @returns `usize`
 */
export declare function allocate(size: number): number;
/**
 * assembly/index/deallocate
 * @param ptr `usize`
 * @param size `i32`
 */
export declare function deallocate(ptr: number, size: number): void;
