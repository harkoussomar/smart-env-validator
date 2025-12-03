import fs from 'fs';
import { Schema } from './types.js';

export function generateExample(schema: Schema, outputPath: string = '.env.example') {
  const lines: string[] = [];

  for (const [key, validator] of Object.entries(schema)) {
    if (validator.options.description) {
      lines.push(`# ${validator.options.description}`);
    }

    let value = '';
    if (validator.options.default !== undefined) {
      value = String(validator.options.default);
    } else if (validator.options.enum && validator.options.enum.length > 0) {
      value = String(validator.options.enum[0]);
    } else {
        switch(validator.type) {
            case 'string': value = 'value'; break;
            case 'number': value = '0'; break;
            case 'boolean': value = 'true'; break;
            case 'port': value = '3000'; break;
            case 'url': value = 'http://localhost:3000'; break;
            case 'email': value = 'user@example.com'; break;
            case 'ip': value = '127.0.0.1'; break;
            default: value = '';
        }
    }

    lines.push(`${key}=${value}`);
  }

  fs.writeFileSync(outputPath, lines.join('\n'));
}
