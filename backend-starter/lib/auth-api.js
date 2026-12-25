import { NextResponse } from 'next/server';
import { randomBytes } from 'node:crypto';
import argon2 from 'argon2';
import { db, redis } from './db';
import { config } from './config';
import { normalizeDigits, normalizePhone, validPhone, validPassword } from './validation';
import { limit, issueOtp, cancelOtp, verifyOtp } from './redis-ops';
import { createSession, currentSession, attachSession } from './session';
import { smsService } from './sms';

const reply = (error, status=400, extra={}) => NextResponse.json({error,...extra},{status});
const limited = seconds => NextResponse.json({error:'تعداد درخواست‌ها بیش از حد مجاز است.',retryAfter:seconds},{status:429,headers:{'Retry-After':String(seconds)}});
const hashOptions = {type:argon2.argon2id,memoryCost:19456,timeCost:2,parallelism:1};
let dummyHash;
const getDummyHash = () => dummyHash ||= argon2.hash(randomBytes(32).toString('hex'),hashOptions);
function originAllowed(request) {
  const origin = request.headers.get('origin'), host = request.headers.get('host');
  if (!origin || !host) return false;
  try { const url = new URL(origin); return url.host === host && (url.protocol === 'https:' || (process.env.NODE_ENV !== 'production' && url.protocol === 'http:')); } catch { return false; }
}
function ipAddress(request) {
  // Only trust this header when a trusted proxy overwrites it.
  return process.env.TRUST_PROXY === 'true' ? (request.headers.get('x-forwarded-for') || 'unknown').split(',')[0].trim().slice(0,100) : 'shared';
}
async function checkLimits(entries) {
  for (const [key,max,window] of entries) { const wait = await limit(key,max,window); if (wait > 0) return limited(wait); }
  return null;
}
async function finishLogin(request, user, reset=false) {
  await db.user.update({where:{id:user.id},data:{lastLoginAt:new Date()}});
  const id = await createSession(user.id,request);
  if (reset) await (await redis()).set(`auth:reset:${id}`,'1',{EX:config.resetTtl});
  return attachSession(NextResponse.json({hasPassword:!!user.passwordHash}),id);
}
export async function handleAuth(request, action) {
  if (!originAllowed(request)) return reply('درخواست نامعتبر است.',403);
  try {
    const body = await request.json(), ip = ipAddress(request);
    if (!body || typeof body !== 'object' || Array.isArray(body)) return reply('درخواست نامعتبر است.');
    if (action === 'password/set' || action === 'password/reset') return await changePassword(request,body,action);
    if (typeof body.phoneNumber !== 'string') return reply('شماره تلفن نامعتبر است.');
    const phone = normalizePhone(body.phoneNumber);
    if (!validPhone(phone)) return reply('شماره تلفن نامعتبر است.');
    if (action === 'identify') {
      const blocked = await checkLimits([[`identify:rl:ip:${ip}`,config.identifyIp,config.identifyWindow],[`identify:rl:phone:${phone}`,config.identifyPhone,config.identifyWindow]]);
      if (blocked) return blocked;
      const user = await db.user.findUnique({where:{phoneNumber:phone}});
      return NextResponse.json({nextStep:user?.passwordHash ? 'PASSWORD' : 'OTP'});
    }
    if (action === 'otp/request') {
      const blocked = await checkLimits([[`otp:rl:phone:hour:${phone}`,config.otpPhoneHour,3600],[`otp:rl:phone:day:${phone}`,config.otpPhoneDay,86400],[`otp:rl:ip:${ip}`,config.otpIpHour,3600]]);
      if (blocked) return blocked;
      const issued = await issueOtp(phone);
      if (issued.retry > 0) return limited(issued.retry);
      try { await smsService().sendOtp(phone,issued.code); } catch { await cancelOtp(phone,issued.token); return reply('ارسال پیامک انجام نشد. دوباره تلاش کنید.',503); }
      return NextResponse.json({cooldown:config.cooldown});
    }
    if (action === 'otp/verify') {
      const blocked = await checkLimits([[`otp:verify:ip:${ip}`,config.otpIpHour * 3,3600]]);
      if (blocked) return blocked;
      if (typeof body.code !== 'string' || !/^\d{5}$/.test(normalizeDigits(body.code)) || (body.purpose !== undefined && body.purpose !== 'RESET_PASSWORD')) return reply('کد نامعتبر است.');
      const result = await verifyOtp(phone,normalizeDigits(body.code));
      if (result !== 1) return reply(result < 0 ? 'کد منقضی شده یا قبلاً استفاده شده است.' : result === 0 ? 'تعداد تلاش‌ها تمام شد.' : 'کد نادرست است.',400,{remainingAttempts:Math.max(0,result-1)});
      let user;
      try { user = await db.user.upsert({where:{phoneNumber:phone},create:{phoneNumber:phone},update:{}}); }
      catch (error) { if (error.code !== 'P2002') throw error; user = await db.user.findUniqueOrThrow({where:{phoneNumber:phone}}); }
      return await finishLogin(request,user,body.purpose === 'RESET_PASSWORD');
    }
    if (action === 'password/login') return await passwordLogin(request,body,phone,ip);
    return reply('مسیر یافت نشد.',404);
  } catch { return reply('خطایی رخ داد. دوباره تلاش کنید.',503); }
}
async function passwordLogin(request, body, phone, ip) {
  const blocked = await checkLimits([[`login:rl:ip:${ip}`,config.loginIp,config.loginWindow]]);
  if (blocked) return blocked;
  const r = await redis(), lock = `login:lock:${phone}`, ttl = await r.ttl(lock);
  if (ttl > 0) return limited(ttl);
  const user = await db.user.findUnique({where:{phoneNumber:phone}});
  const password = typeof body.password === 'string' && body.password.length <= 128 ? body.password : '';
  const ok = await argon2.verify(user?.passwordHash || await getDummyHash(),password);
  if (!ok || !user?.passwordHash) {
    const wait = Number(await r.eval(`if redis.call('EXISTS',KEYS[2])==1 then return redis.call('TTL',KEYS[2]) end; local n=redis.call('INCR',KEYS[1]); if n==1 then redis.call('EXPIRE',KEYS[1],ARGV[1]) end; if n>=tonumber(ARGV[2]) then redis.call('SET',KEYS[2],'1','EX',ARGV[3]); redis.call('DEL',KEYS[1]); return tonumber(ARGV[3]) end; return 0`,{keys:[`login:fail:${phone}`,lock],arguments:[String(config.loginWindow),String(config.loginFailures),String(config.loginLockout)]}));
    return wait > 0 ? limited(wait) : reply('شماره تلفن یا رمز عبور نادرست است.',401);
  }
  // Recheck the lock after verification to avoid accepting a concurrently locked account.
  if (await r.exists(lock)) return limited(Math.max(1,await r.ttl(lock)));
  await r.del(`login:fail:${phone}`);
  return await finishLogin(request,user);
}
async function changePassword(request, body, action) {
  const session = await currentSession(request);
  if (!session) return reply('ابتدا وارد حساب شوید.',401);
  if (!validPassword(body.password)) return reply('رمز عبور باید ۸ تا ۱۲۸ نویسه و غیرمتداول باشد.');
  const hash = await argon2.hash(body.password,hashOptions);
  if (action === 'password/set') {
    const result = await db.user.updateMany({where:{id:session.userId,passwordHash:null},data:{passwordHash:hash,passwordSetAt:new Date()}});
    return result.count ? NextResponse.json({ok:true}) : reply('رمز عبور قبلاً تنظیم شده است.',409);
  }
  const r = await redis();
  // Consume the reset grant before changing credentials; failed database writes require a new OTP.
  if (!await r.getDel(`auth:reset:${session.id}`)) return reply('مجوز بازنشانی معتبر نیست.',403);
  await db.user.update({where:{id:session.userId},data:{passwordHash:hash,passwordSetAt:new Date()}});
  await r.eval(`local ids=redis.call('SMEMBERS',KEYS[1]); for _,id in ipairs(ids) do if id~=ARGV[1] then redis.call('DEL','session:'..id,'auth:reset:'..id); redis.call('SREM',KEYS[1],id) end end`,{keys:[`user:sessions:${session.userId}`],arguments:[session.id]});
  return attachSession(NextResponse.json({ok:true}),session.id);
}
