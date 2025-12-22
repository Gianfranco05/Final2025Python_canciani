import { BaseService } from './base.service';
import type { Category, Product, Client, Address, Bill, Order, OrderDetail, Review } from '../types';

export const categoryService = new BaseService<Category>('/categories/');
export const productService = new BaseService<Product>('/products/');
export const clientService = new BaseService<Client>('/clients/');
export const addressService = new BaseService<Address>('/addresses/');
export const billService = new BaseService<Bill>('/bills/');
export const orderService = new BaseService<Order>('/orders/');
export const orderDetailService = new BaseService<OrderDetail>('/order_details/');
export const reviewService = new BaseService<Review>('/reviews/');
