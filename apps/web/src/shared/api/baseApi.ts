import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { env } from "@/shared/config/env";

/** The only RTK Query API. Features add endpoints with `injectEndpoints`. */
export const baseApi = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({ baseUrl: env.apiUrl }),
  tagTypes: ["Cart"],
  endpoints: () => ({}),
});
