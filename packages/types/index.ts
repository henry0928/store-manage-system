export enum UserRole {
  OWNER = "OWNER",
  MANAGER = "MANAGER",
  STAFF = "STAFF",
}

export interface AuthPayload {
  email: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  user: UserDto;
}

export interface UserDto {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  storeId?: string;
}

export interface CreateStoreDto {
  name: string;
  address?: string;
  phone?: string;
}

export interface StoreDto {
  id: string;
  name: string;
  address?: string;
  phone?: string;
  status: "ACTIVE" | "INACTIVE";
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateProductDto {
  name: string;
  category?: string;
  price: number;
  estimatedCost?: number;
}

export interface ProductDto {
  id: string;
  storeId: string;
  name: string;
  category?: string;
  price: number;
  estimatedCost?: number;
  status: "ACTIVE" | "INACTIVE";
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateOrderDto {
  storeId: string;
  paymentMethod: "CASH" | "LINE_PAY" | "CREDIT_CARD" | "OTHER";
  items: OrderItemInput[];
}

export interface OrderItemInput {
  productId: string;
  quantity: number;
}

export interface OrderDto {
  id: string;
  storeId: string;
  orderNumber: string;
  totalAmount: number;
  paymentMethod: "CASH" | "LINE_PAY" | "CREDIT_CARD" | "OTHER";
  status: "COMPLETED" | "CANCELLED";
  createdAt: Date;
  updatedAt: Date;
  items: OrderItemDto[];
}

export interface OrderItemDto {
  id: string;
  productNameSnapshot: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface DashboardSummary {
  todayRevenue: number;
  todayOrders: number;
  averageOrderValue: number;
  monthToDateRevenue: number;
  yesterdayRevenue: number;
  revenue: number;
  orderCount: number;
  totalItemQuantity: number;
  totalExpense: number;
  estimatedNetProfit: number;
}

export interface RevenueTrendData {
  date: string;
  revenue: number;
}

export interface RevenueExpenseData {
  date: string;
  revenue: number;
  expense: number;
}

export interface ProductRankingData {
  productId: string;
  productName: string;
  quantity: number;
  revenue: number;
}

export interface PaymentMethodData {
  method: string;
  count: number;
  revenue: number;
}

export interface HourlySalesData {
  hour: number;
  orders: number;
  revenue: number;
}

export type ExpenseCategory =
  | "MISC"
  | "CHARCOAL"
  | "FLOUR"
  | "MEAT"
  | "RENT"
  | "UTILITIES"
  | "LABOR";

export const expenseCategoryLabels: Record<ExpenseCategory, string> = {
  MISC: "??",
  CHARCOAL: "??",
  FLOUR: "暻萇?",
  MEAT: "?狡",
  RENT: "?輻?",
  UTILITIES: "瘞湧",
  LABOR: "鈭箔??",
};

export interface CreateExpenseDto {
  storeId: string;
  category: ExpenseCategory;
  amount: number;
  description?: string;
  expenseDate: string;
}

export interface UpdateExpenseDto {
  category?: ExpenseCategory;
  amount?: number;
  description?: string;
  expenseDate?: string;
}

export interface ExpenseDto {
  id: string;
  storeId: string;
  category: ExpenseCategory;
  categoryLabel: string;
  amount: number;
  description?: string;
  expenseDate: Date;
  createdById: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ExpenseCategoryData {
  category: ExpenseCategory;
  categoryLabel: string;
  amount: number;
}

export type ImportStatus =
  | "UPLOADED"
  | "PARSING_RESERVED"
  | "PREVIEW_RESERVED"
  | "CONFIRM_RESERVED"
  | "COMMITTED"
  | "FAILED";

export interface CreatePosImportDto {
  storeId: string;
  fileName: string;
  fileType: string;
}

export interface PosImportDto {
  id: string;
  storeId: string;
  fileName: string;
  fileType: string;
  importStatus: ImportStatus;
  uploadedById: string;
  uploadedAt: Date;
}
