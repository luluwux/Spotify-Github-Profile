import { FastifyInstance } from 'fastify';
import { handleSpotifyCallback, loginToSpotify } from '../libs/Spotify';

export default async function spotifyRoutes(app: FastifyInstance) {
    app.get('/login', loginToSpotify);
    app.get('/callback', handleSpotifyCallback);
}