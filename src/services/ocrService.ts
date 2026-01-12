import { createWorker, Worker, RecognizeResult } from 'tesseract.js';
import { OCRService as IOCRService, OCRResult, OCROptions, TextBlock, BoundingBox } from '@/types';

export class OCRService implements IOCRService {
  private worker: Worker | null = null;
  private isInitialized = false;

  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    try {
      this.worker = await createWorker();
      this.isInitialized = true;
    } catch (error) {
      console.error('Failed to initialize OCR worker:', error);
      throw new Error('OCR引擎初始化失败');
    }
  }

  async recognize(file: File, options: OCROptions): Promise<OCRResult> {
    if (!this.isInitialized) {
      await this.initialize();
    }

    if (!this.worker) {
      throw new Error('OCR引擎未初始化');
    }

    const startTime = Date.now();

    try {
      // Load language data
      const languages = Array.isArray(options.language) ? options.language.join('+') : options.language;
      await (this.worker as any).loadLanguage(languages);
      await (this.worker as any).initialize(languages);

      // Set OCR parameters
      await (this.worker as any).setParameters({
        tessedit_ocr_engine_mode: options.oem,
        tessedit_pageseg_mode: options.psm as any,
        tessedit_char_whitelist: options.whitelist || '',
        tessedit_char_blacklist: options.blacklist || '',
      });

      // Convert file to image data
      const imageData = await this.fileToImageData(file);

      // Perform OCR recognition
      const result = await (this.worker as any).recognize(imageData);

      const processingTime = Date.now() - startTime;

      return this.formatResult(result, processingTime);
    } catch (error) {
      console.error('OCR recognition failed:', error);
      throw new Error(`OCR识别失败: ${error instanceof Error ? error.message : '未知错误'}`);
    }
  }

  async recognizeBatch(files: File[], options: OCROptions): Promise<OCRResult[]> {
    const results: OCRResult[] = [];

    for (const file of files) {
      try {
        const result = await this.recognize(file, options);
        results.push(result);
      } catch (error) {
        console.error(`Failed to recognize file ${file.name}:`, error);
        results.push({
          text: '',
          confidence: 0,
          blocks: [],
          processingTime: 0,
        });
      }
    }

    return results;
  }

  async preprocessImage(file: File): Promise<string> {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          
          if (!ctx) {
            resolve(e.target?.result as string);
            return;
          }

          // Set canvas dimensions
          const maxSize = 2048;
          let { width, height } = img;
          
          if (width > maxSize || height > maxSize) {
            const ratio = Math.min(maxSize / width, maxSize / height);
            width *= ratio;
            height *= ratio;
          }

          canvas.width = width;
          canvas.height = height;

          // Apply preprocessing
          ctx.filter = 'contrast(1.2) brightness(1.1) grayscale(100%)';
          ctx.drawImage(img, 0, 0, width, height);

          // Convert to base64
          const processedImage = canvas.toDataURL('image/jpeg', 0.9);
          resolve(processedImage);
        };
        img.src = e.target?.result as string;
      };
      reader.readAsDataURL(file);
    });
  }

  private async fileToImageData(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        resolve(e.target?.result as string);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  private formatResult(result: RecognizeResult, processingTime: number): OCRResult {
    const blocksSource = result.data.blocks || [];
    const blocks: TextBlock[] = blocksSource.map((block) => ({
      text: block.text,
      confidence: block.confidence,
      boundingBox: {
        x: block.bbox.x0,
        y: block.bbox.y0,
        width: block.bbox.x1 - block.bbox.x0,
        height: block.bbox.y1 - block.bbox.y0,
      },
    }));

    return {
      text: result.data.text,
      confidence: result.data.confidence,
      blocks,
      processingTime,
    };
  }

  async terminate(): Promise<void> {
    if (this.worker) {
      await this.worker.terminate();
      this.worker = null;
      this.isInitialized = false;
    }
  }
}

// Export singleton instance
export const ocrService = new OCRService();
