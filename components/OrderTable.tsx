"use client";

import { useState } from "react";
import { getRemainingText, getUrgencyLevel, sortByDeliveryDate } from "@/lib/date";
import { ORDER_STATUSES, type Order, type OrderStatus } from "@/lib/types";
import { StatusSelect } from "@/components/StatusSelect";

type OrderTableProps = {
  initialOrders: Order[];
};

function getRowClass(order: Order) {
  return `order-row urgency-${getUrgencyLevel(order)}`;
}

export function OrderTable({ initialOrders }: OrderTableProps) {
  const [orders, setOrders] = useState(sortByDeliveryDate(initialOrders));
  const [keyword, setKeyword] = useState("");
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "全部">("全部");
  const [busyId, setBusyId] = useState<string | null>(null);

  const filteredOrders = orders.filter((order) => {
    const normalizedKeyword = keyword.trim().toLowerCase();
    const matchesKeyword =
      normalizedKeyword.length === 0 ||
      order.customerName.toLowerCase().includes(normalizedKeyword) ||
      order.productName.toLowerCase().includes(normalizedKeyword);
    const matchesStatus =
      statusFilter === "全部" || order.status === statusFilter;

    return matchesKeyword && matchesStatus;
  });

  async function changeStatus(orderId: string, status: OrderStatus) {
    setBusyId(orderId);

    const response = await fetch(`/api/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status })
    });

    if (!response.ok) {
      alert("修改状态失败，请稍后再试。");
      setBusyId(null);
      return;
    }

    const data = (await response.json()) as { order: Order };

    setOrders((currentOrders) =>
      sortByDeliveryDate(
        currentOrders.map((order) =>
          order.id === orderId ? data.order : order
        )
      )
    );
    setBusyId(null);
  }

  async function deleteOneOrder(order: Order) {
    const confirmed = window.confirm(`确定删除订单 ${order.orderNo} 吗？`);

    if (!confirmed) {
      return;
    }

    setBusyId(order.id);

    const response = await fetch(`/api/orders/${order.id}`, {
      method: "DELETE"
    });

    if (!response.ok) {
      alert("删除订单失败，请稍后再试。");
      setBusyId(null);
      return;
    }

    setOrders((currentOrders) =>
      currentOrders.filter((currentOrder) => currentOrder.id !== order.id)
    );
    setBusyId(null);
  }

  return (
    <>
      <div className="order-filters">
        <label>
          搜索客户/产品
          <input
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            placeholder="输入客户名或产品名"
          />
        </label>
        <label>
          状态筛选
          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value as OrderStatus | "全部")
            }
          >
            <option value="全部">全部</option>
            {ORDER_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </label>
      </div>

      {orders.length === 0 ? (
        <div className="empty-state">
          还没有订单。先新增一条订单，就可以看到交期提醒。
        </div>
      ) : null}

      {orders.length > 0 && filteredOrders.length === 0 ? (
        <div className="empty-state">没有找到符合条件的订单。</div>
      ) : null}

      {filteredOrders.length > 0 ? (
      <div className="table-wrap desktop-only">
        <table>
          <thead>
            <tr>
              <th>订单号</th>
              <th>客户名</th>
              <th>产品名</th>
              <th>数量</th>
              <th>交货日期</th>
              <th>状态</th>
              <th>剩余天数</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.map((order) => (
              <tr className={getRowClass(order)} key={order.id}>
                <td>{order.orderNo}</td>
                <td>{order.customerName}</td>
                <td>{order.productName}</td>
                <td>{order.quantity}</td>
                <td>{order.deliveryDate}</td>
                <td>
                  <StatusSelect
                    value={order.status}
                    disabled={busyId === order.id}
                    onChange={(status) => changeStatus(order.id, status)}
                  />
                </td>
                <td>{getRemainingText(order.deliveryDate)}</td>
                <td>
                  <button
                    className="danger-button"
                    type="button"
                    disabled={busyId === order.id}
                    onClick={() => deleteOneOrder(order)}
                  >
                    删除
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      ) : null}

      {filteredOrders.length > 0 ? (
      <div className="mobile-cards mobile-only">
        {filteredOrders.map((order) => (
          <article className={getRowClass(order)} key={order.id}>
            <div className="mobile-card-header">
              <strong>{order.orderNo}</strong>
              <span>{getRemainingText(order.deliveryDate)}</span>
            </div>
            <dl className="mobile-card-list">
              <div>
                <dt>客户</dt>
                <dd>{order.customerName}</dd>
              </div>
              <div>
                <dt>产品</dt>
                <dd>{order.productName}</dd>
              </div>
              <div>
                <dt>数量</dt>
                <dd>{order.quantity}</dd>
              </div>
              <div>
                <dt>交货日期</dt>
                <dd>{order.deliveryDate}</dd>
              </div>
            </dl>
            <div className="mobile-card-actions">
              <StatusSelect
                value={order.status}
                disabled={busyId === order.id}
                onChange={(status) => changeStatus(order.id, status)}
              />
              <button
                className="danger-button"
                type="button"
                disabled={busyId === order.id}
                onClick={() => deleteOneOrder(order)}
              >
                删除
              </button>
            </div>
          </article>
        ))}
      </div>
      ) : null}
    </>
  );
}
