import { FastifyReply, FastifyRequest } from 'fastify';
import { prisma } from '../lib/prisma';

export const createProcess = async (request: FastifyRequest, reply: FastifyReply) => {
  const {
    name,
    description,
    areaId,
    parentId,
    status = 'ACTIVE',
    criticality = 'MEDIUM',
    type = 'MANUAL',
    tools = [],
    responsibles = [],
    documents = [],
  } = request.body as any;

  try {
    const process = await prisma.process.create({
      data: {
        name,
        description,
        areaId,
        parentId: parentId || null,
        status,
        criticality,
        type,
        tools,
        responsibles,
        documents: {
          create: documents.map((doc: any) => ({
            type: doc.type,
            name: doc.name,
            url: doc.url,
          })),
        },
      },
      include: {
        documents: true,
      },
    });

    reply.code(201).send(process);
  } catch (err) {
    console.error(err);
    reply.status(500).send({ error: 'Erro ao criar processo' });
  }
};

export const updateProcess = async (request: FastifyRequest, reply: FastifyReply) => {
  const { id } = request.params as { id: string };
  const data = request.body as any;

  try {
    const process = await prisma.process.update({
      where: { id: Number(id) },
      data: {
        name: data.name,
        description: data.description,
        areaId: data.areaId,
        status: data.status,
        criticality: data.criticality,
        type: data.type,
        tools: data.tools || [],
        responsibles: data.responsibles || [],
        parentId: data.parentId ?? undefined,
        documents: {
          deleteMany: {},
          create: (data.documents || []).map((doc: any) => ({
            type: doc.type,
            name: doc.name,
            url: doc.url,
          })),
        },
      },
      include: {
        documents: true,
      },
    });

    reply.send(process);
  } catch (err) {
    console.error(err);
    reply.status(500).send({ error: 'Erro ao atualizar processo' });
  }
};

export const deleteProcess = async (request: FastifyRequest, reply: FastifyReply) => {
  const { id } = request.params as { id: string };

  try {
    await prisma.process.delete({ where: { id: Number(id) } });
    reply.code(204).send();
  } catch (err) {
    console.error(err);
    reply.status(500).send({ error: 'Erro ao deletar processo' });
  }
};

export const listProcessesByArea = async (request: FastifyRequest, reply: FastifyReply) => {
  const { areaIds } = request.query as { areaIds?: string };

  if (!areaIds) {
    return reply.status(400).send({ error: "areaIds é obrigatório" });
  }

  const processes = await prisma.process.findMany({
    where: { areaId: Number(areaIds) },
    orderBy: { id: "asc" },
    include: {
      documents: true, 
    },
  });

  const map = new Map<number, any>();
  const roots: any[] = [];

  processes.forEach(p => map.set(p.id, { ...p, children: [] }));
  processes.forEach(p => {
    if (p.parentId) map.get(p.parentId)?.children.push(map.get(p.id));
    else roots.push(map.get(p.id));
  });

  reply.send(roots);
};
