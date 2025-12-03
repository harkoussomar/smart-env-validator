import dotenv from 'dotenv';
import { Schema, EnvConfig } from './types.js';

export function validateEnv<S extends Schema>(
  schema: S,
  options: EnvConfig = {}
): { [K in keyof S]: ReturnType<S[K]['validate']> } {
  // Load env vars
  const dotenvOptions: dotenv.DotenvConfigOptions = {
    override: options.override,
  };
  if (options.path) {
    dotenvOptions.path = options.path;
  }

  dotenv.config(dotenvOptions);

  const result: any = {};
  const errors: string[] = [];

  // Strict mode check
  if (options.strict) {
    const schemaKeys = new Set(Object.keys(schema));
    const envKeys = Object.keys(process.env);
    const unknownKeys = envKeys.filter(key => !schemaKeys.has(key));

    if (unknownKeys.length > 0) {
      errors.push(`Unknown environment variables: ${unknownKeys.join(', ')}`);
    }
  }

  for (const [key, validator] of Object.entries(schema)) {
    try {
      const value = process.env[key];
      result[key] = validator.validate(value, key);
    } catch (error: any) {
      errors.push(error.message);
    }
  }

  if (errors.length > 0) {
    throw new Error(`Environment validation failed:\n  - ${errors.join('\n  - ')}`);
  }

  return result;
}

export async function validateEnvAsync<S extends Schema>(
  schema: S,
  options: EnvConfig = {}
): Promise<{ [K in keyof S]: ReturnType<S[K]['validate']> }> {
  // Load env vars
  const dotenvOptions: dotenv.DotenvConfigOptions = {
    override: options.override,
  };
  if (options.path) {
    dotenvOptions.path = options.path;
  }

  dotenv.config(dotenvOptions);

  const result: any = {};
  const errors: string[] = [];

  // Strict mode check
  if (options.strict) {
    const schemaKeys = new Set(Object.keys(schema));
    const envKeys = Object.keys(process.env);
    const unknownKeys = envKeys.filter(key => !schemaKeys.has(key));

    if (unknownKeys.length > 0) {
      errors.push(`Unknown environment variables: ${unknownKeys.join(', ')}`);
    }
  }

  for (const [key, validator] of Object.entries(schema)) {
    try {
      const value = process.env[key];
      if (validator.validateAsync) {
        result[key] = await validator.validateAsync(value, key);
      } else {
        result[key] = validator.validate(value, key);
      }
    } catch (error: any) {
      errors.push(error.message);
    }
  }

  if (errors.length > 0) {
    throw new Error(`Environment validation failed:\n  - ${errors.join('\n  - ')}`);
  }

  return result;
}

// Helper for type inference
export function createSchema<S extends Schema>(schema: S): S {
  return schema;
}
