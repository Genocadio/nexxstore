// Enums
export enum ResponseStatus {
  PENDING = "pending",
  APPROVED = "approved",
  REJECTED = "rejected",
}

export enum StockTransactionType {
  IN = "in",
  OUT = "out",
}

export enum DestinationType {
  SUPPLIER = "supplier",
  CUSTOMER = "customer",
  WAREHOUSE = "warehouse",
  RETAIL_PARTNER = "retail_partner",
  INTERNAL_TRANSFER = "internal_transfer",
}

export enum ProductStatus {
  ACTIVE = "active",
  INACTIVE = "inactive",
  DISCONTINUED = "discontinued",
}

export enum UserRole {
  ADMIN = "admin",
  STAFF = "staff",
  VIEWER = "viewer",
}

// Types
export interface User {
  id: string
  email: string
  phone?: string
  name: string
  role: UserRole
  branch_id?: string
  created_at: string
  updated_at: string
}

export interface Branch {
  id: string
  name: string
  location: string
  created_at: string
  updated_at: string
}

export interface Product {
  id: string
  name: string
  sku: string
  description?: string
  quantity: number
  unit_price: number
  status: ProductStatus
  low_stock_threshold: number
  expiry_date?: string
  created_at: string
  updated_at: string
}

export interface StockMovementProduct {
  product_id: string
  quantity: number
  unit_price: number
  notes?: string
}

export interface StockTransaction {
  id: string
  type: StockTransactionType
  reference_number: string
  date: string
  destination_type: DestinationType
  destination_name: string
  branch_id: string
  created_by: string
  response_status: ResponseStatus
  products: StockMovementProduct[]
  notes?: string
  invoice_url?: string | null
  invoice_signed_url?: string | null
  created_at: string
  updated_at: string
}

export interface Response {
  id: string
  stock_transaction_id: string
  responded_by: string
  status: ResponseStatus
  notes?: string
  created_at: string
  updated_at: string
}
