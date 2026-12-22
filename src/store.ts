import {
  configureStore,
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";
function read(key: string): number[] {
  try {
    const a = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(a)
      ? [...new Set<number>(a.filter(Number.isInteger))]
      : [];
  } catch {
    return [];
  }
}
const schedule = createSlice({
  name: "schedule",
  initialState: { ids: read("setlist-v1"), likes: read("likes-v1") },
  reducers: {
    setPlan(state, action: PayloadAction<number[]>) {
      state.ids = action.payload;
    },
    setHearts(state, action: PayloadAction<number[]>) {
      state.likes = action.payload;
    },
  },
});
export const { setPlan, setHearts } = schedule.actions;
export const store = configureStore({ reducer: schedule.reducer });
export type Schedule = ReturnType<typeof store.getState>;
