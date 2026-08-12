import { motion, useReducedMotion } from 'framer-motion';

export function Input({ label, error, hint, className = '', ...props }) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.label
      className="block space-y-2"
      initial={false}
      animate={reduceMotion || !error ? undefined : { x: [0, -3, 3, -2, 0] }}
      transition={{ duration: 0.24 }}
    >
      <span className="text-sm font-medium text-slate-700 dark:text-slate-200">{label}</span>
      <input
        className={[
          'input-surface',
          error ? 'border-red-400 focus:border-red-500 focus:ring-red-500/15 dark:border-red-500/60' : '',
          className
        ].join(' ')}
        {...props}
      />
      {error ? <p className="text-sm text-red-600 dark:text-red-300" role="alert">{error}</p> : null}
      {!error && hint ? <p className="text-sm text-slate-500 dark:text-slate-400">{hint}</p> : null}
    </motion.label>
  );
}
