import { randomBytes, randomInt } from 'node:crypto';
import { config } from './config';
import { redis } from './db';
export async function limit(key, max, seconds) {
  const r = await redis();
  const result = await r.eval(`local n=redis.call('INCR',KEYS[1]); if n==1 then redis.call('EXPIRE',KEYS[1],ARGV[1]) end; if n>tonumber(ARGV[2]) then return redis.call('TTL',KEYS[1]) end; return 0`, {keys:[key],arguments:[String(seconds),String(max)]});
  return Number(result);
}
export async function issueOtp(phone) {
  const r = await redis(), code = String(randomInt(0,100000)).padStart(5,'0'), token = randomBytes(16).toString('hex');
  const result = await r.eval(`if redis.call('EXISTS',KEYS[2])==1 then return redis.call('TTL',KEYS[2]) end; redis.call('SET',KEYS[2],ARGV[3],'EX',ARGV[2]); redis.call('DEL',KEYS[1]); redis.call('HSET',KEYS[1],'code',ARGV[1],'attempts',0,'token',ARGV[3]); redis.call('EXPIRE',KEYS[1],ARGV[4]); return 0`, {keys:[`otp:code:${phone}`,`otp:cooldown:${phone}`],arguments:[code,String(config.cooldown),token,String(config.otpTtl)]});
  return {code, token, retry:Number(result)};
}
export async function cancelOtp(phone, token) {
  const r = await redis();
  await r.eval(`if redis.call('GET',KEYS[2])==ARGV[1] then redis.call('DEL',KEYS[2]) end; if redis.call('HGET',KEYS[1],'token')==ARGV[1] then redis.call('DEL',KEYS[1]) end`, {keys:[`otp:code:${phone}`,`otp:cooldown:${phone}`],arguments:[token]});
}
export async function verifyOtp(phone, code) {
  const r = await redis();
  return Number(await r.eval(`if redis.call('EXISTS',KEYS[1])==0 then return -1 end; if redis.call('HGET',KEYS[1],'code')==ARGV[1] then redis.call('DEL',KEYS[1]); return 1 end; local n=redis.call('HINCRBY',KEYS[1],'attempts',1); local left=tonumber(ARGV[2])-n; if left<=0 then redis.call('DEL',KEYS[1]); return 0 end; return left+1`, {keys:[`otp:code:${phone}`],arguments:[code,String(config.attempts)]}));
}
