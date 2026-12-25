import { getAuthenticatedAdmin } from '../../_lib/auth';
import { Env, jsonResponse } from '../../_lib/types';

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const admin = await getAuthenticatedAdmin(request, env);
  if (!admin) {
    return jsonResponse({ authenticated: false }, 200);
  }
  return jsonResponse({ authenticated: true, email: admin.email }, 200);
};
