import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { HistoryState, HistoryRecord } from '@/types';

const initialState: HistoryState = {
  records: [],
  loading: false,
  error: null,
};

const historySlice = createSlice({
  name: 'history',
  initialState,
  reducers: {
    setHistoryRecords: (state, action: PayloadAction<HistoryRecord[]>) => {
      state.records = action.payload;
      state.error = null;
    },
    addHistoryRecord: (state, action: PayloadAction<HistoryRecord>) => {
      state.records.unshift(action.payload);
      state.error = null;
    },
    removeHistoryRecord: (state, action: PayloadAction<string>) => {
      state.records = state.records.filter(record => record.id !== action.payload);
      state.error = null;
    },
    clearHistory: (state) => {
      state.records = [];
      state.error = null;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
      state.loading = false;
    },
  },
});

export const {
  setHistoryRecords,
  addHistoryRecord,
  removeHistoryRecord,
  clearHistory,
  setLoading,
  setError,
} = historySlice.actions;

export default historySlice.reducer;
