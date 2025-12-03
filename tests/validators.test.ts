import { describe, it, expect } from 'vitest';
import { validators } from '../src/validators.js';

describe('Validators', () => {
  describe('StringValidator', () => {
    it('should validate string', () => {
      const v = validators.string();
      expect(v.validate('hello', 'TEST')).toBe('hello');
    });

    it('should validate min length', () => {
      const v = validators.string({ min: 5 });
      expect(v.validate('hello', 'TEST')).toBe('hello');
      expect(() => v.validate('hi', 'TEST')).toThrow();
    });

    it('should validate pattern', () => {
      const v = validators.string({ pattern: /^[a-z]+$/ });
      expect(v.validate('hello', 'TEST')).toBe('hello');
      expect(() => v.validate('123', 'TEST')).toThrow();
    });
  });

  describe('NumberValidator', () => {
    it('should validate number', () => {
      const v = validators.number();
      expect(v.validate('123', 'TEST')).toBe(123);
    });

    it('should throw on invalid number', () => {
      const v = validators.number();
      expect(() => v.validate('abc', 'TEST')).toThrow();
    });

    it('should validate min/max', () => {
      const v = validators.number({ min: 10, max: 20 });
      expect(v.validate('15', 'TEST')).toBe(15);
      expect(() => v.validate('5', 'TEST')).toThrow();
      expect(() => v.validate('25', 'TEST')).toThrow();
    });
  });

  describe('BooleanValidator', () => {
    it('should validate boolean', () => {
      const v = validators.boolean();
      expect(v.validate('true', 'TEST')).toBe(true);
      expect(v.validate('false', 'TEST')).toBe(false);
      expect(v.validate('1', 'TEST')).toBe(true);
      expect(v.validate('0', 'TEST')).toBe(false);
    });
  });

  describe('PortValidator', () => {
    it('should validate port', () => {
      const v = validators.port();
      expect(v.validate('3000', 'TEST')).toBe(3000);
      expect(() => v.validate('70000', 'TEST')).toThrow();
    });
  });

  describe('UrlValidator', () => {
    it('should validate url', () => {
      const v = validators.url();
      expect(v.validate('https://example.com', 'TEST')).toBe('https://example.com');
      expect(() => v.validate('not-a-url', 'TEST')).toThrow();
    });
  });

  describe('EmailValidator', () => {
    it('should validate email', () => {
      const v = validators.email();
      expect(v.validate('test@example.com', 'TEST')).toBe('test@example.com');
      expect(() => v.validate('not-an-email', 'TEST')).toThrow();
    });
  });

  describe('IpValidator', () => {
    it('should validate ip', () => {
      const v = validators.ip();
      expect(v.validate('127.0.0.1', 'TEST')).toBe('127.0.0.1');
      expect(() => v.validate('999.999.999.999', 'TEST')).toThrow();
    });
  });

  describe('CustomValidator', () => {
    it('should use custom validation function', () => {
      const v = validators.custom((val) => {
        if (val === 'secret') return 'valid';
        throw new Error('Invalid secret');
      });
      expect(v.validate('secret', 'TEST')).toBe('valid');
      expect(() => v.validate('wrong', 'TEST')).toThrow('Invalid secret');
    });
  });
});
