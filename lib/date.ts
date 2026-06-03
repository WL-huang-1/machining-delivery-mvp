import type { Order, OrderStatus } from "@/lib/types";

const DAY_MS = 24 * 60 * 60 * 1000;

export type UrgencyLevel =
  | "completed"
  | "overdue"
  | "today"
  | "three-days"
  | "seven-days"
  | "normal";

export function isCompletedStatus(status: OrderStatus) {
  return status === "已完成" || status === "已出货";
}

export function parseLocalDate(dateString: string) {
  const [year, month, day] = dateString.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function getTodayLocalDate() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
}

export function getRemainingDays(deliveryDate: string) {
  const today = getTodayLocalDate();
  const target = parseLocalDate(deliveryDate);
  return Math.round((target.getTime() - today.getTime()) / DAY_MS);
}

export function getRemainingText(deliveryDate: string) {
  const days = getRemainingDays(deliveryDate);

  if (days < 0) {
    return `逾期 ${Math.abs(days)} 天`;
  }

  if (days === 0) {
    return "今天到期";
  }

  return `剩余 ${days} 天`;
}

export function getUrgencyLevel(order: Order): UrgencyLevel {
  if (isCompletedStatus(order.status)) {
    return "completed";
  }

  const days = getRemainingDays(order.deliveryDate);

  if (days < 0) {
    return "overdue";
  }

  if (days === 0) {
    return "today";
  }

  if (days <= 3) {
    return "three-days";
  }

  if (days <= 7) {
    return "seven-days";
  }

  return "normal";
}

export function sortByDeliveryDate(orders: Order[]) {
  return [...orders].sort((a, b) => {
    const dateDiff =
      parseLocalDate(a.deliveryDate).getTime() -
      parseLocalDate(b.deliveryDate).getTime();

    if (dateDiff !== 0) {
      return dateDiff;
    }

    return a.orderNo.localeCompare(b.orderNo);
  });
}

export function formatDateForOrderNo(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}${month}${day}`;
}
