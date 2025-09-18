import { generateShortcode, isValidShortcode, generateAlternativeShortcodes } from '../shortcode';

describe('Shortcode Utilities', () => {
  describe('generateShortcode', () => {
    test('should generate shortcode of correct length', () => {
      const shortcode = generateShortcode();
      expect(shortcode.length).toBe(8);
    });

    test('should generate different shortcodes', () => {
      const shortcodes = new Set();
      for (let i = 0; i < 100; i++) {
        shortcodes.add(generateShortcode());
      }
      expect(shortcodes.size).toBe(100);
    });

    test('should generate URL-safe characters', () => {
      const shortcode = generateShortcode();
      expect(shortcode).toMatch(/^[a-zA-Z0-9_-]+$/);
    });
  });

  describe('isValidShortcode', () => {
    test('should validate correct shortcodes', () => {
      expect(isValidShortcode('abc123')).toBe(true);
      expect(isValidShortcode('ABC_DEF-456')).toBe(true);
      expect(isValidShortcode('a')).toBe(true);
    });

    test('should reject invalid shortcodes', () => {
      expect(isValidShortcode('')).toBe(false);
      expect(isValidShortcode('abc@123')).toBe(false); // Contains special character
      expect(isValidShortcode('abc 123')).toBe(false); // Contains space
      expect(isValidShortcode('a'.repeat(25))).toBe(false); // Too long
    });

    test('should enforce length constraints', () => {
      expect(isValidShortcode('ab')).toBe(false); // Too short
      expect(isValidShortcode('abc')).toBe(true); // Minimum length
      expect(isValidShortcode('abcdefghij')).toBe(true); // Maximum length
      expect(isValidShortcode('abcdefghijk')).toBe(false); // Too long
    });
  });

  describe('generateAlternativeShortcodes', () => {
    test('should generate alternative shortcodes array', () => {
      const original = 'test123';
      const alternatives = generateAlternativeShortcodes(original);
      
      expect(alternatives).toHaveLength(3);
      expect(Array.isArray(alternatives)).toBe(true);
      alternatives.forEach(alt => {
        expect(isValidShortcode(alt)).toBe(true);
      });
    });

    test('should handle empty input', () => {
      const alternatives = generateAlternativeShortcodes('');
      expect(alternatives).toHaveLength(3);
      alternatives.forEach(alt => {
        expect(isValidShortcode(alt)).toBe(true);
      });
    });
  });
});