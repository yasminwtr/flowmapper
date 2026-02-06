"use client";

import { useRef } from "react";
import Draggable from "react-draggable";
import { Divider, Tag } from "antd";
import { CloseOutlined, ToolOutlined, UserOutlined, FileTextOutlined, LinkOutlined, FilePdfOutlined, } from "@ant-design/icons";
import { processTypeConfig, processCriticalityConfig, processStatusColor } from "./ProcessVisual";
import { ProcessCriticality, ProcessStatus, ProcessType } from "@/types";
import { ProcessNode } from "@/types";

interface Props {
    selectedNode: ProcessNode;
    onClose: () => void;
}

export function ProcessDetailsCard({ selectedNode, onClose }: Props) {
    const nodeRef = useRef<HTMLDivElement>(null);
    const statusKey = selectedNode.status as ProcessStatus;
    const typeKey = selectedNode.type as ProcessType;
    const criticalityKey = selectedNode.criticality as ProcessCriticality;

    return (
        <Draggable handle=".drag-handle" nodeRef={nodeRef} bounds="parent">
            <div
                ref={nodeRef}
                className="absolute top-4 right-4 w-96 bg-white rounded-xl shadow-sm border border-gray-100 z-50 overflow-hidden animate-in fade-in slide-in-from-right-4 duration-300"
            >
                <div className="drag-handle cursor-pointer bg-gradient-to-r from-blue-50 to-white px-5 py-4 border-b border-gray-100 flex justify-between items-center">
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-6 bg-blue-500 rounded-full"></div>
                        <span className="font-bold text-gray-800 text-base">
                            {selectedNode.parentId
                                ? "Detalhes do Subprocesso"
                                : "Detalhes do Processo"}
                        </span>
                    </div>

                    <button
                        onClick={onClose}
                        className="cursor-pointer p-1.5 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                        <CloseOutlined style={{ fontSize: 16 }} />
                    </button>
                </div>

                <div className="p-5 max-h-[calc(100vh-100px)] overflow-y-auto custom-scrollbar">
                    <div className="space-y-5">
                        <div>
                            <h3 className="text-lg font-bold text-blue-600 leading-tight mb-1">
                                {selectedNode.name}
                            </h3>

                            {selectedNode.description ? (
                                <p className="text-sm text-gray-600 leading-relaxed italic">
                                    "{selectedNode.description}"
                                </p>
                            ) : (
                                <p className="text-xs text-gray-400 italic">
                                    Sem descrição disponível
                                </p>
                            )}
                        </div>

                        <Divider className="my-0" />

                        <div className="grid grid-cols-3 gap-5">
                            <div className="flex flex-col gap-1">
                                <span className="text-[10px] uppercase tracking-wider font-bold text-gray-400">
                                    Status
                                </span>
                                <Tag
                                    className="w-fit"
                                    style={{
                                        backgroundColor: processStatusColor[statusKey]?.bgColor || "#f3f4f6",
                                        color: processStatusColor[statusKey]?.color || "#4b5563",
                                    }}
                                >
                                    {processStatusColor[statusKey]?.label || "N/A"}
                                </Tag>
                            </div>

                            <div className="flex flex-col gap-1">
                                <span className="text-[10px] uppercase tracking-wider font-bold text-gray-400">
                                    Criticidade
                                </span>
                                <Tag
                                    className="w-fit"
                                    style={{
                                        backgroundColor: processCriticalityConfig[criticalityKey]?.bgColor,
                                        color: processCriticalityConfig[criticalityKey]?.textColor,
                                    }}
                                >
                                    {processCriticalityConfig[criticalityKey]?.label || "N/A"}
                                </Tag>
                            </div>

                            <div className="flex flex-col gap-1">
                                <span className="text-[10px] uppercase tracking-wider font-bold text-gray-400">
                                    Tipo
                                </span>
                                <Tag
                                    className="w-fit"
                                    style={{
                                        backgroundColor: processTypeConfig[typeKey]?.bgColor,
                                        color: processTypeConfig[typeKey]?.textColor,
                                    }}
                                >
                                    {processTypeConfig[typeKey]?.label || "N/A"}
                                </Tag>
                            </div>
                        </div>

                        <div className="space-y-6 pt-2">
                            {selectedNode.responsibles && selectedNode.responsibles.length > 0 ? (
                                <div className="flex flex-col gap-1.5">
                                    <div className="flex items-center gap-2 text-gray-700">
                                        <UserOutlined className="text-blue-500" />
                                        <span className="text-xs font-bold uppercase">
                                            Responsáveis
                                        </span>
                                    </div>

                                    <div className="flex flex-wrap gap-1">
                                        {selectedNode.responsibles.map((responsible, idx) => (
                                            <Tag key={idx} className="m-0 bg-blue-50 text-blue-700">
                                                {responsible}
                                            </Tag>
                                        ))}
                                    </div>
                                </div>
                            ) : null}

                            {selectedNode.tools && selectedNode.tools.length > 0 ? (
                                <div className="flex flex-col gap-1.5">
                                    <div className="flex items-center gap-2 text-gray-700">
                                        <ToolOutlined className="text-blue-500" />
                                        <span className="text-xs font-bold uppercase">
                                            Sistemas / Ferramentas
                                        </span>
                                    </div>

                                    <div className="flex flex-wrap gap-1">
                                        {selectedNode.tools.map((tool, idx) => (
                                            <Tag key={idx} className="m-0 bg-gray-50">
                                                {tool}
                                            </Tag>
                                        ))}
                                    </div>
                                </div>
                            ) : null}

                            {selectedNode.documents && selectedNode.documents.length > 0 ? (
                                <div className="flex flex-col gap-2">
                                    <div className="flex items-center gap-2 text-gray-700">
                                        <FileTextOutlined className="text-blue-500" />
                                        <span className="text-xs font-bold uppercase">
                                            Documentos / Links
                                        </span>
                                    </div>

                                    <div className="flex flex-col gap-2 pl-1">
                                        {selectedNode.documents.map((doc, idx) => {
                                            const isFile = doc.type === "FILE";
                                            const href = isFile ? `${process.env.NEXT_PUBLIC_API_URL}/download/${doc.id}` : doc.url;

                                            const handleClick = async (e: React.MouseEvent) => {
                                                if (!isFile) return; 
                                                e.preventDefault();

                                                try {
                                                    const res = await fetch(href, { method: "HEAD" });
                                                    if (!res.ok) {
                                                        console.warn("Arquivo não disponível");
                                                        return;
                                                    }

                                                    const link = document.createElement("a");
                                                    link.href = href;
                                                    link.download = doc.name;
                                                    document.body.appendChild(link);
                                                    link.click();
                                                    link.remove();
                                                } catch (err) {
                                                    console.error("Erro ao baixar arquivo:", err);
                                                }
                                            };

                                            const Icon = isFile ? FilePdfOutlined : LinkOutlined;

                                            return (
                                                <a
                                                    key={idx}
                                                    href={isFile ? undefined : href}
                                                    target={isFile ? undefined : "_blank"}
                                                    rel="noopener noreferrer"
                                                    className="text-sm text-blue-600 hover:underline flex gap-2 cursor-pointer"
                                                    onClick={handleClick}
                                                >
                                                    <Icon className="mt-1 text-gray-400" />
                                                    <span className="break-all">{doc.name}</span>
                                                </a>
                                            );
                                        })}
                                    </div>
                                </div>
                            ) : null}
                        </div>
                    </div>
                </div>
            </div>
        </Draggable>
    );
}
