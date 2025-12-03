import { Validator, ValidatorOptions, ValidatorType } from './types.js';

abstract class BaseValidator<T> implements Validator<T> {
  constructor(public type: ValidatorType, public options: ValidatorOptions<T> = {}) {
    if (options.required === undefined) {
      this.options.required = true;
    }
  }

  protected abstract parse(value: string): T;
  protected abstract validateValue(value: T, key: string): void;

  validate(value: string | undefined, key: string): T {
    if (value === undefined || value === '') {
      if (this.options.default !== undefined) {
        return this.options.default;
      }
      if (this.options.required === false) {
        return undefined as any;
      }
      throw new Error(`Missing required environment variable: ${key}`);
    }

    let parsed = this.parse(value);
    this.validateValue(parsed, key);

    if (this.options.enum && !this.options.enum.includes(parsed)) {
      throw new Error(`Invalid value for ${key}: must be one of ${this.options.enum.join(', ')}`);
    }

    if (this.options.transform) {
      parsed = this.options.transform(parsed);
    }

    return parsed;
  }

  async validateAsync(value: string | undefined, key: string): Promise<T> {
    // For base validator, async is same as sync unless overridden
    return this.validate(value, key);
  }
}

export class StringValidator extends BaseValidator<string> {
  constructor(options: ValidatorOptions<string> = {}) {
    super('string', options);
  }

  protected parse(value: string): string {
    return value;
  }

  protected validateValue(value: string, key: string): void {
    if (this.options.min !== undefined && value.length < this.options.min) {
      throw new Error(`Invalid value for ${key}: length must be at least ${this.options.min}`);
    }
    if (this.options.max !== undefined && value.length > this.options.max) {
      throw new Error(`Invalid value for ${key}: length must be at most ${this.options.max}`);
    }
    if (this.options.pattern && !this.options.pattern.test(value)) {
      throw new Error(`Invalid value for ${key}: does not match pattern ${this.options.pattern}`);
    }
  }
}

export class NumberValidator extends BaseValidator<number> {
  constructor(options: ValidatorOptions<number> = {}) {
    super('number', options);
  }

  protected parse(value: string): number {
    const num = Number(value);
    if (isNaN(num)) {
      throw new Error(`Invalid number value`);
    }
    return num;
  }

  protected validateValue(value: number, key: string): void {
    if (this.options.min !== undefined && value < this.options.min) {
      throw new Error(`Invalid value for ${key}: must be at least ${this.options.min}`);
    }
    if (this.options.max !== undefined && value > this.options.max) {
      throw new Error(`Invalid value for ${key}: must be at most ${this.options.max}`);
    }
  }
}

export class BooleanValidator extends BaseValidator<boolean> {
  constructor(options: ValidatorOptions<boolean> = {}) {
    super('boolean', options);
  }

  protected parse(value: string): boolean {
    const lower = value.toLowerCase();
    if (['true', '1', 'yes', 'on'].includes(lower)) return true;
    if (['false', '0', 'no', 'off'].includes(lower)) return false;
    throw new Error(`Invalid boolean value`);
  }

  protected validateValue(value: boolean, key: string): void {
    // No specific extra validation for boolean
  }
}

export class PortValidator extends NumberValidator {
  constructor(options: ValidatorOptions<number> = {}) {
    super({ ...options, min: 1, max: 65535 });
    this.type = 'port';
  }
}

export class UrlValidator extends BaseValidator<string> {
  constructor(options: ValidatorOptions<string> = {}) {
    super('url', options);
  }

  protected parse(value: string): string {
    try {
      new URL(value);
      return value;
    } catch {
      throw new Error(`Invalid URL`);
    }
  }

  protected validateValue(value: string, key: string): void {}
}

export class EmailValidator extends BaseValidator<string> {
  constructor(options: ValidatorOptions<string> = {}) {
    super('email', options);
  }

  protected parse(value: string): string {
    // Simple email regex
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(value)) {
      throw new Error(`Invalid email address`);
    }
    return value;
  }

  protected validateValue(value: string, key: string): void {}
}

export class IpValidator extends BaseValidator<string> {
  constructor(options: ValidatorOptions<string> = {}) {
    super('ip', options);
  }

  protected parse(value: string): string {
    // Simple IP regex (IPv4)
    const ipRegex = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
    if (!ipRegex.test(value)) {
      throw new Error(`Invalid IP address`);
    }
    return value;
  }

  protected validateValue(value: string, key: string): void {}
}

export class CustomValidator<T> extends BaseValidator<T> {
  private validatorFn: (value: string) => T;

  constructor(validatorFn: (value: string) => T, options: ValidatorOptions<T> = {}) {
    super('custom', options);
    this.validatorFn = validatorFn;
  }

  protected parse(value: string): T {
    try {
      return this.validatorFn(value);
    } catch (error: any) {
      throw new Error(error.message || 'Custom validation failed');
    }
  }

  protected validateValue(value: T, key: string): void {}
}

// Factory functions for easier usage
export const validators = {
  string: (opts?: ValidatorOptions<string>) => new StringValidator(opts),
  number: (opts?: ValidatorOptions<number>) => new NumberValidator(opts),
  boolean: (opts?: ValidatorOptions<boolean>) => new BooleanValidator(opts),
  port: (opts?: ValidatorOptions<number>) => new PortValidator(opts),
  url: (opts?: ValidatorOptions<string>) => new UrlValidator(opts),
  email: (opts?: ValidatorOptions<string>) => new EmailValidator(opts),
  ip: (opts?: ValidatorOptions<string>) => new IpValidator(opts),
  custom: <T>(fn: (value: string) => T, opts?: ValidatorOptions<T>) => new CustomValidator(fn, opts),
};
