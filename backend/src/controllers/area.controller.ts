import { FastifyReply, FastifyRequest } from 'fastify';
import { prisma } from '../lib/prisma';

export const createArea = async (request: FastifyRequest & { userId?: string }, reply: FastifyReply) => {
    const { name } = request.body as { name: string };

    if (!name) {
        return reply.code(400).send({ message: 'Nome é obrigatório' });
    }

    if (!request.userId) {
        return reply.code(401).send({ message: "Usuário não autenticado" });
    }

    const area = await prisma.area.create({
        data: {
            name,
            userId: Number(request.userId),
        },
    });

    reply.code(201).send(area);
};

export const listAreas = async (request: FastifyRequest & { userId?: string }, reply: FastifyReply) => {
    if (!request.userId) {
        return reply.code(401).send({ message: "Usuário não autenticado" });
    }

    const areas = await prisma.area.findMany({
        where: {
            userId: Number(request.userId),
        },
    });

    reply.send(areas);
};

export const updateArea = async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = request.params as { id: string };
    const { name } = request.body as { name: string };

    if (!name) {
        return reply.code(400).send({ message: 'Nome é obrigatório' });
    }

    const area = await prisma.area.update({
        where: { id: Number(id) },
        data: { name },
    });

    reply.send(area);
};

export const deleteArea = async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = request.params as { id: string };

    await prisma.area.delete({
        where: { id: Number(id) },
    });

    reply.code(204).send();
};