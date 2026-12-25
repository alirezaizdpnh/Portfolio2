import { getAuthenticatedAdmin } from '../../_lib/auth';
import { Env, jsonResponse } from '../../_lib/types';

export const onRequestPatch: PagesFunction<Env> = async ({ request, env }) => {
  const admin = await getAuthenticatedAdmin(request, env);
  if (!admin) return jsonResponse({ error: 'Unauthorized' }, 401);

  const body = (await request.json().catch(() => null)) as {
    items?: Array<{ id: string; homepageOrder: number }>;
  } | null;

  if (!body?.items || !Array.isArray(body.items)) {
    return jsonResponse({ error: 'items array is required.' }, 400);
  }

  const statements = body.items.map((item) =>
    env.DB.prepare('UPDATE projects SET homepage_order = ? WHERE id = ?').bind(
      Number(item.homepageOrder),
      String(item.id)
    )
  );

  await env.DB.batch(statements);
  return jsonResponse({ ok: true });
};
