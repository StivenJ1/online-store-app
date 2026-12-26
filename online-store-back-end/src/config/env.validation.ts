import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { IsInt, IsNotEmpty, IsString, Max, Min, validateSync } from 'class-validator';

export class EnvironmentVariables {
  @IsInt() @Min(1) @Max(65535)
  PORT: number = 3000;

  @IsString() @IsNotEmpty()
  DATABASE_URL: string;

  @IsString() @IsNotEmpty()
  FRONTEND_URL: string;

  @IsInt() @Min(0)
  BASE_FEE_IN_CENTS: number = 300000;

  @IsInt() @Min(0)
  DELIVERY_FEE_IN_CENTS: number = 1000000;

  @IsString() @IsNotEmpty()
  PAYMENT_API_URL: string;

  @IsString() @IsNotEmpty()
  PAYMENT_PUBLIC_KEY: string;

  @IsString() @IsNotEmpty()
  PAYMENT_PRIVATE_KEY: string;

  @IsString() @IsNotEmpty()
  PAYMENT_INTEGRITY_SECRET: string;
}

export function validateEnv(config: Record<string, unknown>) {
  const env = plainToInstance(EnvironmentVariables, config, {
    enableImplicitConversion: true,
  });
  const errors = validateSync(env);
  if (errors.length > 0) {
    const names = errors.map((e) => e.property).join(', ');
    throw new Error(`Invalid environment variables: ${names}`);
  }
  return env;
}
