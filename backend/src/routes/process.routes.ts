import { FastifyInstance } from 'fastify';
import { createProcess, updateProcess, deleteProcess, listProcessesByArea, } from '../controllers/process.controller';

export async function processRoutes(app: FastifyInstance) {
    app.post('/processes', createProcess);
    app.put('/processes/:id', updateProcess);
    app.delete('/processes/:id', deleteProcess);
    app.get('/areas/processes', listProcessesByArea);
}