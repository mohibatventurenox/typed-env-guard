import { describe, it, expect } from 'vitest';
import { guardEnv, EnvGuardError } from '../src/index';

describe('guardEnv', () => {
  it('should parse and coerce values correctly', () => {
    const source = {
      PORT: '8080',
      NODE_ENV: 'production',
      IS_PROD: 'true',
      DB_URL: 'https://db.example.com',
      API_KEY: 'secret123'
    };

    const env = guardEnv({
      PORT: { type: 'number', required: true },
      NODE_ENV: { type: 'enum', values: ['development', 'production'] as const },
      IS_PROD: { type: 'boolean' },
      DB_URL: { type: 'url', required: true },
      API_KEY: { type: 'string', minLength: 5 },
      ADMIN_EMAIL: { type: 'email' }
    }, { source });

    expect(env.PORT).toBe(8080);
    expect(env.NODE_ENV).toBe('production');
    expect(env.IS_PROD).toBe(true);
    expect(env.DB_URL).toBe('https://db.example.com');
    expect(env.API_KEY).toBe('secret123');
    expect(env.ADMIN_EMAIL).toBeUndefined();
  });

  it('should use default values', () => {
    const source = {};

    const env = guardEnv({
      PORT: { type: 'number', default: 3000 },
      NODE_ENV: { type: 'enum', values: ['development', 'production'] as const, default: 'development' },
      IS_PROD: { type: 'boolean', default: false },
      OPTIONAL_STRING: { type: 'string' }
    }, { source });

    expect(env.PORT).toBe(3000);
    expect(env.NODE_ENV).toBe('development');
    expect(env.IS_PROD).toBe(false);
    expect(env.OPTIONAL_STRING).toBeUndefined();
  });

  it('should throw beautifully formatted errors for missing or invalid values', () => {
    const source = {
      PORT: 'invalid_number',
      NODE_ENV: 'staging',
      API_KEY: 'short'
    };

    expect(() => guardEnv({
      DATABASE_URL: { type: 'url', required: true },
      PORT: { type: 'number', default: 3000 },
      NODE_ENV: { type: 'enum', values: ['development', 'production', 'test'] as const },
      API_KEY: { type: 'string', required: true, minLength: 32 },
    }, { source })).toThrowError(/Missing or invalid environment variables:/);
  });

  it('should validate optional fields if they are provided but invalid', () => {
    const source = {
      OPTIONAL_URL: 'not-a-url',
      OPTIONAL_EMAIL: 'bad-email'
    };

    try {
      guardEnv({
        OPTIONAL_URL: { type: 'url' },
        OPTIONAL_EMAIL: { type: 'email' },
        OPTIONAL_NUM: { type: 'number' }
      }, { source });
      expect.fail('Should have thrown an EnvGuardError');
    } catch (err: any) {
      expect(err).toBeInstanceOf(EnvGuardError);
      expect(err.message).toContain('OPTIONAL_URL');
      expect(err.message).toContain('OPTIONAL_EMAIL');
      expect(err.message).not.toContain('OPTIONAL_NUM');
      const lines = err.message.split('\n').filter((l: string) => l.includes('→'));
      expect(lines.length).toBe(2);
    }
  });

  it('should preserve prototype chain of EnvGuardError', () => {
    try {
      guardEnv({
        REQUIRED_VAL: { type: 'string', required: true }
      }, { source: {} });
      expect.fail('Should have thrown');
    } catch (err: any) {
      expect(err).toBeInstanceOf(Error);
      expect(err).toBeInstanceOf(EnvGuardError);
    }
  });
});
