import { PrismaClient, ProcessType, ProcessStatus, ProcessCriticality, DocumentType } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
    const hashedPassword = await bcrypt.hash("123", 10);

    const user = await prisma.user.create({
        data: {
            name: "Usuário exemplo",
            email: "exemplo@gmail.com",
            password: hashedPassword,
        },
    });

    const area = await prisma.area.create({
        data: {
            name: "Recursos humanos",
            userId: user.id,
        },
    });

    const recruitment = await prisma.process.create({
        data: {
            name: "Recrutamento e Seleção",
            description: "Processo de contratação",
            areaId: area.id,
            type: ProcessType.SYSTEM,
            status: ProcessStatus.ACTIVE,
            criticality: ProcessCriticality.HIGH,
            tools: ["Trello", "Notion"],
            responsibles: ["Equipe de RH"],
        },
    });

    const jobProfile = await prisma.process.create({
        data: {
            name: "Definição do perfil da vaga",
            areaId: area.id,
            parentId: recruitment.id,
            type: ProcessType.MANUAL,
            status: ProcessStatus.ACTIVE,
            criticality: ProcessCriticality.MEDIUM,
            tools: ["Notion"],
            responsibles: ["RH", "Gestor"],
        },
    });

    await prisma.process.createMany({
        data: [
            {
                name: "Alinhamento com gestor",
                areaId: area.id,
                parentId: jobProfile.id,
                type: ProcessType.MANUAL,
                status: ProcessStatus.ACTIVE,
                criticality: ProcessCriticality.MEDIUM,
                tools: ["Reunião", "Notion"],
                responsibles: ["Gestor"],
            },
            {
                name: "Definição de requisitos técnicos",
                areaId: area.id,
                parentId: jobProfile.id,
                type: ProcessType.MANUAL,
                status: ProcessStatus.ACTIVE,
                criticality: ProcessCriticality.HIGH,
                tools: ["Notion"],
                responsibles: ["João"],
            },
        ],
    });

    const jobPosting = await prisma.process.create({
        data: {
            name: "Divulgação da vaga",
            areaId: area.id,
            parentId: recruitment.id,
            type: ProcessType.SYSTEM,
            status: ProcessStatus.ACTIVE,
            criticality: ProcessCriticality.MEDIUM,
            tools: ["LinkedIn", "Gupy"],
            responsibles: ["RH"],
        },
    });


    const screening = await prisma.process.create({
        data: {
            name: "Triagem de currículos",
            areaId: area.id,
            parentId: recruitment.id,
            type: ProcessType.SYSTEM,
            status: ProcessStatus.ACTIVE,
            criticality: ProcessCriticality.HIGH,
            tools: ["Gupy"],
            responsibles: ["Ana"],
        },
    });

    const interviews = await prisma.process.create({
        data: {
            name: "Entrevistas",
            areaId: area.id,
            parentId: recruitment.id,
            type: ProcessType.HYBRID,
            status: ProcessStatus.ACTIVE,
            criticality: ProcessCriticality.HIGH,
            tools: ["Google Meet"],
            responsibles: ["RH", "Gestor"],
        },
    });

    await prisma.process.createMany({
        data: [
            {
                name: "Entrevista RH",
                areaId: area.id,
                parentId: interviews.id,
                type: ProcessType.MANUAL,
                status: ProcessStatus.ACTIVE,
                criticality: ProcessCriticality.MEDIUM,
                tools: ["Google Meet"],
                responsibles: ["RH"],
            },
            {
                name: "Entrevista Técnica",
                areaId: area.id,
                parentId: interviews.id,
                type: ProcessType.SYSTEM,
                status: ProcessStatus.ACTIVE,
                criticality: ProcessCriticality.HIGH,
                tools: ["HackerRank", "Google Meet"],
                responsibles: ["Marina"],
            },
        ],
    });

    const offer = await prisma.process.create({
        data: {
            name: "Oferta de contratação",
            areaId: area.id,
            parentId: recruitment.id,
            type: ProcessType.MANUAL,
            status: ProcessStatus.ACTIVE,
            criticality: ProcessCriticality.HIGH,
            tools: ["Email"],
            responsibles: ["Carlos"],
        },
    });
}

main()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
