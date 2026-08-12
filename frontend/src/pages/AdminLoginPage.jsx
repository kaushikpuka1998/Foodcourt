import { Navigate, Link, useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { LockKeyhole, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useAuth } from '../context/AuthContext';
import { listContainer, listItem, scrollReveal } from '../lib/motion';

export function AdminLoginPage({ onAdminLogin }) {
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();
  const { user, isAuthenticated } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (isAuthenticated && user?.isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const nextUser = await onAdminLogin({
        email: form.email.trim(),
        password: form.password
      });

      if (!nextUser?.isAdmin) {
        setError('This account does not have admin access.');
        navigate('/', { replace: true });
        return;
      }

      navigate('/admin', { replace: true });
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="px-4 pb-20 pt-8 sm:px-6 lg:px-8 lg:pt-10">
      <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <motion.section
          className="rounded-[36px] bg-slate-950 p-8 text-white shadow-panel md:p-10"
          initial={reduceMotion ? false : 'hidden'}
          animate={reduceMotion ? {} : 'visible'}
          variants={reduceMotion ? undefined : scrollReveal}
        >
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-brand-300">Admin access</p>
            <h1 className="mt-3 font-display text-5xl leading-[0.95] sm:text-6xl">Control the kitchen, menu, and live orders.</h1>
            <p className="mt-4 text-lg leading-8 text-slate-300">Use the admin workspace to publish dishes, switch item availability, update featured picks, and move the order queue forward.</p>
          </div>
          <motion.div
            className="mt-8 grid gap-3 sm:grid-cols-2"
            variants={reduceMotion ? undefined : listContainer}
            initial={reduceMotion ? false : 'hidden'}
            animate={reduceMotion ? {} : 'visible'}
          >
            {[
              {
                icon: ShieldCheck,
                title: 'Protected workspace',
                body: 'Only accounts with admin access can reach the dashboard.'
              },
              {
                icon: LockKeyhole,
                title: 'One place to manage',
                body: 'Edit dishes, activation status, and order progress from the same screen.'
              }
            ].map(({ icon: Icon, title, body }) => (
              <motion.div key={title} variants={reduceMotion ? undefined : listItem} className="rounded-[28px] border border-white/10 bg-white/5 p-5 backdrop-blur-sm">
                <Icon size={18} className="text-brand-300" />
                <h2 className="mt-4 text-lg font-semibold">{title}</h2>
                <p className="mt-2 text-sm leading-6 text-slate-300">{body}</p>
              </motion.div>
            ))}
          </motion.div>
        </motion.section>

        <motion.section
          className="panel-surface p-6 sm:p-8"
          initial={reduceMotion ? false : { opacity: 0, y: 20 }}
          animate={reduceMotion ? {} : { opacity: 1, y: 0, transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] } }}
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-brand-500">Sign in</p>
            <h2 className="mt-3 text-3xl font-semibold text-ink dark:text-white">Admin login</h2>
            <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-300">Use an admin account to enter the operations dashboard.</p>
          </div>

          <form className="mt-6 grid gap-4" onSubmit={handleSubmit}>
            <Input
              label="Email"
              type="email"
              value={form.email}
              onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
              autoComplete="email"
              required
            />
            <Input
              label="Password"
              type="password"
              value={form.password}
              onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
              autoComplete="current-password"
              required
            />
            {error ? <p className="text-sm text-red-600 dark:text-red-300" role="alert">{error}</p> : null}
            {!error && isAuthenticated && !user?.isAdmin ? <p className="text-sm text-slate-500 dark:text-slate-300">You are signed in as a customer account. Use an admin account here instead.</p> : null}
            <Button type="submit" loading={loading} className="w-full">Enter admin dashboard</Button>
          </form>

          <div className="mt-6 rounded-[24px] border border-slate-200 bg-white/70 p-4 text-sm leading-6 text-slate-500 dark:border-slate-700 dark:bg-slate-900/40 dark:text-slate-300">
            Need the customer side instead? <Link to="/" className="font-semibold text-brand-500 hover:text-brand-600">Go back to the storefront</Link>
          </div>
        </motion.section>
      </div>
    </main>
  );
}
