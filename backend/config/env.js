import 'dotenv/config';

export const PORT = process.env.PORT || 8080;
export const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/swiftparcel';
export const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-do-not-use-in-prod';
export const JWT_EXPIRES_IN = '1h';
