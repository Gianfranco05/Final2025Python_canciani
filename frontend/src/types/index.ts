export enum DeliveryMethod {
    DRIVE_THRU = 1,
    ON_HAND = 2,
    HOME_DELIVERY = 3
}

export enum Status {
    PENDING = 1,
    IN_PROGRESS = 2,
    DELIVERED = 3,
    CANCELED = 4
}

export enum PaymentType {
    CASH = 1,
    CARD = 2,
    DEBIT = 3,
    CREDIT = 4,
    BANK_TRANSFER = 5
}

export interface BaseEntity {
  id_key: number;
  id?: number;
  created_at?: string;
  updated_at?: string;
}

export interface Category extends BaseEntity {
  name: string;
}

export interface Product extends BaseEntity {
  name: string;
  price: number;
  stock: number;
  category_id: number;
  category?: Category;
}

export interface Client extends BaseEntity {
  name: string;
  lastname: string;
  email: string;
  telephone?: string;
  addresses?: Address[];
}

export interface Address extends BaseEntity {
  street: string;
  number: string;
  city: string;
  client_id: number;
}

export interface Bill extends BaseEntity {
  bill_number: string;
  discount?: number;
  date: string;
  total: number;
  payment_type: PaymentType;
  client_id: number;
  client?: Client;
}

export interface Order extends BaseEntity {
  date: string;
  total: number;
  delivery_method: DeliveryMethod;
  status: Status;
  client_id: number;
  bill_id: number;
}

export interface Review extends BaseEntity {
  rating: number;
  comment?: string;
  product_id: number;
}

export interface OrderDetail extends BaseEntity {
  quantity: number;
  price?: number;
  order_id: number;
  product_id: number;
  product?: Product;
}
