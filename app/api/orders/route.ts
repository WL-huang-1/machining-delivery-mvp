import { NextResponse, type NextRequest } from "next/server";
import { createOrder, getOrders, isValidStatus } from "@/lib/orders";
import type { NewOrderInput } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function isDateString(value: unknown) {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function validateNewOrder(input: Partial<NewOrderInput>) {
  if (!input.customerName?.trim()) {
    return "请填写客户名";
  }

  if (!input.productName?.trim()) {
    return "请填写产品名";
  }

  if (!input.drawingNo?.trim()) {
    return "请填写图纸编号";
  }

  if (!Number.isFinite(Number(input.quantity)) || Number(input.quantity) <= 0) {
    return "数量必须大于 0";
  }

  if (!input.material?.trim()) {
    return "请填写材料";
  }

  if (!isDateString(input.receivedDate)) {
    return "请填写接单日期";
  }

  if (!isDateString(input.deliveryDate)) {
    return "请填写交货日期";
  }

  if (!isValidStatus(input.status)) {
    return "请选择正确的订单状态";
  }

  return null;
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Unknown error";
}

async function readNewOrderInput(request: NextRequest) {
  const contentType = request.headers.get("content-type") ?? "";

  if (contentType.includes("application/json")) {
    return {
      input: (await request.json()) as Partial<NewOrderInput>,
      shouldRedirect: false
    };
  }

  if (
    contentType.includes("application/x-www-form-urlencoded") ||
    contentType.includes("multipart/form-data")
  ) {
    const formData = await request.formData();

    return {
      input: {
        customerName: String(formData.get("customerName") ?? ""),
        productName: String(formData.get("productName") ?? ""),
        drawingNo: String(formData.get("drawingNo") ?? ""),
        quantity: Number(formData.get("quantity") ?? 0),
        material: String(formData.get("material") ?? ""),
        receivedDate: String(formData.get("receivedDate") ?? ""),
        deliveryDate: String(formData.get("deliveryDate") ?? ""),
        status: String(formData.get("status") ?? "")
      } as Partial<NewOrderInput>,
      shouldRedirect: true
    };
  }

  throw new Error(`Expected application/json or form data but received: ${contentType || "empty"}`);
}

export async function GET() {
  try {
    const orders = await getOrders();
    return NextResponse.json({ orders });
  } catch {
    return NextResponse.json(
      { error: "读取订单失败，请检查 data/orders.json" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const { input: body, shouldRedirect } = await readNewOrderInput(request);
    const error = validateNewOrder(body);

    if (error) {
      return NextResponse.json({ error }, { status: 400 });
    }

    const order = await createOrder({
      customerName: body.customerName!,
      productName: body.productName!,
      drawingNo: body.drawingNo!,
      quantity: Number(body.quantity),
      material: body.material!,
      receivedDate: body.receivedDate!,
      deliveryDate: body.deliveryDate!,
      status: body.status!
    });

    if (shouldRedirect) {
      return NextResponse.redirect(new URL("/orders", request.url), { status: 303 });
    }

    return NextResponse.json({ order }, { status: 201 });
  } catch (error) {
    console.error("POST /api/orders failed:", error);
    return NextResponse.json({ error: getErrorMessage(error) }, { status: 500 });
  }
}
