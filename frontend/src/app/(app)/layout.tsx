"use client";

import Sidebar from "@/components/Sidebar";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="h-full bg-gray-50">
      <Sidebar />

      <main className="h-full p-6 lg:ml-[80px] transition-all duration-300">
        {children}
      </main>
    </div>
  );
}
