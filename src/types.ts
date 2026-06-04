export type EnvType = 'string' | 'number' | 'boolean' | 'url' | 'enum' | 'email';

export type BaseGuardConfig<T extends EnvType> = {
  type: T;
  required?: boolean;
  description?: string;
};

export type StringGuardConfig = BaseGuardConfig<'string'> & {
  default?: string;
  minLength?: number;
  maxLength?: number;
};

export type NumberGuardConfig = BaseGuardConfig<'number'> & {
  default?: number;
  min?: number;
  max?: number;
};

export type BooleanGuardConfig = BaseGuardConfig<'boolean'> & {
  default?: boolean;
};

export type UrlGuardConfig = BaseGuardConfig<'url'> & {
  default?: string;
};

export type EmailGuardConfig = BaseGuardConfig<'email'> & {
  default?: string;
};

export type EnumGuardConfig<T extends readonly string[]> = BaseGuardConfig<'enum'> & {
  values: T;
  default?: T[number];
};

export type GuardConfig =
  | StringGuardConfig
  | NumberGuardConfig
  | BooleanGuardConfig
  | UrlGuardConfig
  | EmailGuardConfig
  | EnumGuardConfig<readonly string[]>;

export type Schema = Record<string, GuardConfig>;

export type InferGuardType<C extends GuardConfig> =
  C extends EnumGuardConfig<infer V> ? V[number] :
  C extends { type: 'number' } ? number :
  C extends { type: 'boolean' } ? boolean :
  string;

// If required is true OR default is provided, it's defined. Otherwise undefined.
export type InferEnv<S extends Schema> = {
  [K in keyof S]: S[K] extends { required: true }
    ? InferGuardType<S[K]>
    : S[K] extends { default: any }
      ? InferGuardType<S[K]>
      : InferGuardType<S[K]> | undefined;
};
