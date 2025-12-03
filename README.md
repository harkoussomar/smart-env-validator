# smart-env-validator

A production-ready NPM package for validating environment variables in Node.js applications with advanced features like type checking, custom validation rules, and automatic `.env.example` generation.

[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue.svg)](https://www.typescriptlang.org/)
[![License: ISC](https://img.shields.io/badge/License-ISC-yellow.svg)](https://opensource.org/licenses/ISC)

## Features

- 🔒 **Type-Safe**: Full TypeScript support with automatic type inference
- ✅ **Built-in Validators**: `string`, `number`, `boolean`, `email`, `url`, `port`, `ip`
- 🎨 **Custom Validators**: Define your own validation logic
- ⚡ **Async Support**: Validate with async operations (e.g., database checks)
- 🔍 **Strict Mode**: Detect unknown environment variables
- 🛠️ **CLI Tool**: Validate and generate `.env.example` from command line
- 📦 **Dual Build**: ESM and CommonJS support
- 🎯 **Zero Dependencies**: Only `dotenv` as runtime dependency

## Installation

```bash
npm install smart-env-validator
# or
pnpm add smart-env-validator
# or
yarn add smart-env-validator
```

## Quick Start

```typescript
import { validateEnv, validators } from 'smart-env-validator';

const env = validateEnv({
  PORT: validators.port({ default: 3000 }),
  DATABASE_URL: validators.url(),
  NODE_ENV: validators.string({
    enum: ['development', 'production', 'test'],
    default: 'development'
  }),
  API_KEY: validators.string(),
});

// env is now fully typed!
console.log(`Server running on port ${env.PORT}`);
```

## Validators

### Basic Types

#### `string(options?)`
Validates string values.

```typescript
validators.string({
  required: true,           // Default: true
  default: 'default-value', // Fallback value
  min: 5,                   // Minimum length
  max: 100,                 // Maximum length
  pattern: /^[a-z]+$/,      // Regex pattern
  enum: ['dev', 'prod'],    // Allowed values
  transform: (v) => v.toUpperCase(), // Transform function
})
```

#### `number(options?)`
Validates numeric values.

```typescript
validators.number({
  min: 0,
  max: 100,
  default: 50,
})
```

#### `boolean(options?)`
Validates boolean values. Accepts: `true`, `false`, `1`, `0`, `yes`, `no`, `on`, `off`.

```typescript
validators.boolean({ default: false })
```

### Specialized Types

#### `email(options?)`
Validates email addresses.

```typescript
validators.email({ required: false })
```

#### `url(options?)`
Validates URLs.

```typescript
validators.url()
```

#### `port(options?)`
Validates port numbers (1-65535).

```typescript
validators.port({ default: 3000 })
```

#### `ip(options?)`
Validates IPv4 addresses.

```typescript
validators.ip()
```

### Custom Validators

Create your own validation logic:

```typescript
validators.custom((value) => {
  if (value.startsWith('sk_')) {
    return value;
  }
  throw new Error('API key must start with sk_');
})
```

With async validation:

```typescript
validators.custom(async (value) => {
  const isValid = await checkApiKey(value);
  if (!isValid) throw new Error('Invalid API key');
  return value;
})
```

## Advanced Usage

### Strict Mode

Detect unknown environment variables:

```typescript
validateEnv(schema, { strict: true });
```

This will throw an error if any environment variables exist that aren't defined in your schema.

### Async Validation

Use `validateEnvAsync` for async validators:

```typescript
import { validateEnvAsync, validators } from 'smart-env-validator';

const env = await validateEnvAsync({
  DATABASE_URL: validators.custom(async (url) => {
    // Check if database is reachable
    await testConnection(url);
    return url;
  }),
});
```

### Custom .env Path

```typescript
validateEnv(schema, {
  path: '.env.production',
  override: true
});
```

### Generate .env.example

```typescript
import { generateExample } from 'smart-env-validator';

generateExample(schema, '.env.example');
```

## CLI Usage

The package includes a CLI tool for validation and generation.

### Validate Environment

```bash
npx smart-env validate ./env.schema.js
```

### Generate .env.example

```bash
npx smart-env generate ./env.schema.js
```

### Schema File Format

Create an `env.schema.js` file:

```javascript
const { validators } = require('smart-env-validator');

module.exports = {
  schema: {
    PORT: validators.port({ default: 3000 }),
    NODE_ENV: validators.string({
      enum: ['development', 'production'],
      default: 'development'
    }),
    DATABASE_URL: validators.url(),
  }
};
```

## API Reference

### `validateEnv(schema, options?)`

Validates environment variables synchronously.

**Parameters:**
- `schema`: Object mapping variable names to validators
- `options`: Configuration object
  - `path?: string` - Path to .env file
  - `override?: boolean` - Override existing env vars
  - `strict?: boolean` - Throw on unknown variables

**Returns:** Typed object with validated values

### `validateEnvAsync(schema, options?)`

Validates environment variables asynchronously.

**Parameters:** Same as `validateEnv`

**Returns:** `Promise` of typed object with validated values

### `generateExample(schema, outputPath?)`

Generates a `.env.example` file from schema.

**Parameters:**
- `schema`: Validation schema
- `outputPath?: string` - Output file path (default: `.env.example`)

### `createSchema(schema)`

Helper for type inference.

```typescript
const schema = createSchema({
  PORT: validators.port(),
});

const env = validateEnv(schema);
// env.PORT is typed as number
```

## Validation Options

All validators support these common options:

| Option | Type | Description |
|--------|------|-------------|
| `required` | `boolean` | Whether the variable is required (default: `true`) |
| `default` | `T` | Default value if not provided |
| `enum` | `T[]` | List of allowed values |
| `transform` | `(value: T) => any` | Transform the value after validation |
| `description` | `string` | Description for `.env.example` generation |

Type-specific options:

**String:**
- `min`: Minimum length
- `max`: Maximum length
- `pattern`: Regex pattern

**Number:**
- `min`: Minimum value
- `max`: Maximum value

## Examples

### Complete Application Setup

```typescript
import { validateEnv, validators } from 'smart-env-validator';

const env = validateEnv({
  // Server
  PORT: validators.port({ default: 3000 }),
  HOST: validators.string({ default: 'localhost' }),

  // Database
  DATABASE_URL: validators.url(),
  DB_POOL_SIZE: validators.number({ min: 1, max: 100, default: 10 }),

  // Authentication
  JWT_SECRET: validators.string({ min: 32 }),
  JWT_EXPIRY: validators.string({ default: '7d' }),

  // External Services
  REDIS_URL: validators.url({ required: false }),
  SMTP_HOST: validators.string({ required: false }),

  // Feature Flags
  ENABLE_CACHE: validators.boolean({ default: true }),

  // Environment
  NODE_ENV: validators.string({
    enum: ['development', 'production', 'test'],
    default: 'development'
  }),
});

export default env;
```

### AWS Region Validator

```typescript
const AWS_REGIONS = [
  'us-east-1', 'us-west-2', 'eu-west-1',
  'ap-southeast-1', // ... etc
];

const env = validateEnv({
  AWS_REGION: validators.string({
    enum: AWS_REGIONS,
    default: 'us-east-1'
  }),
});
```

### Database Connection Check

```typescript
import { validateEnvAsync, validators } from 'smart-env-validator';
import { createConnection } from 'mysql2/promise';

const env = await validateEnvAsync({
  DATABASE_URL: validators.custom(async (url) => {
    try {
      const connection = await createConnection(url);
      await connection.end();
      return url;
    } catch (error) {
      throw new Error(`Cannot connect to database: ${error.message}`);
    }
  }),
});
```

## Error Handling

Validation errors provide clear messages:

```typescript
try {
  validateEnv(schema);
} catch (error) {
  console.error(error.message);
  // Environment validation failed:
  //   - Missing required environment variable: DATABASE_URL
  //   - Invalid value for PORT: must be at least 1
}
```

## TypeScript Support

The package provides full TypeScript support with automatic type inference:

```typescript
const env = validateEnv({
  PORT: validators.port(),
  API_KEY: validators.string(),
  ENABLE_FEATURE: validators.boolean(),
});

// TypeScript knows:
// env.PORT is number
// env.API_KEY is string
// env.ENABLE_FEATURE is boolean
```

## Testing

Run the test suite:

```bash
pnpm test
```

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

ISC

## Author

Created with ❤️ for better environment variable management.
