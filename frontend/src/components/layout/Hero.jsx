import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Clock3, ShieldCheck, Sparkles, Star } from 'lucide-react';
import { Button } from '../ui/Button';

const features = [
  { icon: Clock3, label: 'Dispatch in 20–35 min' },
  { icon: Sparkles, label: 'Chef-finished plating' },
  { icon: ShieldCheck, label: 'Live order confidence' }
];

export function Hero({ onBrowseMenu, onOpenCart }) {
  const reduceMotion = useReducedMotion();

  return (
    <section className="relative overflow-hidden px-4 pb-14 pt-8 sm:px-6 lg:px-8 lg:pb-20 lg:pt-10">
      <div className="absolute inset-x-0 top-0 -z-10 h-[520px] bg-[radial-gradient(circle_at_top_left,_rgba(234,88,12,0.20),_transparent_42%),radial-gradient(circle_at_top_right,_rgba(37,99,235,0.14),_transparent_34%)]" />
      <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 24 }}
          animate={reduceMotion ? {} : { opacity: 1, y: 0, transition: { duration: 0.35 } }}
          className="space-y-7"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white/80 px-4 py-2 text-xs font-semibold uppercase tracking-[0.28em] text-brand-600">
            <Star size={14} className="fill-current" />
            Evening kitchen, modern pace
          </div>
          <div className="space-y-5">
            <h1 className="max-w-4xl font-display text-5xl leading-[0.95] text-ink sm:text-6xl lg:text-7xl">
              Restaurant mood.
              <span className="block text-brand-500">Doorstep timing.</span>
            </h1>
            <p className="max-w-2xl text-lg leading-8 text-slate-600 sm:text-xl">
              FoodHub brings bold bowls, ember-fired mains, and late-night comfort into one cinematic ordering flow built for the way people eat now.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Button onClick={onBrowseMenu} className="sm:min-w-44">
              Explore the menu
              <ArrowRight size={16} />
            </Button>
            <Button variant="secondary" onClick={onOpenCart} className="sm:min-w-44">Open cart</Button>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {features.map(({ icon: Icon, label }, index) => (
              <motion.div
                key={label}
                className="rounded-[24px] border border-white/70 bg-white/75 px-4 py-4 shadow-float"
                initial={reduceMotion ? false : { opacity: 0, y: 16 }}
                animate={reduceMotion ? {} : { opacity: 1, y: 0, transition: { delay: 0.08 * index, duration: 0.25 } }}
              >
                <Icon size={18} className="mb-3 text-brand-500" />
                <p className="text-sm font-medium text-slate-700">{label}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={reduceMotion ? false : { opacity: 0, scale: 0.97, y: 18 }}
          animate={reduceMotion ? {} : { opacity: 1, scale: 1, y: 0, transition: { duration: 0.38, delay: 0.08 } }}
          className="relative"
        >
          <div className="absolute inset-0 -z-10 translate-x-6 translate-y-6 rounded-[36px] bg-brand-gradient opacity-25 blur-3xl" />
          <div className="overflow-hidden rounded-[36px] border border-white/70 bg-[#fffaf5] shadow-[0_32px_90px_rgba(15,23,42,0.18)]">
            <img
              src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80"
              alt="Refined plated food on a modern restaurant table"
              className="h-[420px] w-full object-cover sm:h-[520px]"
            />
            <div className="grid gap-4 border-t border-slate-200/70 bg-white/80 p-5 sm:grid-cols-3">
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Tonight's tempo</p>
                <p className="mt-2 text-lg font-semibold text-ink">Fast prep, calm flow</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Signature</p>
                <p className="mt-2 text-lg font-semibold text-ink">Fire & citrus menu line</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Customer note</p>
                <p className="mt-2 text-lg font-semibold text-ink">Built for repeat orders</p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
