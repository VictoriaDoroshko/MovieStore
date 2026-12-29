import type { CartUiState } from "./cartUiSlice";

export const selectIsCartDrawerOpen = (state: { cartUi: CartUiState }) =>
  state.cartUi.isDrawerOpen;
