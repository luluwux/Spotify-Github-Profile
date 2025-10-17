import { FastifyInstance } from 'fastify';

export default async function healthRoutes(app: FastifyInstance) {
  app.get('/health', async (req, res) => {
  
    res.code(200).send({ status: 'ok' });
  });
}
