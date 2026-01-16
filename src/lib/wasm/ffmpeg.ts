/**
 * FFmpeg.wasm Wrapper
 * 動画/音声処理のためのWebAssemblyラッパー
 */
import { FFmpeg } from '@ffmpeg/ffmpeg';
import { fetchFile, toBlobURL } from '@ffmpeg/util';

let ffmpeg: FFmpeg | null = null;
let loaded = false;

/**
 * FFmpegインスタンスを初期化
 */
export async function initFFmpeg(
  onProgress?: (progress: number) => void
): Promise<FFmpeg> {
  if (ffmpeg && loaded) {
    return ffmpeg;
  }

  ffmpeg = new FFmpeg();

  if (onProgress) {
    ffmpeg.on('progress', ({ progress }) => {
      onProgress(Math.round(progress * 100));
    });
  }

  // Core files from CDN
  const baseURL = 'https://unpkg.com/@ffmpeg/core@0.12.6/dist/esm';
  
  await ffmpeg.load({
    coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, 'text/javascript'),
    wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, 'application/wasm'),
  });

  loaded = true;
  return ffmpeg;
}

/**
 * 動画をGIFに変換
 */
export async function convertToGif(
  inputFile: File,
  options: { fps?: number; width?: number } = {}
): Promise<Blob> {
  const ff = await initFFmpeg();
  const { fps = 10, width = 320 } = options;

  await ff.writeFile('input.mp4', await fetchFile(inputFile));
  
  await ff.exec([
    '-i', 'input.mp4',
    '-vf', `fps=${fps},scale=${width}:-1:flags=lanczos`,
    '-c:v', 'gif',
    'output.gif'
  ]);

  const data = await ff.readFile('output.gif');
  return new Blob([new Uint8Array(data as Uint8Array)], { type: 'image/gif' });
}

/**
 * 動画から音声を抽出
 */
export async function extractAudio(
  inputFile: File,
  format: 'mp3' | 'wav' = 'mp3'
): Promise<Blob> {
  const ff = await initFFmpeg();

  await ff.writeFile('input', await fetchFile(inputFile));
  
  const outputName = `output.${format}`;
  await ff.exec([
    '-i', 'input',
    '-vn',
    '-acodec', format === 'mp3' ? 'libmp3lame' : 'pcm_s16le',
    outputName
  ]);

  const data = await ff.readFile(outputName);
  const mimeType = format === 'mp3' ? 'audio/mpeg' : 'audio/wav';
  return new Blob([new Uint8Array(data as Uint8Array)], { type: mimeType });
}

/**
 * 動画をトリミング
 */
export async function trimVideo(
  inputFile: File,
  startTime: number,
  duration: number
): Promise<Blob> {
  const ff = await initFFmpeg();

  await ff.writeFile('input', await fetchFile(inputFile));
  
  await ff.exec([
    '-i', 'input',
    '-ss', startTime.toString(),
    '-t', duration.toString(),
    '-c', 'copy',
    'output.mp4'
  ]);

  const data = await ff.readFile('output.mp4');
  return new Blob([new Uint8Array(data as Uint8Array)], { type: 'video/mp4' });
}

/**
 * リソースを解放
 */
export function terminateFFmpeg(): void {
  if (ffmpeg) {
    ffmpeg.terminate();
    ffmpeg = null;
    loaded = false;
  }
}
