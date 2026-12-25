import { PrismaClient } from '@prisma/client';
import { createClient } from 'redis';
export const db = globalThis.authDb || new PrismaClient();
if (process.env.NODE_ENV !== 'production') globalThis.authDb = db;
let redisPromise;
export function redis() {
  if (!redisPromise) {
    const client = createClient({ url: process.env.REDIS_URL, socket: { connectTimeout: 5000, reconnectStrategy: false } });
    client.on('error', () => {});
    redisPromise = client.connect().catch(error => { redisPromise = undefined; throw error; });
  }
  return redisPromise;
}
