import { FastifyReply, FastifyRequest } from "fastify";
import { prisma } from "../lib/prisma";
import bcrypt from "bcryptjs";

export const createUser = async (request: FastifyRequest, reply: FastifyReply) => {
    const { name, email, password } = request.body as {
        name?: string;
        email: string;
        password: string;
    };

    try {
        const userExists = await prisma.user.findUnique({
            where: { email },
        });

        if (userExists) {
            return reply.status(409).send({ error: "Email já cadastrado" });
        }
        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await prisma.user.create({
            data: {
                name,
                email,
                password: hashedPassword
            },
        });

        return reply.status(201).send({
            id: user.id,
            name: user.name,
            email: user.email,
        });
        
    } catch (err) {
        console.error(err);
        reply.status(500).send({ error: "Erro ao criar usuário" });
    }
};

export const login = async (request: FastifyRequest, reply: FastifyReply) => {
    const { email, password } = request.body as {
        email: string;
        password: string;
    };

    if (!email || !password) {
        return reply.status(400).send({
            error: "Email e senha são obrigatórios",
        });
    }

    const user = await prisma.user.findUnique({
        where: { email },
    });

    if (!user || !user.password) {
        return reply.status(401).send({
            error: "Email ou senha inválidos",
        });
    }

    const passwordMatch = await bcrypt.compare(password, user.password);

    if (!passwordMatch) {
        return reply.status(401).send({
            error: "Email ou senha inválidos",
        });
    }

    const token = request.server.jwt.sign(
        { sub: user.id },
        { expiresIn: "7d" }
    );

    return reply.send({
        token,
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
        },
    });
};
