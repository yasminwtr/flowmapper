"use client";

import { ConfigProvider } from "antd";
import { AntdRegistry } from "@ant-design/nextjs-registry";
import ptBR from "antd/locale/pt_BR";

export default function Providers({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AntdRegistry>
      <ConfigProvider locale={ptBR}>
        {children}
      </ConfigProvider>
    </AntdRegistry>
  );
}
