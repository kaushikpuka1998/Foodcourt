import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { listContainer } from '../../lib/motion';
import { MenuCard } from './MenuCard';

export function MenuGrid({ items, loading, error, onAdd }) {
  const reduceMotion = useReducedMotion();

  if (loading) {
    return (
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="overflow-hidden rounded-[28px] border border-white/70 bg-white/60 shadow-float">
            <div className="h-64 animate-pulse bg-slate-200/70" />
            <div className="space-y-3 p-5">
              <div className="h-6 w-2/3 animate-pulse rounded-full bg-slate-200/70" />
              <div className="h-4 w-full animate-pulse rounded-full bg-slate-200/70" />
              <div className="h-4 w-5/6 animate-pulse rounded-full bg-slate-200/70" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-[28px] border border-red-200 bg-red-50 p-8 text-center text-red-700 dark:border-red-500/40 dark:bg-red-950/30 dark:text-red-200">
        <h3 className="text-xl font-semibold">Could not load the menu</h3>
        <p className="mt-2 text-sm">{error}</p>
      </div>
    );
  }

  if (!items.length) {
    return (
      <div className="rounded-[28px] border border-slate-200 bg-white/75 p-10 text-center shadow-float dark:border-slate-700 dark:bg-slate-900/50">
        <h3 className="text-2xl font-semibold text-ink dark:text-white">No dishes found</h3>
        <p className="mt-3 text-slate-500 dark:text-slate-300">Try a different search or switch categories.</p>
      </div>
    );
  }

  return (
    <AnimatePresence mode="popLayout">
      <motion.div
        key={items.map((item) => item._id).join('-')}
        className="grid gap-6 md:grid-cols-2 xl:grid-cols-3"
        variants={reduceMotion ? undefined : listContainer}
        initial={reduceMotion ? false : 'hidden'}
        animate={reduceMotion ? {} : 'visible'}
        layout
      >
        {items.map((item) => <MenuCard key={item._id} item={item} onAdd={onAdd} />)}
      </motion.div>
    </AnimatePresence>
  );
}
