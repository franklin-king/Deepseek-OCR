import { FileService as IFileService, OCRFile, FileValidationResult } from '@/types';

export class FileService implements IFileService {
  private supportedFormats = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/gif',
    'image/bmp',
    'image/webp',
    'application/pdf',
  ];

  private maxFileSize = 50 * 1024 * 1024; // 50MB

  async validateFile(file: File): Promise<FileValidationResult> {
    try {
      // Check file type
      if (!this.supportedFormats.includes(file.type)) {
        return {
          isValid: false,
          error: `不支持的文件格式。支持的格式: ${this.getSupportedFormatsText()}`,
        };
      }

      // Check file size
      if (file.size > this.maxFileSize) {
        return {
          isValid: false,
          error: `文件过大。最大支持 ${this.maxFileSize / 1024 / 1024}MB`,
        };
      }

      // Check if file is readable
      try {
        await this.readFile(file);
      } catch (error) {
        return {
          isValid: false,
          error: '文件无法读取，可能已损坏',
        };
      }

      return {
        isValid: true,
        error: null,
      };
    } catch (error) {
      console.error('File validation error:', error);
      return {
        isValid: false,
        error: '文件验证失败',
      };
    }
  }

  async convertToImage(file: File): Promise<string[]> {
    if (file.type === 'application/pdf') {
      return this.convertPDFToImages(file);
    } else {
      return [await this.fileToDataURL(file)];
    }
  }

  async extractTextFromPDF(file: File): Promise<string> {
    // This is a simplified implementation
    // In a real application, you would use a proper PDF parsing library
    try {
      const images = await this.convertPDFToImages(file);
      return `PDF文件包含 ${images.length} 页`;
    } catch (error) {
      console.error('PDF text extraction error:', error);
      return '';
    }
  }

  getSupportedFormats(): string[] {
    return [...this.supportedFormats];
  }

  private async readFile(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        resolve(e.target?.result as string);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  private async fileToDataURL(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        resolve(e.target?.result as string);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  private async convertPDFToImages(file: File): Promise<string[]> {
    // This is a placeholder implementation
    // In a real application, you would use a proper PDF to image conversion library
    // like pdf.js or similar
    return new Promise((resolve) => {
      // Simulate PDF conversion
      setTimeout(() => {
        resolve([URL.createObjectURL(file)]);
      }, 1000);
    });
  }

  private getSupportedFormatsText(): string {
    const formatMap: Record<string, string> = {
      'image/jpeg': 'JPG',
      'image/jpg': 'JPG',
      'image/png': 'PNG',
      'image/gif': 'GIF',
      'image/bmp': 'BMP',
      'image/webp': 'WebP',
      'application/pdf': 'PDF',
    };

    return this.supportedFormats.map(format => formatMap[format] || format).join(', ');
  }

  async saveFile(content: string, fileName: string): Promise<void> {
    try {
      const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Save file error:', error);
      throw new Error('保存文件失败');
    }
  }

  async loadFile(file: File): Promise<string> {
    try {
      const validation = await this.validateFile(file);
      if (!validation.isValid) {
        throw new Error(validation.error || '文件验证失败');
      }

      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
          resolve(e.target?.result as string);
        };
        reader.onerror = reject;
        reader.readAsText(file);
      });
    } catch (error) {
      console.error('Load file error:', error);
      throw new Error(`加载文件失败: ${error instanceof Error ? error.message : '未知错误'}`);
    }
  }
}

// Export singleton instance
export const fileService = new FileService();