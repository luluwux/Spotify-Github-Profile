export interface SpotifyUser {
  id: string;
  display_name?: string; 
}

export interface SpotifyTokenResponse {
  access_token: string;
  refresh_token?: string;
  expires_in: number;
  error?: string;
}

export interface UserSession {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
}

export interface SpotifyImage {
  url: string;
  width?: number;  
  height?: number; 
}

export interface SpotifyArtist {
  name: string;
  external_urls: {
    spotify: string;
  };
}

export interface ErrorResponse {
  error: string;
  details?: string;
}

export interface SuccessResponse {
  is_playing: boolean;
  song: string;
  artists: Array<{ name: string; url: string }>;
  progress: { from: string; to: string };
  progress_ms: number;
  duration_ms: number;
  image: { url: string };
  url: string;
}

export type NowPlayingData = 
  | ({ type: 'success' } & SuccessResponse)
  | ({ type: 'error' } & ErrorResponse);

export interface SpotifyNowPlayingResponse {
  is_playing: boolean;
  progress_ms: number | null; 
  item: {
    name: string;
    duration_ms: number;
    external_urls: {
      spotify: string;
    };
    artists: SpotifyArtist[];
    album: {
      images: SpotifyImage[];
    };
  } | null; 
}
