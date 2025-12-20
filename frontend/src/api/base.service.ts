import api from './axios';
import type { BaseEntity } from '../types';

export class BaseService<T extends BaseEntity> {
  protected endpoint: string;

  constructor(endpoint: string) {
    this.endpoint = endpoint;
  }

  getAll = async (skip = 0, limit = 100) => {
    const response = await api.get<T[]>(this.endpoint, { params: { skip, limit } });
    return response.data;
  };

  getOne = async (id: number) => {
    const response = await api.get<T>(`${this.endpoint}/${id}`);
    return response.data;
  };

  create = async (data: Partial<T>) => {
    const response = await api.post<T>(this.endpoint, data);
    return response.data;
  };

  update = async (id: number, data: Partial<T>) => {
    const response = await api.put<T>(`${this.endpoint}/${id}`, data);
    return response.data;
  };

  delete = async (id: number) => {
    await api.delete(`${this.endpoint}/${id}`);
  };
}
