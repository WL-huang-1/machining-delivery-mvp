import { promises as fs } from "fs";
import { randomUUID } from "crypto";
import path from "path";
import { formatDateForOrderNo, sortByDeliveryDate } from "@/lib/date";
import {
  ORDER_STATUSES,
  type NewOrderInput,
  type Order,
  type OrderStatus
} from "@/lib/types";

const dataDir = path.join(process.cwd(), "data");
const dataFile = path.join(dataDir, "orders.json");

async function ensureDataFile() {
  await fs.mkdir(dataDir, { recursive: true });

  try {
    await fs.access(dataFile);
  } catch {
    await fs.writeFile(dataFile, "[]", "utf-8");
  }
}

export function isValidStatus(status: unknown): status is OrderStatus {
  return typeof status === "string" && ORDER_STATUSES.includes(status as OrderStatus);
}

export async function readOrders() {
  await ensureDataFile();

  const fileText = await fs.readFile(dataFile, "utf-8");

  if (!fileText.trim()) {
    return [];
  }

  return JSON.parse(fileText) as Order[];
}

export async function writeOrders(orders: Order[]) {
  await ensureDataFile();
  await fs.writeFile(dataFile, JSON.stringify(orders, null, 2), "utf-8");
}

export async function getOrders() {
  const orders = await readOrders();
  return sortByDeliveryDate(orders);
}

function generateOrderNo(existingOrders: Order[]) {
  const datePart = formatDateForOrderNo();
  const prefix = `ORD-${datePart}-`;
  const maxNumber = existingOrders.reduce((max, order) => {
    if (!order.orderNo.startsWith(prefix)) {
      return max;
    }

    const orderNumber = Number(order.orderNo.slice(prefix.length));
    return Number.isFinite(orderNumber) ? Math.max(max, orderNumber) : max;
  }, 0);

  return `${prefix}${String(maxNumber + 1).padStart(3, "0")}`;
}

export async function createOrder(input: NewOrderInput) {
  const orders = await readOrders();
  const now = new Date().toISOString();

  const order: Order = {
    id: randomUUID(),
    orderNo: generateOrderNo(orders),
    customerName: input.customerName.trim(),
    productName: input.productName.trim(),
    drawingNo: input.drawingNo.trim(),
    quantity: Number(input.quantity),
    material: input.material.trim(),
    receivedDate: input.receivedDate,
    deliveryDate: input.deliveryDate,
    status: input.status,
    createdAt: now,
    updatedAt: now
  };

  await writeOrders([...orders, order]);

  return order;
}

export async function updateOrderStatus(id: string, status: OrderStatus) {
  const orders = await readOrders();
  let updatedOrder: Order | null = null;

  const nextOrders = orders.map((order) => {
    if (order.id !== id) {
      return order;
    }

    updatedOrder = {
      ...order,
      status,
      updatedAt: new Date().toISOString()
    };

    return updatedOrder;
  });

  if (!updatedOrder) {
    return null;
  }

  await writeOrders(nextOrders);

  return updatedOrder;
}

export async function deleteOrder(id: string) {
  const orders = await readOrders();
  const nextOrders = orders.filter((order) => order.id !== id);

  if (nextOrders.length === orders.length) {
    return false;
  }

  await writeOrders(nextOrders);
  return true;
}
