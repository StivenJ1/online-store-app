import { validateEnv } from './env.validation';

describe('validateEnv', () => {
  const valid = {
    PORT: '3000',
    DATABASE_URL: 'postgres://user:pass@localhost:5432/db',
    FRONTEND_URL: 'http://localhost:5173',
    PAYMENT_API_URL: 'http://gateway.test',
    PAYMENT_PUBLIC_KEY: 'pub',
    PAYMENT_PRIVATE_KEY: 'prv',
    PAYMENT_INTEGRITY_SECRET: 'secret',
  };

  it('converts PORT to a number', () => {
    expect(validateEnv(valid).PORT).toBe(3000);
  });

  it('fails when DATABASE_URL is missing', () => {
    expect(() => validateEnv({ ...valid, DATABASE_URL: undefined })).toThrow(
      'DATABASE_URL',
    );
  });
});
