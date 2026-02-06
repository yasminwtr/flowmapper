"use client";

import React, { useState, useEffect } from "react";
import { Layout, Menu, Typography, Button, Tooltip } from "antd";
import { ApartmentOutlined, FileTextOutlined, LogoutOutlined, UserOutlined, ProjectOutlined } from "@ant-design/icons";
import { getCurrentUser, logout } from "@/services/auth";
import { useRouter, usePathname } from "next/navigation";

const NAV_ITEMS = [
  {
    key: "/board",
    icon: <ProjectOutlined />,
    label: "Board",
  },
  {
    key: "/processes",
    icon: <ApartmentOutlined />,
    label: "Estrutura de Processos",
  },
  {
    key: "/area",
    icon: <FileTextOutlined />,
    label: "Áreas",
  },
];

const Sidebar: React.FC = () => {
  const [collapsed, setCollapsed] = useState(true);
  const router = useRouter();
  const pathname = usePathname();
  const { Sider } = Layout;
  const { Text, Title } = Typography;
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);

  useEffect(() => {
    setUser(getCurrentUser());
  }, []);

  const toggleSidebar = () => setCollapsed(!collapsed);

  return (
    <>
      {!collapsed && (
        <div
          className="fixed inset-0 bg-black/10 z-40 transition-opacity"
          onClick={() => setCollapsed(true)}
        />
      )}

      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={(value) => setCollapsed(value)}
        trigger={null}
        theme="light"
        width={260}
        collapsedWidth={80}
        className="h-screen !fixed left-0 top-0 z-50 border-r border-gray-100 shadow-xl transition-all duration-300 ease-in-out"
      >
        <div className="flex flex-col h-full">
          <div
            className="p-6 flex items-center cursor-pointer hover:bg-gray-50 transition-colors overflow-hidden whitespace-nowrap"
            onClick={toggleSidebar}
          >
            <div className="flex items-center gap-3 min-w-[32px]">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0 shadow-sm">
                <ApartmentOutlined style={{ color: "#fff", fontSize: 18 }} />
              </div>
              {!collapsed && (
                <Title level={4} className="!mb-0 !text-blue-600 font-bold">
                  FlowMapper
                </Title>
              )}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto py-4 custom-scrollbar">
            <Menu
              mode="inline"
              items={NAV_ITEMS}
              selectedKeys={[pathname]}
              onClick={({ key }) => {
                router.push(key);
                setCollapsed(true);
              }}
              className="border-none px-2"
            />
          </div>

          <div className="p-4 border-t border-gray-100 bg-white">
            <div className={`flex items-center ${collapsed ? "justify-center" : "gap-3 px-2"}`}>
              <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center flex-shrink-0">
                <UserOutlined className="text-gray-500" />
              </div>
              {!collapsed && (
                <div className="flex-1 min-w-0">
                  <Text strong className="block truncate text-sm">
                    {user?.name || "Usuário"}
                  </Text>
                  <Text type="secondary" className="block truncate text-xs">
                    {user?.email || ""}
                  </Text>
                </div>
              )}
            </div>

            {!collapsed && (
              <div className="mt-4 px-2">
                <Button
                  type="text"
                  danger
                  block
                  icon={<LogoutOutlined />}
                  className="flex items-center justify-start"
                  onClick={logout}
                >
                  Sair
                </Button>
              </div>
            )}
            {collapsed && (
              <div className="mt-4 flex justify-center">
                <Tooltip title="Sair" placement="right">
                  <Button
                    type="text"
                    danger
                    icon={<LogoutOutlined />}
                  />
                </Tooltip>
              </div>
            )}
          </div>
        </div>

        <style jsx global>{`
          .custom-scrollbar::-webkit-scrollbar {
            width: 4px;
          }
          .custom-scrollbar::-webkit-scrollbar-track {
            background: transparent;
          }
          .custom-scrollbar::-webkit-scrollbar-thumb {
            background: #e5e7eb;
            border-radius: 10px;
          }
          .ant-menu-item-selected {
            background-color: #eff6ff !important;
            color: #2563eb !important;
          }
        `}</style>
      </Sider>
    </>
  );
};

export default Sidebar;
