# Phone authentication starter

Next.js App Router, Prisma/PostgreSQL and Redis. Copy `.env.example` to `.env`, configure `DATABASE_URL` and `REDIS_URL`, install with `npm install`, run `npx prisma migrate deploy`, then `npm run dev`. The session cookie is always `Secure`; use HTTPS locally (for example `npx next dev --experimental-https`) to exercise authenticated endpoints. The console SMS provider works only outside production; set `SMS_DEV_LOG=true` to print codes for local development. Do not enable this on shared logs.

Replace the provider selection in `lib/sms.js` with a real service implementing `async sendOtp(phoneNumber, code)`. Production deliberately rejects the console provider. Do not log codes or unmasked phone numbers. If deployed behind a trusted proxy that overwrites `X-Forwarded-For`, set `TRUST_PROXY=true`; otherwise all clients share one conservative IP rate limit. Never enable this setting when clients can supply that header directly.

All limits in `.env.example` are in seconds or counts. OTP hourly and daily windows are 3600 and 86400 seconds, respectively. `OTP_*`, `IDENTIFY_*`, `LOGIN_*`, `SESSION_*` and `RESET_TTL` configure the other limits. Redis keys include `otp:code`, `otp:cooldown`, `otp:rl:phone:hour`, `otp:rl:phone:day`, `otp:rl:ip`, `otp:verify:ip`, `identify:rl:ip`, `identify:rl:phone`, `login:fail`, `login:lock`, `login:rl:ip`, `session`, `user:sessions`, and `auth:reset`. Keys containing phone numbers are sensitive and Redis must be private and access controlled.

POST endpoints: `/api/auth/identify`, `/api/auth/password/login`, `/api/auth/otp/request`, `/api/auth/otp/verify`, `/api/auth/password/set`, `/api/auth/password/reset`. Requests require an `Origin` header matching the API host. The project provides an API only. React packages remain installed because Next.js requires them as peer dependencies.

## Swagger UI

Open `http://localhost:3000/api/docs` after starting the development server. Expand an endpoint, select **Try it out**, and run the request to inspect its status, headers, and body. The OpenAPI document is at `/api/docs/openapi.json`.

For password setup and reset, use local HTTPS and sign in through Swagger first so the browser receives the session cookie. The console sends real requests to the running backend, so PostgreSQL, Redis, and SMS configuration are needed for flows that use them. Swagger is enabled in development. To enable it with `npm start`, set `ENABLE_API_DOCS=true` in the server environment and use HTTPS for API requests.

Run `npm test` for validation tests. Integration tests need a real PostgreSQL and Redis instance and are not yet provided. This starter is not production-ready until integration tests and a production SMS provider are added and the deployment's session and proxy behavior is reviewed.
