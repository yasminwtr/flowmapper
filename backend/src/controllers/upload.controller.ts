import { FastifyRequest, FastifyReply } from "fastify";
import fs from "fs";
import path from "path";
import { prisma } from '../lib/prisma';

interface DownloadParams {
    documentId: string;
}

export const uploadFile = async (request: FastifyRequest, reply: FastifyReply) => {
    const file = await request.file();

    if (!file) {
        return reply.status(400).send({ error: "Arquivo não enviado" });
    }

    const uploadDir = path.join(process.cwd(), "uploads");
    await fs.promises.mkdir(uploadDir, { recursive: true });

    const filename = `${Date.now()}-${file.filename}`;
    const filePath = path.join(uploadDir, filename);

    await fs.promises.writeFile(filePath, await file.toBuffer());

    return {
        name: file.filename,
        url: `/uploads/${filename}`,
    };
};

export const downloadFile = async (request: FastifyRequest<{ Params: DownloadParams }>, reply: FastifyReply) => {
    const { documentId } = request.params;

    const document = await prisma.document.findUnique({
        where: { id: Number(documentId) },
    });

    if (!document) {
        return reply.status(404).send({ error: "Documento não encontrado" });
    }

    const filePath = path.join(process.cwd(), document.url);

    if (!fs.existsSync(filePath)) {
        return reply.status(404).send({ error: "Arquivo não encontrado no disco" });
    }

    reply.header(
        "Content-Disposition",
        `attachment; filename*=UTF-8''${encodeURIComponent(document.name)}`
    );

    reply.type("application/octet-stream");

    return reply.send(fs.createReadStream(filePath));
};


