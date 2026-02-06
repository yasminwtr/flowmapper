"use client";

import { Form, Input, Select, Button, Card, Space, Typography, Divider, Upload, } from "antd";
import { UploadOutlined } from "@ant-design/icons";
import { FormMode, ProcessStatus, ProcessCriticality, ProcessType, } from "@/types";

interface Props {
  form: any;
  formMode: FormMode;
  onSubmit: () => void;
  onDelete: () => void;
  onCancel: () => void;
  onResetToRoot: () => void;
}

export function ProcessForm({ form, formMode, onSubmit, onDelete, onCancel, onResetToRoot, }: Props) {
  const { Title, Text } = Typography;

  return (
    <>
      <div>
        <div className="flex justify-between items-center mb-4">
          <Title level={5} className="!mb-0">
            {formMode === "EDIT" ? (
              <>
                Editar — <Text type="secondary">{form.getFieldValue("name")}</Text>
              </>
            ) : null}
            {formMode === "CHILD" ? (
              <>
                Novo subprocesso — <Text type="secondary">Nome subprocesso</Text>
              </>
            ) : null}
            {formMode === "ROOT" ? (
              <>
                Novo processo — <Text type="secondary">Nome processo</Text>
              </>
            ) : null}
          </Title>
        </div>

        <Card
          className="shadow-sm border-gray-100"
          styles={{ body: { height: "100%", padding: "20px", }, }}
        >
          <div className="h-full flex flex-col">
            <div className="overflow-auto flex-1 pr-2 custom-scrollbar pt-2">
              <Form
                layout="vertical"
                form={form}
                initialValues={{
                  status: ProcessStatus.ACTIVE,
                  criticality: ProcessCriticality.MEDIUM,
                  type: ProcessType.MANUAL,
                }}
              >
                <Form.Item
                  name="name"
                  label={<Text strong>Nome do processo</Text>}
                  rules={[
                    { required: true, message: "O nome é obrigatório" },
                  ]}
                >
                  <Input placeholder="Ex: Faturamento Mensal" />
                </Form.Item>

                <Form.Item
                  name="description"
                  label={<Text strong>Descrição</Text>}
                >
                  <Input.TextArea
                    rows={3}
                    placeholder="Descreva brevemente o objetivo deste processo..."
                    showCount
                    maxLength={500}
                  />
                </Form.Item>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Form.Item
                    name="status"
                    label={<Text strong>Status</Text>}
                  >
                    <Select
                      options={[
                        {
                          value: ProcessStatus.ACTIVE,
                          label: "Ativo",
                        },
                        {
                          value: ProcessStatus.INACTIVE,
                          label: "Inativo",
                        },
                        {
                          value: ProcessStatus.DRAFT,
                          label: "Rascunho",
                        },
                      ]}
                    />
                  </Form.Item>

                  <Form.Item
                    name="criticality"
                    label={<Text strong>Criticidade</Text>}
                  >
                    <Select
                      options={[
                        {
                          value: ProcessCriticality.LOW,
                          label: "Baixa",
                        },
                        {
                          value: ProcessCriticality.MEDIUM,
                          label: "Média",
                        },
                        {
                          value: ProcessCriticality.HIGH,
                          label: "Alta",
                        },
                      ]}
                    />
                  </Form.Item>

                  <Form.Item name="type" label={<Text strong>Tipo</Text>}>
                    <Select
                      options={[
                        {
                          value: ProcessType.MANUAL,
                          label: "Manual",
                        },
                        {
                          value: ProcessType.SYSTEM,
                          label: "Sistema",
                        },
                        {
                          value: ProcessType.HYBRID,
                          label: "Híbrido",
                        },
                      ]}
                    />
                  </Form.Item>
                </div>

                <Divider plain>
                  <Text type="secondary">Detalhes adicionais</Text>
                </Divider>

                <Form.Item
                  name="responsibles"
                  label={<Text strong>Responsáveis</Text>}
                >
                  <Select
                    mode="tags"
                    placeholder="Ex: Analista financeiro, gerente..."
                  />
                </Form.Item>

                <Form.Item
                  name="tools"
                  label={<Text strong>Sistemas / Ferramentas</Text>}
                >
                  <Select mode="tags" placeholder="Ex: Excel, Jira..." />
                </Form.Item>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Form.Item
                    name="links"
                    label={<Text strong>Links</Text>}
                  >
                    <Select
                      mode="tags"
                      placeholder="https://exemplo.com"
                    />
                  </Form.Item>

                  <Form.Item
                    name="files"
                    label={<Text strong>Arquivos</Text>}
                    valuePropName="fileList"
                    getValueFromEvent={(e) => e?.fileList}
                  >
                    <Upload
                      multiple
                      action={`${process.env.NEXT_PUBLIC_API_URL}/upload`}
                      listType="text"
                      accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg"
                      onChange={({ fileList }) => {
                        const updatedFiles = fileList.map((file) => ({
                          ...file,
                          url: file.response?.url || file.url,
                        }));
                        form.setFieldsValue({ files: updatedFiles });
                      }}
                    >
                      <Button icon={<UploadOutlined />}>
                        Anexar arquivos
                      </Button>
                    </Upload>
                  </Form.Item>
                </div>

                <div className="flex justify-end items-center mt-8 pt-4">
                  <Space>
                    {formMode === "EDIT" && (
                      <Button danger type="primary" onClick={onDelete}>
                        Excluir
                      </Button>
                    )}

                    <Button
                      onClick={() => {
                        onCancel();
                        onResetToRoot();
                      }}
                    >
                      Cancelar
                    </Button>

                    <Button type="primary" onClick={onSubmit}>
                      Salvar
                    </Button>
                  </Space>
                </div>
              </Form>
            </div>
          </div>
        </Card>
      </div>
    </>
  );
}
