"use client";

import { Tree, Button, Tooltip, Spin, Empty, Typography } from "antd";
import type { DataNode, TreeProps } from "antd/es/tree";
import { DownOutlined, FolderOutlined, FileOutlined, PlusOutlined, ApartmentOutlined, } from "@ant-design/icons";

interface Props {
  treeData: DataNode[];
  loading: boolean;
  editingProcessId: number | null;
  onSelect: TreeProps["onSelect"];
  onAddRoot: (areaId: number) => void;
  onAddChild: (process: any) => void;
}

export function ProcessTree({ treeData, loading, editingProcessId, onSelect, onAddRoot, onAddChild, }: Props) {
  const { Title, Text } = Typography;

  return (
    <div className="h-full flex flex-col">
      <div className="flex justify-between items-center mb-4">
        <Title level={4} className="!mb-0 flex items-center gap-2">
          Estrutura de Processos
        </Title>
      </div>

      <Spin spinning={loading} tip="Carregando processos..." className="flex-1">
        {treeData.length > 0 ? (
          <div className="flex-1 pr-2 custom-scrollbar">
            <Tree
              showLine={{ showLeafIcon: false }}
              switcherIcon={<DownOutlined />}
              treeData={treeData}
              onSelect={onSelect}
              titleRender={(node: any) => {
                const isArea = String(node.key).startsWith("area-");
                const isProcess = !!node.process;

                return (
                  <div className="flex justify-between group w-full gap-2">
                    <div className="flex gap-2">
                      {isArea ? (
                        <ApartmentOutlined className="text-blue-600" />
                      ) : node.children?.length ? (
                        <FolderOutlined className="text-amber-500" />
                      ) : (
                        <FileOutlined className="text-blue-400" />
                      )}

                      <Text
                        strong={
                          !isArea && editingProcessId === node.process?.id
                        }
                      >
                        {node.title}
                      </Text>
                    </div>

                    {(isArea || isProcess) && (
                      <Tooltip title={isArea ? "Adicionar processo" : "Adicionar subprocesso"}>
                        <Button
                          size="small"
                          type="text"
                          className="opacity-0 group-hover:opacity-100 transition-opacity"
                          icon={<PlusOutlined />}
                          onClick={(e) => {
                            e.stopPropagation();

                            if (isArea) {
                              onAddRoot(node.areaId);
                            } else {
                              onAddChild(node.process);
                            }
                          }}
                        />
                      </Tooltip>
                    )}
                  </div>
                );
              }}
            />
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center py-12">
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description="Nenhum registro encontrado"
            />
          </div>
        )}
      </Spin>
    </div>
  );
}
