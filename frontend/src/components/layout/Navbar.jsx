import { motion, useReducedMotion } from 'framer-motion';
import { Moon, ShoppingBag, SunMedium, UserRound } from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Button } from '../ui/Button';

const navLinkClass = ({ isActive }) => [
  'relative rounded-full px-4 py-2 text-sm font-medium transition',
  isActive ? 'bg-slate-950 text-white shadow-card' : 'text-slate-600 hover:bg-slate-900/5 hover:text-ink dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white'
].join(' ');

export function Navbar({ cartCount, user, theme, onToggleTheme, onOpenCart, onOpenAuth, onOpenDashboard }) {
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();

  return (
    <motion.header
      className="sticky top-0 z-40 border-b border-white/60 bg-[#fff7ed]/70 backdrop-blur-2xl dark:border-slate-800/70 dark:bg-slate-950/65"
      initial={reduceMotion ? false : { y: -24, opacity: 0 }}
      animate={reduceMotion ? {} : { y: 0, opacity: 1, transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] } }}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <button type="button" className="text-left" onClick={() => navigate('/')}>
          <div className="text-xs font-semibold uppercase tracking-[0.35em] text-brand-500">FoodHub</div>
          <div className="font-display text-2xl text-ink dark:text-white">City supper, done right.</div>
        </button>

        <nav className="hidden items-center gap-2 rounded-full border border-white/70 bg-white/72 p-1.5 shadow-float backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/82 lg:flex">
          <NavLink to="/" className={navLinkClass} end>Home</NavLink>
          <NavLink to="/menu" className={navLinkClass}>Menu</NavLink>
          {user ? <NavLink to={user.isAdmin ? '/admin' : '/dashboard'} className={navLinkClass}>{user.isAdmin ? 'Admin' : 'Dashboard'}</NavLink> : null}
        </nav>

        <div className="flex items-center gap-2">
          <motion.button
            type="button"
            whileHover={reduceMotion ? undefined : { y: -2, scale: 1.02 }}
            whileTap={reduceMotion ? undefined : { scale: 0.97 }}
            onClick={onToggleTheme}
            aria-label="Toggle theme"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/70 bg-white/80 text-slate-600 transition hover:text-ink focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/25 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-200"
          >
            {theme === 'dark' ? <SunMedium size={18} /> : <Moon size={18} />}
          </motion.button>
          <Button variant="secondary" className="hidden sm:inline-flex" onClick={user ? onOpenDashboard : onOpenAuth}>
            <UserRound size={16} />
            {user ? user.name.split(' ')[0] : 'Sign in'}
          </Button>
          <Button onClick={onOpenCart} className="relative overflow-hidden pr-4">
            <ShoppingBag size={16} />
            Cart
            <motion.span
              key={cartCount}
              initial={reduceMotion ? false : { scale: 0.82, opacity: 0.7 }}
              animate={reduceMotion ? {} : { scale: 1, opacity: 1 }}
              className="ml-1 inline-flex min-w-6 items-center justify-center rounded-full bg-white/20 px-1.5 py-0.5 text-xs"
            >
              {cartCount}
            </motion.span>
          </Button>
        </div>
      </div>
    </motion.header>
  );
}
