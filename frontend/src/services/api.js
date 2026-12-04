import axios from "axios";
import { clearCredentials, updateTokens } from "../redux/authSlice";
import { setCartOwner } from "../redux/cartSlice";
import { clearOrders } from "../redux/orderSlice";
import { store } from "../redux/store";

const configuredBaseURL = import.meta.env.VITE_API_BASE_URL
  ?.trim()
  .replace(/\/+$/, "");
const apiBaseURL = configuredBaseURL
  ? configuredBaseURL.endsWith("/api")
    ? configuredBaseURL
    : `${configuredBaseURL}/api`
  : null;
const baseURL = apiBaseURL || "http://127.0.0.1:8000/api";
const api = axios.create({ baseURL });
const pendingGetRequests = new Map();
let refreshRequest;

const axiosGet = api.get.bind(api);
api.get = (url, config = {}) => {
  const authorization =
    config.headers?.Authorization || store.getState().auth.access || "";
  const requestKey = `${api.getUri({
    url,
    params: config.params,
  })}|${authorization}`;
  const pendingRequest = pendingGetRequests.get(requestKey);

  if (pendingRequest) {
    return pendingRequest;
  }

  const request = axiosGet(url, config).finally(() => {
    pendingGetRequests.delete(requestKey);
  });
  pendingGetRequests.set(requestKey, request);
  return request;
};

api.interceptors.request.use((config) => {
  const access = store.getState().auth.access;
  if (access) {
    config.headers.Authorization = `Bearer ${access}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const isRefreshRequest = originalRequest?.url?.includes("/auth/refresh/");

    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      isRefreshRequest
    ) {
      return Promise.reject(error);
    }

    const { refresh } = store.getState().auth;
    if (!refresh) {
      store.dispatch(setCartOwner(null));
      store.dispatch(clearCredentials());
      store.dispatch(clearOrders());
      return Promise.reject(error);
    }

    originalRequest._retry = true;
    try {
      refreshRequest ??= axios
        .post(`${baseURL}/auth/refresh/`, { refresh })
        .finally(() => {
          refreshRequest = null;
        });
      const { data } = await refreshRequest;
      store.dispatch(updateTokens(data));
      if (originalRequest.url?.includes("/auth/logout/")) {
        originalRequest.data = { refresh: data.refresh || refresh };
      }
      originalRequest.headers.Authorization = `Bearer ${data.access}`;
      return api(originalRequest);
    } catch (refreshError) {
      store.dispatch(setCartOwner(null));
      store.dispatch(clearCredentials());
      store.dispatch(clearOrders());
      return Promise.reject(refreshError);
    }
  }
);

export default api;