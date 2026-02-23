import axios from 'axios';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

// Dashboard
export const getDashboardStats = () => axios.get(`${API}/dashboard/stats`);

// Clients
export const getClients = (search = '') => 
  axios.get(`${API}/clients`, { params: { search: search || undefined } });
export const getClient = (id) => axios.get(`${API}/clients/${id}`);
export const createClient = (data) => axios.post(`${API}/clients`, data);
export const updateClient = (id, data) => axios.put(`${API}/clients/${id}`, data);
export const deleteClient = (id) => axios.delete(`${API}/clients/${id}`);

// Repairs
export const getRepairs = (params = {}) => axios.get(`${API}/repairs`, { params });
export const getRepair = (id) => axios.get(`${API}/repairs/${id}`);
export const createRepair = (data) => axios.post(`${API}/repairs`, data);
export const updateRepair = (id, data) => axios.put(`${API}/repairs/${id}`, data);
export const updateRepairStatus = (id, status) => axios.patch(`${API}/repairs/${id}/status`, { status });
export const deleteRepair = (id) => axios.delete(`${API}/repairs/${id}`);
