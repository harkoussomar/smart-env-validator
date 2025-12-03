export type ValidatorType = 'string' | 'number' | 'boolean' | 'email' | 'url' | 'port' | 'ip' | 'custom';

export interface ValidatorOptions<T = any> {
  required?: boolean;
  default?: T;
  enum?: T[];
  pattern?: RegExp;
  min?: number; // length for string, value for number
  max?: number;
  transform?: (value: T) => any;
  description?: string;
}

export interface Validator<T = any> {
  type: ValidatorType;
  options: ValidatorOptions<T>;
  validate(value: string | undefined, key: string): T;
  validateAsync?(value: string | undefined, key: string): Promise<T>;
}

export type Schema = Record<string, Validator>;

export interface EnvConfig {
  path?: string; // Path to .env file
  examplePath?: string; // Path to .env.example to generate
  override?: boolean; // Override existing env vars
  strict?: boolean; // Throw if extra env vars are present
}
