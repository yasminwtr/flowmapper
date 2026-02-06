import Fastify from 'fastify'
import { userRoutes } from "./routes/user.routes";
import { areaRoutes } from "./routes/area.routes";
import { processRoutes } from "./routes/process.routes";
import { uploadRoutes } from "./routes/upload.routes";
import cors from "@fastify/cors";
import multipart from "@fastify/multipart";
import fastifyStatic from "@fastify/static";
import path from "path";
import fastifyJwt from "@fastify/jwt";

const app = Fastify({ logger: true })

app.register(multipart, {
  limits: {
    fileSize: 50 * 1024 * 1024,
  },
});

app.register(fastifyStatic, {
  root: path.join(process.cwd(), "uploads"),
  prefix: "/uploads/",
  setHeaders: (res, filePath) => {
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${path.basename(filePath)}"`
    );
  },
});

app.register(fastifyJwt, {
  secret: process.env.JWT_SECRET!,
});

const allowedOrigins = (process.env.FRONTEND_URL || "")
  .split(",")
  .map(origin => origin.trim());

app.register(cors, {
  origin: (origin, cb) => {
    if (!origin) return cb(null, true);

    if (allowedOrigins.includes(origin)) {
      cb(null, true);
    } else {
      cb(new Error("Not allowed by CORS"), false);
    }
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
});

app.register(userRoutes);
app.register(areaRoutes);
app.register(processRoutes);
app.register(uploadRoutes);

const start = async () => {
  try {
    await app.listen({ port: 3003, host: '0.0.0.0' })
  } catch (err) {
    app.log.error(err)
    process.exit(1)
  }
}

start()