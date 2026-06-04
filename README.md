# typed-env-guard

A zero-dependency, fully typed environment variable validation and coercion library for Node.js. 

It does one thing brilliantly: ensures your app doesn't crash in production due to a missing or mistyped environment variable, without requiring large schema libraries like Zod.

## Features
- **Zero Dependencies**: Keeps your bundle small. Perfect for CLI tools, lambdas, and microservices.
- **Automatic TypeScript Inference**: Fully types your validated environment object.
- **Smart Coercion**: Automatically coerces `"1"` to `1`, `"true"` to `true`, etc.
- **Beautiful Errors**: Clear, colorful, formatted error messages when validation fails.

## Installation

```bash
npm install typed-env-guard
```

## Quick Start

```typescript
import { guardEnv } from 'typed-env-guard';

const env = guardEnv({
  DATABASE_URL: { type: 'url', required: true },
  PORT: { type: 'number', default: 3000 },
  NODE_ENV: { type: 'enum', values: ['development', 'production', 'test'] as const },
  API_KEY: { type: 'string', required: true, minLength: 32 },
  IS_PUBLIC: { type: 'boolean', default: false }
});

// `env` is now fully typed and validated!
// env.PORT is a number.
// env.NODE_ENV is 'development' | 'production' | 'test'.
```

## Error Output

If an environment variable is missing or invalid, `typed-env-guard` will throw a beautifully formatted error showing exactly what went wrong:

```text
[typed-env-guard] Missing or invalid environment variables:

  DATABASE_URL  →  required, got undefined
  API_KEY       →  must be at least 32 characters, got 8
  NODE_ENV      →  must be one of: development | production | test, got "staging"
```

## API Reference

### Types Available

- `'string'`: Matches a string. Optional `minLength` and `maxLength`.
- `'number'`: Coerces strings to numbers. Optional `min` and `max`.
- `'boolean'`: Coerces `"true"`, `"1"`, `"yes"` to `true`, and `"false"`, `"0"`, `"no"` to `false`.
- `'url'`: Ensures the string is a valid URL.
- `'email'`: Ensures the string is a valid email address.
- `'enum'`: Restricts the value to a specific array of strings. (Use `as const` for TypeScript inference).

### Configuration Options

Every field in your schema can take the following base options:
- `required` (boolean): If `true`, the variable must be present.
  > **Note**: TypeScript can only narrow the type of the environment variable (removing `undefined`) if `required: true` or `default` is written as an inline literal. Assigning `required` from a variable or expression will result in `T | undefined` in the output types.
- `default` (any): The fallback value if the variable is undefined.
