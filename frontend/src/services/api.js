import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api",
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("stayhaus_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("stayhaus_token");
      localStorage.removeItem("stayhaus_user");
      window.dispatchEvent(new Event("stayhaus:unauthorized"));
    }
    return Promise.reject(error);
  },
);

export const adminAPI = {
  getStats: () => api.get("/admin/stats"),
  getHouses: (params = {}) => api.get("/admin/houses", { params }),
  createHouse: (data) => api.post("/admin/houses", data),
  updateHouse: (id, data) => api.put(`/admin/houses/${id}`, data),
  deleteHouse: (id) => api.delete(`/admin/houses/${id}`),
  getBookings: (params = {}) => api.get("/admin/bookings", { params }),
  createBooking: (data) => api.post("/admin/bookings", data),
  cancelBooking: (id) => api.patch(`/admin/bookings/${id}/cancel`),
  deleteBooking: (id) => api.delete(`/admin/bookings/${id}`),
};

export default api;
