import { FastifyReply, FastifyRequest } from "fastify";

export async function authMiddleware(request: FastifyRequest, reply: FastifyReply) {
  try {
    const payload = await request.jwtVerify<{ sub: string }>();

    const userId = Number(payload.sub);
    if (Number.isNaN(userId)) {
      return reply.code(401).send({ error: "Token inválido" });
    }

    (request as any).userId = userId;
  } catch {
    return reply.status(401).send({ error: "Token inválido ou não enviado" });
  }
}

