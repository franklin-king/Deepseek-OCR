// OCR相关类型定义
export interface OCROptions {
  language: string[];
  oem?: number;
  psm?: number;
  whitelist?: string;
  blacklist?: string;
  engine?: 'tesseract' | 'deepseek';
  prompt?: string;
}

export interface OCRResult {
  text: string;
  confidence: number;
  blocks: TextBlock[];
  processingTime: number;
}

export interface TextBlock {
  text: string;
  confidence: number;
  boundingBox: BoundingBox;
}

export interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

// 文件相关类型定义
export interface OCRFile {
  id: string;
  name: string;
  path?: string;
  dataUrl?: string;
  type: 'image' | 'pdf';
  size: number;
  uploadTime: Date | number;
  file?: File;
  thumbnail?: string;
}

// 历史记录类型定义
export interface HistoryRecord {
  id: string;
  fileName: string;
  ocrResult: string;
  confidence: number;
  characterCount: number;
  processingTime: number;
  timestamp: number;
}

// 应用设置类型定义
export interface AppSettings {
  defaultLanguage: string[];
  outputFormat: 'text' | 'markdown' | 'html';
  autoSave: boolean;
  preprocessing: boolean;
  confidenceThreshold: number;
  theme: 'light' | 'dark';
  fontSize: number;
  oem: number;
  psm: number;
}

// 组件Props类型定义
export interface FileUploadProps {
  onFilesSelect: (files: File[]) => void;
  accept?: string;
  multiple?: boolean;
  maxSize?: number;
}

export interface TextEditorProps {
  content: string;
  onChange: (content: string) => void;
  readOnly?: boolean;
  placeholder?: string;
}

export interface OCRProgressProps {
  visible: boolean;
  percent: number;
  status: 'active' | 'success' | 'exception';
  text?: string;
}

// 状态管理类型定义
export interface RootState {
  files: FilesState;
  ocr: OCRState;
  editor: EditorState;
  settings: SettingsState;
  history: HistoryState;
}

export interface FilesState {
  files: OCRFile[];
  currentFile: OCRFile | null;
  loading: boolean;
  error: string | null;
}

export interface OCRState {
  isRecognizing: boolean;
  progress: number;
  result: OCRResult | null;
  error: string | null;
  options: OCROptions;
}

export interface EditorState {
  content: string;
  originalContent: string;
  isModified: boolean;
  fontSize: number;
  findText: string;
  replaceText: string;
  currentMatch: number;
  totalMatches: number;
}

export interface SettingsState extends AppSettings {
  loading: boolean;
  error: string | null;
  deepseekEndpoint?: string;
  deepseekPrompt?: string;
}

export interface HistoryState {
  records: HistoryRecord[];
  loading: boolean;
  error: string | null;
}

// 服务类型定义
export interface OCRService {
  recognize(file: File, options: OCROptions): Promise<OCRResult>;
  recognizeBatch(files: File[], options: OCROptions): Promise<OCRResult[]>;
  preprocessImage(file: File): Promise<string>;
}

export interface FileService {
  validateFile(file: File): Promise<FileValidationResult>;
  convertToImage(file: File): Promise<string[]>;
  extractTextFromPDF(file: File): Promise<string>;
  saveFile(content: string, fileName: string): Promise<void>;
  loadFile(file: File): Promise<string>;
}

export interface HistoryService {
  getAllRecords(): Promise<HistoryRecord[]>;
  addRecord(record: Omit<HistoryRecord, 'id' | 'timestamp'>): Promise<HistoryRecord>;
  deleteRecord(id: string): Promise<void>;
  clearAllRecords(): Promise<void>;
  searchRecords(query: string): Promise<HistoryRecord[]>;
  getRecordById(id: string): Promise<HistoryRecord | null>;
  exportRecords(format: 'json' | 'csv'): Promise<string>;
  importRecords(data: string, format: 'json' | 'csv'): Promise<number>;
}

// 工具函数类型定义
export interface FileValidator {
  validateFile(file: File): boolean;
  getFileType(file: File): 'image' | 'pdf' | 'unsupported';
  formatFileSize(bytes: number): string;
}

export interface FileValidationResult {
  isValid: boolean;
  error: string | null;
}

export interface TextProcessor {
  cleanText(text: string): string;
  formatText(text: string, format: 'text' | 'markdown' | 'html'): string;
  extractBlocks(text: string): TextBlock[];
}
