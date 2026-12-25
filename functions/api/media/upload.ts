import { getAuthenticatedAdmin } from '../../_lib/auth';
import { Env, jsonResponse } from '../../_lib/types';

const ALLOWED_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
  'image/svg+xml',
]);
const MAX_SIZE_BYTES = 10 * 1024 * 1024; // 10MB

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const admin = await getAuthenticatedAdmin(request, env);
  if (!admin) return jsonResponse({ error: 'Unauthorized' }, 401);

  const formData = await request.formData().catch(() => null);
  const file = formData?.get('file');

  if (!file || !(file instanceof File)) {
    return jsonResponse({ error: 'No file provided.' }, 400);
  }

  if (!ALLOWED_TYPES.has(file.type)) {
    return jsonResponse({ error: 'Unsupported image format.' }, 400);
  }

  if (file.size > MAX_SIZE_BYTES) {
    return jsonResponse({ error: 'File exceeds 10MB limit.' }, 400);
  }

  const sanitized = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const filename = `${Date.now()}-${sanitized}`;
  const key = `assets/${filename}`;

  await env.ASSETS_BUCKET.put(key, await file.arrayBuffer(), {
    httpMetadata: {
      contentType: file.type,
      cacheControl: 'public, max-age=31536000, immutable',
    },
  });

  return jsonResponse(
    {
      filename,
      url: `/api/media/${encodeURIComponent(filename)}`,
      size: file.size,
      uploadedAt: new Date().toISOString(),
    },
    201
  );
};
