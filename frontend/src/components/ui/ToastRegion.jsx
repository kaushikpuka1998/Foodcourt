import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

export function ToastRegion({ toasts }) {
  const reduceMotion = useReducedMotion();

  return (
    <div className="pointer-events-none fixed inset-x-0 top-4 z-[60] flex justify-center px-4" aria-live="polite" aria-atomic="true">
      <div className="flex w-full max-w-md flex-col gap-3">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              className="rounded-2xl border border-white/70 bg-slate-950 px-4 py-3 text-sm font-medium text-white shadow-lg"
              initial={reduceMotion ? false : { opacity: 0, y: -16, scale: 0.98 }}
              animate={reduceMotion ? {} : { opacity: 1, y: 0, scale: 1, transition: { duration: 0.18 } }}
              exit={reduceMotion ? {} : { opacity: 0, y: -8, transition: { duration: 0.14 } }}
            >
              {toast.message}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
