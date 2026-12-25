export interface Env {
  DB: D1Database;
  ASSETS_BUCKET: R2Bucket;
  ADMIN_EMAIL: string;
  ADMIN_PASSWORD: string;
  JWT_SECRET: string;
}

export interface ProjectRow {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  cover_image: string;
  tags: string;
  status: 'draft' | 'published';
  show_on_homepage: number;
  homepage_order: number;
  external_links: string;
  blocks: string;
  created_at: string;
  updated_at: string;
}

export function mapRowToProject(row: ProjectRow) {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    subtitle: row.subtitle,
    coverImage: row.cover_image,
    tags: JSON.parse(row.tags || '[]'),
    status: row.status,
    showOnHomepage: row.show_on_homepage === 1,
    homepageOrder: row.homepage_order,
    externalLinks: JSON.parse(row.external_links || '[]'),
    blocks: JSON.parse(row.blocks || '[]'),
    updatedAt: row.updated_at,
  };
}

export function jsonResponse(data: unknown, status = 200, extraHeaders?: HeadersInit): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...extraHeaders,
    },
  });
}
