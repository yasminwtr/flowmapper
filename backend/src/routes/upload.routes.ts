import { FastifyInstance } from "fastify";
import { downloadFile, uploadFile } from "../controllers/upload.controller";

export async function uploadRoutes(app: FastifyInstance) {
  app.post("/upload", uploadFile);
  app.get("/download/:documentId", downloadFile);
}