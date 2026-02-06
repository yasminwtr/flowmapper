"use client";

import dagre from "dagre";
import React from "react";
import jsPDF from "jspdf";
import { useEffect, useState, useCallback, useRef } from "react";
import ReactFlow, { Background, Controls, Node, Edge, Handle, Position, applyNodeChanges, applyEdgeChanges, NodeResizer, NodeChange } from "reactflow";
import { FileImageOutlined, FilePdfOutlined } from "@ant-design/icons";
import { Select, Tooltip, Spin, Divider, Button, Space } from "antd";
import { getProcessesByArea } from "@/services/processes";
import { getAreas } from "@/services/areas";
import { toPng } from "html-to-image";
import { ProcessDetailsCard } from "./components/ProcessDetailsCard";
import { processTypeConfig, processCriticalityConfig, processStatusColor } from "./components/ProcessVisual";
import "reactflow/dist/style.css";
import { Area, ProcessCriticality, ProcessNode, ProcessStatus, ProcessType } from "@/types";
import './styles.css'

function calculateBoundingBox(nodes: Node[]) {
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;

    nodes.forEach((n) => {
        minX = Math.min(minX, n.position.x);
        minY = Math.min(minY, n.position.y);
        maxX = Math.max(maxX, n.position.x + 260);
        maxY = Math.max(maxY, n.position.y + 160);
    });

    const paddingX = 40;
    const paddingY = 60;

    return {
        minX,
        minY,
        width: Math.max(400, maxX - minX + paddingX * 2),
        height: Math.max(300, maxY - minY + paddingY * 2),
        offsetX: paddingX - minX,
        offsetY: paddingY - minY,
    };
}

function AreaGroup({ data, selected }: any) {
    return (
        <div className="relative rounded-2xl border-2 border-dashed border-blue-300 bg-blue-50/40 w-full h-full">
            <NodeResizer
                isVisible={selected}
                minWidth={400}
                minHeight={300}
                lineClassName="border-blue-400"
                handleClassName="bg-blue-500"
            />

            <div className="absolute -top-4 left-6 bg-white px-4 py-1.5 rounded-full shadow-sm border border-blue-200">
                <span className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                    {data.label}
                </span>
            </div>
        </div>
    );
}

function ProcessCard({ data }: any) {
    const opacity = data.status === "INACTIVE" ? 0.5 : data.status === "DRAFT" ? 0.8 : 1;
    const statusKey = data.status as ProcessStatus;
    const typeKey = data.type as ProcessType;
    const criticalityKey = data.criticality as ProcessCriticality;

    return (
        <div
            className="group relative transition-all duration-200 hover:shadow-xl"
            style={{
                width: 240,
                background: "#fff",
                borderRadius: "12px",
                border: "1px solid #f3f4f6",
                borderLeft: `6px solid ${processStatusColor[statusKey]?.color || "#e5e7eb"}`,
                padding: "12px 14px",
                boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)",
                opacity,
            }}
        >
            <div className="absolute -top-2 -right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="bg-white border border-gray-100 rounded-full p-1 shadow-sm">
                    <div
                        className="w-2 h-2 rounded-full animate-pulse"
                        style={{ background: processStatusColor[statusKey]?.color || "#e5e7eb" }}
                    ></div>
                </div>
            </div>

            <div className="mb-3">
                <span className="text-[10px] uppercase tracking-widest font-bold text-gray-400 block mb-0.5">
                    {data.hasParent ? "Subprocesso" : "Processo"}
                </span>
                <strong className="text-sm leading-tight block text-gray-800 group-hover:text-blue-600 transition-colors line-clamp-2">
                    {data.label}
                </strong>
            </div>

            <div className="flex items-center gap-2">
                {data.type && processTypeConfig[typeKey] && (
                    <Tooltip title="Tipo">
                        <div className={`flex items-center gap-1 px-2 py-0.5 rounded-full border border-transparent hover:border-current transition-all`} style={{
                            backgroundColor: processTypeConfig[typeKey]?.bgColor,
                            color: processTypeConfig[typeKey]?.textColor,
                        }}>
                            <span className="text-[14px] leading-none">{processTypeConfig[typeKey].icon}</span>
                            <span className="text-[10px] font-bold uppercase">{processTypeConfig[typeKey].label}</span>
                        </div>
                    </Tooltip>
                )}

                {data.criticality && processCriticalityConfig[criticalityKey] && (
                    <Tooltip title="Criticidade">
                        <div className={`flex items-center gap-1 px-2 py-0.5 rounded-full border border-transparent hover:border-current transition-all`} style={{
                            backgroundColor: processCriticalityConfig[criticalityKey]?.bgColor,
                            color: processCriticalityConfig[criticalityKey]?.textColor,
                        }}>
                            <span className="text-[14px] leading-none">{processCriticalityConfig[criticalityKey].icon}</span>
                            <span className="text-[10px] font-bold uppercase">{processCriticalityConfig[criticalityKey].label}</span>
                        </div>
                    </Tooltip>
                )}
            </div>

            {data.hasParent && (
                <Handle
                    type="target"
                    position={Position.Top}
                    className="!bg-blue-400 !w-2 !h-2 !border-none"
                    style={{ opacity: 0 }}
                />
            )}

            <Handle
                type="source"
                position={Position.Bottom}
                className="!bg-blue-400 !w-2 !h-2 !border-none"
                style={{ opacity: 0 }}
            />
            
            <div className="absolute inset-0 rounded-[12px] pointer-events-none border-2 border-transparent group-hover:border-blue-500/10 transition-all"></div>
        </div>
    );
}

const nodeTypes = {
    process: ProcessCard,
    area: AreaGroup,
};

const dagreGraph = new dagre.graphlib.Graph();
dagreGraph.setDefaultEdgeLabel(() => ({}));

function layoutNodes(nodes: Node[], edges: Edge[]) {
    dagreGraph.setGraph({
        rankdir: "TB",
        ranksep: 140,
        nodesep: 100,
    });

    nodes.forEach((node) => {
        dagreGraph.setNode(node.id, { width: 260, height: 160 });
    });

    edges.forEach((edge) => {
        dagreGraph.setEdge(edge.source, edge.target);
    });

    dagre.layout(dagreGraph);

    return nodes.map((node) => {
        const pos = dagreGraph.node(node.id);
        return {
            ...node,
            position: {
                x: pos.x - 130,
                y: pos.y - 80,
            },
        };
    });
}

export default function ProcessBoard() {
    const [areas, setAreas] = useState<Area[]>([]);
    const [selectedAreas, setSelectedAreas] = useState<number[]>([]);
    const [selectedNode, setSelectedNode] = useState<ProcessNode | null>(null);
    const flowWrapperRef = useRef<HTMLDivElement>(null);
    const [exporting, setExporting] = useState<"pdf" | "png" | null>(null);

    const [nodes, setNodes] = useState<Node[]>([]);
    const [edges, setEdges] = useState<Edge[]>([]);
    const [loading, setLoading] = useState(true);

    const handleNodeClick = useCallback((_: any, node: Node) => {
        const process = node.data.process as ProcessNode;
        setSelectedNode(process);
    }, []);

    useEffect(() => {
        async function loadAreas() {
            const data = await getAreas();
            setAreas(data);
            if (data.length > 0) {
                setSelectedAreas([data[0].id]);
            }
        }
        loadAreas();
    }, []);

    const onNodesChange = useCallback(
        (changes: NodeChange[]) => {
            setNodes((nds) => applyNodeChanges(changes, nds));
        },
        []
    );

    const exportPNG = async () => {
        if (!flowWrapperRef.current) return;

        try {
            setExporting("png");

            const dataUrl = await toPng(flowWrapperRef.current, {
                backgroundColor: "#ffffff",
                pixelRatio: 2,
            });

            const link = document.createElement("a");
            link.download = "Mapa_de_Processos.png";
            link.href = dataUrl;
            link.click();
        } finally {
            setExporting(null);
        }
    };

    const exportPDF = async () => {
        if (!flowWrapperRef.current) return;

        try {
            setExporting("pdf");

            const dataUrl = await toPng(flowWrapperRef.current, {
                backgroundColor: "#ffffff",
                pixelRatio: 2,
            });

            const pdf = new jsPDF({
                orientation: "landscape",
                unit: "px",
                format: "a4",
            });

            const imgProps = pdf.getImageProperties(dataUrl);
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

            pdf.addImage(dataUrl, "PNG", 0, 0, pdfWidth, pdfHeight);
            pdf.save("Mapa_de_Processos.pdf");
        } finally {
            setExporting(null);
        }
    };

    const onNodeDragStop = useCallback((_event: React.MouseEvent | React.TouchEvent, node: Node) => {
        setNodes((nds) => {
            const area = nds.find((n) => n.type === "area");
            if (!area) return nds;

            const width = Number(area.style?.width ?? 0);
            const height = Number(area.style?.height ?? 0);

            return nds.map((n) => {
                if (n.id !== node.id) return n;
                if (n.parentId !== area.id) return n;

                return {
                    ...n,
                    position: {
                        x: Math.max(0, Math.min(node.position.x, width - 260)),
                        y: Math.max(40, Math.min(node.position.y, height - 140)),
                    },
                };
            });
        });
    }, []);

    const buildFlow = useCallback(async () => {
        if (!selectedAreas.length) {
            setNodes([]);
            setEdges([]);
            setLoading(false);
            return;
        }

        setLoading(true);

        const newNodes: Node[] = [];
        const newEdges: Edge[] = [];

        let offsetX = 0;

        for (const areaId of selectedAreas) {
            const processes = await getProcessesByArea(areaId);
            const area = areas.find(a => a.id === areaId);

            const areaNodeId = `area-${areaId}`;
            const singleArea = selectedAreas.length === 1;

            if (!singleArea) {
                newNodes.push({
                    id: areaNodeId,
                    type: "area",
                    data: {
                        label: area?.name || "Área",
                        width: 900,
                        height: 600,
                    },
                    position: { x: offsetX, y: 0 },
                    style: { width: 900, height: 600 },
                });
            }

            const processNodes: Node[] = [];
            const areaEdges: Edge[] = [];

            const walk = (process: ProcessNode, parentId?: number) => {
                const nodeId = `process-${process.id}`;

                processNodes.push({
                    id: nodeId,
                    type: "process",
                    parentNode: singleArea ? undefined : areaNodeId,
                    extent: singleArea ? undefined : "parent",
                    data: {
                        label: process.name,
                        process,
                        type: process.type,
                        status: process.status,
                        criticality: process.criticality,
                        hasParent: !!parentId,
                    },
                    position: { x: 50, y: 80 },
                });

                if (parentId) {
                    areaEdges.push({
                        id: `e-${parentId}-${process.id}`,
                        source: `process-${parentId}`,
                        target: nodeId,
                        type: "smoothstep",
                    });
                }

                process.children?.forEach((child) => walk(child, process.id));
            };

            processes.forEach((p: ProcessNode) => walk(p));

            const layouted = layoutNodes(processNodes, areaEdges);
            const bounds = calculateBoundingBox(layouted);

            const shifted = layouted.map((n) => ({
                ...n,
                position: {
                    x: n.position.x + bounds.offsetX,
                    y: n.position.y + bounds.offsetY,
                },
            }));

            if (!singleArea) {
                const resizedAreaIndex = newNodes.findIndex(n => n.id === areaNodeId);
                if (resizedAreaIndex >= 0) {
                    newNodes[resizedAreaIndex] = {
                        ...newNodes[resizedAreaIndex],
                        style: { width: bounds.width, height: bounds.height },
                        data: { ...newNodes[resizedAreaIndex].data, width: bounds.width, height: bounds.height },
                    };
                }
            }

            newNodes.push(...shifted);
            newEdges.push(...areaEdges);

            offsetX += bounds.width + 120;
        }

        setNodes(newNodes);
        setEdges(newEdges);
        setLoading(false);
    }, [selectedAreas, areas]);

    useEffect(() => {
        buildFlow();
    }, [buildFlow]);

    return (
        <div className="bg-gray-50 rounded-lg space-y-4 h-full flex flex-col relative">
            {selectedNode && (
                <ProcessDetailsCard
                    selectedNode={selectedNode}
                    onClose={() => setSelectedNode(null)}
                />
            )}

            <div className="bg-white p-4 border-b border-gray-200 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm z-10">
                <div className="flex items-center gap-4 flex-1">
                    <div className="flex-1 max-w-md">
                        <span className="text-[10px] uppercase tracking-widest font-bold text-gray-400 block mb-1 ml-1">
                            Filtrar por áreas
                        </span>
                        <Select
                            mode="multiple"
                            allowClear
                            value={selectedAreas}
                            onChange={setSelectedAreas}
                            className="w-full custom-select-modern"
                            placeholder="Selecione as áreas para visualizar seus processos"
                            maxTagCount="responsive"
                            options={areas.map((a) => ({
                                value: a.id,
                                label: a.name,
                            }))}
                        />
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <Divider orientation="vertical" className="h-8 hidden md:block border-gray-200" />

                    <div className="flex flex-col items-end mr-2 hidden lg:flex">
                        <span className="text-[10px] uppercase tracking-widest font-bold text-gray-400 mb-1">
                            Exportar
                        </span>
                        <Space size="small">
                            <Button
                                type="primary"
                                icon={<FilePdfOutlined />}
                                onClick={exportPDF}
                                loading={exporting === "pdf"}
                                style={{ pointerEvents: exporting ? "none" : "auto" }}
                            >
                                PDF
                            </Button>

                            <Button
                                type="default"
                                icon={<FileImageOutlined />}
                                onClick={exportPNG}
                                loading={exporting === "png"}
                                style={{ pointerEvents: exporting ? "none" : "auto" }}
                            >
                                PNG
                            </Button>
                        </Space>
                    </div>
                </div>
            </div>

            <div ref={flowWrapperRef} className="flex-1 bg-white rounded-lg border border-gray-200/70 overflow-hidden mt-2">
                {loading ? (
                    <div className="h-full flex items-center justify-center">
                        <Spin />
                    </div>
                ) : (
                    <ReactFlow
                        nodes={nodes}
                        edges={edges}
                        nodeTypes={nodeTypes}
                        fitView
                        minZoom={0.2}
                        maxZoom={2}
                        panOnScroll
                        style={{ width: "100%", height: "100%" }}
                        onNodesChange={onNodesChange}
                        onNodeDragStop={onNodeDragStop}
                        onEdgesChange={(changes) => setEdges((eds) => applyEdgeChanges(changes, eds))}
                        onNodeClick={handleNodeClick}
                    >
                        <Background />
                        <Controls />
                    </ReactFlow>
                )}
            </div>
        </div>
    );
}