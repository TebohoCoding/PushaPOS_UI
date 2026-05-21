import { isToday, startOfToday, subDays } from "date-fns";
import type { Session } from "@supabase/supabase-js";

import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import {
  type AppRole,
  type Branch,
  type DashboardSnapshot,
  type InventoryItem,
  type KitchenTicket,
  type MenuCategory,
  type MenuItem,
  type Order,
  type OrderItem,
  type Organisation,
  type PaymentBreakdown,
  type ReportsSnapshot,
  type RestaurantTable,
  type StaffMember,
  type StaffPerformanceEntry,
} from "@/types";

type RawRecord = Record<string, unknown>;

const DEFAULT_LIMIT = 300;

function safeLog(message: string, error: unknown) {
  console.warn(message, error);
}

function asArray<T>(value: T[] | null | undefined) {
  return Array.isArray(value) ? value : [];
}

function getValue(row: RawRecord, keys: string[]) {
  for (const key of keys) {
    const value = row[key];
    if (value !== undefined && value !== null && value !== "") {
      return value;
    }
  }

  return undefined;
}

function getString(row: RawRecord, keys: string[], fallback = "") {
  const value = getValue(row, keys);
  return typeof value === "string" ? value : fallback;
}

function getNumber(row: RawRecord, keys: string[], fallback = 0) {
  const value = getValue(row, keys);

  if (typeof value === "number") {
    return Number.isFinite(value) ? value : fallback;
  }

  if (typeof value === "string") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
  }

  return fallback;
}

function getBoolean(row: RawRecord, keys: string[], fallback = false) {
  const value = getValue(row, keys);

  if (typeof value === "boolean") {
    return value;
  }

  if (typeof value === "number") {
    return value > 0;
  }

  if (typeof value === "string") {
    const normalized = value.toLowerCase();
    if (["true", "1", "yes", "active", "available"].includes(normalized)) {
      return true;
    }

    if (["false", "0", "no", "inactive", "unavailable"].includes(normalized)) {
      return false;
    }
  }

  return fallback;
}

function getDateString(row: RawRecord, keys: string[]) {
  const value = getValue(row, keys);
  return typeof value === "string" ? value : undefined;
}

function getId(row: RawRecord, fallbackPrefix: string) {
  const id = getString(row, ["id", `${fallbackPrefix}_id`]);
  return id || `${fallbackPrefix}-${Math.random().toString(36).slice(2, 8)}`;
}

function normalizeRoleName(input?: string | null): AppRole | null {
  if (!input) {
    return null;
  }

  const normalized = input.trim().toLowerCase();

  if (["owner", "founder"].includes(normalized)) {
    return "Owner";
  }

  if (["manager", "admin", "administrator", "supervisor"].includes(normalized)) {
    return "Manager";
  }

  if (["server", "waiter", "waitress", "front of house"].includes(normalized)) {
    return "Server";
  }

  if (["cashier", "till", "pos operator"].includes(normalized)) {
    return "Cashier";
  }

  if (
    [
      "kitchen staff",
      "kitchen_staff",
      "chef",
      "cook",
      "line cook",
      "expo",
      "back of house",
    ].includes(normalized)
  ) {
    return "Kitchen Staff";
  }

  return null;
}

function uniqueRoles(roles: Array<AppRole | null | undefined>) {
  return Array.from(new Set(roles.filter(Boolean))) as AppRole[];
}

function normalizeTableStatus(
  input?: string | null,
): RestaurantTable["status"] {
  const normalized = input?.trim().toLowerCase();

  if (
    normalized === "occupied" ||
    normalized === "reserved" ||
    normalized === "cleaning" ||
    normalized === "out_of_service"
  ) {
    return normalized;
  }

  return "available";
}

function normalizeKitchenStatus(
  input?: string | null,
): KitchenTicket["status"] {
  const normalized = input?.trim().toLowerCase();

  if (normalized === "preparing") {
    return "preparing";
  }

  if (normalized === "ready") {
    return "ready";
  }

  return "new";
}

async function fetchRows(
  table: string,
  limit = DEFAULT_LIMIT,
): Promise<RawRecord[]> {
  if (!isSupabaseConfigured) {
    return [];
  }

  const { data, error } = await supabase.from(table).select("*").limit(limit);

  if (error) {
    safeLog(`Unable to read ${table}`, error);
    return [];
  }

  return asArray(data as RawRecord[]);
}

function mapOrganisation(row: RawRecord): Organisation {
  return {
    id: getId(row, "organisation"),
    name: getString(row, ["name", "organisation_name", "brand_name"], "Organisation"),
    brandColor: getString(row, ["brand_color", "primary_color"]),
    logoUrl: getString(row, ["logo_url", "logo", "brand_logo"]),
    currency: getString(row, ["currency", "currency_code"], "USD"),
    timezone: getString(row, ["timezone"], "UTC"),
  };
}

function mapBranch(row: RawRecord): Branch {
  return {
    id: getId(row, "branch"),
    organisationId: getString(row, ["organisation_id", "org_id"]),
    name: getString(row, ["name", "branch_name"], "Main Branch"),
    code: getString(row, ["code", "branch_code"]),
    address: getString(row, ["address", "location", "street_address"]),
    status: getString(row, ["status"], "active"),
  };
}

function mapStaffMember(row: RawRecord, roleNames: AppRole[] = []): StaffMember {
  const firstName = getString(row, ["first_name"]);
  const lastName = getString(row, ["last_name"]);
  const fullName =
    getString(row, ["full_name", "name"]) ||
    [firstName, lastName].filter(Boolean).join(" ") ||
    getString(row, ["display_name"], "Team Member");
  const resolvedRoleNames = uniqueRoles([
    ...roleNames,
    normalizeRoleName(getString(row, ["role", "role_name", "title"])),
  ]);

  return {
    id: getId(row, "staff"),
    authUserId: getString(row, [
      "user_id",
      "auth_user_id",
      "auth_id",
      "supabase_user_id",
    ]),
    organisationId: getString(row, ["organisation_id", "org_id"]),
    branchId: getString(row, ["branch_id"]),
    firstName,
    lastName,
    fullName,
    email: getString(row, ["email", "work_email"]),
    phone: getString(row, ["phone", "phone_number", "mobile"]),
    employeeNumber: getString(row, ["employee_number", "staff_number", "code"]),
    isActive: getBoolean(row, ["is_active", "active", "status"], true),
    roleNames: resolvedRoleNames,
    clockedIn: getBoolean(row, ["is_clocked_in", "clocked_in"], false),
  };
}

function mapTable(row: RawRecord): RestaurantTable {
  return {
    id: getId(row, "table"),
    branchId: getString(row, ["branch_id"]),
    tableNumber: getString(row, ["table_number", "number", "table_no"]),
    name: getString(row, ["name", "table_name"], "Table"),
    capacity: getNumber(row, ["capacity", "seats", "covers"], 2),
    status: normalizeTableStatus(getString(row, ["status", "table_status"])),
    area: getString(row, ["area", "section", "zone"]),
    currentOrderId: getString(row, ["current_order_id", "order_id"]),
  };
}

function mapMenuCategory(row: RawRecord): MenuCategory {
  return {
    id: getId(row, "category"),
    name: getString(row, ["name", "category_name"], "Category"),
    description: getString(row, ["description"]),
    sortOrder: getNumber(row, ["sort_order", "display_order", "position"], 0),
  };
}

function mapMenuItem(row: RawRecord): MenuItem {
  return {
    id: getId(row, "menu_item"),
    categoryId: getString(row, ["category_id", "menu_category_id"]),
    categoryName: getString(row, ["category_name"]),
    name: getString(row, ["name", "item_name"], "Menu Item"),
    description: getString(row, ["description", "short_description"]),
    price: getNumber(row, ["price", "base_price", "selling_price"], 0),
    prepTimeMinutes: getNumber(row, ["prep_time_minutes", "prep_time", "cook_time"], 0),
    isAvailable: getBoolean(
      row,
      ["is_available", "available", "active"],
      true,
    ),
    imageUrl: getString(row, ["image_url", "photo_url"]),
  };
}

function mapInventoryItem(row: RawRecord): InventoryItem {
  return {
    id: getId(row, "inventory"),
    name: getString(row, ["name", "item_name"], "Inventory Item"),
    sku: getString(row, ["sku", "item_code"]),
    currentQuantity: getNumber(
      row,
      ["current_quantity", "quantity_on_hand", "stock_level"],
      0,
    ),
    unitOfMeasure: getString(row, ["unit_of_measure", "uom", "unit"], "unit"),
    lowStockThreshold: getNumber(
      row,
      ["low_stock_threshold", "reorder_level", "minimum_quantity"],
      0,
    ),
    costPerUnit: getNumber(row, ["cost_per_unit", "unit_cost", "cost"], 0),
    supplier: getString(row, ["supplier", "supplier_name", "vendor"]),
  };
}

function mapOrder(row: RawRecord, tableLookup: Map<string, string>): Order {
  const tableId = getString(row, ["table_id", "restaurant_table_id"]);

  return {
    id: getId(row, "order"),
    branchId: getString(row, ["branch_id"]),
    staffMemberId: getString(row, ["staff_member_id", "staff_id", "server_id"]),
    tableId,
    tableName:
      getString(row, ["table_name"]) || (tableId ? tableLookup.get(tableId) : undefined),
    orderNumber: getString(row, ["order_number", "number", "ticket_number"], "Draft"),
    status: getString(row, ["status", "order_status"], "open"),
    orderType: getString(row, ["order_type", "service_type"], "Dine-in"),
    paymentStatus: getString(row, ["payment_status"], "unpaid"),
    paymentMethod: getString(row, ["payment_method"]),
    subtotalAmount: getNumber(row, ["subtotal_amount", "subtotal"], 0),
    taxAmount: getNumber(row, ["tax_amount", "tax"], 0),
    totalAmount: getNumber(row, ["total_amount", "grand_total", "total"], 0),
    createdAt: getDateString(row, ["created_at", "opened_at", "sent_at", "updated_at"]),
  };
}

function mapOrderItem(row: RawRecord, menuLookup: Map<string, string>): OrderItem {
  const menuItemId = getString(row, ["menu_item_id", "item_id"]);
  const quantity = getNumber(row, ["quantity", "qty"], 1);
  const unitPrice = getNumber(row, ["unit_price", "price"], 0);
  const lineTotal = getNumber(row, ["line_total", "total"], unitPrice * quantity);

  return {
    id: getId(row, "order_item"),
    orderId: getString(row, ["order_id"]),
    menuItemId,
    name:
      getString(row, ["name", "item_name"]) ||
      (menuItemId ? menuLookup.get(menuItemId) : undefined) ||
      "Order Item",
    quantity,
    unitPrice,
    lineTotal,
    notes: getString(row, ["notes", "special_instructions"]),
    courseNumber: getNumber(row, ["course_number", "course"], 0) || undefined,
  };
}

function matchesUser(row: RawRecord, session: Session) {
  const idMatches = ["user_id", "auth_user_id", "auth_id", "supabase_user_id", "id"]
    .map((key) => row[key])
    .some((value) => typeof value === "string" && value === session.user.id);

  const emailMatches = ["email", "work_email"]
    .map((key) => row[key])
    .some(
      (value) =>
        typeof value === "string" &&
        value.toLowerCase() === session.user.email?.toLowerCase(),
    );

  return idMatches || emailMatches;
}

function rolesFromMetadata(session: Session) {
  const rawRoles = [
    session.user.user_metadata?.role,
    session.user.user_metadata?.roles,
    session.user.app_metadata?.role,
    session.user.app_metadata?.roles,
  ].flatMap((value) => (Array.isArray(value) ? value : [value]));

  return uniqueRoles(
    rawRoles.map((value) =>
      normalizeRoleName(typeof value === "string" ? value : undefined),
    ),
  );
}

function sortByName<T extends { name: string }>(items: T[]) {
  return [...items].sort((left, right) => left.name.localeCompare(right.name));
}

function isOpenOrder(status: string) {
  return ["open", "pending", "active", "preparing", "ready", "sent"].includes(
    status.toLowerCase(),
  );
}

function isCancelledOrder(status: string) {
  return ["cancelled", "canceled", "voided", "refunded"].includes(
    status.toLowerCase(),
  );
}

export async function getCurrentSession() {
  if (!isSupabaseConfigured) {
    return null;
  }

  const { data, error } = await supabase.auth.getSession();

  if (error) {
    safeLog("Unable to get current session", error);
    return null;
  }

  return data.session;
}

export async function getCurrentStaffProfile() {
  const session = await getCurrentSession();

  if (!session) {
    return null;
  }

  const rows = await fetchRows("staff_members");
  const matched = rows.find((row) => matchesUser(row, session)) ?? (rows.length === 1 ? rows[0] : null);

  if (!matched) {
    return null;
  }

  const metadataRoles = rolesFromMetadata(session);
  return mapStaffMember(matched, metadataRoles);
}

export async function getCurrentUserRoles(profile?: StaffMember | null) {
  const session = await getCurrentSession();

  if (!session) {
    return [];
  }

  const metadataRoles = rolesFromMetadata(session);
  const resolvedProfile = profile ?? (await getCurrentStaffProfile());

  if (!resolvedProfile) {
    return metadataRoles;
  }

  const [staffRoleRows, roleRows] = await Promise.all([
    fetchRows("staff_roles"),
    fetchRows("roles"),
  ]);

  const roleNameById = new Map(
    roleRows.map((row) => [
      getString(row, ["id", "role_id"]),
      normalizeRoleName(getString(row, ["name", "role_name", "title"])),
    ]),
  );

  const profileRoles = staffRoleRows
    .filter((row) => {
      const staffMemberId = getString(row, ["staff_member_id", "staff_id", "member_id"]);
      return staffMemberId === resolvedProfile.id;
    })
    .map((row) => {
      const directName = normalizeRoleName(
        getString(row, ["role_name", "name", "title"]),
      );

      if (directName) {
        return directName;
      }

      const roleId = getString(row, ["role_id"]);
      return roleId ? roleNameById.get(roleId) ?? null : null;
    });

  return uniqueRoles([...metadataRoles, ...profileRoles, ...resolvedProfile.roleNames]);
}

export function hasRole(roles: AppRole[], roleName: AppRole) {
  return roles.includes(roleName);
}

export function canAccessManager(roles: AppRole[]) {
  return hasRole(roles, "Owner") || hasRole(roles, "Manager");
}

export function canAccessStaff(roles: AppRole[]) {
  return (
    canAccessManager(roles) ||
    hasRole(roles, "Server") ||
    hasRole(roles, "Cashier")
  );
}

export function canAccessKitchen(roles: AppRole[]) {
  return canAccessManager(roles) || hasRole(roles, "Kitchen Staff");
}

export function getLandingPath(roles: AppRole[]) {
  if (canAccessManager(roles)) {
    return "/manager/dashboard";
  }

  if (canAccessStaff(roles)) {
    return "/staff/pos";
  }

  if (canAccessKitchen(roles)) {
    return "/kitchen/kds";
  }

  return "/manager/dashboard";
}

export async function getOrganisation(profile?: StaffMember | null) {
  const resolvedProfile = profile ?? (await getCurrentStaffProfile());
  const rows = await fetchRows("organisations");
  const organisations = rows.map(mapOrganisation);

  if (organisations.length === 0) {
    return null;
  }

  if (resolvedProfile?.organisationId) {
    return (
      organisations.find((organisation) => organisation.id === resolvedProfile.organisationId) ??
      organisations[0]
    );
  }

  return organisations[0];
}

export async function getBranch(profile?: StaffMember | null) {
  const resolvedProfile = profile ?? (await getCurrentStaffProfile());
  const rows = await fetchRows("branches");
  const branches = rows.map(mapBranch);

  if (branches.length === 0) {
    return null;
  }

  if (resolvedProfile?.branchId) {
    return branches.find((branch) => branch.id === resolvedProfile.branchId) ?? branches[0];
  }

  return branches[0];
}

export async function getTables() {
  const rows = await fetchRows("restaurant_tables");
  return rows.map(mapTable).sort((left, right) => left.name.localeCompare(right.name));
}

export async function getMenuCategories() {
  const rows = await fetchRows("menu_categories");
  return rows
    .map(mapMenuCategory)
    .sort((left, right) => left.sortOrder - right.sortOrder || left.name.localeCompare(right.name));
}

export async function getMenuItems() {
  const rows = await fetchRows("menu_items");
  return rows.map(mapMenuItem).sort((left, right) => left.name.localeCompare(right.name));
}

export async function getInventoryItems() {
  const rows = await fetchRows("inventory_items");
  return sortByName(rows.map(mapInventoryItem));
}

export async function getStaffMembers() {
  const [staffRows, staffRoleRows, roleRows] = await Promise.all([
    fetchRows("staff_members"),
    fetchRows("staff_roles"),
    fetchRows("roles"),
  ]);

  const roleNameById = new Map(
    roleRows.map((row) => [
      getString(row, ["id", "role_id"]),
      normalizeRoleName(getString(row, ["name", "role_name", "title"])),
    ]),
  );

  return staffRows
    .map((row) => {
      const staffId = getId(row, "staff");
      const roleNames = uniqueRoles(
        staffRoleRows
          .filter((staffRole) => {
            const relatedStaffId = getString(staffRole, [
              "staff_member_id",
              "staff_id",
              "member_id",
            ]);
            return relatedStaffId === staffId;
          })
          .map((staffRole) => {
            const directName = normalizeRoleName(
              getString(staffRole, ["role_name", "name", "title"]),
            );

            if (directName) {
              return directName;
            }

            const roleId = getString(staffRole, ["role_id"]);
            return roleId ? roleNameById.get(roleId) ?? null : null;
          }),
      );

      return mapStaffMember(row, roleNames);
    })
    .sort((left, right) => left.fullName.localeCompare(right.fullName));
}

export async function getOrders() {
  const [orderRows, tables] = await Promise.all([fetchRows("orders"), getTables()]);
  const tableLookup = new Map(tables.map((table) => [table.id, table.name]));

  return orderRows
    .map((row) => mapOrder(row, tableLookup))
    .sort((left, right) => {
      const leftTime = left.createdAt ? new Date(left.createdAt).getTime() : 0;
      const rightTime = right.createdAt ? new Date(right.createdAt).getTime() : 0;
      return rightTime - leftTime;
    });
}

export async function getOrderItems() {
  const [itemRows, menuItems] = await Promise.all([fetchRows("order_items"), getMenuItems()]);
  const menuLookup = new Map(menuItems.map((item) => [item.id, item.name]));

  return itemRows.map((row) => mapOrderItem(row, menuLookup));
}

async function getPayments() {
  const rows = await fetchRows("payments");
  return rows.map((row) => ({
    method: getString(row, ["payment_method", "method", "type"], "Unknown"),
    amount: getNumber(row, ["amount", "payment_amount", "tendered_amount"], 0),
  }));
}

export async function getKitchenTickets() {
  const [ticketRows, orders, stations, orderItems] = await Promise.all([
    fetchRows("kitchen_tickets"),
    getOrders(),
    fetchRows("kitchen_stations"),
    getOrderItems(),
  ]);

  const orderLookup = new Map(orders.map((order) => [order.id, order]));
  const stationLookup = new Map(
    stations.map((row) => [getString(row, ["id", "station_id"]), getString(row, ["name", "station_name"], "Kitchen")]),
  );
  const orderItemsByOrder = orderItems.reduce<Map<string, OrderItem[]>>((accumulator, item) => {
    if (item.orderId) {
      const bucket = accumulator.get(item.orderId) ?? [];
      bucket.push(item);
      accumulator.set(item.orderId, bucket);
    }
    return accumulator;
  }, new Map());

  return ticketRows
    .map((row) => {
      const id = getId(row, "ticket");
      const orderId = getString(row, ["order_id"]);
      const stationId = getString(row, ["kitchen_station_id", "station_id"]);
      const relatedOrder = orderId ? orderLookup.get(orderId) : undefined;

      const rawItemNames = getValue(row, ["item_names", "items", "ticket_items"]);
      const ticketItemNames = Array.isArray(rawItemNames)
        ? rawItemNames.filter((value): value is string => typeof value === "string")
        : typeof rawItemNames === "string"
          ? rawItemNames.split(",").map((value) => value.trim()).filter(Boolean)
          : [];

      const derivedOrderItems =
        orderId && orderItemsByOrder.has(orderId)
          ? orderItemsByOrder
              .get(orderId)!
              .map((item) => item.name)
              .filter(Boolean)
          : [];

      return {
        id,
        kitchenStationId: stationId,
        stationName:
          getString(row, ["station_name", "kitchen_station_name"]) ||
          (stationId ? stationLookup.get(stationId) : undefined) ||
          "Kitchen",
        orderId,
        orderNumber:
          getString(row, ["order_number"]) || relatedOrder?.orderNumber || undefined,
        ticketNumber: getString(row, ["ticket_number", "number"], `KT-${id.slice(-4)}`),
        status: normalizeKitchenStatus(getString(row, ["status", "ticket_status"])),
        itemNames:
          ticketItemNames.length > 0
            ? ticketItemNames
            : derivedOrderItems.length > 0
              ? derivedOrderItems
              : [getString(row, ["item_name"], "Items pending")],
        notes: getString(row, ["notes", "special_instructions"]),
        sentAt: getDateString(row, ["sent_at", "created_at", "updated_at"]),
        courseNumber: getNumber(row, ["course_number", "course"], 0) || undefined,
      } satisfies KitchenTicket;
    })
    .sort((left, right) => {
      const leftTime = left.sentAt ? new Date(left.sentAt).getTime() : 0;
      const rightTime = right.sentAt ? new Date(right.sentAt).getTime() : 0;
      return leftTime - rightTime;
    });
}

export async function getDashboardSnapshot(): Promise<DashboardSnapshot> {
  const [orders, orderItems, inventoryItems] = await Promise.all([
    getOrders(),
    getOrderItems(),
    getInventoryItems(),
  ]);

  const todayOrders = orders.filter(
    (order) =>
      order.createdAt &&
      isToday(new Date(order.createdAt)) &&
      !isCancelledOrder(order.status),
  );
  const todaySales = todayOrders.reduce(
    (sum, order) => sum + order.totalAmount,
    0,
  );
  const averageOrderValue =
    todayOrders.length > 0 ? todaySales / todayOrders.length : 0;
  const openOrders = orders.filter((order) => isOpenOrder(order.status)).length;
  const lowStockItems = inventoryItems.filter(
    (item) => item.currentQuantity <= item.lowStockThreshold,
  );

  const salesByHourMap = todayOrders.reduce<Map<number, { sales: number; orders: number }>>(
    (accumulator, order) => {
      if (!order.createdAt) {
        return accumulator;
      }

      const date = new Date(order.createdAt);
      const hour = date.getHours();
      const bucket = accumulator.get(hour) ?? { sales: 0, orders: 0 };
      bucket.sales += order.totalAmount;
      bucket.orders += 1;
      accumulator.set(hour, bucket);
      return accumulator;
    },
    new Map(),
  );

  const salesByHour = Array.from({ length: 12 }, (_, index) => index + 8).map(
    (hour) => {
      const bucket = salesByHourMap.get(hour) ?? { sales: 0, orders: 0 };
      return {
        hour: `${String(hour).padStart(2, "0")}:00`,
        sales: bucket.sales,
        orders: bucket.orders,
      };
    },
  );

  const topSellingItems = Array.from(
    orderItems.reduce<Map<string, { name: string; quantity: number; sales: number }>>(
      (accumulator, item) => {
        const existing = accumulator.get(item.name) ?? {
          name: item.name,
          quantity: 0,
          sales: 0,
        };
        existing.quantity += item.quantity;
        existing.sales += item.lineTotal;
        accumulator.set(item.name, existing);
        return accumulator;
      },
      new Map(),
    ).values(),
  )
    .sort((left, right) => right.quantity - left.quantity)
    .slice(0, 5);

  return {
    todaySales,
    openOrders,
    averageOrderValue,
    lowStockItems: lowStockItems.slice(0, 6),
    salesByHour,
    topSellingItems,
    recentOrders: orders.slice(0, 6),
  };
}

export async function getReportsSnapshot(): Promise<ReportsSnapshot> {
  const [orders, payments, inventoryItems, staffMembers] = await Promise.all([
    getOrders(),
    getPayments(),
    getInventoryItems(),
    getStaffMembers(),
  ]);

  const recentOrders = orders.filter((order) => {
    if (!order.createdAt) {
      return false;
    }

    const createdAt = new Date(order.createdAt);
    return createdAt >= subDays(startOfToday(), 6);
  });

  const grossSales = recentOrders.reduce((sum, order) => sum + order.totalAmount, 0);
  const totalOrders = recentOrders.length;
  const averageOrderValue = totalOrders > 0 ? grossSales / totalOrders : 0;

  const paymentBreakdownBase =
    payments.length > 0
      ? payments
      : recentOrders
          .filter((order) => order.paymentMethod)
          .map((order) => ({
            method: order.paymentMethod ?? "Unknown",
            amount: order.totalAmount,
          }));

  const paymentBreakdown = Array.from(
    paymentBreakdownBase.reduce<Map<string, PaymentBreakdown>>((accumulator, payment) => {
      const existing = accumulator.get(payment.method) ?? {
        method: payment.method,
        amount: 0,
      };
      existing.amount += payment.amount;
      accumulator.set(payment.method, existing);
      return accumulator;
    }, new Map()).values(),
  ).sort((left, right) => right.amount - left.amount);

  const staffNameById = new Map(staffMembers.map((member) => [member.id, member.fullName]));
  const staffPerformance = Array.from(
    recentOrders.reduce<Map<string, StaffPerformanceEntry>>((accumulator, order) => {
      if (!order.staffMemberId) {
        return accumulator;
      }

      const existing = accumulator.get(order.staffMemberId) ?? {
        staffMemberId: order.staffMemberId,
        name: staffNameById.get(order.staffMemberId) ?? "Team Member",
        ordersCount: 0,
        salesAmount: 0,
      };
      existing.ordersCount += 1;
      existing.salesAmount += order.totalAmount;
      accumulator.set(order.staffMemberId, existing);
      return accumulator;
    }, new Map()).values(),
  )
    .sort((left, right) => right.salesAmount - left.salesAmount)
    .slice(0, 5);

  const inventoryCostTotal = inventoryItems.reduce(
    (sum, item) => sum + item.currentQuantity * item.costPerUnit,
    0,
  );
  const lowStockCount = inventoryItems.filter(
    (item) => item.currentQuantity <= item.lowStockThreshold,
  ).length;

  return {
    grossSales,
    totalOrders,
    averageOrderValue,
    paymentBreakdown,
    staffPerformance,
    inventoryCostTotal,
    lowStockCount,
  };
}
