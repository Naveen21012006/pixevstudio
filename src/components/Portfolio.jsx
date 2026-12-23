import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { PROJECTS, PROJECT_CATEGORIES } from '../data/projects';

export default function Portfolio({ onSelectProject }) {
  const [activeCategory, setActiveCategory] = useState('All');

  const filteredProjects =
    activeCategory === 'All'
      ? PROJECTS
      : PROJECTS.filter((p) => p.category === activeCategory);

  return (
    <section id="work" className="border-b border-[#0A0A0A] bg-[#F6F6F6] py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#DC2626] mb-2">
              Selected Work
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0A0A0A]">
              Websites &amp; Visuals Built to Ship.
            </h2>
          </div>

          {/* Filter Tabs */}
          <div
            role="tablist"
            aria-label="Filter projects by category"
            className="inline-flex flex-wrap gap-2 bg-white border border-[#0A0A0A] p-1.5"
          >
            {PROJECT_CATEGORIES.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  role="tab"
                  aria-selected={isActive}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  className={`relative px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
                    isActive
                      ? 'text-white'
                      : 'text-[#0A0A0A] hover:text-[#DC2626]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="portfolio-tab-pill"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className="absolute inset-0 bg-[#DC2626]"
                    />
                  )}
                  <span className="relative z-10">{category}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Project Grid */}
        <motion.div
          layout
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          <AnimatePresence mode="popLayout">
            {filteredProjects.map((project) => (
              <motion.article
                key={project.id}
                layout
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.25 }}
                onClick={() => onSelectProject(project)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectProject(project);
                  }
                }}
                tabIndex={0}
                role="button"
                aria-label={`View details for ${project.title}`}
                className="group cursor-pointer border border-[#0A0A0A] bg-white flex flex-col justify-between hover:border-[#DC2626] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626]"
              >
                {/* Visual Preview Thumbnail */}
                <div className="border-b border-[#0A0A0A] bg-[#F6F6F6] p-5 aspect-[16/10] flex flex-col justify-between relative overflow-hidden">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-widest px-2.5 py-1 bg-white border border-[#0A0A0A] text-[#0A0A0A]">
                      {project.category}
                    </span>
                    <span className="text-xs font-mono text-[#525252]">
                      {project.year}
                    </span>
                  </div>

                  {/* Stylized Editorial Preview Block */}
                  <div className="mt-4 border border-[#0A0A0A] bg-white p-3.5 group-hover:-translate-y-1 transition-transform duration-200">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px] font-medium text-[#DC2626]">
                        {project.tag}
                      </span>
                      <ArrowUpRight className="w-4 h-4 text-[#0A0A0A] group-hover:text-[#DC2626] transition-colors" />
                    </div>
                    <div className="font-display text-sm font-bold text-[#0A0A0A] line-clamp-1">
                      {project.client}
                    </div>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#0A0A0A] group-hover:text-[#DC2626] transition-colors mb-2">
                      {project.title}
                    </h3>
                    <p className="text-sm text-[#525252] line-clamp-2 leading-relaxed">
                      {project.summary}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-[#E5E5E5] flex flex-wrap gap-1.5">
                    {project.tools.slice(0, 3).map((tool) => (
                      <span
                        key={tool}
                        className="text-[11px] font-medium px-2 py-0.5 bg-[#F6F6F6] border border-[#E5E5E5] text-[#0A0A0A]"
                      >
                        {tool}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
