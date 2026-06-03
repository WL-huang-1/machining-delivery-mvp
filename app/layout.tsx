import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "订单交期管理",
  description: "小型机械加工厂订单交期管理 MVP"
};

export default function RootLayout({
  children
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>
        <header className="site-header">
          <Link className="brand" href="/">
            订单交期管理
          </Link>
          <nav>
            <Link href="/">首页提醒</Link>
            <Link href="/orders">订单列表</Link>
            <Link className="nav-button" href="/orders/new">
              新增订单
            </Link>
          </nav>
        </header>
        <main className="page-shell">{children}</main>
      </body>
    </html>
  );
}
