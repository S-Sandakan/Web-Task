import axios from 'axios';

const API_BASE = 'http://localhost:5119/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ── Clients ──
export const getClients = () => api.get('/clients');
export const getClientById = (id) => api.get(`/clients/${id}`);

// ── Items ──
export const getItems = () => api.get('/items');

// ── Sales Orders ──
export const getSalesOrders = () => api.get('/salesorders');
export const getSalesOrderById = (id) => api.get(`/salesorders/${id}`);
export const createSalesOrder = (data) => api.post('/salesorders', data);
export const updateSalesOrder = (id, data) => api.put(`/salesorders/${id}`, data);

export default api;
