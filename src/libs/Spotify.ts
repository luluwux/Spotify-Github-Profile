import { FastifyRequest, FastifyReply } from 'fastify';
import querystring from 'querystring';
import moment from 'moment';
import fetch from 'node-fetch';
import Redis from 'ioredis';
import { NowPlayingData, SpotifyNowPlayingResponse, SpotifyTokenResponse, SpotifyUser, UserSession } from '../types';

const { CLIENT_ID, CLIENT_SECRET, REDIRECT_URI, REDIS_URL } = process.env;

if (!CLIENT_ID || !CLIENT_SECRET || !REDIRECT_URI) {
  throw new Error('Spotify OAuth bilgileri eksik (CLIENT_ID, CLIENT_SECRET, REDIRECT_URI)');
}

if (!REDIS_URL) {
  throw new Error('REDIS_URL ortam değişkeni tanımlanmamış.');
}

const redis = new Redis(REDIS_URL);
const TOKEN_API_URL = 'https://accounts.spotify.com/api/token';
const API_BASE_URL = 'https://api.spotify.com/v1';
const AUTHORIZE_URL = 'https://accounts.spotify.com/authorize';
const SESSION_TTL = 30 * 24 * 60 * 60; 

const generateRandomString = (length: number): string =>
  [...Array(length)].map(() => (~~(Math.random() * 36)).toString(36)).join('');

const formatTime = (ms: number): string => {
  const duration = moment.duration(ms);
  return `${duration.minutes()}:${duration.seconds().toString().padStart(2, '0')}`;
};

const saveState = async (state: string): Promise<void> => {
  await redis.setex(`auth_state:${state}`, 600, '1'); // 10 Dk
};

const validateState = async (state: string): Promise<boolean> => {
  const result = await redis.get(`auth_state:${state}`);
  if (result) {
    await redis.del(`auth_state:${state}`);
    return true;
  }
  return false;
};

export const loginToSpotify = async (_req: FastifyRequest, res: FastifyReply) => {
  const state = generateRandomString(16);
  await saveState(state);

  const authUrl = `${AUTHORIZE_URL}?${querystring.stringify({
    response_type: 'code',
    client_id: CLIENT_ID,
    scope: 'user-read-currently-playing user-read-playback-state user-read-private',
    redirect_uri: REDIRECT_URI,
    state,
  })}`;

  res.redirect(authUrl);
};

export const handleSpotifyCallback = async (
  req: FastifyRequest<{ Querystring: { code?: string; state?: string; error?: string } }>,
  res: FastifyReply
) => {
  const { code, state, error } = req.query;

  if (error) return res.status(400).send({ error: `Spotify hatası: ${error}` });
  if (!state || !code) return res.status(400).send({ error: 'Eksik parametreler.' });

  const isValidState = await validateState(state);
  if (!isValidState) return res.status(403).send({ error: 'Geçersiz state parametresi. CSRF saldırısı olabilir.' });

  try {
    const tokenResponse = await fetch(TOKEN_API_URL, {
      method: 'POST',
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        redirect_uri: REDIRECT_URI!,
        code
      }),
      headers: {
        'Authorization': `Basic ${Buffer.from(`${CLIENT_ID}:${CLIENT_SECRET}`).toString('base64')}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });

    if (!tokenResponse.ok) {
      const errorText = await tokenResponse.text();
      console.error('Token hatası:', errorText);
      throw new Error(`Token alınamadı: ${tokenResponse.statusText}`);
    }

    const tokens = (await tokenResponse.json()) as SpotifyTokenResponse;
    if (!tokens.refresh_token || !tokens.access_token) {
      throw new Error('Geçersiz token cevabı');
    }

    const userResponse = await fetch(`${API_BASE_URL}/me`, {
      headers: { Authorization: `Bearer ${tokens.access_token}` }
    });

    if (!userResponse.ok) {
      const errorText = await userResponse.text();
      console.error('Kullanıcı bilgisi hatası:', errorText);
      throw new Error(`Kullanıcı bilgisi alınamadı: ${userResponse.statusText}`);
    }

    const userInfo = (await userResponse.json()) as SpotifyUser;

    const userSession: UserSession = {
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token,
      expiresAt: moment().add(tokens.expires_in, 'seconds').valueOf(),
    };

    await redis.setex(`user:${userInfo.id}`, SESSION_TTL, JSON.stringify(userSession));

    res.send({
      success: true,
      message: `Başarılı! Kullanıcı ${userInfo.display_name || userInfo.id} giriş yaptı.`,
      userId: userInfo.id
    });
  } catch (err) {
    console.error('Callback hatası:', err);
    res.status(500).send({
      error: 'Kimlik doğrulama sırasında bir sunucu hatası oluştu.',
      details: err instanceof Error ? err.message : 'Bilinmeyen hata'
    });
  }
};

const refreshAccessToken = async (userId: string, refreshToken: string): Promise<string | null> => {
  try {
    const response = await fetch(TOKEN_API_URL, {
      method: 'POST',
      body: new URLSearchParams({
        grant_type: 'refresh_token',
        refresh_token: refreshToken,
      }),
      headers: {
        'Authorization': `Basic ${Buffer.from(`${CLIENT_ID}:${CLIENT_SECRET}`).toString('base64')}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });

    if (!response.ok) {
      console.error('Token yenileme hatası:', await response.text());
      return null;
    }

    const data = (await response.json()) as SpotifyTokenResponse;

    const userData = await redis.get(`user:${userId}`);
    if (userData) {
      const userSession: UserSession = JSON.parse(userData);
      userSession.accessToken = data.access_token;
      userSession.expiresAt = moment().add(data.expires_in, 'seconds').valueOf();

      if (data.refresh_token) {
        userSession.refreshToken = data.refresh_token;
      }

      await redis.setex(`user:${userId}`, SESSION_TTL, JSON.stringify(userSession));
    }

    return data.access_token;
  } catch (error) {
    console.error('Token yenileme sırasında hata:', error);
    return null;
  }
};

const getEmptyNowPlaying = (): NowPlayingData => ({
  type: 'success',
  is_playing: false,
  song: '',
  artists: [],
  progress: { from: '0:00', to: '0:00' },
  progress_ms: 0,
  duration_ms: 0,
  image: { url: '' },
  url: '',
});

export const getSpotifyNowPlaying = async (userId: string): Promise<NowPlayingData> => {
  try {
    const userData = await redis.get(`user:${userId}`);
    if (!userData) {
      return {
        type: 'error',
        error: 'Kullanıcı bulunamadı. Lütfen önce giriş yapın.'
      };
    }

    const user: UserSession = JSON.parse(userData);

    if (moment(user.expiresAt).isBefore(Date.now())) {
      const newAccessToken = await refreshAccessToken(userId, user.refreshToken);
      if (!newAccessToken) {
        await redis.del(`user:${userId}`);
        return {
          type: 'error',
          error: 'Oturum süresi doldu. Lütfen tekrar giriş yapın.' // Çevirilecek
        };
      }
      user.accessToken = newAccessToken;
    }

    const response = await fetch(`${API_BASE_URL}/me/player/currently-playing`, {
      headers: { Authorization: `Bearer ${user.accessToken}` },
    });

    if (response.status === 204) return getEmptyNowPlaying();
    if (!response.ok) {
      console.error('Spotify API hatası:', response.status, await response.text());
      return {
        type: 'error',
        error: `Spotify API hatası: ${response.status}`
      };
    }

    const data = (await response.json()) as SpotifyNowPlayingResponse;

    if (!data || !data.item) return getEmptyNowPlaying();

    const progressMs = data.progress_ms || 0;

    return {
      type: 'success',
      is_playing: data.is_playing,
      song: data.item.name,
      artists: data.item.artists.map((artist) => ({
        name: artist.name,
        url: artist.external_urls.spotify
      })),
      progress: {
        from: formatTime(progressMs),
        to: formatTime(data.item.duration_ms)
      },
      progress_ms: progressMs,
      duration_ms: data.item.duration_ms,
      image: data.item.album.images[0] || { url: '' },
      url: data.item.external_urls.spotify,
    };
  } catch (error) {
    console.error('Now playing hatası:', error);
    return {
      type: 'error',
      error: 'Şarkı bilgisi alınırken hata oluştu.', // Çevirilecek
      details: error instanceof Error ? error.message : 'Bilinmeyen hata'
    };
  }
};
