import { handleAuth } from '../../../../lib/auth-api';
export const runtime = 'nodejs';
export async function POST(request, {params}) {
  const {action} = await params;
  return handleAuth(request,action.join('/'));
}
