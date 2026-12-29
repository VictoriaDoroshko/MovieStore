import { createSlice } from "@reduxjs/toolkit";

export interface CartUiState {
  isDrawerOpen: boolean;
}

const initialState: CartUiState = { isDrawerOpen: false };

/** Interface state only: the cart itself comes from the server. */
const cartUiSlice = createSlice({
  name: "cartUi",
  initialState,
  reducers: {
    openDrawer(state) {
      state.isDrawerOpen = true;
    },
    closeDrawer(state) {
      state.isDrawerOpen = false;
    },
  },
});

export const { openDrawer, closeDrawer } = cartUiSlice.actions;
export const cartUiReducer = cartUiSlice.reducer;
