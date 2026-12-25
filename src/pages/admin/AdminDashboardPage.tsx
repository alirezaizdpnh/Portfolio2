import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowDown,
  ArrowUp,
  Edit3,
  ExternalLink,
  Image as ImageIcon,
  LogOut,
  Plus,
  Trash2,
} from 'lucide-react';
import { Project } from '../../types/portfolio';
import { projectsApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { MediaLibraryModal } from '../../components/admin/MediaLibraryModal';

export const AdminDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [mediaOpen, setMediaOpen] = useState(false);

  const loadProjects = async () => {
    setLoading(true);
    try {
      const data = await projectsApi.list();
      setProjects(data.sort((a, b) => a.homepageOrder - b.homepageOrder));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const toggleStatus = async (project: Project) => {
    const nextStatus = project.status === 'published' ? 'draft' : 'published';
    const updated = await projectsApi.update(project.id, { status: nextStatus });
    setProjects((prev) => prev.map((p) => (p.id === project.id ? updated : p)));
  };

  const toggleHomepage = async (project: Project) => {
    const updated = await projectsApi.update(project.id, {
      showOnHomepage: !project.showOnHomepage,
    });
    setProjects((prev) => prev.map((p) => (p.id === project.id ? updated : p)));
  };

  const moveOrder = async (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= projects.length) return;
    const copy = [...projects];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    const reindexed = copy.map((p, idx) => ({ ...p, homepageOrder: idx }));
    setProjects(reindexed);
    await projectsApi.reorder(
      reindexed.map((p) => ({ id: p.id, homepageOrder: p.homepageOrder }))
    );
  };

  const handleDelete = async (project: Project) => {
    if (!window.confirm(`Delete "${project.title}" permanently?`)) return;
    await projectsApi.remove(project.id);
    setProjects((prev) => prev.filter((p) => p.id !== project.id));
  };

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Admin Top Bar */}
      <header className="bg-white border-b border-neutral-200 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="font-semibold text-sm text-neutral-900">Portfolio CMS</span>
            <span className="text-xs px-2 py-0.5 rounded bg-neutral-100 text-neutral-500">
              Admin
            </span>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMediaOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-neutral-200 text-neutral-700 hover:bg-neutral-50"
            >
              <ImageIcon className="w-3.5 h-3.5" />
              Media Library
            </button>
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-neutral-200 text-neutral-700 hover:bg-neutral-50"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              View Live Site
            </a>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md text-neutral-500 hover:text-red-600"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-semibold text-neutral-900">Case Studies</h1>
            <p className="text-xs text-neutral-500 mt-0.5">
              Manage publication status, homepage visibility, and display order.
            </p>
          </div>
          <Link
            to="/admin/editor/new"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium rounded-md bg-neutral-900 text-white hover:bg-neutral-800 transition-colors"
          >
            <Plus className="w-4 h-4" />
            New Case Study
          </Link>
        </div>

        <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
          {loading ? (
            <div className="p-10 text-center text-sm text-neutral-500">Loading projects...</div>
          ) : projects.length === 0 ? (
            <div className="p-12 text-center space-y-3">
              <p className="text-sm text-neutral-500">No case studies created yet.</p>
              <Link
                to="/admin/editor/new"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md bg-neutral-900 text-white"
              >
                <Plus className="w-3.5 h-3.5" /> Create your first case study
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-neutral-200 bg-neutral-50 text-[11px] uppercase tracking-wider text-neutral-500">
                    <th className="py-3 px-4 w-20">Order</th>
                    <th className="py-3 px-4">Project</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Homepage</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 text-sm">
                  {projects.map((project, index) => (
                    <tr key={project.id} className="hover:bg-neutral-50/70">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={index === 0}
                            onClick={() => moveOrder(index, -1)}
                            className="p-1 rounded border border-neutral-200 text-neutral-600 hover:bg-neutral-100 disabled:opacity-30"
                            title="Move Up"
                          >
                            <ArrowUp className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            disabled={index === projects.length - 1}
                            onClick={() => moveOrder(index, 1)}
                            className="p-1 rounded border border-neutral-200 text-neutral-600 hover:bg-neutral-100 disabled:opacity-30"
                            title="Move Down"
                          >
                            <ArrowDown className="w-3 h-3" />
                          </button>
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-14 h-10 rounded border border-neutral-200 bg-neutral-100 overflow-hidden shrink-0">
                            {project.coverImage && (
                              <img
                                src={project.coverImage}
                                alt=""
                                className="w-full h-full object-cover"
                              />
                            )}
                          </div>
                          <div>
                            <div className="font-medium text-neutral-900">{project.title}</div>
                            <div className="text-xs text-neutral-400">/{project.slug}</div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <button
                          type="button"
                          onClick={() => toggleStatus(project)}
                          className={`px-2.5 py-1 text-xs font-medium rounded-full border transition-colors ${
                            project.status === 'published'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-neutral-100 text-neutral-600 border-neutral-200'
                          }`}
                        >
                          {project.status === 'published' ? 'Published' : 'Draft'}
                        </button>
                      </td>

                      <td className="py-3 px-4">
                        <button
                          type="button"
                          onClick={() => toggleHomepage(project)}
                          className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                            project.showOnHomepage ? 'bg-neutral-900' : 'bg-neutral-200'
                          }`}
                          title="Toggle Show on Homepage"
                        >
                          <span
                            className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                              project.showOnHomepage ? 'translate-x-4.5' : 'translate-x-1'
                            }`}
                          />
                        </button>
                      </td>

                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Link
                            to={`/admin/editor/${project.id}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded border border-neutral-200 text-neutral-700 hover:bg-neutral-100"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            Edit
                          </Link>
                          <a
                            href={`/projects/${project.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 rounded border border-neutral-200 text-neutral-600 hover:bg-neutral-100"
                            title="Preview"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                          <button
                            type="button"
                            onClick={() => handleDelete(project)}
                            className="p-1.5 rounded border border-neutral-200 text-red-500 hover:bg-red-50"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      <MediaLibraryModal
        isOpen={mediaOpen}
        mode="manage"
        onClose={() => setMediaOpen(false)}
      />
    </div>
  );
};
