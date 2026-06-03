import Link from "next/link";
import { OrderForm } from "@/components/OrderForm";

export default function NewOrderPage() {
  return (
    <div className="stack narrow">
      <div className="page-heading">
        <div>
          <p className="eyebrow">新建记录</p>
          <h1>新增订单</h1>
        </div>
        <Link className="secondary-button" href="/orders">
          返回列表
        </Link>
      </div>

      <OrderForm />
    </div>
  );
}
