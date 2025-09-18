export interface ShortenedUrl {
  id: string;
  longUrl: string;
  shortcode: string;
  createdAt: number;
  expiresAt: number;
  clicks: number;
  clickEvents: ClickEvent[];
}

export interface ClickEvent {
  id: string;
  timestamp: number;
  referrer: string;
  source: string;
  geoLocation?: {
    country?: string;
    region?: string;
    city?: string;
  };
}

export interface CreateShortUrlRequest {
  longUrl: string;
  shortcode: string;
  expiresAt: number;
}

export interface PersistenceAdapter {
  saveUrl(url: ShortenedUrl): void;
  getUrlByShortcode(shortcode: string): ShortenedUrl | null;
  getAllUrls(): ShortenedUrl[];
  deleteUrl(shortcode: string): void;
  clear(): void;
}

export interface Logger {
  info(message: string, data?: any): void;
  warn(message: string, data?: any): void;
  error(message: string, data?: any): void;
  debug(message: string, data?: any): void;
}