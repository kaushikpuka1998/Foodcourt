import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';
import { modalMotion } from '../../lib/motion';

export function Modal({ open, onClose, title, description, children, size = 'md' }) {
  const reduceMotion = useReducedMotion();

  const widths = {
    sm: 'max-w-md',
    md: 'max-w-2xl',
    lg: 'max-w-4xl'
  };

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/55 p-4 backdrop-blur-md md:items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.15 } }}
          onClick={onClose}
        >
          <motion.div
            className={[
              'relative w-full overflow-hidden rounded-[30px] border border-white/60 bg-[#fffaf5] shadow-[0_32px_100px_rgba(15,23,42,0.24)]',
              widths[size]
            ].join(' ')}
            initial={reduceMotion ? false : modalMotion.hidden}
            animate={reduceMotion ? {} : modalMotion.visible}
            exit={reduceMotion ? {} : modalMotion.exit}
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label={title}
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-200/70 px-6 py-5 md:px-8">
              <div>
                <h2 className="font-display text-2xl text-ink md:text-3xl">{title}</h2>
                {description ? <p className="mt-1 max-w-2xl text-sm text-slate-500">{description}</p> : null}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close dialog"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white/85 text-slate-600 transition hover:text-ink focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/25"
              >
                <X size={18} />
              </button>
            </div>
            <div className="max-h-[78dvh] overflow-y-auto px-6 py-6 md:px-8">{children}</div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
