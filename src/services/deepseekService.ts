import { OCRResult, OCROptions } from '@/types';

async function fileToDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target?.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export async function deepseekRecognize(file: File, options: OCROptions, endpoint: string, prompt: string): Promise<OCRResult> {
  const start = Date.now();
  const dataUrl = await fileToDataURL(file);
  const imageBase64 = dataUrl.split(',')[1] || dataUrl;
  const body = {
    prompt: prompt || options.prompt || '<image>\nFree OCR.',
    image_base64: imageBase64,
    mode: 'image',
  };
  const res = await fetch(`${endpoint.replace(/\/$/, '')}/infer`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    throw new Error(`DeepSeek-OCR服务错误: ${res.status}`);
  }
  const json = await res.json();
  const rawText: string = json.text || json.result || '';
  const cleanedText = String(rawText)
    .split('\n')
    .filter((l) => !/\[Mock OCR\]/.test(l) && !/Prompt:/.test(l) && !/Mode:/.test(l) && !/Image bytes:/.test(l))
    .join('\n')
    .trim();
  const confidence: number = typeof json.confidence === 'number' ? json.confidence : 0.9;
  const processingTime = Date.now() - start;
  return { text: cleanedText || rawText, confidence, blocks: [], processingTime };
}
