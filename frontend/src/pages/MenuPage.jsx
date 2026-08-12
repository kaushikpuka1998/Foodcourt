import { motion, useReducedMotion } from 'framer-motion';
import { Search, ShoppingBag } from 'lucide-react';
import { useMenu } from '../hooks/useMenu';
import { CategoryFilters } from '../components/menu/CategoryFilters';
import { MenuGrid } from '../components/menu/MenuGrid';
import { Button } from '../components/ui/Button';
import { listContainer, scrollReveal, statCardMotion } from '../lib/motion';

export function MenuPage({ onAddToCart, onOpenCart, totals }) {
  const { categories, category, setCategory, query, setQuery, filteredMenu, loading, error } = useMenu();
  const featuredCount = filteredMenu.filter((item) => item.featured).length;
  const reduceMotion = useReducedMotion();

  return (
    <main className="px-4 pb-20 pt-8 sm:px-6 lg:px-8 lg:pt-10">
      <div className="mx-auto max-w-7xl">
        <motion.section
          className="rounded-[36px] border border-white/70 bg-[linear-gradient(135deg,rgba(255,250,245,0.96),rgba(255,255,255,0.88))] p-8 shadow-panel backdrop-blur dark:border-slate-700/70 dark:bg-[linear-gradient(135deg,rgba(15,23,42,0.96),rgba(30,41,59,0.9))] md:p-10"
          initial={reduceMotion ? false : 'hidden'}
          animate={reduceMotion ? {} : 'visible'}
          variants={reduceMotion ? undefined : scrollReveal}
        >

          <div className="absolute inset-0 -z-10 rounded-[36px] bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.18),transparent_32%)] dark:bg-[radial-gradient(circle_at_top_left,rgba(249,115,22,0.14),transparent_34%),radial-gradient(circle_at_bottom_right,rgba(59,130,246,0.12),transparent_30%)]" />
          <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-brand-500">The menu</p>
              <h1 className="mt-3 font-display text-5xl leading-[0.95] text-ink dark:text-slate-50 sm:text-6xl">Pick the dish by mood, not by scrolling fatigue.</h1>
              <p className="mt-4 max-w-2xl text-lg leading-8 text-slate-600 dark:text-slate-200">
                Search by ingredient or craving, filter by category, and keep the cart close without losing the page.
              </p>
            </div>
            <motion.div
              className="grid gap-3 sm:grid-cols-3"
              variants={reduceMotion ? undefined : listContainer}
              initial={reduceMotion ? false : 'hidden'}
              animate={reduceMotion ? {} : 'visible'}
            >
              <motion.div variants={reduceMotion ? undefined : statCardMotion} className="panel-soft rounded-[24px] p-4 dark:border-slate-600/70 dark:bg-white/8">
                <div className="text-xs uppercase tracking-[0.24em] text-slate-400 dark:text-slate-300">Visible dishes</div>
                <div className="mt-2 text-3xl font-semibold text-ink dark:text-slate-50">{filteredMenu.length}</div>
              </motion.div>
              <motion.div variants={reduceMotion ? undefined : statCardMotion} className="panel-soft rounded-[24px] p-4 dark:border-slate-600/70 dark:bg-white/8">
                <div className="text-xs uppercase tracking-[0.24em] text-slate-400 dark:text-slate-300">Chef picks</div>
                <div className="mt-2 text-3xl font-semibold text-ink dark:text-slate-50">{featuredCount}</div>
              </motion.div>
              <motion.div variants={reduceMotion ? undefined : statCardMotion} className="panel-soft rounded-[24px] p-4 dark:border-slate-600/70 dark:bg-white/8">
                <div className="text-xs uppercase tracking-[0.24em] text-slate-400 dark:text-slate-300">Cart total</div>
                <div className="mt-2 text-3xl font-semibold text-ink dark:text-slate-50">${totals.total.toFixed(2)}</div>
              </motion.div>
            </motion.div>
          </div>
        </motion.section>

        <section className="mt-8 space-y-8">
          <motion.div
            className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"
            initial={reduceMotion ? false : { opacity: 0, y: 18 }}
            animate={reduceMotion ? {} : { opacity: 1, y: 0, transition: { delay: 0.08, duration: 0.28, ease: [0.22, 1, 0.36, 1] } }}
          >
            <CategoryFilters categories={categories} current={category} onChange={setCategory} />
            <div className="flex w-full max-w-xl gap-3">
              <label className="relative block flex-1">
                <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search dishes, ingredients, or flavour notes"
                  className="input-surface rounded-full pl-11 pr-4"
                />
              </label>
              <Button variant="secondary" onClick={onOpenCart} className="shrink-0">
                <ShoppingBag size={16} />
                Cart
              </Button>
            </div>
          </motion.div>

          <MenuGrid items={filteredMenu} loading={loading} error={error} onAdd={onAddToCart} />
        </section>
      </div>
    </main>
  );
}
