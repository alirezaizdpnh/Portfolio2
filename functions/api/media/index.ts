import { getAuthenticatedAdmin } from '../../_lib/auth';
import { Env, jsonResponse } from '../../_lib/types';

const PREFIX = 'assets/';

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const admin = await getAuthenticatedAdmin(request, env);
  if (!admin) return jsonResponse({ error: 'Unauthorized' }, 401);

  const listed = await env.ASSETS_BUCKET.list({ prefix: PREFIX });
  const assets = listed.objects
    .map((obj) => {
      const filename = obj.key.replace(/^assets\//, '');
      return {
        filename,
        url: `/api/media/${encodeURIComponent(filename)}`,
        size: obj.size,
        uploadedAt: obj.uploaded.toISOString(),
      };
    })
    .sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt));

  return jsonResponse(assets);
};
