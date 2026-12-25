import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { openapi } from '../../../../lib/openapi';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const initializer = `SwaggerUIBundle({
  url: '/api/docs/openapi.json',
  dom_id: '#swagger-ui',
  validatorUrl: null,
  withCredentials: true,
  persistAuthorization: false
});`;
const initializerHash = createHash('sha256').update(initializer).digest('base64');

const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Phone Authentication API Docs</title>
    <link rel="stylesheet" href="/api/docs/swagger-ui.css">
  </head>
  <body>
    <div id="swagger-ui"></div>
    <script src="/api/docs/swagger-ui-bundle.js"></script>
    <script>${initializer}</script>
  </body>
</html>`;

const headers = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };

// Serve the docs and allowlisted UI assets on the same origin as the API.
export async function GET(_request, { params }) {
  if (process.env.NODE_ENV === 'production' && process.env.ENABLE_API_DOCS !== 'true') {
    return new Response(null, { status: 404, headers });
  }

  const { asset = [] } = await params;
  if (asset.length === 0) {
    return new Response(html, {
      headers: {
        ...headers,
        'Content-Type': 'text/html; charset=utf-8',
        'Content-Security-Policy': `default-src 'none'; script-src 'self' 'sha256-${initializerHash}'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'`,
      },
    });
  }

  switch (asset.join('/')) {
    case 'openapi.json':
      return Response.json(openapi, { headers });
    case 'swagger-ui.css':
      return new Response(await readFile(join(process.cwd(), 'node_modules/swagger-ui-dist/swagger-ui.css')), {
        headers: { ...headers, 'Content-Type': 'text/css; charset=utf-8' },
      });
    case 'swagger-ui-bundle.js':
      return new Response(await readFile(join(process.cwd(), 'node_modules/swagger-ui-dist/swagger-ui-bundle.js')), {
        headers: { ...headers, 'Content-Type': 'text/javascript; charset=utf-8' },
      });
    default:
      return new Response(null, { status: 404, headers });
  }
}
