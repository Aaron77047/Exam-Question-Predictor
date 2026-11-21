import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB per file
const MAX_PARSE_CACHE_ENTRIES = 25;

const parseCache = new Map<string, string>();
let pdfJsPromise: Promise<typeof import('pdfjs-dist')> | null = null;
let mammothPromise: Promise<typeof import('mammoth')> | null = null;

function getFileExtension(filename: string): string {
  return filename.slice(((filename.lastIndexOf('.') - 1) >>> 0) + 2).toLowerCase();
}

export function getFileCacheKey(file: File): string {
  return `${file.name}:${file.size}:${file.lastModified}:${file.type}`;
}

export function getCachedFileContent(file: File): string | undefined {
  return parseCache.get(getFileCacheKey(file));
}

export function clearFileParseCache(): void {
  parseCache.clear();
}

function setCachedContent(key: string, content: string): void {
  if (parseCache.has(key)) {
    parseCache.delete(key);
  } else if (parseCache.size >= MAX_PARSE_CACHE_ENTRIES) {
    const oldestKey = parseCache.keys().next().value;
    if (oldestKey !== undefined) {
      parseCache.delete(oldestKey);
    }
  }
  parseCache.set(key, content);
}

async function getPdfJs() {
  if (!pdfJsPromise) {
    pdfJsPromise = import('pdfjs-dist').then((mod) => {
      mod.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;
      return mod;
    });
  }
  return pdfJsPromise;
}

async function getMammoth() {
  if (!mammothPromise) {
    mammothPromise = import('mammoth');
  }
  return mammothPromise;
}

export const readFileContent = async (file: File): Promise<string> => {
  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error(`File "${file.name}" exceeds the 10 MB size limit.`);
  }

  const cacheKey = getFileCacheKey(file);
  const cached = parseCache.get(cacheKey);
  if (cached !== undefined) {
    return cached;
  }

  const extension = getFileExtension(file.name);

  if (extension === 'pdf') {
    try {
      const [pdfjsLib, arrayBuffer] = await Promise.all([
        getPdfJs(),
        file.arrayBuffer(),
      ]);
      const pdf = await pdfjsLib.getDocument(new Uint8Array(arrayBuffer)).promise;
      const textContents = await Promise.all(
        Array.from({ length: pdf.numPages }, (_, i) => i + 1).map(async (pageNumber) => {
          const page = await pdf.getPage(pageNumber);
          const textContent = await page.getTextContent();
          return textContent.items
            .map((item) => ('str' in item ? item.str : ''))
            .join(' ');
        })
      );
      const joined = textContents.join('\n\n');
      setCachedContent(cacheKey, joined);
      return joined;
    } catch (error) {
      console.error(`Error parsing PDF file ${file.name}:`, error);
      throw new Error('Failed to parse PDF (check if encrypted or corrupted)');
    }
  }

  if (extension === 'docx') {
    try {
      const [mammothMod, arrayBuffer] = await Promise.all([
        getMammoth(),
        file.arrayBuffer(),
      ]);
      const mammoth =
        (mammothMod as unknown as { default?: typeof mammothMod }).default ??
        mammothMod;
      const result = await mammoth.extractRawText({ arrayBuffer });
      setCachedContent(cacheKey, result.value);
      return result.value;
    } catch (error) {
      console.error(`Error parsing DOCX file ${file.name}:`, error);
      throw new Error('Failed to parse DOCX (check if encrypted or corrupted)');
    }
  }

  if (extension === 'txt' || extension === 'md') {
    try {
      const text = await file.text();
      setCachedContent(cacheKey, text);
      return text;
    } catch {
      throw new Error(`Failed to read text file: ${file.name}`);
    }
  }

  throw new Error(`Unsupported file type: .${extension || 'unknown'}`);
};
