export type TokenResponse = {
  access_token: string;
  token_type: string;
  expires_in: number;
};

export type LoginCredentials = {
  email: string;
  password: string;
};

export type RegisterUserRequest = {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  dob?: string;
  phone?: string;
  address?: {
    street?: string;
    house_number?: string;
    city?: string;
    state?: string;
    country?: string;
    postal_code?: string;
  };
};

export type Product = {
  id: string;
  name: string;
  price: number;
  in_stock: boolean;
  [key: string]: unknown;
};

export type PaginatedProducts = {
  current_page: number;
  data: Product[];
  total: number;
  per_page: number;
  last_page: number;
};

export type ProductListQuery = {
  page?: number;
  sort?: string;
  by_brand?: string;
  by_category?: string;
  between?: string;
  is_rental?: string;
};

export type CartCreated = {
  id: string;
};

export type CartItemPayload = {
  product_id: string;
  quantity: number;
};

export type CartResponse = {
  id: string;
  cart_items?: Array<{
    product_id?: string;
    quantity: number;
    product?: Product;
    [key: string]: unknown;
  }>;
  [key: string]: unknown;
};

export type InvoiceRequest = {
  billing_street: string;
  billing_city: string;
  billing_state: string;
  billing_country: string;
  billing_postal_code: string;
  payment_method:
    | 'bank-transfer'
    | 'cash-on-delivery'
    | 'credit-card'
    | 'buy-now-pay-later'
    | 'gift-card';
  payment_details: Record<string, unknown>;
  cart_id: string;
};

export type GuestInvoiceRequest = InvoiceRequest & {
  guest_email: string;
  guest_first_name: string;
  guest_last_name: string;
};

export type Invoice = {
  id: string;
  invoice_number: string;
  invoice_date?: string;
  billing_street?: string;
  billing_city?: string;
  billing_state?: string;
  billing_country?: string;
  billing_postal_code?: string;
  subtotal?: number;
  total?: number;
  status?: string;
  invoicelines?: Array<{
    product_id?: string;
    quantity?: number;
    unit_price?: number;
    product?: Product;
    [key: string]: unknown;
  }>;
  [key: string]: unknown;
};

export type PaginatedInvoices = {
  current_page: number;
  data: Invoice[];
  total: number;
  per_page: number;
  last_page: number;
};
