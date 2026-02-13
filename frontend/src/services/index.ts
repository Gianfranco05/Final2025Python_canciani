import api from './api';
import type { Product, Category, Client, Order, Bill, Address, Review, HealthCheck, OrderDetail } from '../types';

export const productService = {
  getAll: (skip = 0, limit = 100) => api.get<Product[]>(`/products?skip=${skip}&limit=${limit}`),
  getById: (id: number) => api.get<Product>(`/products/${id}`),
  create: (data: Omit<Product, 'id_key'>) => api.post<Product>('/products', data),
  update: (id: number, data: Partial<Omit<Product, 'id_key'>>) => api.put<Product>(`/products/${id}`, data),
  delete: (id: number) => api.delete(`/products/${id}`),
};

export const categoryService = {
  getAll: () => api.get<Category[]>('/categories'),
  getById: (id: number) => api.get<Category>(`/categories/${id}`),
  create: (data: Omit<Category, 'id_key'>) => api.post<Category>('/categories', data),
  update: (id: number, data: Partial<Omit<Category, 'id_key'>>) => api.put<Category>(`/categories/${id}`, data),
  delete: (id: number) => api.delete(`/categories/${id}`),
};

export const clientService = {
  getAll: (skip = 0, limit = 100) => api.get<Client[]>(`/clients?skip=${skip}&limit=${limit}`),
  getById: (id: number) => api.get<Client>(`/clients/${id}`),
  create: (data: Omit<Client, 'id_key'>) => api.post<Client>('/clients', data),
  update: (id: number, data: Partial<Omit<Client, 'id_key'>>) => api.put<Client>(`/clients/${id}`, data),
  delete: (id: number) => api.delete(`/clients/${id}`),
};

export const orderService = {
  getAll: (skip = 0, limit = 100) => api.get<Order[]>(`/orders?skip=${skip}&limit=${limit}`),
  getById: (id: number) => api.get<Order>(`/orders/${id}`),
  create: (data: Omit<Order, 'id_key'>) => api.post<Order>('/orders', data),
  update: (id: number, data: Partial<Omit<Order, 'id_key'>>) => api.put<Order>(`/orders/${id}`, data),
  delete: (id: number) => api.delete(`/orders/${id}`),
};

export const billService = {
  getAll: () => api.get<Bill[]>('/bills'),
  getById: (id: number) => api.get<Bill>(`/bills/${id}`),
  create: (data: Omit<Bill, 'id_key'>) => api.post<Bill>('/bills', data),
  update: (id: number, data: Partial<Omit<Bill, 'id_key'>>) => api.put<Bill>(`/bills/${id}`, data),
  delete: (id: number) => api.delete(`/bills/${id}`),
};

export const addressService = {
  getAll: () => api.get<Address[]>('/addresses'),
  getById: (id: number) => api.get<Address>(`/addresses/${id}`),
  create: (data: Omit<Address, 'id_key'>) => api.post<Address>('/addresses', data),
  update: (id: number, data: Partial<Omit<Address, 'id_key'>>) => api.put<Address>(`/addresses/${id}`, data),
  delete: (id: number) => api.delete(`/addresses/${id}`),
};

export const reviewService = {
  getAll: () => api.get<Review[]>('/reviews'),
  getById: (id: number) => api.get<Review>(`/reviews/${id}`),
  create: (data: Omit<Review, 'id_key'>) => api.post<Review>('/reviews', data),
  update: (id: number, data: Partial<Omit<Review, 'id_key'>>) => api.put<Review>(`/reviews/${id}`, data),
  delete: (id: number) => api.delete(`/reviews/${id}`),
};

export const orderDetailService = {
    create: (data: Omit<OrderDetail, 'id_key'>) => api.post<OrderDetail>('/order_details', data),
}

export const healthService = {
  check: () => api.get<HealthCheck>('/health_check'),
};
