import { motion, useReducedMotion } from 'framer-motion';

export function Button({
  children,
  className = '',
  variant = 'primary',
  loading = false,
  disabled = false,
  type = 'button',
  ...props
}) {
  const reduceMotion = useReducedMotion();
  const styles = {
    primary: 'bg-ink text-white shadow-warm hover:bg-slate-900',
    secondary: 'bg-white/80 text-ink ring-1 ring-slate-200 hover:bg-white dark:bg-white/90 dark:text-slate-950 dark:ring-white/20 dark:hover:bg-white',
    ghost: 'bg-transparent text-slate-600 hover:bg-slate-900/5 hover:text-ink dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white',
    outline: 'bg-transparent text-ink ring-1 ring-slate-300 hover:bg-white/70 dark:text-white dark:ring-slate-700 dark:hover:bg-slate-900/60',
    accent: 'bg-accent text-white shadow-[0_18px_40px_rgba(37,99,235,0.22)] hover:bg-blue-700',
    danger: 'bg-red-600 text-white hover:bg-red-700'
  };

  return (
    <motion.button
      type={type}
      whileHover={reduceMotion || disabled || loading ? undefined : { y: -2, scale: 1.01 }}
      whileTap={reduceMotion || disabled || loading ? undefined : { scale: 0.98, y: 0 }}
      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
      className={[
        'inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold transition duration-200 ease-out focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/30 disabled:cursor-not-allowed disabled:opacity-60',
        styles[variant],
        className
      ].join(' ')}
      disabled={disabled || loading}
      aria-busy={loading}
      {...props}
    >
      <span className="inline-flex items-center gap-2">
        {loading ? (
          <>
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent" aria-hidden="true" />
            Please wait...
          </>
        ) : children}
      </span>
    </motion.button>
  );
}
