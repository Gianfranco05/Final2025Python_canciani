export interface BaseEntity {
  id_key: number;
}

export interface Client extends BaseEntity {
  name: string;
  lastname: string;
  email: string;
  telephone?: string;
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

export const DeliveryMethod = {
  DRIVE_THRU: 1,
  ON_HAND: 2,
  HOME_DELIVERY: 3,
} as const;
export type DeliveryMethod = typeof DeliveryMethod[keyof typeof DeliveryMethod];

export const OrderStatus = {
  PENDING: 1,
  IN_PROGRESS: 2,
  DELIVERED: 3,
  CANCELED: 4,
} as const;
export type OrderStatus = typeof OrderStatus[keyof typeof OrderStatus];

export interface Order extends BaseEntity {
  date: string;
  total: number;
  delivery_method: DeliveryMethod;
  status: OrderStatus;
  client_id: number;
  bill_id: number;
  client?: Client;
  bill?: Bill;
}

export interface OrderDetail extends BaseEntity {
  quantity: number;
  price: number;
  order_id: number;
  product_id: number;
  product?: Product;
}

export const PaymentType = {
  CASH: "cash",
  CARD: "card",
} as const;
export type PaymentType = typeof PaymentType[keyof typeof PaymentType];

export interface Bill extends BaseEntity {
  bill_number: string;
  discount: number;
  date: string;
  total: number;
  payment_type: PaymentType;
}

export interface Address extends BaseEntity {
  street: string;
  number?: string;
  city: string;
  client_id: number;
}

export interface Review extends BaseEntity {
  rating: number;
  comment?: string;
  product_id: number;
}

export interface HealthCheck {
  status: string;
  timestamp: string;
  checks: {
    database: { status: string; latency_ms?: number };
    redis: { status: string };
    db_pool: any;
  };
}
