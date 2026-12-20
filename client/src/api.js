import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  timeout: 10000
});

export const getIncidents = (params = {}) => api.get("/incidents", { params }).then(r => r.data);
export const getStats = () => api.get("/incidents/stats").then(r => r.data);
export const createIncident = (payload) => api.post("/incidents", payload).then(r => r.data);
export const updateStatus = (id, payload) => api.patch(`/incidents/${id}/status`, payload).then(r => r.data);
export const addActivity = (id, payload) => api.post(`/incidents/${id}/activities`, payload).then(r => r.data);
export const deleteIncident = (id) => api.delete(`/incidents/${id}`).then(r => r.data);
export function errorMessage(error) {
  return error.response?.data?.errors?.map(e => e.msg).join(", ")
    || error.response?.data?.message || error.message || "Something went wrong";
}
