#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import { validateEnv } from '../src/env.js';
import { generateExample } from '../src/generator.js';
import { pathToFileURL } from 'url';

async function main() {
  const args = process.argv.slice(2);

  if (args.includes('--help') || args.includes('-h') || args.length === 0) {
    console.log('Usage: smart-env <command> [schema-file]');
    console.log('Commands:');
    console.log('  validate  Validate environment variables against schema');
    console.log('  generate  Generate .env.example from schema');
    console.log('\nOptions:');
    console.log('  --help, -h  Show help');
    process.exit(0);
  }

  const command = args[0];
  const schemaPath = args[1] || 'env.schema.js';

  if (!['validate', 'generate'].includes(command)) {
    console.error(`Unknown command: ${command}`);
    console.log('Run "smart-env --help" for usage.');
    process.exit(1);
  }

  const fullPath = path.resolve(process.cwd(), schemaPath);
  if (!fs.existsSync(fullPath)) {
    console.error(`Error: Schema file not found at ${fullPath}`);
    process.exit(1);
  }

  try {
    // Dynamic import of the schema file
    // We need to handle both CJS and ESM, so we use import()
    const module = await import(pathToFileURL(fullPath).href);
    let schema = module.default || module.schema;

    // Handle CommonJS export pattern module.exports = { schema: ... }
    if (schema && schema.schema) {
      schema = schema.schema;
    }

    if (!schema) {
      console.error('Error: Schema file must export "default" or "schema"');
      process.exit(1);
    }

    if (command === 'validate') {
      try {
        validateEnv(schema, { strict: true });
        console.log('✅ Environment variables are valid.');
      } catch (error: any) {
        console.error('❌ Validation failed:');
        console.error(error.message);
        process.exit(1);
      }
    } else if (command === 'generate') {
      generateExample(schema);
      console.log('✅ .env.example generated.');
    } else {
      console.error(`Unknown command: ${command}`);
      process.exit(1);
    }
  } catch (error: any) {
    console.error('Error loading schema:', error);
    process.exit(1);
  }
}

main();
