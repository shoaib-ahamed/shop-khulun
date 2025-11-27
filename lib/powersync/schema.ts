import { column, Schema, Table } from '@powersync/web';

export const products = new Table({
  tenant_id: column.text,
  name: column.text,
  description: column.text,
  price: column.real,
  stock: column.integer,
  updated_at: column.text
});

export const orders = new Table({
  tenant_id: column.text,
  customer_id: column.text,
  total: column.real,
  status: column.text,
  created_at: column.text,
  updated_at: column.text
});

export const order_items = new Table({
  order_id: column.text,
  product_id: column.text,
  quantity: column.integer,
  price: column.real
});

export const customers = new Table({
  tenant_id: column.text,
  name: column.text,
  email: column.text,
  phone: column.text,
  updated_at: column.text
});

export const analytics_daily = new Table({
  date: column.text,
  tenant_id: column.text,
  total_sales: column.real,
  total_orders: column.integer,
  updated_at: column.text
});

export const schema = new Schema({
  products,
  orders,
  order_items,
  customers,
  analytics_daily
});

export type Database = (typeof schema)['types'];
