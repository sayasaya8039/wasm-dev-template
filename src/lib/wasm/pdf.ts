/**
 * PDF.js Wrapper
 * PDFファイル処理のためのラッパー
 */
import * as pdfjsLib from 'pdfjs-dist';

// Worker設定
pdfjsLib.GlobalWorkerOptions.workerSrc = 
  'https://unpkg.com/pdfjs-dist@4.9.155/build/pdf.worker.min.mjs';

export interface PDFPageInfo {
  pageNumber: number;
  width: number;
  height: number;
}

export interface PDFInfo {
  numPages: number;
  title?: string;
  author?: string;
  pages: PDFPageInfo[];
}

/**
 * PDFファイルを読み込む
 */
export async function loadPDF(
  source: File | ArrayBuffer | string
): Promise<pdfjsLib.PDFDocumentProxy> {
  let data: ArrayBuffer | string;
  
  if (source instanceof File) {
    data = await source.arrayBuffer();
  } else {
    data = source;
  }

  const loadingTask = pdfjsLib.getDocument({ data });
  return await loadingTask.promise;
}

/**
 * PDF情報を取得
 */
export async function getPDFInfo(pdf: pdfjsLib.PDFDocumentProxy): Promise<PDFInfo> {
  const metadata = await pdf.getMetadata();
  const pages: PDFPageInfo[] = [];

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const viewport = page.getViewport({ scale: 1 });
    pages.push({
      pageNumber: i,
      width: viewport.width,
      height: viewport.height
    });
  }

  return {
    numPages: pdf.numPages,
    title: (metadata.info as Record<string, unknown>)?.Title as string | undefined,
    author: (metadata.info as Record<string, unknown>)?.Author as string | undefined,
    pages
  };
}

/**
 * PDFページをCanvasにレンダリング
 */
export async function renderPageToCanvas(
  pdf: pdfjsLib.PDFDocumentProxy,
  pageNumber: number,
  canvas: HTMLCanvasElement,
  scale: number = 1.5
): Promise<void> {
  const page = await pdf.getPage(pageNumber);
  const viewport = page.getViewport({ scale });

  canvas.width = viewport.width;
  canvas.height = viewport.height;

  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas context not available');

  await page.render({
    canvasContext: context,
    viewport
  }).promise;
}

/**
 * PDFページからテキストを抽出
 */
export async function extractPageText(
  pdf: pdfjsLib.PDFDocumentProxy,
  pageNumber: number
): Promise<string> {
  const page = await pdf.getPage(pageNumber);
  const textContent = await page.getTextContent();
  
  return textContent.items
    .map(item => ('str' in item ? item.str : ''))
    .join(' ');
}

/**
 * PDF全体からテキストを抽出
 */
export async function extractAllText(
  pdf: pdfjsLib.PDFDocumentProxy
): Promise<string[]> {
  const texts: string[] = [];
  
  for (let i = 1; i <= pdf.numPages; i++) {
    texts.push(await extractPageText(pdf, i));
  }
  
  return texts;
}

/**
 * PDFページを画像として出力
 */
export async function pageToImage(
  pdf: pdfjsLib.PDFDocumentProxy,
  pageNumber: number,
  scale: number = 2,
  format: 'png' | 'jpeg' = 'png'
): Promise<Blob> {
  const canvas = document.createElement('canvas');
  await renderPageToCanvas(pdf, pageNumber, canvas, scale);
  
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      blob => blob ? resolve(blob) : reject(new Error('Failed to create blob')),
      `image/${format}`,
      format === 'jpeg' ? 0.95 : undefined
    );
  });
}
