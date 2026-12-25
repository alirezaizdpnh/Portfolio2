import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ExternalLink, Plus, Save, Trash2, X } from 'lucide-react';
import {
  ContentBlock,
  ExternalLink as ExternalLinkType,
  LinkPlatform,
  ProjectStatus,
} from '../../types/portfolio';
import { projectsApi } from '../../services/api';
import { BlockBuilder } from '../../components/admin/BlockBuilder';
import { MediaLibraryModal } from '../../components/admin/MediaLibraryModal';

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export const CaseStudyEditorPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isNew = !id || id === 'new';

  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(!isNew);
  const [subtitle, setSubtitle] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [status, setStatus] = useState<ProjectStatus>('draft');
  const [showOnHomepage, setShowOnHomepage] = useState(true);
  const [homepageOrder, setHomepageOrder] = useState(0);
  const [externalLinks, setExternalLinks] = useState<ExternalLinkType[]>([]);
  const [blocks, setBlocks] = useState<ContentBlock[]>([]);

  // Media Picker Modal State
  const [mediaCallback, setMediaCallback] = useState<((url: string) => void) | null>(null);

  useEffect(() => {
    if (isNew) return;
    projectsApi
      .getBySlug(id)
      .then((proj) => {
        setTitle(proj.title);
        setSlug(proj.slug);
        setSubtitle(proj.subtitle);
        setCoverImage(proj.coverImage);
        setTags(proj.tags);
        setStatus(proj.status);
        setShowOnHomepage(proj.showOnHomepage);
        setHomepageOrder(proj.homepageOrder);
        setExternalLinks(proj.externalLinks);
        setBlocks(proj.blocks);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load project'))
      .finally(() => setLoading(false));
  }, [id, isNew]);

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!slugManuallyEdited) {
      setSlug(slugify(val));
    }
  };

  const addTag = () => {
    const clean = tagInput.trim();
    if (!clean || tags.includes(clean)) return;
    setTags([...tags, clean]);
    setTagInput('');
  };

  const addExternalLink = () => {
    setExternalLinks([
      ...externalLinks,
      { id: `lnk-${Date.now()}`, label: '', url: '', platform: 'live' },
    ]);
  };

  const handleSave = async () => {
    if (!title.trim() || !slug.trim()) {
      setError('Title and Slug are required.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const payload = {
        title: title.trim(),
        slug: slugify(slug),
        subtitle: subtitle.trim(),
        coverImage,
        tags,
        status,
        showOnHomepage,
        homepageOrder,
        externalLinks: externalLinks.filter((l) => l.url.trim()),
        blocks,
      };

      if (isNew) {
        const created = await projectsApi.create(payload);
        setToast('Case study created.');
        navigate(`/admin/editor/${created.id}`, { replace: true });
      } else {
        await projectsApi.update(id, payload);
        setToast('Changes saved.');
      }
      setTimeout(() => setToast(null), 2500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save changes');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center text-sm text-neutral-500">
        Loading editor...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50 pb-20">
      {/* Sticky Top Action Bar */}
      <header className="sticky top-0 z-20 bg-white border-b border-neutral-200">
        <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-600 hover:text-neutral-900"
            >
              <ArrowLeft className="w-4 h-4" />
              Dashboard
            </Link>
            <span className="text-neutral-300">/</span>
            <span className="text-xs font-semibold text-neutral-900 truncate max-w-[200px]">
              {title || 'Untitled Case Study'}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            {toast && (
              <span className="text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded">
                {toast}
              </span>
            )}
            {!isNew && slug && (
              <a
                href={`/projects/${slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-neutral-200 text-neutral-700 hover:bg-neutral-50"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Preview
              </a>
            )}
            <button
              type="button"
              disabled={saving}
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-medium rounded-md bg-neutral-900 text-white hover:bg-neutral-800 disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8 space-y-8">
        {error && (
          <div className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
            {error}
          </div>
        )}

        {/* SECTION A: PROJECT METADATA */}
        <section className="bg-white border border-neutral-200 rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
            <h2 className="text-sm font-semibold text-neutral-900">1. Project Metadata</h2>
            <div className="flex items-center gap-4 text-xs">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showOnHomepage}
                  onChange={(e) => setShowOnHomepage(e.target.checked)}
                  className="rounded border-neutral-300"
                />
                <span>Show on Homepage</span>
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ProjectStatus)}
                className="px-2.5 py-1 border border-neutral-200 rounded-md bg-white font-medium"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="block text-xs font-medium text-neutral-700">Project Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="e.g. Fintech Mobile App Redesign"
                className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-md focus:outline-none focus:border-neutral-900"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-neutral-700">URL Slug</label>
              <input
                type="text"
                value={slug}
                onChange={(e) => {
                  setSlugManuallyEdited(true);
                  setSlug(e.target.value);
                }}
                placeholder="fintech-mobile-app-redesign"
                className="w-full px-3 py-2 text-sm font-mono border border-neutral-200 rounded-md focus:outline-none focus:border-neutral-900"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-medium text-neutral-700">Subtitle / Summary</label>
            <textarea
              rows={2}
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="One-line summary displayed on the homepage card and case study header..."
              className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-md focus:outline-none focus:border-neutral-900"
            />
          </div>

          {/* Cover Image */}
          <div className="space-y-2">
            <label className="block text-xs font-medium text-neutral-700">Cover Image</label>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div className="w-40 aspect-[4/3] rounded-lg border border-neutral-200 bg-neutral-100 overflow-hidden flex items-center justify-center shrink-0">
                {coverImage ? (
                  <img src={coverImage} alt="Cover" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-xs text-neutral-400">No cover</span>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setMediaCallback(() => (url: string) => setCoverImage(url))}
                  className="px-3 py-1.5 text-xs font-medium rounded-md border border-neutral-300 bg-white hover:bg-neutral-50"
                >
                  Select / Upload Cover
                </button>
                {coverImage && (
                  <button
                    type="button"
                    onClick={() => setCoverImage('')}
                    className="px-3 py-1.5 text-xs font-medium rounded-md text-red-600 hover:bg-red-50"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Tags */}
          <div className="space-y-2">
            <label className="block text-xs font-medium text-neutral-700">Categories / Tags</label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs rounded-full bg-neutral-100 text-neutral-800 border border-neutral-200"
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() => setTags(tags.filter((t) => t !== tag))}
                    className="text-neutral-400 hover:text-neutral-900"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2 max-w-sm">
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addTag();
                  }
                }}
                placeholder="Type tag & press Enter (e.g. UI/UX)"
                className="flex-1 px-3 py-1.5 text-xs border border-neutral-200 rounded-md"
              />
              <button
                type="button"
                onClick={addTag}
                className="px-3 py-1.5 text-xs font-medium rounded-md border border-neutral-200 bg-neutral-50 hover:bg-neutral-100"
              >
                Add
              </button>
            </div>
          </div>

          {/* External Links */}
          <div className="space-y-2 pt-2 border-t border-neutral-100">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-medium text-neutral-700">
                External Project Links (Figma, Instagram, Live Site, etc.)
              </label>
              <button
                type="button"
                onClick={addExternalLink}
                className="inline-flex items-center gap-1 text-xs font-medium text-neutral-700 hover:text-neutral-900"
              >
                <Plus className="w-3.5 h-3.5" /> Add Link
              </button>
            </div>
            <div className="space-y-2">
              {externalLinks.map((link) => (
                <div key={link.id} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                  <select
                    value={link.platform}
                    onChange={(e) =>
                      setExternalLinks(
                        externalLinks.map((l) =>
                          l.id === link.id
                            ? { ...l, platform: e.target.value as LinkPlatform }
                            : l
                        )
                      )
                    }
                    className="sm:col-span-3 px-2.5 py-1.5 text-xs border border-neutral-200 rounded-md bg-white"
                  >
                    <option value="figma">Figma</option>
                    <option value="live">Live Site</option>
                    <option value="instagram">Instagram</option>
                    <option value="behance">Behance</option>
                    <option value="other">Other</option>
                  </select>
                  <input
                    type="text"
                    value={link.label}
                    onChange={(e) =>
                      setExternalLinks(
                        externalLinks.map((l) =>
                          l.id === link.id ? { ...l, label: e.target.value } : l
                        )
                      )
                    }
                    placeholder="Button label"
                    className="sm:col-span-3 px-2.5 py-1.5 text-xs border border-neutral-200 rounded-md"
                  />
                  <input
                    type="url"
                    value={link.url}
                    onChange={(e) =>
                      setExternalLinks(
                        externalLinks.map((l) =>
                          l.id === link.id ? { ...l, url: e.target.value } : l
                        )
                      )
                    }
                    placeholder="https://..."
                    className="sm:col-span-5 px-2.5 py-1.5 text-xs border border-neutral-200 rounded-md"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setExternalLinks(externalLinks.filter((l) => l.id !== link.id))
                    }
                    className="sm:col-span-1 p-1.5 text-neutral-400 hover:text-red-600 justify-self-end"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION B: BLOCK BUILDER */}
        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-neutral-900">2. Content Blocks</h2>
          <BlockBuilder
            blocks={blocks}
            onChange={setBlocks}
            onOpenMediaPicker={(cb) => setMediaCallback(() => cb)}
          />
        </section>
      </main>

      <MediaLibraryModal
        isOpen={!!mediaCallback}
        mode="select"
        onClose={() => setMediaCallback(null)}
        onSelect={(url) => {
          if (mediaCallback) mediaCallback(url);
        }}
      />
    </div>
  );
};
