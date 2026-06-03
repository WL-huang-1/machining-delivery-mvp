"use client";

import type React from "react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ORDER_STATUSES, type OrderStatus } from "@/lib/types";

function getTodayString() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function OrderForm() {
  const router = useRouter();
  const today = getTodayString();

  const [customerName, setCustomerName] = useState("");
  const [productName, setProductName] = useState("");
  const [drawingNo, setDrawingNo] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [material, setMaterial] = useState("");
  const [receivedDate, setReceivedDate] = useState(today);
  const [deliveryDate, setDeliveryDate] = useState(today);
  const [status, setStatus] = useState<OrderStatus>("待加工");
  const [error, setError] = useState("");

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          productName,
          drawingNo,
          quantity: Number(quantity),
          material,
          receivedDate,
          deliveryDate,
          status
        })
      });

      if (!response.ok) {
        const data = (await response.json()) as { error?: string };
        setError(data.error ?? "新增订单失败，请检查填写内容。");
        return;
      }

      router.push("/orders");
    } catch {
      setError("新增订单失败，请稍后再试。");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="form-card">
      {error ? <p className="form-error">{error}</p> : null}

      <label>
        客户名
        <input
          value={customerName}
          onChange={(event) => setCustomerName(event.target.value)}
          placeholder="例如：华东精密"
          required
        />
      </label>

      <label>
        产品名
        <input
          value={productName}
          onChange={(event) => setProductName(event.target.value)}
          placeholder="例如：法兰盘"
          required
        />
      </label>

      <label>
        图纸编号
        <input
          value={drawingNo}
          onChange={(event) => setDrawingNo(event.target.value)}
          placeholder="例如：DRW-001"
          required
        />
      </label>

      <label>
        数量
        <input
          min="1"
          type="number"
          value={quantity}
          onChange={(event) => setQuantity(event.target.value)}
          required
        />
      </label>

      <label>
        材料
        <input
          value={material}
          onChange={(event) => setMaterial(event.target.value)}
          placeholder="例如：45钢"
          required
        />
      </label>

      <label>
        接单日期
        <input
          type="date"
          value={receivedDate}
          onChange={(event) => setReceivedDate(event.target.value)}
          required
        />
      </label>

      <label>
        交货日期
        <input
          type="date"
          value={deliveryDate}
          onChange={(event) => setDeliveryDate(event.target.value)}
          required
        />
      </label>

      <label>
        当前状态
        <select
          value={status}
          onChange={(event) => setStatus(event.target.value as OrderStatus)}
        >
          {ORDER_STATUSES.map((orderStatus) => (
            <option key={orderStatus} value={orderStatus}>
              {orderStatus}
            </option>
          ))}
        </select>
      </label>

      <button type="submit">新增订单</button>

      <style jsx>{`
        .form-card {
          display: flex;
          flex-direction: column;
          gap: 16px;
          padding: 20px;
          border: 1px solid #d9e0ea;
          border-radius: 8px;
          background: #ffffff;
        }

        label {
          display: flex;
          flex-direction: column;
          gap: 8px;
          color: #64748b;
          font-size: 14px;
          font-weight: 700;
        }

        input,
        select {
          width: 100%;
          min-height: 40px;
          padding: 0 12px;
          border: 1px solid #d9e0ea;
          border-radius: 6px;
          background: #ffffff;
          color: #1f2937;
          font: inherit;
        }

        button {
          min-height: 42px;
          border: 0;
          border-radius: 6px;
          background: #2563eb;
          color: #ffffff;
          font: inherit;
          font-weight: 700;
        }

        .form-error {
          margin: 0;
          padding: 12px;
          border: 1px solid #fecaca;
          border-radius: 6px;
          background: #fff1f2;
          color: #dc2626;
          font-weight: 700;
        }
      `}</style>
    </form>
  );
}
