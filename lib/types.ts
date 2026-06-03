export const ORDER_STATUSES = [
  "待加工",
  "加工中",
  "检验中",
  "已完成",
  "已出货"
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export type Order = {
  id: string;
  orderNo: string;
  customerName: string;
  productName: string;
  drawingNo: string;
  quantity: number;
  material: string;
  receivedDate: string;
  deliveryDate: string;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
};

export type NewOrderInput = {
  customerName: string;
  productName: string;
  drawingNo: string;
  quantity: number;
  material: string;
  receivedDate: string;
  deliveryDate: string;
  status: OrderStatus;
};
