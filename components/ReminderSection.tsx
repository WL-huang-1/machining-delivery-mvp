import Link from "next/link";
import { getRemainingText } from "@/lib/date";
import type { Order } from "@/lib/types";

type ReminderSectionProps = {
  title: string;
  orders: Order[];
  tone: "red" | "yellow" | "neutral";
};

export function ReminderSection({ title, orders, tone }: ReminderSectionProps) {
  return (
    <section className={`reminder-section tone-${tone}`}>
      <div className="section-title-row">
        <h2>{title}</h2>
        <span>{orders.length} 单</span>
      </div>

      {orders.length === 0 ? (
        <p className="muted-text">暂无订单</p>
      ) : (
        <div className="reminder-list">
          {orders.map((order) => (
            <Link className="reminder-item" href="/orders" key={order.id}>
              <div>
                <strong>{order.orderNo}</strong>
                <p>
                  {order.customerName} / {order.productName}
                </p>
              </div>
              <div className="reminder-meta">
                <span>{order.deliveryDate}</span>
                <span>{getRemainingText(order.deliveryDate)}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
