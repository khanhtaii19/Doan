import dotenv from 'dotenv';
dotenv.config();

const jwtSecret = process.env.JWT_SECRET?.trim();
if (!jwtSecret) {
  throw new Error('JWT_SECRET is required in environment variables');
}

export const JWT_SECRET: string = jwtSecret;
export const JWT_EXPIRE: string = process.env.JWT_EXPIRE || '7d';
export const ADMIN_EMAIL: string = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
export const ADMIN_PASSWORD: string = process.env.ADMIN_PASSWORD || '';
