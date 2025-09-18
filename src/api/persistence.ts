import { PersistenceAdapter, ShortenedUrl } from './types';

export class MemoryStorage implements PersistenceAdapter {
  private urls: Map<string, ShortenedUrl> = new Map();

  saveUrl(url: ShortenedUrl): void {
    this.urls.set(url.shortcode, url);
  }

  getUrlByShortcode(shortcode: string): ShortenedUrl | null {
    return this.urls.get(shortcode) || null;
  }

  getAllUrls(): ShortenedUrl[] {
    return Array.from(this.urls.values());
  }

  deleteUrl(shortcode: string): void {
    this.urls.delete(shortcode);
  }

  clear(): void {
    this.urls.clear();
  }
}

export class LocalStorageAdapter implements PersistenceAdapter {
  private readonly storageKey = 'urlShortenerData';

  private getStoredData(): Map<string, ShortenedUrl> {
    try {
      const stored = localStorage.getItem(this.storageKey);
      if (stored) {
        const data = JSON.parse(stored);
        const map = new Map<string, ShortenedUrl>();
        Object.entries(data).forEach(([key, value]) => {
          map.set(key, value as ShortenedUrl);
        });
        return map;
      }
    } catch (error) {
      console.warn('Failed to load from localStorage:', error);
    }
    return new Map();
  }

  private saveToStorage(map: Map<string, ShortenedUrl>): void {
    try {
      const obj = Object.fromEntries(map);
      localStorage.setItem(this.storageKey, JSON.stringify(obj));
    } catch (error) {
      console.warn('Failed to save to localStorage:', error);
    }
  }

  saveUrl(url: ShortenedUrl): void {
    const map = this.getStoredData();
    map.set(url.shortcode, url);
    this.saveToStorage(map);
  }

  getUrlByShortcode(shortcode: string): ShortenedUrl | null {
    const map = this.getStoredData();
    return map.get(shortcode) || null;
  }

  getAllUrls(): ShortenedUrl[] {
    const map = this.getStoredData();
    return Array.from(map.values());
  }

  deleteUrl(shortcode: string): void {
    const map = this.getStoredData();
    map.delete(shortcode);
    this.saveToStorage(map);
  }

  clear(): void {
    try {
      localStorage.removeItem(this.storageKey);
    } catch (error) {
      console.warn('Failed to clear localStorage:', error);
    }
  }
}