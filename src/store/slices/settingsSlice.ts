import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { SettingsState } from '@/types';

const initialState: SettingsState = {
  defaultLanguage: ['chi_sim', 'eng'],
  outputFormat: 'text',
  autoSave: true,
  preprocessing: true,
  confidenceThreshold: 80,
  theme: 'light',
  fontSize: 14,
  oem: 1,
  psm: 3,
  loading: false,
  error: null,
  deepseekEndpoint: process.env.REACT_APP_DEEPSEEK_ENDPOINT || '',
  deepseekPrompt: '<image>\nFree OCR.',
};

const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    setDefaultLanguage: (state, action: PayloadAction<string[]>) => {
      state.defaultLanguage = action.payload;
    },
    setOutputFormat: (state, action: PayloadAction<'text' | 'markdown' | 'html'>) => {
      state.outputFormat = action.payload;
    },
    setAutoSave: (state, action: PayloadAction<boolean>) => {
      state.autoSave = action.payload;
    },
    setPreprocessing: (state, action: PayloadAction<boolean>) => {
      state.preprocessing = action.payload;
    },
    setConfidenceThreshold: (state, action: PayloadAction<number>) => {
      state.confidenceThreshold = action.payload;
    },
    setTheme: (state, action: PayloadAction<'light' | 'dark'>) => {
      state.theme = action.payload;
    },
    setFontSize: (state, action: PayloadAction<number>) => {
      state.fontSize = action.payload;
    },
    setOEM: (state, action: PayloadAction<number>) => {
      state.oem = action.payload;
    },
    setPSM: (state, action: PayloadAction<number>) => {
      state.psm = action.payload;
    },
    setDeepseekEndpoint: (state, action: PayloadAction<string>) => {
      state.deepseekEndpoint = action.payload;
    },
    setDeepseekPrompt: (state, action: PayloadAction<string>) => {
      state.deepseekPrompt = action.payload;
    },
    updateSettings: (state, action: PayloadAction<Partial<SettingsState>>) => {
      return { ...state, ...action.payload };
    },
    resetSettings: () => initialState,
  },
});

export const {
  setDefaultLanguage,
  setOutputFormat,
  setAutoSave,
  setPreprocessing,
  setConfidenceThreshold,
  setTheme,
  setFontSize,
  setOEM,
  setPSM,
  updateSettings,
  resetSettings,
} = settingsSlice.actions;

export default settingsSlice.reducer;