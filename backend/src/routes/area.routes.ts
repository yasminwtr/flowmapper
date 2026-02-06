import { FastifyInstance } from 'fastify';
import { createArea, listAreas, updateArea, deleteArea, } from '../controllers/area.controller';
import { authMiddleware } from '../middleware/auth';

export async function areaRoutes(app: FastifyInstance) {
    app.addHook("preHandler", authMiddleware);

    app.post('/areas', createArea);
    app.get('/areas', listAreas);
    app.put('/areas/:id', updateArea);
    app.delete('/areas/:id', deleteArea);
}