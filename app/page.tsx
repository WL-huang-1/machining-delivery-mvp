import Link from "next/link";
import { ReminderSection } from "@/components/ReminderSection";
import { getRemainingDays, isCompletedStatus } from "@/lib/date";
import { getOrders } from "@/lib/orders";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const orders = await getOrders();
  const activeOrders = orders.filter((order) => !isCompletedStatus(order.status));

  const overdueOrders = activeOrders.filter(
    (order) => getRemainingDays(order.deliveryDate) < 0
  );
  const todayOrders = activeOrders.filter(
    (order) => getRemainingDays(order.deliveryDate) === 0
  );
  const threeDayOrders = activeOrders.filter((order) => {
    const days = getRemainingDays(order.deliveryDate);
    return days > 0 && days <= 3;
  });
  const sevenDayOrders = activeOrders.filter((order) => {
    const days = getRemainingDays(order.deliveryDate);
    return days > 3 && days <= 7;
  });

  return (
    <div className="stack">
      <div className="page-heading">
        <div>
          <p className="eyebrow">MVP 看板</p>
          <h1>交期提醒</h1>
        </div>
        <div className="heading-actions">
          <Link className="secondary-button" href="/orders">
            查看订单列表
          </Link>
          <Link className="primary-link" href="/orders/new">
            新增订单
          </Link>
        </div>
      </div>

      <div className="reminder-grid">
        <ReminderSection title="已逾期" orders={overdueOrders} tone="red" />
        <ReminderSection title="今天到期" orders={todayOrders} tone="red" />
        <ReminderSection title="3天内到期" orders={threeDayOrders} tone="red" />
        <ReminderSection title="7天内到期" orders={sevenDayOrders} tone="yellow" />
      </div>
    </div>
  );
}
