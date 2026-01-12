import { FileValidationResult } from '@/types';

export async function validateFile(file: File): Promise<FileValidationResult> {
  const supportedFormats = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/gif',
    'image/bmp',
    'image/webp',
    'application/pdf',
  ];

  const maxFileSize = 50 * 1024 * 1024; // 50MB

  try {
    // Check file type
    if (!supportedFormats.includes(file.type)) {
      return {
        isValid: false,
        error: `不支持的文件格式。支持的格式: ${getSupportedFormatsText()}`,
      };
    }

    // Check file size
    if (file.size > maxFileSize) {
      return {
        isValid: false,
        error: `文件过大。最大支持 ${maxFileSize / 1024 / 1024}MB`,
      };
    }

    // Check if file is readable
    try {
      await readFile(file);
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

function readFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      resolve(e.target?.result as string);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function getSupportedFormatsText(): string {
  const formatMap: Record<string, string> = {
    'image/jpeg': 'JPG',
    'image/jpg': 'JPG',
    'image/png': 'PNG',
    'image/gif': 'GIF',
    'image/bmp': 'BMP',
    'image/webp': 'WebP',
    'application/pdf': 'PDF',
  };

  const supportedFormats = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/gif',
    'image/bmp',
    'image/webp',
    'application/pdf',
  ];

  return supportedFormats.map(format => formatMap[format] || format).join(', ');
}