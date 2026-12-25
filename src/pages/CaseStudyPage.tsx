import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ExternalLink as ExternalLinkIcon, Figma, Globe, Instagram, Layers } from 'lucide-react';
import { LinkPlatform, Project } from '../types/portfolio';
import { projectsApi } from '../services/api';
import { Header } from '../components/public/Header';
import { Footer } from '../components/public/Footer';
import { BlockRenderer } from '../components/blocks/BlockRenderer';

function PlatformIcon({ platform }: { platform: LinkPlatform }) {
  switch (platform) {
    case 'figma':
      return <Figma className="w-3.5 h-3.5" />;
    case 'instagram':
      return <Instagram className="w-3.5 h-3.5" />;
    case 'behance':
      return <Layers className="w-3.5 h-3.5" />;
    case 'live':
      return <Globe className="w-3.5 h-3.5" />;
    default:
      return <ExternalLinkIcon className="w-3.5 h-3.5" />;
  }
}

export const CaseStudyPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    setError(null);
    projectsApi
      .getBySlug(slug)
      .then((data) => setProject(data))
      .catch((err) => setError(err instanceof Error ? err.message : 'Project not found'))
      .finally(() => setLoading(false));
  }, [slug]);

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header />
      <main className="flex-1 max-w-4xl w-full mx-auto px-6 py-12 md:py-16">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-neutral-500 hover:text-neutral-900 mb-10 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Portfolio
        </Link>

        {loading && (
          <div className="space-y-6 animate-pulse">
            <div className="h-10 w-2/3 bg-neutral-100 rounded" />
            <div className="h-5 w-full bg-neutral-100 rounded" />
            <div className="aspect-[16/9] w-full bg-neutral-100 rounded-lg" />
          </div>
        )}

        {!loading && error && (
          <div className="p-10 border border-neutral-200 rounded-lg text-center space-y-3">
            <h1 className="text-xl font-semibold text-neutral-900">Case Study Not Found</h1>
            <p className="text-sm text-neutral-500">{error}</p>
          </div>
        )}

        {!loading && project && (
          <article className="space-y-12">
            {/* Project Metadata Header */}
            <header className="space-y-6 border-b border-neutral-200 pb-10">
              {project.tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {project.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-xs px-2.5 py-1 rounded bg-neutral-100 text-neutral-700 border border-neutral-200"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              <div className="space-y-3">
                <h1 className="text-3xl md:text-5xl font-semibold tracking-tight text-neutral-900 leading-tight">
                  {project.title}
                </h1>
                {project.subtitle && (
                  <p className="text-lg text-neutral-600 leading-relaxed max-w-3xl">
                    {project.subtitle}
                  </p>
                )}
              </div>

              {project.externalLinks.length > 0 && (
                <div className="flex flex-wrap gap-2.5 pt-2">
                  {project.externalLinks.map((link) => (
                    <a
                      key={link.id}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-md border border-neutral-300 text-neutral-800 hover:bg-neutral-900 hover:text-white hover:border-neutral-900 transition-colors"
                    >
                      <PlatformIcon platform={link.platform} />
                      <span>{link.label}</span>
                    </a>
                  ))}
                </div>
              )}
            </header>

            {/* Cover Image */}
            {project.coverImage && (
              <div className="overflow-hidden rounded-xl border border-neutral-200 bg-neutral-100">
                <img
                  src={project.coverImage}
                  alt={project.title}
                  className="w-full h-auto object-cover"
                />
              </div>
            )}

            {/* Dynamic Content Blocks */}
            <BlockRenderer blocks={project.blocks} />
          </article>
        )}
      </main>
      <Footer />
    </div>
  );
};
