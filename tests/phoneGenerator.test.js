const { generatePhone, generateBatch, isValidPhone, PREFIXES, PHONE_LENGTH } = require('../src/services/phoneGenerator');

describe('phoneGenerator', () => {
  describe('generatePhone', () => {
    it('returns an 11-digit string', () => {
      const phone = generatePhone();
      expect(phone).toHaveLength(PHONE_LENGTH);
      expect(phone).toMatch(/^\d+$/);
    });

    it('starts with a valid Chinese phone prefix', () => {
      const phone = generatePhone();
      const prefix = parseInt(phone.substring(0, 3), 10);
      expect(PREFIXES).toContain(prefix);
    });

    it('generates different phones on subsequent calls (probabilistic)', () => {
      const phones = new Set();
      for (let i = 0; i < 100; i++) {
        phones.add(generatePhone());
      }
      // With 67 prefixes and 8 random digits, collision in 100 is extremely unlikely
      expect(phones.size).toBeGreaterThan(90);
    });
  });

  describe('generateBatch', () => {
    it('returns the requested number of phones', () => {
      for (let n = 1; n <= 10; n++) {
        const phones = generateBatch(n);
        expect(phones).toHaveLength(n);
      }
    });

    it('returns all valid phones', () => {
      const phones = generateBatch(10);
      phones.forEach(phone => {
        expect(isValidPhone(phone)).toBe(true);
      });
    });

    it('defaults to 1 phone when no count provided', () => {
      const phones = generateBatch();
      expect(phones).toHaveLength(1);
    });

    it('handles count=0 returning empty array', () => {
      const phones = generateBatch(0);
      expect(phones).toHaveLength(0);
    });
  });

  describe('isValidPhone', () => {
    it('returns true for valid 11-digit phones with correct prefix', () => {
      expect(isValidPhone('13800138000')).toBe(true);
      expect(isValidPhone('19912345678')).toBe(true);
    });

    it('returns false for numbers with invalid prefix', () => {
      expect(isValidPhone('10012345678')).toBe(false);
      expect(isValidPhone('12012345678')).toBe(false);
    });

    it('returns false for wrong length', () => {
      expect(isValidPhone('1380013800')).toBe(false);   // 10 digits
      expect(isValidPhone('138001380001')).toBe(false); // 12 digits
    });

    it('returns false for non-numeric input', () => {
      expect(isValidPhone('1380013800a')).toBe(false);
      expect(isValidPhone('abcdefghijk')).toBe(false);
    });

    it('returns false for empty or null input', () => {
      expect(isValidPhone('')).toBe(false);
      expect(isValidPhone(null)).toBe(false);
      expect(isValidPhone(undefined)).toBe(false);
    });
  });
});
