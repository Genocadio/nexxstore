// User Types
export type UserRole = 'ADMIN' | 'MANAGER' | 'VIEWER';

export interface User {
  id: string;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  branchId?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Branch Types
export interface BranchOutputDTO {
  id: string;
  name: string;
  location: string;
  manager?: User;
  createdAt: Date;
  updatedAt: Date;
}

// Product Types
export interface ProductOutput {
  id: string;
  sku: string;
  name: string;
  description: string;
  category: string;
  attributes?: Record<string, any>;
  imageUrl: string;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  updatedBy: string;
}

// Stock In/Out Types
export type DestinationType = 'COMPANY' | 'CUSTOMER' | 'INTERNAL' | 'DISPOSAL' | 'DAMAGE';

export interface StockInResponse {
  id: string;
  product: ProductOutput;
  branch: BranchOutputDTO;
  quantity: number;
  unitCost: number;
  sellingPrice: number;
  expirationDate: Date;
  sourceCompany: string;
  invoiceUrl: string;
  notes: string;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  updatedBy: string;
}

export interface StockOutResponse {
  id: string;
  product: ProductOutput;
  branch: BranchOutputDTO;
  quantity: number;
  destinationType: DestinationType;
  destinationName: string;
  notes: string;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  updatedBy: string;
}

// Inventory Status Types
export type InventoryStatus = 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK' | 'EXPIRING_SOON';

export interface CurrentInventory {
  id: string;
  product: ProductOutput;
  branch: BranchOutputDTO;
  totalQuantity: number;
  status: InventoryStatus;
  lastExpirationDate?: Date;
  totalValue: number;
  averageUnitCost: number;
  averageSellingPrice: number;
  soldToday: number;
  purchasedToday: number;
}

// Authentication Types
export interface AuthResponse {
  token: string;
  user: User;
  expiresIn: number;
}

export interface LoginRequest {
  username: string;
  password: string;
}

// Reports Types
export interface DailyMetrics {
  date: Date;
  totalSold: number;
  totalPurchased: number;
  totalSoldValue: number;
  totalCostValue: number;
  profit: number;
  itemsCount: number;
}

export interface WeeklyMetrics {
  startDate: Date;
  endDate: Date;
  daily: DailyMetrics[];
  totalSold: number;
  totalPurchased: number;
  totalSoldValue: number;
  totalCostValue: number;
  profit: number;
}
