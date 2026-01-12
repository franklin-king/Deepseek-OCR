import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { EditorState } from '@/types';

const initialState: EditorState = {
  content: '',
  originalContent: '',
  isModified: false,
  fontSize: 14,
  findText: '',
  replaceText: '',
  currentMatch: 0,
  totalMatches: 0,
};

const editorSlice = createSlice({
  name: 'editor',
  initialState,
  reducers: {
    setContent: (state, action: PayloadAction<string>) => {
      state.content = action.payload;
      state.isModified = state.content !== state.originalContent;
    },
    setOriginalContent: (state, action: PayloadAction<string>) => {
      state.originalContent = action.payload;
      state.isModified = state.content !== state.originalContent;
    },
    setFontSize: (state, action: PayloadAction<number>) => {
      state.fontSize = action.payload;
    },
    setFindText: (state, action: PayloadAction<string>) => {
      state.findText = action.payload;
      state.currentMatch = 0;
      state.totalMatches = 0;
    },
    setReplaceText: (state, action: PayloadAction<string>) => {
      state.replaceText = action.payload;
    },
    findMatches: (state) => {
      if (!state.findText) {
        state.totalMatches = 0;
        state.currentMatch = 0;
        return;
      }
      const matches = state.content.match(new RegExp(state.findText, 'gi')) || [];
      state.totalMatches = matches.length;
      state.currentMatch = state.totalMatches > 0 ? 1 : 0;
    },
    findNext: (state) => {
      if (state.totalMatches > 0) {
        state.currentMatch = state.currentMatch >= state.totalMatches ? 1 : state.currentMatch + 1;
      }
    },
    findPrevious: (state) => {
      if (state.totalMatches > 0) {
        state.currentMatch = state.currentMatch <= 1 ? state.totalMatches : state.currentMatch - 1;
      }
    },
    replaceCurrent: (state) => {
      if (state.findText && state.totalMatches > 0) {
        const regex = new RegExp(state.findText, 'gi');
        let matchIndex = 0;
        state.content = state.content.replace(regex, (match) => {
          matchIndex++;
          return matchIndex === state.currentMatch ? state.replaceText : match;
        });
        state.isModified = state.content !== state.originalContent;
        state.totalMatches = state.totalMatches - 1;
        if (state.currentMatch > state.totalMatches && state.totalMatches > 0) {
          state.currentMatch = 1;
        }
      }
    },
    replaceAll: (state) => {
      if (state.findText) {
        state.content = state.content.replace(new RegExp(state.findText, 'gi'), state.replaceText);
        state.isModified = state.content !== state.originalContent;
        state.totalMatches = 0;
        state.currentMatch = 0;
      }
    },
    clearFindReplace: (state) => {
      state.findText = '';
      state.replaceText = '';
      state.currentMatch = 0;
      state.totalMatches = 0;
    },
    resetEditor: (state) => {
      state.content = '';
      state.originalContent = '';
      state.isModified = false;
      state.findText = '';
      state.replaceText = '';
      state.currentMatch = 0;
      state.totalMatches = 0;
    },
  },
});

export const {
  setContent,
  setOriginalContent,
  setFontSize,
  setFindText,
  setReplaceText,
  findMatches,
  findNext,
  findPrevious,
  replaceCurrent,
  replaceAll,
  clearFindReplace,
  resetEditor,
} = editorSlice.actions;

export default editorSlice.reducer;