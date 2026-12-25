const phoneNumber = {
  type: 'string',
  description: 'An 11-digit Iranian mobile number starting with 09. Persian and Arabic-Indic digits are normalized, and surrounding whitespace is trimmed.',
  pattern: '^\\s*[0۰٠][9۹٩][0-9۰-۹٠-٩]{9}\\s*$',
};
const password = { type: 'string', format: 'password', maxLength: 128 };
const newPassword = {
  ...password,
  minLength: 8,
  description: 'Common passwords are rejected.',
};
const positiveInt = { type: 'integer', minimum: 1 };
const errorProperties = { error: { type: 'string', description: 'Localized error message.' } };

// Keep the JSON object schemas consistent across requests and responses.
function jsonObject(properties, required = Object.keys(properties)) {
  return { 'application/json': { schema: { type: 'object', properties, required } } };
}

// Describe errors using the envelope returned by the authentication API.
function errorResponse(description) {
  return { description, content: jsonObject(errorProperties) };
}

const invalidOrigin = errorResponse('Missing or invalid request origin.');
const unauthorized = errorResponse('An active session cookie is required.');
const unavailable = errorResponse('The server could not complete the request.');
const rateLimited = {
  description: 'Rate limit, resend cooldown, or password lockout. Retry after the indicated number of seconds.',
  headers: { 'Retry-After': { schema: positiveInt } },
  content: jsonObject({ ...errorProperties, retryAfter: positiveInt }),
};
const sessionCookie = {
  'Set-Cookie': {
    description: 'The browser stores the Secure, HttpOnly auth_session cookie.',
    schema: { type: 'string' },
  },
};
const loginSuccess = {
  description: 'Signed in. The response indicates whether the account has a password.',
  headers: sessionCookie,
  content: jsonObject({ hasPassword: { type: 'boolean' } }),
};
const passwordSaved = jsonObject({ ok: { type: 'boolean', enum: [true] } });
const invalidPassword = errorResponse('The supplied password did not pass validation.');
const sessionSecurity = [{ sessionCookie: [] }];

export const openapi = {
  openapi: '3.0.3',
  info: {
    title: 'Phone Authentication API',
    version: '1.0.0',
    description: 'Use Try it out to send requests to this server and inspect the responses. For password setup or reset, sign in from this page first so the browser receives the session cookie. Use local HTTPS when testing the full login flow.',
  },
  servers: [{ url: '/' }],
  components: {
    securitySchemes: {
      sessionCookie: {
        type: 'apiKey',
        in: 'cookie',
        name: 'auth_session',
        description: 'Sign in with password login or OTP verification. The browser manages the cookie from the response automatically.',
      },
    },
  },
  paths: {
    '/api/auth/identify': {
      post: {
        summary: 'Identify the next sign-in step',
        requestBody: { required: true, content: jsonObject({ phoneNumber }) },
        responses: {
          200: {
            description: 'Next sign-in step.',
            content: jsonObject({ nextStep: { type: 'string', enum: ['PASSWORD', 'OTP'] } }),
          },
          400: errorResponse('Invalid phone number.'),
          403: invalidOrigin,
          429: rateLimited,
          503: unavailable,
        },
      },
    },
    '/api/auth/password/login': {
      post: {
        summary: 'Sign in with a password',
        requestBody: { required: true, content: jsonObject({ phoneNumber, password }) },
        responses: {
          200: loginSuccess,
          400: errorResponse('Invalid phone number.'),
          401: errorResponse('Invalid credentials.'),
          403: invalidOrigin,
          429: rateLimited,
          503: unavailable,
        },
      },
    },
    '/api/auth/otp/request': {
      post: {
        summary: 'Request a one-time code by SMS',
        requestBody: { required: true, content: jsonObject({ phoneNumber }) },
        responses: {
          200: {
            description: 'Code requested. The response gives the resend cooldown in seconds.',
            content: jsonObject({ cooldown: positiveInt }),
          },
          400: errorResponse('Invalid phone number.'),
          403: invalidOrigin,
          429: rateLimited,
          503: errorResponse('The server or SMS provider could not complete the request.'),
        },
      },
    },
    '/api/auth/otp/verify': {
      post: {
        summary: 'Verify a one-time code and sign in',
        description: 'Omit purpose for normal sign-in. Use RESET_PASSWORD to grant the new session permission to reset the password.',
        requestBody: {
          required: true,
          content: jsonObject({
            phoneNumber,
            code: { type: 'string', pattern: '^[0-9۰-۹٠-٩]{5}$', description: 'Five digits. Include any leading zero.' },
            purpose: { type: 'string', enum: ['RESET_PASSWORD'] },
          }, ['phoneNumber', 'code']),
        },
        responses: {
          200: loginSuccess,
          400: {
            description: 'Invalid input or failed verification. Verification failures include the number of attempts remaining.',
            content: jsonObject({ ...errorProperties, remainingAttempts: { type: 'integer', minimum: 0 } }, ['error']),
          },
          403: invalidOrigin,
          429: rateLimited,
          503: unavailable,
        },
      },
    },
    '/api/auth/password/set': {
      post: {
        summary: 'Set the first password for an account',
        security: sessionSecurity,
        requestBody: { required: true, content: jsonObject({ password: newPassword }) },
        responses: {
          200: { description: 'Password set.', content: passwordSaved },
          400: invalidPassword,
          401: unauthorized,
          403: invalidOrigin,
          409: errorResponse('The account already has a password.'),
          503: unavailable,
        },
      },
    },
    '/api/auth/password/reset': {
      post: {
        summary: 'Reset a password after OTP verification',
        description: 'Requires the active session created by verifying an OTP with purpose RESET_PASSWORD. A successful reset signs out the other sessions.',
        security: sessionSecurity,
        requestBody: { required: true, content: jsonObject({ password: newPassword }) },
        responses: {
          200: { description: 'Password reset.', headers: sessionCookie, content: passwordSaved },
          400: invalidPassword,
          401: unauthorized,
          403: errorResponse('Invalid origin or missing, expired, or used password reset permission.'),
          503: unavailable,
        },
      },
    },
  },
};
