import { getAuthenticatedAdmin } from '../../_lib/auth';
import { Env, jsonResponse, mapRowToProject, ProjectRow } from '../../_lib/types';

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const admin = await getAuthenticatedAdmin(request, env);

  const query = admin
    ? 'SELECT * FROM projects ORDER BY homepage_order ASC, updated_at DESC'
    : "SELECT * FROM projects WHERE status = 'published' ORDER BY homepage_order ASC, updated_at DESC";

  const { results } = await env.DB.prepare(query).all<ProjectRow>();
  return jsonResponse(results.map(mapRowToProject));
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const admin = await getAuthenticatedAdmin(request, env);
  if (!admin) return jsonResponse({ error: 'Unauthorized' }, 401);

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body?.title || !body?.slug) {
    return jsonResponse({ error: 'Title and slug are required.' }, 400);
  }

  const id = crypto.randomUUID();
  const now = new Date().toISOString();

  try {
    await env.DB.prepare(
      `INSERT INTO projects
       (id, slug, title, subtitle, cover_image, tags, status, show_on_homepage, homepage_order, external_links, blocks, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
      .bind(
        id,
        String(body.slug).trim(),
        String(body.title).trim(),
        String(body.subtitle ?? ''),
        String(body.coverImage ?? ''),
        JSON.stringify(body.tags ?? []),
        body.status === 'published' ? 'published' : 'draft',
        body.showOnHomepage ? 1 : 0,
        Number(body.homepageOrder ?? 0),
        JSON.stringify(body.externalLinks ?? []),
        JSON.stringify(body.blocks ?? []),
        now,
        now
      )
      .run();

    const created = await env.DB.prepare('SELECT * FROM projects WHERE id = ?')
      .bind(id)
      .first<ProjectRow>();

    return jsonResponse(mapRowToProject(created!), 201);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Database error';
    if (message.includes('UNIQUE')) {
      return jsonResponse({ error: 'A project with this slug already exists.' }, 409);
    }
    return jsonResponse({ error: message }, 500);
  }
};
