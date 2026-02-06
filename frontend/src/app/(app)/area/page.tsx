"use client";

import { useEffect, useState } from "react";
import { Table, Button, Form, Input, message, Modal, Card, Space, Typography, } from "antd";
import { SearchOutlined } from "@ant-design/icons";
import { getAreas, createArea, updateArea, deleteArea } from "@/services/areas";
import { Area } from "@/types";

export default function AreasPage() {
  const { Title } = Typography;
  const [areas, setAreas] = useState<Area[]>([]);
  const [dataSource, setDataSource] = useState<Area[]>([]);
  const [loading, setLoading] = useState(false);
  const [expandedRowKeys, setExpandedRowKeys] = useState<number[]>([]);
  const [selectedRowKeys, setSelectedRowKeys] = useState<number[]>([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchAreas();
  }, []);

  const fetchAreas = async () => {
    setLoading(true);

    try {
      const data = await getAreas();
      setAreas(data);
      setDataSource(data);

    } catch {
      message.error("Erro ao carregar áreas");

    } finally {
      setLoading(false);
    }
  };

  const openCreateForm = () => {
    if (dataSource.some(item => item.isNew)) return;

    const newRow: Area = { id: -1, name: "", isNew: true };
    setDataSource([newRow, ...areas]);
    setExpandedRowKeys([-1]);
  };

  const handleCreate = async (values: { name: string }) => {
    try {
      await createArea(values);
      message.success("Área criada com sucesso!");
      setExpandedRowKeys([]);
      fetchAreas();

    } catch {
      message.error("Erro ao criar área");
    }
  };

  const handleUpdate = async (id: number, values: { name: string }) => {
    try {
      await updateArea(id, values);
      message.success("Área atualizada!");
      setExpandedRowKeys([]);
      fetchAreas();

    } catch {
      message.error("Erro ao atualizar área");
    }
  };

  const handleDeleteSelected = () => {
    if (!selectedRowKeys.length) return;

    Modal.confirm({
      title: "Confirmar exclusão",
      content: (
        <div>
          <p>Deseja excluir as áreas selecionadas?</p>
          <p className="text-red-500 mt-1">
            Processos vinculados também serão removidos.
          </p>
        </div>
      ),
      okText: "Excluir",
      okType: "danger",
      cancelText: "Cancelar",
      async onOk() {
        await Promise.all(selectedRowKeys.map(id => deleteArea(id)));
        message.success("Áreas excluídas!");
        setSelectedRowKeys([]);
        fetchAreas();
      },
    });
  };

  const cancelCreate = () => {
    setExpandedRowKeys([]);
    setDataSource(prev => prev.filter(item => !item.isNew));
  };

  const filteredData = dataSource.filter(area =>
    area.name?.toLowerCase().includes(search.toLowerCase())
  );

  const columns = [
    {
      title: "ID",
      dataIndex: "id",
      width: 80,
      render: (value: number, record: Area) =>
        record.isNew ? "-" : value,
    },
    {
      title: "Nome da área",
      dataIndex: "name",
      render: (_: any, record: Area) =>
        record.isNew ? (
          <span className="italic text-gray-400">Nova área</span>
        ) : (
          record.name
        ),
    },
  ];

  return (
    <div className="flex justify-center">
      <Card className="w-full shadow-sm">
        <div className="mb-6 space-y-4">
          <Title level={4} className="!mb-8">
            Áreas
          </Title>

          <div className="flex justify-between items-center">
            <Space>
              <Button type="primary" onClick={openCreateForm}>
                Adicionar
              </Button>

              <Button
                type="primary"
                danger
                disabled={!selectedRowKeys.length}
                onClick={handleDeleteSelected}
              >
                Remover
              </Button>
            </Space>

            <Input
              placeholder="Pesquisar área..."
              allowClear
              prefix={<SearchOutlined />}
              className="max-w-xs"
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>

        <Table
          rowKey="id"
          bordered
          loading={loading}
          dataSource={filteredData}
          columns={columns}
          pagination={false}
          rowSelection={{
            selectedRowKeys,
            onChange: keys => setSelectedRowKeys(keys as number[]),
          }}
          expandable={{
            expandedRowKeys,
            onExpandedRowsChange: keys =>
              setExpandedRowKeys(keys as number[]),
            expandedRowRender: record => (
              <div className="bg-white p-4 rounded">
                <Form
                  layout="vertical"
                  initialValues={
                    record.isNew ? {} : { name: record.name }
                  }
                  onFinish={values =>
                    record.isNew
                      ? handleCreate(values)
                      : handleUpdate(record.id, values)
                  }
                >
                  <Form.Item
                    label="Nome da área"
                    name="name"
                    rules={[
                      { required: true, message: "Informe o nome" },
                    ]}
                  >
                    <Input autoFocus autoComplete="off" />
                  </Form.Item>

                  <div className="flex justify-end gap-2">
                    <Button
                      onClick={cancelCreate}
                    >
                      Cancelar
                    </Button>
                    
                    <Button type="primary" htmlType="submit">
                      Salvar
                    </Button>
                  </div>
                </Form>
              </div>
            ),
          }}
        />
      </Card>
    </div>
  );
}
