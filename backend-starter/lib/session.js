import { randomBytes } from 'node:crypto';
import { config } from './config';
import { redis } from './db';
const cookieName = 'auth_session';
export async function createSession(userId, request) {
  const r = await redis(), id = randomBytes(32).toString('hex'), createdAt = Date.now();
  const old = request.cookies.get(cookieName)?.value;
  if (old && /^[a-f0-9]{64}$/.test(old)) await revokeSession(old);
  await r.multi().set(`session:${id}`, JSON.stringify({userId, createdAt}), {EX:Math.min(config.sessionTtl, config.sessionAbsolute)}).sAdd(`user:sessions:${userId}`, id).expire(`user:sessions:${userId}`,config.sessionAbsolute).exec();
  return id;
}
export async function revokeSession(id) {
  const r = await redis(), raw = await r.get(`session:${id}`);
  if (raw) await r.sRem(`user:sessions:${JSON.parse(raw).userId}`,id);
  await r.del([`session:${id}`,`auth:reset:${id}`]);
}
export async function currentSession(request) {
  const id = request.cookies.get(cookieName)?.value;
  if (!id || !/^[a-f0-9]{64}$/.test(id)) return null;
  const r = await redis();
  const raw = await r.get(`session:${id}`);
  if (!raw) return null;
  const data = JSON.parse(raw), remaining = Math.floor((data.createdAt + config.sessionAbsolute * 1000 - Date.now()) / 1000);
  if (remaining <= 0) { await revokeSession(id); return null; }
  await r.expire(`session:${id}`,Math.min(remaining,config.sessionTtl));
  return {...data,id};
}
export function attachSession(response, id) {
  response.cookies.set(cookieName,id,{httpOnly:true,secure:true,sameSite:'lax',path:'/',maxAge:Math.min(config.sessionTtl,config.sessionAbsolute)});
  return response;
}
