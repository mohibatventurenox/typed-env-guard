export class EnvGuardError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'EnvGuardError';
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export type ValidationError = {
  key: string;
  expected: string;
  received?: any;
};

export function formatErrors(errors: ValidationError[]): string {
  const red = (str: string) => `\x1b[31m${str}\x1b[0m`;
  const yellow = (str: string) => `\x1b[33m${str}\x1b[0m`;
  const dim = (str: string) => `\x1b[2m${str}\x1b[0m`;
  const bold = (str: string) => `\x1b[1m${str}\x1b[0m`;

  let message = `\n${red(bold('[typed-env-guard]'))} Missing or invalid environment variables:\n\n`;

  // Pad keys for alignment
  const maxKeyLength = Math.max(...errors.map(e => e.key.length));

  for (const err of errors) {
    const paddedKey = err.key.padEnd(maxKeyLength, ' ');
    
    let detail = yellow(err.expected);
    if (err.received !== undefined) {
      detail += dim(`, got ${JSON.stringify(err.received)}`);
    }

    message += `  ${paddedKey}  →  ${detail}\n`;
  }

  message += '\n';
  return message;
}
