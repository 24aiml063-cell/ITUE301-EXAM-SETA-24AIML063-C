import 'dotenv/config';

export const PORT = process.env.PORT || 8080;
export const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-do-not-use-in-prod';
export const JWT_EXPIRES_IN = '1h';
