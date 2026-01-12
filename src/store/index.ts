import { configureStore } from '@reduxjs/toolkit';
import filesSlice from './slices/filesSlice';
import ocrSlice from './slices/ocrSlice';
import editorSlice from './slices/editorSlice';
import settingsSlice from './slices/settingsSlice';
import historySlice from './slices/historySlice';

export const store = configureStore({
  reducer: {
    files: filesSlice,
    ocr: ocrSlice,
    editor: editorSlice,
    settings: settingsSlice,
    history: historySlice,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['files/setCurrentFile', 'files/setFiles'],
        ignoredPaths: ['files.currentFile', 'files.files'],
      },
    }),
});

export type RootState = ReturnType<typeof store.getState>
