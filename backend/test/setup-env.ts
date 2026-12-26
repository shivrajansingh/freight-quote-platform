if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL =
    'postgresql://postgres:postgres@localhost:5432/freight_quote?schema=public';
}

if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET = 'test-only-jwt-secret';
}
