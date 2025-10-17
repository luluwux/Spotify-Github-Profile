import 'dotenv/config';
import fastify from 'fastify';
import spotifyRoutes from './api/spotifyRoutes';
import cardRoutes from './api/cardRoutes';
import healthRoutes from './api/healthRoutes';

const app = fastify({
  logger: true, 
});

app.register(healthRoutes);
app.register(spotifyRoutes, { prefix: '/api' });
app.register(cardRoutes);

const start = async () => {
    try {
        const port = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;
        await app.listen({ port, host: '0.0.0.0' });
    } catch (err) {
        app.log.error(err);
        process.exit(1);
    }
};

start();
