import Link from "next/link";
import { OrderTable } from "@/components/OrderTable";
import { getOrders } from "@/lib/orders";

export const dynamic = "force-dynamic";

export default async function OrdersPage() {
  const orders = await getOrders();

  return (
    <div className="stack">
      <div className="page-heading">
        <div>
          <p className="eyebrow">全部订单</p>
          <h1>订单列表</h1>
        </div>
        <Link className="primary-link" href="/orders/new">
          新增订单
        </Link>
      </div>

      <OrderTable initialOrders={orders} />
    </div>
  );
}
