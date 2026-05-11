// src/lib/api.ts — Typed API client
import axios from 'axios';

const BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export const api = axios.create({
  baseURL: BASE,
  headers: { 'Content-Type': 'application/json' },
});

// ── PRODUCTS ──────────────────────────────────────────
export const getProducts = (params?: Record<string, string>) =>
  api.get('/api/products', { params }).then(r => r.data);

export const createProduct = (data: Record<string, unknown>) =>
  api.post('/api/products', data).then(r => r.data);

export const updateProduct = (id: string, data: Record<string, unknown>) =>
  api.patch(`/api/products/${id}`, data).then(r => r.data);

export const updateStock = (id: string, payload: { adjustment?: number; set?: number }) =>
  api.patch(`/api/products/${id}/stock`, payload).then(r => r.data);

export const deleteProduct = (id: string) =>
  api.delete(`/api/products/${id}`).then(r => r.data);

// ── ORDERS ────────────────────────────────────────────
export const getOrders = (params?: Record<string, string>) =>
  api.get('/api/orders', { params }).then(r => r.data);

export const getOrder = (id: string) =>
  api.get(`/api/orders/${id}`).then(r => r.data);

export const createOrder = (data: Record<string, unknown>) =>
  api.post('/api/orders', data).then(r => r.data);

export const updateOrderStatus = (id: string, status: string) =>
  api.patch(`/api/orders/${id}/status`, { status }).then(r => r.data);

// ── CUSTOMERS ─────────────────────────────────────────
export const getCustomers = (params?: Record<string, string>) =>
  api.get('/api/customers', { params }).then(r => r.data);

export const getCustomer = (id: string) =>
  api.get(`/api/customers/${id}`).then(r => r.data);

// ── ANALYTICS ─────────────────────────────────────────
export const getAnalyticsSummary = () =>
  api.get('/api/analytics/summary').then(r => r.data);

export const getHourlyOrders = () =>
  api.get('/api/analytics/hourly').then(r => r.data);

export const getTrends = () =>
  api.get('/api/analytics/trends').then(r => r.data);

export const getAIInsights = () =>
  api.get('/api/analytics/insights').then(r => r.data);

// ── BROADCASTS ────────────────────────────────────────
export const getBroadcasts = () =>
  api.get('/api/broadcasts').then(r => r.data);

export const createBroadcast = (data: Record<string, unknown>) =>
  api.post('/api/broadcasts', data).then(r => r.data);

export const generateMessage = (data: Record<string, unknown>) =>
  api.post('/api/broadcasts/generate', data).then(r => r.data);
