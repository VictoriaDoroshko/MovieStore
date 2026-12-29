import { combineReducers, configureStore } from "@reduxjs/toolkit";
import { cartUiReducer } from "../../features/cart";
import { baseApi } from "../../shared/api/baseApi";

const rootReducer = combineReducers({
  cartUi: cartUiReducer,
  [baseApi.reducerPath]: baseApi.reducer,
});

export const makeStore = () =>
  configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(baseApi.middleware),
  });
