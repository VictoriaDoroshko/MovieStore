import type { ThunkDispatch, UnknownAction } from "@reduxjs/toolkit";
import { useDispatch, useSelector } from "react-redux";

/**
 * `shared` cannot import RootState: the store in `app` knows the features.
 * So each feature types the part of the state that its selectors read.
 */
export const useAppDispatch =
  useDispatch.withTypes<ThunkDispatch<unknown, unknown, UnknownAction>>();
export const useAppSelector = useSelector;
