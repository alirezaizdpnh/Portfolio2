import { getAuthenticatedAdmin } from '../../_lib/auth';
import { Env, jsonResponse, mapRowToProject, ProjectRow } from '../../_lib/types';

export const onRequestGet: PagesFunction<Env> = async ({ request, env, params }) => {
  const key = String(params.slug || '');
  const admin = await getAuthenticatedAdmin(request, env);

  const row = await env.DB.prepare('SELECT * FROM projects WHERE slug = ? OR id = ?')
    .bind(key, key)
    .first<ProjectRow>();

  if (!row) return jsonResponse({ error: 'Project not found' }, 404);
  if (row.status !== 'published' && !admin) {
    return jsonResponse({ error: 'Project not found' }, 404);
  }

  return jsonResponse(mapRowToProject(row));
};

export const onRequestPut: PagesFunction<Env> = async ({ request, env, params }) => {
  const admin = await getAuthenticatedAdmin(request, env);
  if (!admin) return jsonResponse({ error: 'Unauthorized' }, 401);

  const id = String(params.slug || '');
  const existing = await env.DB.prepare('SELECT * FROM projects WHERE id = ?')
    .bind(id)
    .first<ProjectRow>();

  if (!existing) return jsonResponse({ error: 'Project not found' }, 404);

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return jsonResponse({ error: 'Invalid JSON body' }, 400);

  const now = new Date().toISOString();

  await env.DB.prepare(
    `UPDATE projects SET
      slug = ?,
      title = ?,
      subtitle = ?,
      cover_image = ?,
      tags = ?,
      status = ?,
      show_on_homepage = ?,
      homepage_order = ?,
      external_links = ?,
      blocks = ?,
      updated_at = ?
     WHERE id = ?`
  )
    .bind(
      body.slug !== undefined ? String(body.slug).trim() : existing.slug,
      body.title !== undefined ? String(body.title).trim() : existing.title,
      body.subtitle !== undefined ? String(body.subtitle) : existing.subtitle,
      body.coverImage !== undefined ? String(body.coverImage) : existing.cover_image,
      body.tags !== undefined ? JSON.stringify(body.tags) : existing.tags,
      body.status !== undefined
        ? body.status === 'published'
          ? 'published'
          : 'draft'
        : existing.status,
      body.showOnHomepage !== undefined
        ? body.showOnHomepage
          ? 1
          : 0
        : existing.show_on_homepage,
      body.homepageOrder !== undefined ? Number(body.homepageOrder) : existing.homepage_order,
      body.externalLinks !== undefined
        ? JSON.stringify(body.externalLinks)
        : existing.external_links,
      body.blocks !== undefined ? JSON.stringify(body.blocks) : existing.blocks,
      now,
      id
    )
    .run();

  const updated = await env.DB.prepare('SELECT * FROM projects WHERE id = ?')
    .bind(id)
    .first<ProjectRow>();

  return jsonResponse(mapRowToProject(updated!));
};

export const onRequestDelete: PagesFunction<Env> = async ({ request, env, params }) => {
  const admin = await getAuthenticatedAdmin(request, env);
  if (!admin) return jsonResponse({ error: 'Unauthorized' }, 401);

  const id = String(params.slug || '');
  await env.DB.prepare('DELETE FROM projects WHERE id = ?').bind(id).run();
  return jsonResponse({ ok: true });
};
