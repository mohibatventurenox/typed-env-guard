import { Schema, InferEnv, EnvType } from './types';
import { EnvGuardError, formatErrors, ValidationError } from './errors';

export * from './types';
export * from './errors';

export type GuardEnvOptions = {
  /**
   * Source of environment variables. Defaults to process.env.
   */
  source?: Record<string, string | undefined>;
};

function coerceValue(value: string | undefined, type: EnvType): any {
  if (value === undefined || value === '') return undefined;

  switch (type) {
    case 'string':
    case 'enum':
    case 'url':
    case 'email':
      return value;
    case 'number': {
      const parsed = Number(value);
      return Number.isNaN(parsed) ? value : parsed;
    }
    case 'boolean': {
      const lower = value.toLowerCase().trim();
      if (['true', '1', 'yes', 'on'].includes(lower)) return true;
      if (['false', '0', 'no', 'off'].includes(lower)) return false;
      return value;
    }
    default:
      return value;
  }
}

/**
 * Validates and coerces environment variables based on a schema.
 * Throws an EnvGuardError with a beautifully formatted message if validation fails.
 */
export function guardEnv<S extends Schema>(
  schema: S,
  options: GuardEnvOptions = {}
): InferEnv<S> {
  const source = options.source || process.env;
  const errors: ValidationError[] = [];
  const result: any = {};

  for (const [key, config] of Object.entries(schema)) {
    const rawValue = source[key];
    let value = coerceValue(rawValue, config.type);

    // Apply defaults if undefined
    if (value === undefined && config.default !== undefined) {
      value = config.default;
    }

    // Check required
    if (value === undefined) {
      if (config.required) {
        errors.push({ key, expected: 'required', received: rawValue === '' ? '""' : 'undefined' });
      }
      continue;
    }

    // Validate based on type
    switch (config.type) {
      case 'string': {
        if (typeof value !== 'string') break;
        if (config.minLength !== undefined && value.length < config.minLength) {
          errors.push({ key, expected: `must be at least ${config.minLength} characters`, received: value.length });
        }
        if (config.maxLength !== undefined && value.length > config.maxLength) {
          errors.push({ key, expected: `must be at most ${config.maxLength} characters`, received: value.length });
        }
        break;
      }
      case 'number': {
        if (typeof value !== 'number') {
          errors.push({ key, expected: 'valid number', received: value });
          break;
        }
        if (config.min !== undefined && value < config.min) {
          errors.push({ key, expected: `must be >= ${config.min}`, received: value });
        }
        if (config.max !== undefined && value > config.max) {
          errors.push({ key, expected: `must be <= ${config.max}`, received: value });
        }
        break;
      }
      case 'url': {
        try {
          new URL(value);
        } catch {
          errors.push({ key, expected: 'valid URL', received: value });
        }
        break;
      }
      case 'email': {
        if (typeof value !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          errors.push({ key, expected: 'valid email address', received: value });
        }
        break;
      }
      case 'boolean': {
        if (typeof value !== 'boolean') {
           errors.push({ key, expected: 'boolean (true/false, 1/0)', received: value });
        }
        break;
      }
      case 'enum': {
        if (!config.values.includes(value)) {
          errors.push({ key, expected: `must be one of: ${config.values.join(' | ')}`, received: value });
        }
        break;
      }
    }

    if (!errors.some(e => e.key === key)) {
      result[key] = value;
    }
  }

  if (errors.length > 0) {
    throw new EnvGuardError(formatErrors(errors));
  }

  return result as InferEnv<S>;
}
