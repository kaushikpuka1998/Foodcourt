import { LayoutGroup, motion, useReducedMotion } from 'framer-motion';

const baseButton = 'relative min-h-11 shrink-0 rounded-full px-4 py-2 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/20 lg:min-w-[112px]';

export function CategoryFilters({ categories, current, onChange }) {
  const items = ['all', ...categories.filter(Boolean)];
  const reduceMotion = useReducedMotion();

  return (
    <LayoutGroup>
      <div className="flex gap-3 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:flex-wrap lg:overflow-visible">
        {items.map((category) => {
          const active = current === category;
          return (
            <button
              key={category}
              type="button"
              onClick={() => onChange(category)}
              className={[
                baseButton,
                active ? 'text-white shadow-float dark:text-slate-950' : 'border border-slate-200 bg-white/70 text-slate-600 hover:bg-white hover:text-ink dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-white'
              ].join(' ')}
            >
              {active ? (
                <motion.span
                  layoutId="category-pill"
                  className="absolute inset-0 rounded-full bg-slate-950 dark:bg-white/90"
                  transition={reduceMotion ? { duration: 0 } : { type: 'spring', bounce: 0.22, duration: 0.48 }}
                />
              ) : null}
              <span className="relative z-10">{category === 'all' ? 'All dishes' : category}</span>
            </button>
          );
        })}
      </div>
    </LayoutGroup>
  );
}
