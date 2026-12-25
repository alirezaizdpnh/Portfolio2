import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { Project } from '../../types/portfolio';
import { projectsApi } from '../../services/api';

/**
 * Dynamic Case Studies section.
 * Automatically displays projects where status === 'published' && showOnHomepage === true,
 * sorted ascending by homepageOrder.
 */
export const CaseStudiesSection: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    projectsApi
      .list()
      .then((all) => {
        const visible = all
          .filter((p) => p.status === 'published' && p.showOnHomepage)
          .sort((a, b) => a.homepageOrder - b.homepageOrder);
        setProjects(visible);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <section id="case-studies" className="max-w-5xl mx-auto px-6 py-20 border-b border-neutral-200">
      <div className="flex items-end justify-between mb-12">
        <div>
          <span className="text-xs uppercase tracking-widest text-neutral-500">Selected Work</span>
          <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-neutral-900 mt-1">
            Case Studies
          </h2>
        </div>
        <span className="text-xs text-neutral-400">{projects.length} Published</span>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {[1, 2].map((n) => (
            <div key={n} className="space-y-3 animate-pulse">
              <div className="aspect-[4/3] rounded-lg bg-neutral-100" />
              <div className="h-5 w-2/3 bg-neutral-100 rounded" />
              <div className="h-4 w-full bg-neutral-100 rounded" />
            </div>
          ))}
        </div>
      ) : projects.length === 0 ? (
        <div className="p-12 border border-dashed border-neutral-200 rounded-lg text-center text-sm text-neutral-500">
          No case studies are published on the homepage yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-12">
          {projects.map((project) => (
            <Link
              key={project.id}
              to={`/projects/${project.slug}`}
              className="group block space-y-4"
            >
              <div className="aspect-[4/3] w-full overflow-hidden rounded-lg border border-neutral-200 bg-neutral-100">
                {project.coverImage ? (
                  <img
                    src={project.coverImage}
                    alt={project.title}
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                    loading="lazy"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs text-neutral-400">
                    No Cover Image
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <div className="flex items-start justify-between gap-4">
                  <h3 className="text-lg font-semibold text-neutral-900 group-hover:underline underline-offset-4">
                    {project.title}
                  </h3>
                  <ArrowUpRight className="w-4 h-4 text-neutral-400 group-hover:text-neutral-900 shrink-0 mt-1 transition-colors" />
                </div>

                {project.subtitle && (
                  <p className="text-sm text-neutral-600 line-clamp-2 leading-relaxed">
                    {project.subtitle}
                  </p>
                )}

                {project.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {project.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-xs px-2 py-0.5 rounded bg-neutral-100 text-neutral-600 border border-neutral-200/70"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
};
