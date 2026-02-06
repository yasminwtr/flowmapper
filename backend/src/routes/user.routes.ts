import { FastifyInstance } from 'fastify';
import { createUser, login } from '../controllers/user.controller';

export async function userRoutes(app: FastifyInstance) {
    app.post('/user', createUser);
    app.post('/login', login);
}