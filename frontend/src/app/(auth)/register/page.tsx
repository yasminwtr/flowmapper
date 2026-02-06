"use client";

import { useRouter } from "next/navigation";
import { Form, Input, Button, Card, Typography, message } from "antd";
import { UserOutlined, LockOutlined, MailOutlined, ApartmentOutlined, ArrowRightOutlined, CheckCircleFilled } from "@ant-design/icons";
import Link from "next/link";
import { createUser, loginUser } from "@/services/auth";

export default function RegisterPage() {
    const router = useRouter();
    const { Title, Text } = Typography;
    const [form] = Form.useForm();

    const onFinish = async (values: any) => {
        try {
            await createUser(values);
            message.success("Conta criada com sucesso!");

            const login = await loginUser({ email: values.email, password: values.password });
            if (login?.token) {
                router.push("/board");
            } else {
                message.error(login?.error || "Erro ao fazer login");
            }
        } catch (err: any) {
            message.error(err.message);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
            <div className="w-full max-w-[900px]">
                <Card className="shadow-2xl border-none rounded-3xl overflow-hidden" styles={{ body: { padding: 0 } }}>
                    <div className="flex flex-col md:flex-row min-h-[650px]">
                        <div className="w-full md:w-1/2 bg-gradient-to-br from-blue-700 to-blue-800 p-10 md:p-12 flex flex-col justify-center items-center text-center text-white">
                            <div className="inline-flex items-center justify-center w-20 h-20 bg-blue-600 backdrop-blur-md rounded-2xl mb-6 border border-white/20">
                                <ApartmentOutlined className="text-white text-4xl" />
                            </div>
                            <Title level={2} className="!text-white !mb-2 !font-bold tracking-tight">FlowMapper</Title>
                            <Text className="text-lg mb-8" style={{ color: '#fff' }}>
                                Crie sua conta e comece a mapear seus processos hoje mesmo.
                            </Text>
                        </div>

                        <div className="flex-1 p-10 md:p-12 bg-white flex flex-col justify-center">
                            <div className="mb-8">
                                <Title level={3} className="!mb-1">Comece agora</Title>
                                <Text type="secondary">Preencha os dados para criar sua conta</Text>
                            </div>

                            <Form
                                form={form}
                                name="register_form"
                                layout="vertical"
                                onFinish={onFinish}
                                requiredMark={false}
                                size="large"
                            >
                                <Form.Item
                                    name="name"
                                    label={<Text strong className="text-xs uppercase tracking-wider text-gray-500">Nome Completo</Text>}
                                    rules={[{ required: true, message: "Insira seu nome" }]}
                                >
                                    <Input
                                        prefix={<UserOutlined className="text-gray-400" />}
                                        placeholder="Seu nome"
                                        className="rounded-xl h-12"
                                    />
                                </Form.Item>

                                <Form.Item
                                    name="email"
                                    label={<Text strong className="text-xs uppercase tracking-wider text-gray-500">E-mail Corporativo</Text>}
                                    rules={[
                                        { required: true, message: "Insira seu e-mail" },
                                        { type: "email", message: "E-mail inválido" }
                                    ]}
                                >
                                    <Input
                                        prefix={<MailOutlined className="text-gray-400" />}
                                        placeholder="seu@email.com"
                                        className="rounded-xl h-12"
                                    />
                                </Form.Item>

                                <Form.Item
                                    name="password"
                                    label={<Text strong className="text-xs uppercase tracking-wider text-gray-500">Senha</Text>}
                                    rules={[{ required: true, message: "Crie uma senha" }]}
                                >
                                    <Input.Password
                                        prefix={<LockOutlined className="text-gray-400" />}
                                        placeholder="••••••••"
                                        className="rounded-xl h-12"
                                    />
                                </Form.Item>

                                <Button
                                    type="primary"
                                    htmlType="submit"
                                    block
                                    icon={<ArrowRightOutlined />}
                                    className="h-12 rounded-xl shadow-lg shadow-blue-100 font-bold text-base mt-4"
                                >
                                    Cadastrar
                                </Button>
                            </Form>

                            <div className="mt-10 text-center">
                                <Text type="secondary">Já possui uma conta? </Text>
                                <Link href="/login">
                                    <Text strong className="text-blue-600 hover:underline cursor-pointer">Entrar</Text>
                                </Link>
                            </div>
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    );
}
