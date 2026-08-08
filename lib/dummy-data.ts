import {
  User,
  Product,
  StockTransaction,
  UserRole,
  ProductStatus,
  StockTransactionType,
  DestinationType,
  ResponseStatus,
} from "@/lib/types"

// Dummy Branches
export const dummyBranches = [
  {
    id: "branch-001",
    name: "Main Warehouse",
    location: "Downtown",
    created_at: "2024-01-15T00:00:00Z",
    updated_at: "2024-01-15T00:00:00Z",
  },
  {
    id: "branch-002",
    name: "North Warehouse",
    location: "North District",
    created_at: "2024-02-10T00:00:00Z",
    updated_at: "2024-02-10T00:00:00Z",
  },
]

// Dummy Users
export const dummyUsers: User[] = [
  {
    id: "user-001",
    email: "jessin@gmail.com",
    phone: "+1234567890",
    name: "Jessin Sam",
    role: UserRole.ADMIN,
    branch_id: "branch-001",
    created_at: "2024-01-01T00:00:00Z",
    updated_at: "2024-01-01T00:00:00Z",
  },
  {
    id: "user-002",
    email: "john@company.com",
    phone: "+0987654321",
    name: "John Manager",
    role: UserRole.STAFF,
    branch_id: "branch-001",
    created_at: "2024-01-20T00:00:00Z",
    updated_at: "2024-01-20T00:00:00Z",
  },
  {
    id: "user-003",
    email: "alice@company.com",
    phone: "+1122334455",
    name: "Alice Viewer",
    role: UserRole.VIEWER,
    branch_id: "branch-002",
    created_at: "2024-02-01T00:00:00Z",
    updated_at: "2024-02-01T00:00:00Z",
  },
]

// Dummy Products
export const dummyProducts: Product[] = [
  {
    id: "prod-001",
    name: "Wireless Mouse",
    sku: "WM-001",
    description: "Ergonomic wireless mouse with 2.4GHz connection",
    quantity: 150,
    unit_price: 25.99,
    status: ProductStatus.ACTIVE,
    low_stock_threshold: 30,
    expiry_date: "2025-12-31",
    created_at: "2024-01-01T00:00:00Z",
    updated_at: "2024-11-20T00:00:00Z",
  },
  {
    id: "prod-002",
    name: "USB-C Cable",
    sku: "USB-C-002",
    description: "High-speed USB-C cable 3.0",
    quantity: 280,
    unit_price: 12.99,
    status: ProductStatus.ACTIVE,
    low_stock_threshold: 50,
    expiry_date: "2026-06-30",
    created_at: "2024-01-05T00:00:00Z",
    updated_at: "2024-11-17T00:00:00Z",
  },
  {
    id: "prod-003",
    name: "Wireless Keyboard",
    sku: "WK-003",
    description: "Bluetooth wireless keyboard",
    quantity: 95,
    unit_price: 45.99,
    status: ProductStatus.ACTIVE,
    low_stock_threshold: 25,
    expiry_date: "2025-11-30",
    created_at: "2024-01-10T00:00:00Z",
    updated_at: "2024-11-19T00:00:00Z",
  },
  {
    id: "prod-004",
    name: "HDMI Cable 1.5M",
    sku: "HDMI-004",
    description: "High-definition HDMI cable",
    quantity: 420,
    unit_price: 8.99,
    status: ProductStatus.ACTIVE,
    low_stock_threshold: 100,
    expiry_date: "2026-12-31",
    created_at: "2024-01-12T00:00:00Z",
    updated_at: "2024-11-18T00:00:00Z",
  },
  {
    id: "prod-005",
    name: "Monitor Stand",
    sku: "MS-005",
    description: "Adjustable monitor stand",
    quantity: 55,
    unit_price: 34.99,
    status: ProductStatus.ACTIVE,
    low_stock_threshold: 20,
    expiry_date: "2025-08-30",
    created_at: "2024-01-15T00:00:00Z",
    updated_at: "2024-11-18T00:00:00Z",
  },
  {
    id: "prod-006",
    name: "USB Hub 7-Port",
    sku: "HUB-006",
    description: "7-port USB 3.0 hub with power adapter",
    quantity: 110,
    unit_price: 29.99,
    status: ProductStatus.ACTIVE,
    low_stock_threshold: 30,
    expiry_date: "2026-03-30",
    created_at: "2024-01-20T00:00:00Z",
    updated_at: "2024-11-17T00:00:00Z",
  },
  {
    id: "prod-007",
    name: "Keyboard Batch 2024",
    sku: "KB-BATCH-2024",
    description: "Mechanical keyboard batch for resale",
    quantity: 45,
    unit_price: 55.99,
    status: ProductStatus.ACTIVE,
    low_stock_threshold: 15,
    expiry_date: "2025-09-30",
    created_at: "2024-02-01T00:00:00Z",
    updated_at: "2024-11-20T00:00:00Z",
  },
]

// Dummy Stock Transactions
export const dummyStockTransactions: StockTransaction[] = [
  {
    id: "txn-001",
    type: StockTransactionType.IN,
    reference_number: "PO-2024-5001",
    date: "2024-11-20",
    destination_type: DestinationType.SUPPLIER,
    destination_name: "Supplier ABC",
    branch_id: "branch-001",
    created_by: "user-001",
    response_status: ResponseStatus.APPROVED,
    products: [
      {
        product_id: "prod-001",
        quantity: 50,
        unit_price: 25.99,
        notes: "New batch received",
      },
      {
        product_id: "prod-002",
        quantity: 100,
        unit_price: 12.99,
        notes: "Standard order",
      },
    ],
    notes: "Bulk supplier delivery",
    invoice_url: "https://example.com/invoices/po-2024-5001.pdf",
    invoice_signed_url: null,
    created_at: "2024-11-20T10:30:00Z",
    updated_at: "2024-11-20T10:30:00Z",
  },
  {
    id: "txn-002",
    type: StockTransactionType.OUT,
    reference_number: "INV-2024-1001",
    date: "2024-11-20",
    destination_type: DestinationType.CUSTOMER,
    destination_name: "Customer Order",
    branch_id: "branch-001",
    created_by: "user-002",
    response_status: ResponseStatus.APPROVED,
    products: [
      {
        product_id: "prod-003",
        quantity: 12,
        unit_price: 45.99,
        notes: "Customer bulk purchase",
      },
      {
        product_id: "prod-005",
        quantity: 3,
        unit_price: 34.99,
        notes: "Display units",
      },
      {
        product_id: "prod-006",
        quantity: 5,
        unit_price: 29.99,
        notes: "Promotional package",
      },
    ],
    notes: "Invoice batch to customer",
    created_at: "2024-11-20T14:15:00Z",
    updated_at: "2024-11-20T14:15:00Z",
  },
  {
    id: "txn-003",
    type: StockTransactionType.IN,
    reference_number: "PO-2024-4998",
    date: "2024-11-19",
    destination_type: DestinationType.WAREHOUSE,
    destination_name: "Warehouse Transfer",
    branch_id: "branch-001",
    created_by: "user-002",
    response_status: ResponseStatus.APPROVED,
    products: [
      {
        product_id: "prod-004",
        quantity: 200,
        unit_price: 8.99,
        notes: "Stock replenishment",
      },
    ],
    notes: "Internal warehouse transfer",
    invoice_url: "https://example.com/invoices/internal-transfer.pdf",
    invoice_signed_url: null,
    created_at: "2024-11-19T11:00:00Z",
    updated_at: "2024-11-19T11:00:00Z",
  },
  {
    id: "txn-004",
    type: StockTransactionType.OUT,
    reference_number: "INV-2024-0998",
    date: "2024-11-18",
    destination_type: DestinationType.RETAIL_PARTNER,
    destination_name: "Retail Partner",
    branch_id: "branch-001",
    created_by: "user-001",
    response_status: ResponseStatus.APPROVED,
    products: [
      {
        product_id: "prod-007",
        quantity: 20,
        unit_price: 55.99,
        notes: "Batch for retail shelf",
      },
      {
        product_id: "prod-001",
        quantity: 15,
        unit_price: 25.99,
        notes: "Partner order",
      },
    ],
    notes: "Retail partner shipment",
    created_at: "2024-11-18T09:20:00Z",
    updated_at: "2024-11-18T09:20:00Z",
  },
  {
    id: "txn-005",
    type: StockTransactionType.IN,
    reference_number: "PO-2024-4950",
    date: "2024-11-17",
    destination_type: DestinationType.SUPPLIER,
    destination_name: "Supplier XYZ",
    branch_id: "branch-002",
    created_by: "user-003",
    response_status: ResponseStatus.APPROVED,
    products: [
      {
        product_id: "prod-002",
        quantity: 300,
        unit_price: 12.99,
        notes: "Bulk cable supply",
      },
      {
        product_id: "prod-005",
        quantity: 8,
        unit_price: 34.99,
        notes: "Limited stock",
      },
    ],
    notes: "Supplier XYZ delivery",
    created_at: "2024-11-17T08:30:00Z",
    updated_at: "2024-11-17T08:30:00Z",
  },
]

// Helper function to get user by ID
export function getUserById(userId: string): User | undefined {
  return dummyUsers.find((u) => u.id === userId)
}

// Helper function to get product by ID
export function getProductById(productId: string): Product | undefined {
  return dummyProducts.find((p) => p.id === productId)
}

// Helper function to get all products for search
export function getProducts(): Product[] {
  return dummyProducts
}
