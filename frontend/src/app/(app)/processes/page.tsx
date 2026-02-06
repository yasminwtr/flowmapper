"use client";

import { useEffect, useState } from "react";
import { Form, message, Modal, Typography } from "antd";
import type { DataNode, TreeProps } from "antd/es/tree";
import { getProcessesByArea, createProcess, updateProcess, deleteProcess } from "@/services/processes";
import { getAreas } from "@/services/areas";
import { ApartmentOutlined, ExclamationCircleOutlined } from "@ant-design/icons";
import { Area, FormMode, ProcessNode, Document } from "@/types";
import { ProcessTree } from "./components/ProcessTree";
import { ProcessForm } from "./components/ProcessForm";
import './styles.css'

export default function ProcessPage() {
  const { Text } = Typography;
  const [areas, setAreas] = useState<Area[]>([]);
  const [selectedArea, setSelectedArea] = useState<number | null>(null);
  const [treeData, setTreeData] = useState<DataNode[]>([]);
  const [loading, setLoading] = useState(false);
  const [formMode, setFormMode] = useState<FormMode>("ROOT");
  const [parentProcessId, setParentProcessId] = useState<number | null>(null);
  const [editingProcessId, setEditingProcessId] = useState<number | null>(null);
  const [form] = Form.useForm();

  const buildTree = async () => {
    setLoading(true);

    try {
      const areasData = await getAreas();

      const areaNodes: DataNode[] = await Promise.all(
        areasData.map(async (area) => {
          const processes = await getProcessesByArea(area.id);

          return {
            key: `area-${area.id}`,
            title: area.name,
            selectable: false,
            icon: <ApartmentOutlined />,
            areaId: area.id,
            children: mapToTree(processes),
          };
        })
      );

      setAreas(areasData);
      setTreeData(areaNodes);
      if (!selectedArea && areasData.length > 0) {
        setSelectedArea(areasData[0].id);
        setFormMode("ROOT");
        setParentProcessId(null);
        setEditingProcessId(null);
        form.resetFields();
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    buildTree();
  }, []);

  const mapToTree = (processes: ProcessNode[]): DataNode[] => {
    return processes.map((p) => ({
      key: `process-${p.id}`,
      title: p.name,
      process: p,
      children: p.children ? mapToTree(p.children) : [],
    }));
  };

  const onSelect: TreeProps["onSelect"] = (_, info) => {
    const node: any = info.node;
    if (!node.process) return;

    setFormMode("EDIT");
    setEditingProcessId(node.process.id);
    setParentProcessId(node.process.parentId ?? null);
    setSelectedArea(node.process.areaId);

    const files = (node.process.documents || [])
      .filter((doc: Document) => doc.type === 'FILE')
      .map((doc: Document, index: number) => ({
        uid: `file-${doc.name}-${index}`,
        name: doc.name,
        status: 'done',
        url: doc.url,
      }));

    const links = (node.process.documents || [])
      .filter((doc: Document) => doc.type === 'LINK')
      .map((doc: Document) => doc.url);

    form.setFieldsValue({
      name: node.process.name,
      description: node.process.description,
      status: node.process.status,
      criticality: node.process.criticality,
      type: node.process.type,
      tools: node.process.tools,
      responsibles: node.process.responsibles,
      files,
      links,
    });
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (!selectedArea) return;

      const linkDocuments = (values.links || []).map((link: string) => ({
        type: "LINK",
        name: link,
        url: link,
      }));

      const fileDocuments = (values.files || []).map((file: any) => ({
        type: "FILE",
        name: file.name,
        url: file.url || file.response?.url,
      }));

      const payload = {
        name: values.name,
        description: values.description,
        status: values.status,
        criticality: values.criticality,
        type: values.type,
        tools: values.tools || [],
        responsibles: values.responsibles || [],
        documents: [...linkDocuments, ...fileDocuments],
      };

      if (formMode === "EDIT" && editingProcessId) {
        await updateProcess(editingProcessId, payload);
        message.success("Processo atualizado com sucesso");

        await buildTree();

        setFormMode("EDIT");
        setEditingProcessId(editingProcessId);
        form.setFieldsValue(payload);
        return;

      } else {
        const created = await createProcess({
          ...payload,
          areaId: selectedArea,
          parentId: formMode === "CHILD" ? parentProcessId : null,
        });
        message.success("Processo criado com sucesso");

        await buildTree();

        setFormMode("EDIT");
        setEditingProcessId(created.id);
        form.setFieldsValue(payload);
      }
    } catch (err) {
      console.log(err);
    }
  };

  const handleDelete = () => {
    if (!editingProcessId || !selectedArea) return;

    Modal.confirm({
      title: "Confirmar exclusão",
      icon: <ExclamationCircleOutlined className="text-red-500" />,
      content: (
        <div>
          <p>Tem certeza que deseja excluir este processo?</p>
          <Text type="danger" className="mt-1 block">
            Subprocessos vinculados também serão excluídos permanentemente.
          </Text>
        </div>
      ),
      okText: "Excluir",
      okType: "danger",
      cancelText: "Cancelar",
      async onOk() {
        try {
          await deleteProcess(editingProcessId);
          message.success("Processo excluído com sucesso");

          form.resetFields();
          setFormMode("ROOT");
          setEditingProcessId(null);
          setParentProcessId(null);

          await buildTree();
        } catch (err) {
          console.error(err);
          message.error("Erro ao excluir o processo");
        }
      },
    });
  };

  return (
    <div className="bg-gray-50 md:p-8">
      <div className="w-full space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          <ProcessTree
            treeData={treeData}
            loading={loading}
            editingProcessId={editingProcessId}
            onSelect={onSelect}
            onAddRoot={(areaId) => {
              setFormMode("ROOT");
              setSelectedArea(areaId);
              setParentProcessId(null);
              setEditingProcessId(null);
              form.resetFields();
            }}
            onAddChild={(process) => {
              setFormMode("CHILD");
              setSelectedArea(process.areaId);
              setParentProcessId(process.id);
              setEditingProcessId(null);
              form.resetFields();
            }}
          />

          <ProcessForm
            form={form}
            formMode={formMode}
            onSubmit={handleSubmit}
            onDelete={handleDelete}
            onCancel={() => {
              form.resetFields();
            }}
            onResetToRoot={() => {
              setFormMode("ROOT");
              setEditingProcessId(null);
            }}
          />

        </div>
      </div>
    </div>
  );
}