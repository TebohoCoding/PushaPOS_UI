export type AppRole =
  | "Owner"
  | "Manager"
  | "Server"
  | "Cashier"
  | "Kitchen Staff";

export interface Organisation {
  id: string;
  name: string;
  brandColor?: string;
  logoUrl?: string;
  currency?: string;
  timezone?: string;
}

export interface Branch {
  id: string;
  organisationId?: string;
  name: string;
  code?: string;
  address?: string;
  status?: string;
}

export interface StaffMember {
  id: string;
  authUserId?: string;
  organisationId?: string;
  branchId?: string;
  firstName?: string;
  lastName?: string;
  fullName: string;
  email?: string;
  phone?: string;
  employeeNumber?: string;
  isActive: boolean;
  roleNames: AppRole[];
  clockedIn?: boolean;
}

export interface RestaurantTable {
  id: string;
  branchId?: string;
  tableNumber?: string;
  name: string;
  capacity: number;
  status:
    | "available"
    | "occupied"
    | "reserved"
    | "cleaning"
    | "out_of_service";
  area?: string;
  currentOrderId?: string;
}

export interface MenuCategory {
  id: string;
  name: string;
  description?: string;
  sortOrder: number;
}

export interface MenuItem {
  id: string;
  categoryId?: string;
  categoryName?: string;
  name: string;
  description?: string;
  price: number;
  prepTimeMinutes?: number;
  isAvailable: boolean;
  imageUrl?: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  sku?: string;
  currentQuantity: number;
  unitOfMeasure?: string;
  lowStockThreshold: number;
  costPerUnit: number;
  supplier?: string;
}

export interface Order {
  id: string;
  branchId?: string;
  staffMemberId?: string;
  tableId?: string;
  tableName?: string;
  orderNumber: string;
  status: string;
  orderType?: string;
  paymentStatus?: string;
  paymentMethod?: string;
  subtotalAmount: number;
  taxAmount: number;
  totalAmount: number;
  createdAt?: string;
}

export interface OrderItem {
  id: string;
  orderId?: string;
  menuItemId?: string;
  name: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  notes?: string;
  courseNumber?: number;
}

export interface KitchenTicket {
  id: string;
  kitchenStationId?: string;
  stationName?: string;
  orderId?: string;
  orderNumber?: string;
  ticketNumber: string;
  status: "new" | "preparing" | "ready";
  itemNames: string[];
  notes?: string;
  sentAt?: string;
  courseNumber?: number;
}

export interface PaymentBreakdown {
  method: string;
  amount: number;
}

export interface StaffPerformanceEntry {
  staffMemberId: string;
  name: string;
  ordersCount: number;
  salesAmount: number;
}

export interface DashboardSnapshot {
  todaySales: number;
  openOrders: number;
  averageOrderValue: number;
  lowStockItems: InventoryItem[];
  salesByHour: Array<{
    hour: string;
    sales: number;
    orders: number;
  }>;
  topSellingItems: Array<{
    name: string;
    quantity: number;
    sales: number;
  }>;
  recentOrders: Order[];
}

export interface ReportsSnapshot {
  grossSales: number;
  totalOrders: number;
  averageOrderValue: number;
  paymentBreakdown: PaymentBreakdown[];
  staffPerformance: StaffPerformanceEntry[];
  inventoryCostTotal: number;
  lowStockCount: number;
}

