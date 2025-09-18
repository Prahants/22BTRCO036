import { v4 as uuidv4 } from 'uuid';
import { 
  ShortenedUrl, 
  ClickEvent, 
  CreateShortUrlRequest, 
  PersistenceAdapter 
} from './types';
import { Log } from '../utils/logger';

export class MockApiAdapter {
  private storage: PersistenceAdapter;

  constructor(storage: PersistenceAdapter) {
    this.storage = storage;
  }

  async createShortUrl(request: CreateShortUrlRequest): Promise<ShortenedUrl> {
    Log("frontend", "info", "api", `Creating short URL for: ${request.longUrl}`);
    
    const existing = this.storage.getUrlByShortcode(request.shortcode);
    if (existing) {
      Log("frontend", "error", "api", `Shortcode already exists: ${request.shortcode}`);
      throw new Error('Shortcode already exists');
    }

    const shortUrl: ShortenedUrl = {
      id: uuidv4(),
      longUrl: request.longUrl,
      shortcode: request.shortcode,
      createdAt: Date.now(),
      expiresAt: request.expiresAt,
      clicks: 0,
      clickEvents: []
    };

    this.storage.saveUrl(shortUrl);
    Log("frontend", "info", "api", `Short URL created successfully: ${shortUrl.shortcode}`);
    return shortUrl;
  }

  async getShortUrl(shortcode: string): Promise<ShortenedUrl | null> {
    Log("frontend", "info", "api", `Retrieving short URL: ${shortcode}`);
    const url = this.storage.getUrlByShortcode(shortcode);
    if (url) {
      Log("frontend", "info", "api", `Short URL found: ${shortcode}`);
    } else {
      Log("frontend", "warn", "api", `Short URL not found: ${shortcode}`);
    }
    return url;
  }

  async trackClick(shortcode: string, event: Omit<ClickEvent, 'id'>): Promise<void> {
    Log("frontend", "info", "api", `Tracking click for short URL: ${shortcode}`);
    
    const url = this.storage.getUrlByShortcode(shortcode);
    if (!url) {
      Log("frontend", "error", "api", `Cannot track click - Short URL not found: ${shortcode}`);
      throw new Error('Short URL not found');
    }

    const clickEvent: ClickEvent = {
      id: uuidv4(),
      ...event
    };

    url.clicks += 1;
    url.clickEvents.push(clickEvent);
    this.storage.saveUrl(url);
    
    Log("frontend", "info", "api", `Click tracked successfully for: ${shortcode}. Total clicks: ${url.clicks}`);
  }

  async getAllUrls(): Promise<ShortenedUrl[]> {
    Log("frontend", "info", "api", "Retrieving all shortened URLs");
    const urls = this.storage.getAllUrls();
    Log("frontend", "info", "api", `Retrieved ${urls.length} shortened URLs`);
    return urls;
  }

  async deleteUrl(shortcode: string): Promise<void> {
    Log("frontend", "info", "api", `Deleting short URL: ${shortcode}`);
    this.storage.deleteUrl(shortcode);
    Log("frontend", "info", "api", `Short URL deleted successfully: ${shortcode}`);
  }
}