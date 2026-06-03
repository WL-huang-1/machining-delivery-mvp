import { NextResponse, type NextRequest } from "next/server";
import { deleteOrder, isValidStatus, updateOrderStatus } from "@/lib/orders";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const body = (await request.json()) as { status?: unknown };

    if (!isValidStatus(body.status)) {
      return NextResponse.json({ error: "请选择正确的订单状态" }, { status: 400 });
    }

    const order = await updateOrderStatus(id, body.status);

    if (!order) {
      return NextResponse.json({ error: "订单不存在" }, { status: 404 });
    }

    return NextResponse.json({ order });
  } catch {
    return NextResponse.json({ error: "修改订单状态失败" }, { status: 500 });
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const deleted = await deleteOrder(id);

    if (!deleted) {
      return NextResponse.json({ error: "订单不存在" }, { status: 404 });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "删除订单失败" }, { status: 500 });
  }
}
