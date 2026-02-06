import { SettingOutlined, LaptopOutlined, SyncOutlined, AlertOutlined, } from "@ant-design/icons";

export const processTypeConfig = {
  MANUAL: {
    label: "Manual",
    bgColor: "#eff6ff",
    textColor: "#1d4ed8",
    icon: <SettingOutlined />,
  },
  SYSTEM: {
    label: "Sistema",
    bgColor: "#e0f2fe",
    textColor: "#0369a1",
    icon: <LaptopOutlined />,
  },
  HYBRID: {
    label: "Híbrido",
    bgColor: "#eef2ff",
    textColor: "#4338ca",
    icon: <SyncOutlined />,
  },
};

export const processCriticalityConfig = {
  LOW: {
    label: "Baixa",
    bgColor: "#ecfdf5",
    textColor: "#047857",
    icon: <AlertOutlined />,
  },
  MEDIUM: {
    label: "Média",
    bgColor: "#fefce8",
    textColor: "#b45309",
    icon: <AlertOutlined />,
  },
  HIGH: {
    label: "Alta",
    bgColor: "#fef2f2",
    textColor: "#b91c1c",
    icon: <AlertOutlined />,
  },
};

export const processStatusColor = {
  ACTIVE: {
    label: "Ativo",
    color: "#10b981",
    bgColor: "#e8fcf2",
  },
  INACTIVE: {
    label: "Inativo",
    color: "#6b7280",
    bgColor: "#f3f4f6",
  },
  DRAFT: {
    label: "Rascunho",
    color: "#3b82f6",
    bgColor: "#eff6ff",
  },
};