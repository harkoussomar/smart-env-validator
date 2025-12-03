import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { validateEnv, validateEnvAsync, createSchema } from '../src/env.js';
import { validators } from '../src/validators.js';
import fs from 'fs';

describe('validateEnv', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    vi.resetModules();
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it('should validate valid env', () => {
    process.env.PORT = '3000';
    process.env.HOST = 'localhost';

    const schema = createSchema({
      PORT: validators.port(),
      HOST: validators.string(),
    });

    const env = validateEnv(schema);
    expect(env.PORT).toBe(3000);
    expect(env.HOST).toBe('localhost');
  });

  it('should throw on missing required env', () => {
    const schema = createSchema({
      MISSING_VAR: validators.string(),
    });

    expect(() => validateEnv(schema)).toThrow(/Missing required environment variable/);
  });

  it('should use default value', () => {
    const schema = createSchema({
      OPTIONAL_VAR: validators.string({ default: 'default' }),
    });

    const env = validateEnv(schema);
    expect(env.OPTIONAL_VAR).toBe('default');
  });

  it('should validate enum', () => {
    process.env.NODE_ENV = 'invalid';
    const schema = createSchema({
      NODE_ENV: validators.string({ enum: ['development', 'production'] }),
    });

    expect(() => validateEnv(schema)).toThrow(/must be one of/);
  });

  it('should transform value', () => {
    process.env.API_KEY = 'secret';
    const schema = createSchema({
      API_KEY: validators.string({ transform: (v) => v.toUpperCase() }),
    });

    const env = validateEnv(schema);
    expect(env.API_KEY).toBe('SECRET');
  });

  it('should throw on unknown env vars in strict mode', () => {
    process.env.EXTRA_VAR = 'something';
    const schema = createSchema({});

    expect(() => validateEnv(schema, { strict: true })).toThrow(/Unknown environment variables/);
  });

  it('should validate async', async () => {
    process.env.ASYNC_VAR = 'value';
    const schema = createSchema({
      ASYNC_VAR: validators.custom(async (v) => {
        await new Promise(resolve => setTimeout(resolve, 10));
        return v.toUpperCase();
      }),
    });

    const env = await validateEnvAsync(schema);
    expect(env.ASYNC_VAR).toBe('VALUE');
  });
});
