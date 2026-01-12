import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { FilesState, OCRFile } from '@/types';

const initialState: FilesState = {
  files: [],
  currentFile: null,
  loading: false,
  error: null,
};

const filesSlice = createSlice({
  name: 'files',
  initialState,
  reducers: {
    setFiles: (state, action: PayloadAction<OCRFile[]>) => {
      state.files = action.payload;
      state.error = null;
    },
    setCurrentFile: (state, action: PayloadAction<OCRFile | null>) => {
      state.currentFile = action.payload;
      state.error = null;
    },
    addFile: (state, action: PayloadAction<OCRFile>) => {
      const existingIndex = state.files.findIndex(file => file.id === action.payload.id);
      if (existingIndex === -1) {
        state.files.push(action.payload);
      } else {
        state.files[existingIndex] = action.payload;
      }
      if (!state.currentFile) {
        state.currentFile = action.payload;
      }
      state.error = null;
    },
    removeFile: (state, action: PayloadAction<string>) => {
      state.files = state.files.filter(file => file.id !== action.payload);
      if (state.currentFile?.id === action.payload) {
        state.currentFile = state.files[0] || null;
      }
      state.error = null;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
      state.loading = false;
    },
    clearFiles: (state) => {
      state.files = [];
      state.currentFile = null;
      state.error = null;
      state.loading = false;
    },
  },
});

export const {
  setFiles,
  setCurrentFile,
  addFile,
  removeFile,
  setLoading,
  setError,
  clearFiles,
} = filesSlice.actions;

export default filesSlice.reducer;