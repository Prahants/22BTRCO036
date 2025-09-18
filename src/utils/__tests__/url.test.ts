import { isValidUrl, normalizeUrl, extractDomain, getUrlSource } from '../url';

describe('URL Utilities', () => {
  describe('isValidUrl', () => {
    test('should validate HTTP URLs', () => {
      expect(isValidUrl('http://example.com')).toBe(true);
      expect(isValidUrl('https://example.com')).toBe(true);
    });

    test('should validate URLs with paths and queries', () => {
      expect(isValidUrl('https://example.com/path?query=value')).toBe(true);
      expect(isValidUrl('http://example.com:8080/api/v1/users')).toBe(true);
    });

    test('should reject invalid URLs', () => {
      expect(isValidUrl('not-a-url')).toBe(false);
      expect(isValidUrl('example.com')).toBe(false);
      expect(isValidUrl('')).toBe(false);
    });
  });

  describe('normalizeUrl', () => {
    test('should add https:// prefix if missing', () => {
      expect(normalizeUrl('example.com')).toBe('https://example.com');
      expect(normalizeUrl('www.example.com')).toBe('https://www.example.com');
    });

    test('should not modify URLs with protocol', () => {
      expect(normalizeUrl('http://example.com')).toBe('http://example.com');
      expect(normalizeUrl('https://example.com')).toBe('https://example.com');
    });

    test('should handle URLs with paths', () => {
      expect(normalizeUrl('example.com/path')).toBe('https://example.com/path');
    });
  });

  describe('extractDomain', () => {
    test('should extract domain from URL', () => {
      expect(extractDomain('https://example.com')).toBe('example.com');
      expect(extractDomain('http://sub.example.com/path')).toBe('sub.example.com');
    });

    test('should handle URLs without protocol', () => {
      expect(extractDomain('example.com')).toBe('example.com');
    });
  });

  describe('getUrlSource', () => {
    test('should return direct for empty referrer', () => {
      Object.defineProperty(document, 'referrer', { value: '', writable: true });
      expect(getUrlSource()).toBe('direct');
    });

    test('should return social for social media domains', () => {
      Object.defineProperty(document, 'referrer', { value: 'https://facebook.com', writable: true });
      expect(getUrlSource()).toBe('social');
      
      Object.defineProperty(document, 'referrer', { value: 'https://twitter.com', writable: true });
      expect(getUrlSource()).toBe('social');
    });

    test('should return search for search engine domains', () => {
      Object.defineProperty(document, 'referrer', { value: 'https://google.com', writable: true });
      expect(getUrlSource()).toBe('search');
      
      Object.defineProperty(document, 'referrer', { value: 'https://bing.com', writable: true });
      expect(getUrlSource()).toBe('search');
    });

    test('should return referral for other domains', () => {
      Object.defineProperty(document, 'referrer', { value: 'https://someblog.com', writable: true });
      expect(getUrlSource()).toBe('referral');
    });
  });
});