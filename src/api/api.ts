import type { BaseQueryFn } from '@reduxjs/toolkit/query';
import axios, { AxiosError, type AxiosRequestConfig } from 'axios';

const SECRET_KEY = import.meta.env.VITE_SECRET_KEY as string

export const api = axios.create({
  baseURL: 'http://localhost:3000',
  timeout: 8000,
  headers: { 
    'Content-Type': 'application/json',
    apikey: SECRET_KEY,
   },
});

type AxiosBaseQueryArgs = {
  url: string;
  method: AxiosRequestConfig['method'];
  data?: unknown;
};

export const axiosBaseQuery = (): BaseQueryFn<AxiosBaseQueryArgs, unknown, unknown> =>
  async ({ url, method, data }) => {
    try {
      const result = await api({ url, method, data });
      return { data: result.data };
    } catch (error: unknown) {
      const err = error as AxiosError<unknown>;
      return {
        error: {
          status: err.response?.status,
          data: err.response?.data ?? err.message,
        },
      };
    }
  };

// // Request interceptor — could inject auth token later
// api.interceptors.request.use(
//   (config) => {
//     // TODO: Inject Redux auth token here once Redux is added
//     // const token = store.getState().auth.token;
//     // if (token) config.headers.Authorization = `Bearer ${token}`;
//     return config;
//   },
//   (error) => Promise.reject(error)
// );

// // Response interceptor — normalize errors
// api.interceptors.response.use(
//   (response) => response,
//   (error: unknown) => {
  
//     const msg = axios.isAxiosError(error)
//       ? (error.response?.data ?? error.response?.data)
//       : 'An unexpected error occurred';
//     // return Promise.reject(new Error({msg:msg}));
//     return Promise.reject({error: msg});
//   }
// );
