import { FastifyInstance } from 'fastify';
import fetch from 'node-fetch';
import { getSpotifyNowPlaying } from '../libs/Spotify';
import { ClassicThemeOff, ClassicThemeOn } from '../themes/ClassicTheme';
import { EliteThemeOff, EliteThemeOn } from '../themes/EliteTheme';
import { NowPlayingData, SuccessResponse, SpotifyArtist } from '../types';

const textTruncate = (text: string, maxLength: number) => {
    if (text.length <= maxLength) return text;
    return text.slice(0, maxLength) + '...';
};

export default async function cardRoutes(app: FastifyInstance) {
    app.get('/card', async (req, res) => {
        const { uid, theme = 'classic', logo = 'true', bg = '#212121', border = '#535353', color = '#fff' } = req.query as { [key: string]: string };

        res.header('Content-Type', 'image/svg+xml');
        res.header('Cache-Control', 's-maxage=5, stale-while-revalidate');

        if (!uid) {
            return res.status(400).send(EliteThemeOff(true, 'Kullanıcı ID (uid) eksik.'));
        }

        try {
            const result = await getSpotifyNowPlaying(uid);

            if (result.type === 'error') {
                return res.status(404).send(EliteThemeOff(logo === 'true', result.error));
            } 
            
            const data: SuccessResponse = result;
            let svg: string;

            if (!data.is_playing) {
                svg = theme === 'elite'
                    ? EliteThemeOff(logo === 'true')
                    : ClassicThemeOff(logo === 'true', bg, border, color);
            } else {
                data.song = textTruncate(data.song, 30);
                data.artists[0].name = textTruncate(data.artists.map((a: { name: string }) => a.name).join(', '), 35);

                const imageResponse = await fetch(data.image.url);
                if (!imageResponse.ok) throw new Error('Şarkı kapağı alınamadı.');

                const buffer = await imageResponse.buffer();
                const imageBase64 = `data:image/jpeg;base64,${buffer.toString('base64')}`;

                svg = theme === 'elite'
                    ? EliteThemeOn(data, logo === 'true', imageBase64)
                    : ClassicThemeOn(data, logo === 'true', bg, border, imageBase64);
            }
            res.send(svg);

        } catch (error: any) {
            console.error('Kart oluşturulurken hata:', error);
            res.status(500).send(EliteThemeOff(true, 'Sunucu hatası.'));
        }
    });
}
