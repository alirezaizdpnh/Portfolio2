import { MediaAsset, Project } from '../types/portfolio';
import { INITIAL_MEDIA, INITIAL_PROJECTS } from './mockData';

/**
 * Toggle between local mock mode (localStorage) and real Cloudflare Pages Functions (/api/*).
 * Controlled via VITE_USE_MOCK_API in .env.
 * Defaults to false in production builds if VITE_USE_MOCK_API is not explicitly "true".
 */
export const USE_MOCK_API = import.meta.env.VITE_USE_MOCK_API === 'true';

const MOCK_PROJECTS_KEY = 'portfolio_cms_projects_v1';
const MOCK_MEDIA_KEY = 'portfolio_cms_media_v1';
const MOCK_AUTH_KEY = 'portfolio_cms_auth_v1';

// --- LocalStorage Mock Helpers ---
function getMockProjects(): Project[] {
  const raw = localStorage.getItem(MOCK_PROJECTS_KEY);
  if (!raw) {
    localStorage.setItem(MOCK_PROJECTS_KEY, JSON.stringify(INITIAL_PROJECTS));
    return INITIAL_PROJECTS;
  }
  try {
    return JSON.parse(raw) as Project[];
  } catch {
    return INITIAL_PROJECTS;
  }
}

function saveMockProjects(projects: Project[]): void {
  localStorage.setItem(MOCK_PROJECTS_KEY, JSON.stringify(projects));
}

function getMockMedia(): MediaAsset[] {
  const raw = localStorage.getItem(MOCK_MEDIA_KEY);
  if (!raw) {
    localStorage.setItem(MOCK_MEDIA_KEY, JSON.stringify(INITIAL_MEDIA));
    return INITIAL_MEDIA;
  }
  try {
    return JSON.parse(raw) as MediaAsset[];
  } catch {
    return INITIAL_MEDIA;
  }
}

function saveMockMedia(media: MediaAsset[]): void {
  localStorage.setItem(MOCK_MEDIA_KEY, JSON.stringify(media));
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const data = await res.json();
      if (data?.error) message = data.error;
    } catch {
      // ignore json parse error
    }
    throw new Error(message);
  }
  return res.json() as Promise<T>;
}

// ==========================================
// AUTH API
// ==========================================
export const authApi = {
  async me(): Promise<{ authenticated: boolean; email?: string }> {
    if (USE_MOCK_API) {
      const email = localStorage.getItem(MOCK_AUTH_KEY);
      return email ? { authenticated: true, email } : { authenticated: false };
    }
    const res = await fetch('/api/auth/me', { credentials: 'include' });
    if (!res.ok) return { authenticated: false };
    return res.json();
  },

  async login(email: string, password: string): Promise<{ authenticated: boolean; email: string }> {
    if (USE_MOCK_API) {
      if (email === 'admin@portfolio.com' && password === 'admin123') {
        localStorage.setItem(MOCK_AUTH_KEY, email);
        return { authenticated: true, email };
      }
      throw new Error('Invalid email or password (Dev mock: admin@portfolio.com / admin123)');
    }
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ email, password }),
    });
    return handleResponse(res);
  },

  async logout(): Promise<void> {
    if (USE_MOCK_API) {
      localStorage.removeItem(MOCK_AUTH_KEY);
      return;
    }
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
  },
};

// ==========================================
// PROJECTS API
// ==========================================
export const projectsApi = {
  async list(): Promise<Project[]> {
    if (USE_MOCK_API) {
      return getMockProjects().sort((a, b) => a.homepageOrder - b.homepageOrder);
    }
    const res = await fetch('/api/projects', { credentials: 'include' });
    return handleResponse<Project[]>(res);
  },

  async getBySlug(slug: string): Promise<Project> {
    if (USE_MOCK_API) {
      const found = getMockProjects().find((p) => p.slug === slug || p.id === slug);
      if (!found) throw new Error('Project not found');
      return found;
    }
    const res = await fetch(`/api/projects/${encodeURIComponent(slug)}`, { credentials: 'include' });
    return handleResponse<Project>(res);
  },

  async create(project: Omit<Project, 'id' | 'updatedAt'>): Promise<Project> {
    if (USE_MOCK_API) {
      const list = getMockProjects();
      if (list.some((p) => p.slug === project.slug)) {
        throw new Error('A project with this slug already exists.');
      }
      const created: Project = {
        ...project,
        id: `proj-${Date.now()}`,
        updatedAt: new Date().toISOString(),
      };
      saveMockProjects([...list, created]);
      return created;
    }
    const res = await fetch('/api/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(project),
    });
    return handleResponse<Project>(res);
  },

  async update(id: string, project: Partial<Project>): Promise<Project> {
    if (USE_MOCK_API) {
      const list = getMockProjects();
      const idx = list.findIndex((p) => p.id === id);
      if (idx === -1) throw new Error('Project not found');
      const updated: Project = {
        ...list[idx],
        ...project,
        id,
        updatedAt: new Date().toISOString(),
      };
      list[idx] = updated;
      saveMockProjects(list);
      return updated;
    }
    const res = await fetch(`/api/projects/${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(project),
    });
    return handleResponse<Project>(res);
  },

  async reorder(items: Array<{ id: string; homepageOrder: number }>): Promise<void> {
    if (USE_MOCK_API) {
      const list = getMockProjects();
      const orderMap = new Map(items.map((i) => [i.id, i.homepageOrder]));
      const updated = list.map((p) =>
        orderMap.has(p.id) ? { ...p, homepageOrder: orderMap.get(p.id)! } : p
      );
      saveMockProjects(updated);
      return;
    }
    const res = await fetch('/api/projects/reorder', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ items }),
    });
    await handleResponse(res);
  },

  async remove(id: string): Promise<void> {
    if (USE_MOCK_API) {
      const list = getMockProjects().filter((p) => p.id !== id);
      saveMockProjects(list);
      return;
    }
    const res = await fetch(`/api/projects/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      credentials: 'include',
    });
    await handleResponse(res);
  },
};

// ==========================================
// MEDIA LIBRARY API (assets folder / R2)
// ==========================================
export const mediaApi = {
  async list(): Promise<MediaAsset[]> {
    if (USE_MOCK_API) {
      return getMockMedia();
    }
    const res = await fetch('/api/media', { credentials: 'include' });
    return handleResponse<MediaAsset[]>(res);
  },

  async upload(file: File): Promise<MediaAsset> {
    if (USE_MOCK_API) {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error('Failed to read file'));
        reader.readAsDataURL(file);
      });
      const safeName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
      const asset: MediaAsset = {
        filename: safeName,
        url: dataUrl,
        size: file.size,
        uploadedAt: new Date().toISOString(),
      };
      const list = getMockMedia();
      saveMockMedia([asset, ...list]);
      return asset;
    }

    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch('/api/media/upload', {
      method: 'POST',
      credentials: 'include',
      body: formData,
    });
    return handleResponse<MediaAsset>(res);
  },

  async remove(filename: string): Promise<void> {
    if (USE_MOCK_API) {
      const list = getMockMedia().filter((m) => m.filename !== filename);
      saveMockMedia(list);
      return;
    }
    const res = await fetch(`/api/media/${encodeURIComponent(filename)}`, {
      method: 'DELETE',
      credentials: 'include',
    });
    await handleResponse(res);
  },
};
