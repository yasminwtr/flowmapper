export interface Area {
    id: number;
    name: string;
    isNew?: boolean;
}

export interface ProcessNode {
  id: number;
  name: string;
  parentId?: number | null;
  areaId?: number;
  description?: string;
  status?: ProcessStatus;
  criticality?: ProcessCriticality;
  type?: ProcessType;
  tools?: string[];
  responsibles?: string[];
  documents?: Document[];
  children?: ProcessNode[];
}

export interface Document {
    id?: number;
    type: "FILE" | "LINK";
    name: string;
    url: string;
}

export enum ProcessStatus {
    ACTIVE = "ACTIVE",
    INACTIVE = "INACTIVE",
    DRAFT = "DRAFT",
}

export enum ProcessCriticality {
    LOW = "LOW",
    MEDIUM = "MEDIUM",
    HIGH = "HIGH",
}

export enum ProcessType {
    MANUAL = "MANUAL",
    SYSTEM = "SYSTEM",
    HYBRID = "HYBRID",
}

export type FormMode = "ROOT" | "CHILD" | "EDIT";