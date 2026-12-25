import { getAuthenticatedAdmin } from '../../_lib/auth';
import { Env, jsonResponse } from '../../_lib/types';

export const onRequestGet: PagesFunction<Env> = async ({ env, params }) => {
  const filename = decodeURIComponent(String(params.filename || ''));
  if (!filename || filename.includes('..') || filename.includes('/')) {
    return new Response('Invalid filename', { status: 400 });
  }

  const object = await env.ASSETS_BUCKET.get(`assets/${filename}`);
  if (!object) {
    return new Response('Not found', { status: 404 });
  }

  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set('etag', object.httpEtag);
  if (!headers.has('Cache-Control')) {
    headers.set('Cache-Control', 'public, max-age=31536000, immutable');
  }

  return new Response(object.body, { headers });
};

export const onRequestDelete: PagesFunction<Env> = async ({ request, env, params }) => {
  const admin = await getAuthenticatedAdmin(request, env);
  if (!admin) return jsonResponse({ error: 'Unauthorized' }, 401);

  const filename = decodeURIComponent(String(params.filename || ''));
  if (!filename || filename.includes('..') || filename.includes('/')) {
    return jsonResponse({ error: 'Invalid filename' }, 400);
  }

  await env.ASSETS_BUCKET.delete(`assets/${filename}`);
  return jsonResponse({ ok: true });
};
