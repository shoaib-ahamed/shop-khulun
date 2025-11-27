// =====================================================
// ZOD VALIDATION SCHEMAS
// Runtime validation for API inputs
// =====================================================

import { z } from 'zod';

// =====================================================
// COMMON SCHEMAS
// =====================================================

// UUID schema
export const uuidSchema = z.string().uuid('Invalid UUID format');

// Pagination schema
export const paginationSchema = z.object({
  page: z.number().min(1).default(1),
  limit: z.number().min(1).max(100).default(10),
});

// Search schema
export const searchSchema = z.object({
  search: z.string().max(255).optional(),
});

// Sort schema
export const sortSchema = z.object({
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

// Combined query schema
export const querySchema = paginationSchema.merge(searchSchema).merge(sortSchema);

// =====================================================
// CUSTOMER SCHEMAS
// =====================================================

export const createCustomerSchema = z.object({
  name: z.string().min(1, 'Name is required').max(255),
  phone: z.string().min(1, 'Phone is required').max(20),
  email: z.string().email('Invalid email').optional().or(z.literal('')),
  address: z.string().max(500).optional(),
  city: z.string().max(100).optional(),
  state: z.string().max(100).optional(),
  postal_code: z.string().max(20).optional(),
  country: z.string().max(100).default('Bangladesh'),
  date_of_birth: z.string().date().optional(),
  gender: z.enum(['male', 'female', 'other']).optional(),
  customer_group: z.string().max(50).optional(),
  notes: z.string().max(1000).optional(),
  tags: z.array(z.string()).optional(),
});

export const updateCustomerSchema = createCustomerSchema.partial();

export type CreateCustomerInput = z.infer<typeof createCustomerSchema>;
export type UpdateCustomerInput = z.infer<typeof updateCustomerSchema>;

// =====================================================
// PRODUCT SCHEMAS
// =====================================================

export const createProductSchema = z.object({
  name_en: z.string().min(1, 'Name is required').max(255),
  name_bn: z.string().max(255).optional(),
  description_en: z.string().max(2000).optional(),
  description_bn: z.string().max(2000).optional(),
  sku: z.string().max(100).optional(),
  barcode: z.string().max(100).optional(),
  category_id: uuidSchema.optional(),
  price: z.number().min(0, 'Price must be positive'),
  cost_price: z.number().min(0).optional(),
  stock_quantity: z.number().int().min(0).default(0),
  track_inventory: z.boolean().default(true),
  low_stock_threshold: z.number().int().min(0).default(10),
  weight: z.number().min(0).optional(),
  dimensions: z.object({
    length: z.number(),
    width: z.number(),
    height: z.number(),
  }).optional(),
  image_url: z.string().url().optional(),
  gallery_urls: z.array(z.string().url()).optional(),
  is_active: z.boolean().default(true),
  is_featured: z.boolean().default(false),
  display_order: z.number().int().default(0),
  tax_rate: z.number().min(0).max(100).default(0),
  meta_title: z.string().max(255).optional(),
  meta_description: z.string().max(500).optional(),
});

export const updateProductSchema = createProductSchema.partial();

export const productFilterSchema = z.object({
  category_id: uuidSchema.optional(),
  is_active: z.boolean().optional(),
  is_featured: z.boolean().optional(),
  min_price: z.number().min(0).optional(),
  max_price: z.number().min(0).optional(),
  in_stock: z.boolean().optional(),
});

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type ProductFilterInput = z.infer<typeof productFilterSchema>;

// =====================================================
// CATEGORY SCHEMAS
// =====================================================

export const createCategorySchema = z.object({
  name_en: z.string().min(1, 'Name is required').max(255),
  name_bn: z.string().max(255).optional(),
  description_en: z.string().max(1000).optional(),
  description_bn: z.string().max(1000).optional(),
  image_url: z.string().url().optional(),
  parent_id: uuidSchema.optional(),
  display_order: z.number().int().default(0),
  is_active: z.boolean().default(true),
});

export const updateCategorySchema = createCategorySchema.partial();

export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;

// =====================================================
// ORDER SCHEMAS
// =====================================================

export const orderItemSchema = z.object({
  product_id: uuidSchema,
  quantity: z.number().int().min(1, 'Quantity must be at least 1'),
  unit_price: z.number().min(0, 'Price must be positive'),
  discount_amount: z.number().min(0).default(0),
});

export const createOrderSchema = z.object({
  customer_id: uuidSchema.optional(),
  items: z.array(orderItemSchema).min(1, 'At least one item is required'),
  payment_method: z.enum(['cash', 'card', 'mobile', 'bank_transfer']),
  subtotal: z.number().min(0),
  tax_amount: z.number().min(0).default(0),
  discount_amount: z.number().min(0).default(0),
  shipping_cost: z.number().min(0).default(0),
  total: z.number().min(0),
  shipping_address: z.object({
    name: z.string(),
    phone: z.string(),
    address: z.string(),
    city: z.string(),
    state: z.string(),
    postal_code: z.string(),
    country: z.string(),
  }).optional(),
  billing_address: z.object({
    name: z.string(),
    phone: z.string(),
    address: z.string(),
    city: z.string(),
    state: z.string(),
    postal_code: z.string(),
    country: z.string(),
  }).optional(),
  notes: z.string().max(1000).optional(),
  tags: z.array(z.string()).optional(),
});

export const updateOrderSchema = z.object({
  status: z.enum(['pending', 'processing', 'completed', 'cancelled', 'refunded']).optional(),
  payment_status: z.string().optional(),
  payment_reference: z.string().optional(),
  notes: z.string().max(1000).optional(),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type UpdateOrderInput = z.infer<typeof updateOrderSchema>;

// =====================================================
// USER SCHEMAS
// =====================================================

export const createUserSchema = z.object({
  email: z.string().email('Invalid email'),
  full_name: z.string().min(1, 'Name is required').max(255),
  phone: z.string().max(20).optional(),
  role: z.enum(['admin', 'manager', 'cashier', 'viewer']).default('cashier'),
});

export const updateUserSchema = z.object({
  full_name: z.string().max(255).optional(),
  phone: z.string().max(20).optional(),
  role: z.enum(['admin', 'manager', 'cashier', 'viewer']).optional(),
  is_active: z.boolean().optional(),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;

// =====================================================
// TENANT SCHEMAS
// =====================================================

export const updateTenantSchema = z.object({
  name_en: z.string().max(255).optional(),
  name_bn: z.string().max(255).optional(),
  phone: z.string().max(20).optional(),
  email: z.string().email().optional(),
  logo_url: z.string().url().optional(),
  timezone: z.string().optional(),
  currency: z.string().optional(),
  language: z.string().optional(),
  theme: z.record(z.any()).optional(),
  settings: z.record(z.any()).optional(),
});

export type UpdateTenantInput = z.infer<typeof updateTenantSchema>;

// =====================================================
// AUTH SCHEMAS
// =====================================================

export const loginSchema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const registerSchema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  full_name: z.string().min(1, 'Name is required').max(255),
  tenant_name: z.string().min(1, 'Tenant name is required').max(255),
  subdomain: z.string()
    .min(3, 'Subdomain must be at least 3 characters')
    .max(50, 'Subdomain must be at most 50 characters')
    .regex(/^[a-z0-9-]+$/, 'Subdomain can only contain lowercase letters, numbers, and hyphens'),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;

// =====================================================
// BULK OPERATIONS SCHEMAS
// =====================================================

export const bulkDeleteSchema = z.object({
  ids: z.array(uuidSchema).min(1, 'At least one ID is required'),
});

export const bulkUpdateSchema = z.object({
  ids: z.array(uuidSchema).min(1, 'At least one ID is required'),
  data: z.record(z.any()),
});

export type BulkDeleteInput = z.infer<typeof bulkDeleteSchema>;
export type BulkUpdateInput = z.infer<typeof bulkUpdateSchema>;

// =====================================================
// EXPORT ALL SCHEMAS
// =====================================================

export const schemas = {
  // Common
  pagination: paginationSchema,
  search: searchSchema,
  sort: sortSchema,
  query: querySchema,

  // Resources
  customer: {
    create: createCustomerSchema,
    update: updateCustomerSchema,
  },
  product: {
    create: createProductSchema,
    update: updateProductSchema,
    filter: productFilterSchema,
  },
  category: {
    create: createCategorySchema,
    update: updateCategorySchema,
  },
  order: {
    create: createOrderSchema,
    update: updateOrderSchema,
  },
  user: {
    create: createUserSchema,
    update: updateUserSchema,
  },
  tenant: {
    update: updateTenantSchema,
  },
  auth: {
    login: loginSchema,
    register: registerSchema,
  },
  bulk: {
    delete: bulkDeleteSchema,
    update: bulkUpdateSchema,
  },
};

// =====================================================
// VALIDATION HELPERS
// =====================================================

export function validateInput<T>(schema: z.ZodSchema<T>, data: unknown): T {
  const result = schema.safeParse(data);

  if (!result.success) {
    const error = {
      code: 'VALIDATION_ERROR',
      message: 'Invalid input data',
      details: result.error.errors,
    };
    throw error;
  }

  return result.data;
}

export function validatePartialInput<T>(schema: z.ZodSchema<T>, data: unknown): Partial<T> {
  const result = schema.partial().safeParse(data);

  if (!result.success) {
    const error = {
      code: 'VALIDATION_ERROR',
      message: 'Invalid input data',
      details: result.error.errors,
    };
    throw error;
  }

  return result.data;
}
