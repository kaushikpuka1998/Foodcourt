import { motion, useReducedMotion } from 'framer-motion';
import { Clock3, Plus, Sparkles, Star } from 'lucide-react';
import { money } from '../../lib/format';
import { Button } from '../ui/Button';
import { hoverLift, listItem } from '../../lib/motion';

export function MenuCard({ item, onAdd }) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.article
      variants={reduceMotion ? undefined : listItem}
      initial={reduceMotion ? false : 'hidden'}
      animate={reduceMotion ? {} : 'visible'}
      whileHover={reduceMotion ? undefined : hoverLift.hover}
      whileTap={reduceMotion ? undefined : hoverLift.tap}
      className="group overflow-hidden rounded-[28px] border border-white/70 bg-white/82 shadow-float backdrop-blur-sm"
      layout
    >
      <div className="relative overflow-hidden">
        <motion.img
          src={item.image}
          alt={item.name}
          loading="lazy"
          whileHover={reduceMotion ? undefined : { scale: 1.05 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="h-64 w-full object-cover"
        />
        <div className="absolute inset-x-0 top-0 flex items-start justify-between p-4">
          {item.featured ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-brand-600 shadow-card">
              <Sparkles size={12} /> Chef pick
            </span>
          ) : <span />}
          <span className="rounded-full bg-slate-950/72 px-3 py-1 text-xs font-semibold text-white backdrop-blur">{money(item.price)}</span>
        </div>
      </div>

      <div className="space-y-5 p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-2xl font-semibold text-ink dark:text-white">{item.name}</h3>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-slate-500 dark:text-slate-300">
              <span className="inline-flex items-center gap-1"><Star size={14} className="fill-brand-500 text-brand-500" /> {item.rating || 4.5}</span>
              <span className="inline-flex items-center gap-1"><Clock3 size={14} /> {item.preparationTime || 15} min</span>
              {item.calories ? <span>{item.calories} cal</span> : null}
            </div>
          </div>
        </div>

        <p className="line-clamp-3 text-sm leading-7 text-slate-600 dark:text-slate-300">{item.description}</p>

        <div className="flex items-center justify-between gap-3">
          <div className="text-xs uppercase tracking-[0.22em] text-slate-400">{item.category}</div>
          <Button onClick={() => onAdd(item)}>
            <Plus size={15} /> Add to cart
          </Button>
        </div>
      </div>
    </motion.article>
  );
}
