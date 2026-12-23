import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ExternalLink, CheckCircle2 } from 'lucide-react';

export default function ProjectModal({ project, onClose }) {
  useEffect(() => {
    if (!project) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#0A0A0A]/70 backdrop-blur-xs"
          />

          {/* Modal Content */}
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="relative z-10 w-full max-w-2xl bg-white border border-[#0A0A0A] max-h-[90vh] overflow-y-auto"
          >
            {/* Header */}
            <div className="sticky top-0 bg-white border-b border-[#0A0A0A] px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold uppercase tracking-widest text-[#DC2626]">
                  {project.category}
                </span>
                <span className="text-xs text-[#525252]">• {project.client}</span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close project details"
                className="p-1.5 border border-[#0A0A0A] hover:bg-[#DC2626] hover:text-white hover:border-[#DC2626] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Preview Banner */}
            <div className="bg-[#F6F6F6] border-b border-[#0A0A0A] p-6 sm:p-8">
              <div className="border border-[#0A0A0A] bg-white p-6">
                <span className="inline-block text-[11px] font-semibold uppercase tracking-widest bg-[#0A0A0A] text-white px-2.5 py-1 mb-3">
                  {project.tag}
                </span>
                <h3
                  id="project-modal-title"
                  className="font-display text-2xl sm:text-3xl font-bold text-[#0A0A0A]"
                >
                  {project.title}
                </h3>
              </div>
            </div>

            {/* Body */}
            <div className="p-6 sm:p-8 space-y-6">
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-widest text-[#525252] mb-2">
                  Project Overview
                </h4>
                <p className="text-sm sm:text-base text-[#0A0A0A] leading-relaxed">
                  {project.summary}
                </p>
              </div>

              <div>
                <h4 className="text-xs font-semibold uppercase tracking-widest text-[#525252] mb-3">
                  Deliverables
                </h4>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {project.deliverables.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-sm text-[#0A0A0A]"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="text-xs font-semibold uppercase tracking-widest text-[#525252] mb-2.5">
                  Tech &amp; Tools Used
                </h4>
                <div className="flex flex-wrap gap-2">
                  {project.tools.map((tool) => (
                    <span
                      key={tool}
                      className="text-xs font-medium px-3 py-1 bg-[#F6F6F6] border border-[#0A0A0A] text-[#0A0A0A]"
                    >
                      {tool}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-[#E5E5E5] flex flex-wrap items-center justify-between gap-4">
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-[#DC2626] hover:bg-[#B91C1C] text-white text-sm font-medium px-5 py-2.5 transition-colors"
                >
                  View Live
                  <ExternalLink className="w-4 h-4" />
                </a>
                <button
                  type="button"
                  onClick={onClose}
                  className="text-sm font-medium text-[#525252] hover:text-[#0A0A0A]"
                >
                  Close
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
