import type { Metadata } from "next";
import "./globals.css";
import "antd/dist/reset.css";
import 'reactflow/dist/style.css';
import Providers from "./providers";

export const metadata: Metadata = {
  title: "FlowMapper",
  description: "Mapeamento de Processos Empresariais",
};

export default function RootLayout({ children, }: { children: React.ReactNode; }) {
  return (
    <html lang="pt-BR">
      <body className="antialiased">
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
