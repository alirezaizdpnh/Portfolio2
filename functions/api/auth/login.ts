import { buildSessionCookie, createSessionToken } from '../../_lib/auth';
import { Env, jsonResponse } from '../../_lib/types';

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!env.ADMIN_EMAIL || !env.ADMIN_PASSWORD || !env.JWT_SECRET) {
    return jsonResponse({ error: 'Server auth environment variables are not configured.' }, 500);
  }

  const body = (await request.json().catch(() => null)) as {
    email?: string;
    password?: string;
  } | null;

  if (!body?.email || !body?.password) {
    return jsonResponse({ error: 'Email and password are required.' }, 400);
  }

  const emailMatch = body.email.trim().toLowerCase() === env.ADMIN_EMAIL.trim().toLowerCase();
  const passwordMatch = body.password === env.ADMIN_PASSWORD;

  if (!emailMatch || !passwordMatch) {
    return jsonResponse({ error: 'Invalid email or password.' }, 401);
  }

  const token = await createSessionToken(env.ADMIN_EMAIL, env.JWT_SECRET);
  return jsonResponse(
    { authenticated: true, email: env.ADMIN_EMAIL },
    200,
    { 'Set-Cookie': buildSessionCookie(token, request.url) }
  );
};
