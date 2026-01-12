import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { OCRState, OCRResult, OCROptions } from '@/types';

const initialState: OCRState = {
  isRecognizing: false,
  progress: 0,
  result: null,
  error: null,
  options: {
    language: ['chi_sim', 'eng'],
    oem: 1,
    psm: 3,
    engine: 'tesseract',
    prompt: 'Free OCR.',
  },
};

const ocrSlice = createSlice({
  name: 'ocr',
  initialState,
  reducers: {
    startRecognition: (state) => {
      state.isRecognizing = true;
      state.progress = 0;
      state.error = null;
    },
    setProgress: (state, action: PayloadAction<number>) => {
      state.progress = action.payload;
    },
    setResult: (state, action: PayloadAction<OCRResult>) => {
      state.result = action.payload;
      state.isRecognizing = false;
      state.progress = 100;
      state.error = null;
    },
    setError: (state, action: PayloadAction<string>) => {
      state.error = action.payload;
      state.isRecognizing = false;
      state.progress = 0;
    },
    stopRecognition: (state) => {
      state.isRecognizing = false;
      state.progress = 0;
      state.error = null;
    },
    setOptions: (state, action: PayloadAction<Partial<OCROptions>>) => {
      state.options = { ...state.options, ...action.payload };
    },
    clearResult: (state) => {
      state.result = null;
      state.error = null;
      state.progress = 0;
    },
  },
});

export const {
  startRecognition,
  setProgress,
  setResult,
  setError,
  stopRecognition,
  setOptions,
  clearResult,
} = ocrSlice.actions;

export default ocrSlice.reducer;