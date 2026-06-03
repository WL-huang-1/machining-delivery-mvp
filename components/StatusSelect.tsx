"use client";

import { ORDER_STATUSES, type OrderStatus } from "@/lib/types";

type StatusSelectProps = {
  value: OrderStatus;
  disabled?: boolean;
  onChange: (status: OrderStatus) => void;
};

export function StatusSelect({ value, disabled, onChange }: StatusSelectProps) {
  return (
    <select
      className="status-select"
      value={value}
      disabled={disabled}
      onChange={(event) => onChange(event.target.value as OrderStatus)}
    >
      {ORDER_STATUSES.map((status) => (
        <option key={status} value={status}>
          {status}
        </option>
      ))}
    </select>
  );
}
