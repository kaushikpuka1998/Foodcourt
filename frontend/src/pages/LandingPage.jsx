import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Clock3, ShieldCheck, Sparkles, Star, Truck } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { heroContainer, heroItem, listContainer, scrollReveal, statCardMotion } from '../lib/motion';

const servicePoints = [
  { icon: Clock3, label: '20–35 minute delivery band', note: 'Live order pacing instead of vague wait-time promises.' },
  { icon: Sparkles, label: 'Chef-pick curation', note: 'Featured dishes stay visible when you just want a sharp quick choice.' },
  { icon: ShieldCheck, label: 'Account memory that helps', note: 'Addresses, orders, and verified reviews stay attached to you.' }
];

const experienceCards = [
  {
    eyebrow: '01 · service tone',
    title: 'The homepage sells appetite first, not admin screens.',
    body: 'FoodHub opens like a modern dining brand, then moves straight into ordering without the clunky marketplace feel.'
  },
  {
    eyebrow: '02 · repeat orders',
    title: 'Customer actions stay one click away after sign-in.',
    body: 'A proper dashboard keeps past orders, cancellations, and reviews in one clean flow.'
  },
  {
    eyebrow: '03 · operations',
    title: 'Admin controls live in a separate workspace.',
    body: 'Menu changes and order status updates happen in the admin dashboard instead of leaking into the storefront.'
  }
];

const featureRows = [
  { label: 'Chef picks', value: 'High-signal featured menu cards' },
  { label: 'Order trust', value: 'Status, cancellation, reviews in one account flow' },
  { label: 'Admin control', value: 'Update the menu and order queue without leaving the app' }
];

export function LandingPage({ onBrowseMenu, onOpenCart, onOpenAuth, user }) {
  const reduceMotion = useReducedMotion();

  return (
    <main className="pb-20">
      <section className="relative overflow-hidden px-4 pb-14 pt-8 sm:px-6 lg:px-8 lg:pb-20 lg:pt-12">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_12%_18%,rgba(234,88,12,0.18),transparent_28%),radial-gradient(circle_at_88%_12%,rgba(37,99,235,0.16),transparent_24%),linear-gradient(180deg,rgba(255,247,237,0.88),rgba(255,250,245,0.52),transparent)] dark:bg-[radial-gradient(circle_at_12%_18%,rgba(234,88,12,0.18),transparent_28%),radial-gradient(circle_at_88%_12%,rgba(37,99,235,0.18),transparent_24%),linear-gradient(180deg,rgba(15,23,42,0.92),rgba(15,23,42,0.55),transparent)]" />
        <div className="mx-auto grid max-w-7xl gap-8 xl:grid-cols-[minmax(0,1.05fr)_minmax(460px,0.95fr)] xl:items-center">
          <motion.div
            className="space-y-8"
            variants={reduceMotion ? undefined : heroContainer}
            initial={reduceMotion ? false : 'hidden'}
            animate={reduceMotion ? {} : 'visible'}
          >
            <motion.div variants={reduceMotion ? undefined : heroItem} className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white/85 px-4 py-2 text-xs font-semibold uppercase tracking-[0.28em] text-brand-600 shadow-card dark:border-brand-400/20 dark:bg-slate-950/70 dark:text-brand-200">
              <Star size={14} className="fill-current" />
              Night kitchen · premium delivery
            </motion.div>

            <motion.div variants={reduceMotion ? undefined : heroItem} className="space-y-5">
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-slate-400">Designed for city dinner energy</p>
              <h1 className="max-w-4xl font-display text-4xl leading-[0.92] text-ink sm:text-5xl lg:text-6xl xl:text-7xl dark:text-white">
                Bold plates.
                <span className="block text-brand-500">Quietly fast checkout.</span>
              </h1>
              <p className="max-w-2xl text-base leading-8 text-slate-600 dark:text-slate-300 sm:text-lg xl:text-xl">
                FoodHub is a local-first ordering studio for burgers, pizza, bowls, desserts, and late-night comfort — built to feel premium before the first dish even lands.
              </p>
            </motion.div>

            <motion.div variants={reduceMotion ? undefined : heroItem} className="flex flex-col gap-3 sm:flex-row">
              <Button onClick={onBrowseMenu} className="sm:min-w-44">
                Start ordering
                <ArrowRight size={16} />
              </Button>
              <Button variant="secondary" onClick={onOpenCart} className="sm:min-w-44">Open cart</Button>
            </motion.div>

            <motion.div variants={reduceMotion ? undefined : listContainer} className="grid gap-3 sm:grid-cols-3">
              {servicePoints.map(({ icon: Icon, label, note }) => (
                <motion.div key={label} variants={reduceMotion ? undefined : statCardMotion} className="panel-soft rounded-[24px] p-4">
                  <Icon size={18} className="text-brand-500" />
                  <p className="mt-4 text-sm font-semibold text-ink dark:text-white">{label}</p>
                  <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-300">{note}</p>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>

          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 20 }}
            animate={reduceMotion ? {} : { opacity: 1, y: 0, transition: { duration: 0.42 } }}
            className="relative xl:pl-6"
          >
            <div className="overflow-hidden rounded-[36px] border border-white/70 bg-[#fffaf5] shadow-panel dark:border-slate-700/60 dark:bg-slate-950/82">
              <div className="grid min-h-full gap-0 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.92fr)]">
                <div className="relative min-h-[320px] sm:min-h-[420px] lg:min-h-[520px]">
                  <motion.img
                    src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1200&q=80"
                    alt="Chef-finished dishes plated on a restaurant table"
                    className="absolute inset-0 h-full w-full object-cover"
                    animate={reduceMotion ? {} : { scale: [1, 1.03, 1] }}
                    transition={reduceMotion ? undefined : { duration: 10, repeat: Infinity, ease: 'easeInOut' }}
                  />
                </div>
                <div className="flex flex-col justify-between gap-6 bg-[linear-gradient(180deg,#fffaf5_0%,#fff7ed_100%)] p-6 sm:p-8 dark:bg-[linear-gradient(180deg,rgba(15,23,42,0.96)_0%,rgba(17,24,39,0.96)_100%)]">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.3em] text-brand-500">Signature flow</p>
                    <h2 className="mt-3 font-display text-3xl leading-tight text-ink sm:text-4xl dark:text-white">A storefront with restaurant posture.</h2>
                    <p className="mt-4 text-base leading-8 text-slate-600 dark:text-slate-300">
                      Browse fast, order confidently, then move into account and operations spaces that feel intentional instead of bolted on.
                    </p>
                  </div>

                  <div className="grid gap-3">
                    {featureRows.map((item) => (
                      <div key={item.label} className="rounded-[24px] border border-white/70 bg-white/85 p-4 dark:border-slate-700/60 dark:bg-slate-900/65">
                        <p className="text-xs font-semibold uppercase tracking-[0.26em] text-slate-400">{item.label}</p>
                        <p className="mt-2 text-lg font-semibold text-ink dark:text-white">{item.value}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="panel-soft rounded-[24px] p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.26em] text-slate-400">Dispatch pace</p>
                <p className="mt-2 text-2xl font-semibold text-ink dark:text-white">22 min</p>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-300">Typical ready-to-door run tonight</p>
              </div>
              <div className="rounded-[24px] bg-slate-950 p-4 text-white shadow-card dark:bg-slate-900">
                <p className="text-xs font-semibold uppercase tracking-[0.26em] text-brand-300">Customer mode</p>
                <p className="mt-2 text-lg font-semibold">{user ? `Welcome back, ${user.name.split(' ')[0]}` : 'Saved addresses, quick reorders'}</p>
                <p className="mt-2 text-sm leading-6 text-slate-300">{user ? 'Jump into your dashboard or keep your cart moving.' : 'Sign in once and the order flow keeps getting easier.'}</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
        <motion.div
          className="mx-auto grid max-w-7xl gap-5 lg:grid-cols-3"
          initial={reduceMotion ? false : 'hidden'}
          whileInView={reduceMotion ? {} : 'visible'}
          viewport={{ once: true, amount: 0.2 }}
          variants={reduceMotion ? undefined : listContainer}
        >
          {experienceCards.map((card) => (
            <motion.article key={card.title} variants={reduceMotion ? undefined : scrollReveal} className="panel-soft rounded-[30px] p-7">
              <p className="text-xs font-semibold uppercase tracking-[0.26em] text-slate-400">{card.eyebrow}</p>
              <h3 className="mt-4 text-2xl font-semibold leading-tight text-ink dark:text-white">{card.title}</h3>
              <p className="mt-4 text-base leading-7 text-slate-600 dark:text-slate-300">{card.body}</p>
            </motion.article>
          ))}
        </motion.div>
      </section>

      <section className="px-4 pb-20 sm:px-6 lg:px-8">
        <motion.div
          className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[1.05fr_0.95fr]"
          initial={reduceMotion ? false : 'hidden'}
          whileInView={reduceMotion ? {} : 'visible'}
          viewport={{ once: true, amount: 0.2 }}
          variants={reduceMotion ? undefined : listContainer}
        >
          <motion.div variants={reduceMotion ? undefined : scrollReveal} className="panel-soft rounded-[32px] p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-brand-500">Why it feels premium</p>
            <h2 className="mt-3 font-display text-3xl leading-tight text-ink sm:text-4xl dark:text-white">One coherent product, not one good hero and a weak rest.</h2>
            <div className="mt-6 space-y-5 text-base leading-8 text-slate-600 dark:text-slate-300">
              <p>The menu browsing flow stays clean, the cart remains global, checkout is now a full page, and dashboards feel like proper destinations.</p>
              <p>That means customers get a memorable storefront while operators keep control of orders and menu inventory from the same codebase.</p>
            </div>
          </motion.div>

          <motion.div variants={reduceMotion ? undefined : scrollReveal} className="rounded-[32px] bg-slate-950 p-8 text-white shadow-panel">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-brand-300">Next step</p>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl">Choose your lane and move.</h2>
            <p className="mt-4 text-base leading-8 text-slate-300">Go straight to the menu, open the cart, or sign in to manage your orders and saved details.</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Button onClick={onBrowseMenu}>Browse menu</Button>
              <Button variant="secondary" onClick={user ? onOpenCart : () => onOpenAuth('register')}>
                {user ? 'Open cart' : 'Create account'}
              </Button>
            </div>
            <div className="mt-8 grid gap-4 border-t border-white/10 pt-6 sm:grid-cols-2">
              <div className="rounded-[24px] border border-white/10 p-4">
                <Truck size={18} className="text-brand-300" />
                <p className="mt-3 text-sm font-semibold">Customer dashboard</p>
                <p className="mt-2 text-sm leading-6 text-slate-400">Orders, profile, addresses, reviews.</p>
              </div>
              <div className="rounded-[24px] border border-white/10 p-4">
                <ShieldCheck size={18} className="text-brand-300" />
                <p className="mt-3 text-sm font-semibold">Admin workspace</p>
                <p className="mt-2 text-sm leading-6 text-slate-400">Queue updates, menu CRUD, basic service stats.</p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </section>
    </main>
  );
}
