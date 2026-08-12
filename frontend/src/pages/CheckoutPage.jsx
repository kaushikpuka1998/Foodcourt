import { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, CreditCard, MapPin, Wallet } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { money } from '../lib/format';
import { listContainer, listItem, scrollReveal } from '../lib/motion';

export function CheckoutPage({ cart, totals, pricing, user, onSubmit, onBackToMenu }) {
  const defaultAddress = useMemo(() => user?.addresses?.find((address) => address.isDefault) || user?.addresses?.[0] || null, [user]);
  const [form, setForm] = useState({
    street: defaultAddress?.street || '',
    city: defaultAddress?.city || '',
    zipCode: defaultAddress?.zipCode || '',
    phone: defaultAddress?.phone || user?.phone || '',
    notes: '',
    paymentMethod: 'card'
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    setForm((current) => ({
      ...current,
      street: defaultAddress?.street || '',
      city: defaultAddress?.city || '',
      zipCode: defaultAddress?.zipCode || '',
      phone: defaultAddress?.phone || user?.phone || current.phone || ''
    }));
  }, [defaultAddress, user?.phone]);

  const itemCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);

  const hasSavedAddress = Boolean(defaultAddress);

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: '' }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const nextErrors = {};
    if (form.street.trim().length < 5) nextErrors.street = 'Enter a valid street address';
    if (form.city.trim().length < 2) nextErrors.city = 'Enter a valid city';
    if (form.zipCode.trim().length < 3) nextErrors.zipCode = 'Enter a valid zip code';
    if (form.phone.trim().length < 7) nextErrors.phone = 'Enter a valid phone number';
    if (!cart.length) nextErrors.cart = 'Your cart is empty';

    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }

    setLoading(true);
    try {
      await onSubmit({
        deliveryAddress: {
          street: form.street.trim(),
          city: form.city.trim(),
          zipCode: form.zipCode.trim(),
          phone: form.phone.trim()
        },
        paymentMethod: form.paymentMethod,
        notes: form.notes.trim()
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="px-4 pb-20 pt-8 sm:px-6 lg:px-8 lg:pt-10">
      <div className="mx-auto max-w-7xl">
        <motion.div
          className="flex flex-wrap items-center justify-between gap-4"
          initial={reduceMotion ? false : 'hidden'}
          animate={reduceMotion ? {} : 'visible'}
          variants={reduceMotion ? undefined : scrollReveal}
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-brand-500">Checkout</p>
            <h1 className="mt-3 font-display text-5xl leading-[0.95] text-ink dark:text-white sm:text-6xl">Place the order without breaking the mood.</h1>
          </div>
          <Button variant="ghost" onClick={onBackToMenu}>
            <ArrowLeft size={16} />
            Back to menu
          </Button>
        </motion.div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_420px]">
          <form onSubmit={handleSubmit} className="space-y-6">
            <motion.section className="panel-surface p-6 sm:p-8" initial={reduceMotion ? false : { opacity: 0, y: 22 }} animate={reduceMotion ? {} : { opacity: 1, y: 0, transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] } }}>
              <div className="flex items-start gap-3">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                  <MapPin size={20} />
                </div>
                <div>
                  <h2 className="text-2xl font-semibold text-ink dark:text-white">Delivery details</h2>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-300">Use the address where you want the order handed off.</p>
                </div>
              </div>
              {hasSavedAddress ? (
                <div className="mt-5 rounded-[22px] border border-emerald-200 bg-emerald-50/90 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200">
                  Default address loaded for checkout.
                </div>
              ) : null}
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <Input label="Street" value={form.street} error={errors.street} onChange={(event) => updateField('street', event.target.value)} autoComplete="street-address" className="sm:col-span-2" />
                <Input label="City" value={form.city} error={errors.city} onChange={(event) => updateField('city', event.target.value)} autoComplete="address-level2" />
                <Input label="Zip code" value={form.zipCode} error={errors.zipCode} onChange={(event) => updateField('zipCode', event.target.value)} autoComplete="postal-code" />
                <Input label="Phone" type="tel" value={form.phone} error={errors.phone} onChange={(event) => updateField('phone', event.target.value)} autoComplete="tel" className="sm:col-span-2" />
              </div>
            </motion.section>

            <motion.section className="panel-surface p-6 sm:p-8" initial={reduceMotion ? false : { opacity: 0, y: 22 }} animate={reduceMotion ? {} : { opacity: 1, y: 0, transition: { delay: 0.06, duration: 0.28, ease: [0.22, 1, 0.36, 1] } }}>
              <div className="flex items-start gap-3">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-50 text-accent-600 dark:bg-blue-500/15 dark:text-blue-300">
                  <CreditCard size={20} />
                </div>
                <div>
                  <h2 className="text-2xl font-semibold text-ink dark:text-white">Payment method</h2>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-300">Matches the backend options already supported by this project.</p>
                </div>
              </div>
              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                {[
                  { value: 'card', label: 'Card' },
                  { value: 'cash', label: 'Cash' },
                  { value: 'wallet', label: 'Wallet' }
                ].map((option) => (
                  <motion.button
                    key={option.value}
                    type="button"
                    whileHover={reduceMotion ? undefined : { y: -3 }}
                    whileTap={reduceMotion ? undefined : { scale: 0.98 }}
                    onClick={() => updateField('paymentMethod', option.value)}
                    className={[
                      'min-h-16 rounded-[22px] border px-4 py-4 text-left transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/20',
                      form.paymentMethod === option.value
                        ? 'border-brand-500 bg-brand-50 text-ink shadow-card dark:bg-brand-500/10 dark:text-white'
                        : 'border-slate-200 bg-white/80 text-slate-600 hover:border-brand-200 hover:text-ink dark:border-slate-700 dark:bg-slate-950/55 dark:text-slate-300 dark:hover:text-white'
                    ].join(' ')}
                  >
                    <div className="flex items-center gap-2 text-sm font-semibold">
                      <Wallet size={16} />
                      {option.label}
                    </div>
                  </motion.button>
                ))}
              </div>

              <label className="mt-6 block space-y-2">
                <span className="text-sm font-medium text-slate-700 dark:text-slate-200">Notes</span>
                <textarea
                  rows={5}
                  value={form.notes}
                  onChange={(event) => updateField('notes', event.target.value)}
                  className="input-surface"
                  placeholder="Door code, landmark, or handoff note"
                />
              </label>
            </motion.section>
          </form>

          <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
            <motion.section className="rounded-[32px] bg-slate-950 p-6 text-white shadow-panel sm:p-8" initial={reduceMotion ? false : { opacity: 0, y: 22, scale: 0.985 }} animate={reduceMotion ? {} : { opacity: 1, y: 0, scale: 1, transition: { delay: 0.08, duration: 0.3, ease: [0.22, 1, 0.36, 1] } }}>
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-brand-300">Order summary</p>
              <h2 className="mt-3 font-display text-4xl">{itemCount} item{itemCount === 1 ? '' : 's'} in play</h2>
              <motion.div className="mt-6 space-y-4" variants={reduceMotion ? undefined : listContainer} initial={reduceMotion ? false : 'hidden'} animate={reduceMotion ? {} : 'visible'}>
                {cart.length ? cart.map((item) => (
                  <motion.div key={item.menuItem} variants={reduceMotion ? undefined : listItem} className="flex items-center gap-3 rounded-[22px] border border-white/10 p-3">
                    <img src={item.image} alt={item.name} className="h-16 w-16 rounded-2xl object-cover" />
                    <div className="flex-1">
                      <p className="font-semibold">{item.name}</p>
                      <p className="text-sm text-slate-400">Qty {item.quantity}</p>
                    </div>
                    <strong>{money(item.price * item.quantity)}</strong>
                  </motion.div>
                )) : <p className="text-sm text-slate-300">Your cart is empty.</p>}
              </motion.div>
              {errors.cart ? <p className="mt-4 text-sm text-red-300">{errors.cart}</p> : null}
            </motion.section>

            <motion.section className="panel-surface p-6 sm:p-8" initial={reduceMotion ? false : { opacity: 0, y: 22 }} animate={reduceMotion ? {} : { opacity: 1, y: 0, transition: { delay: 0.12, duration: 0.28, ease: [0.22, 1, 0.36, 1] } }}>
              <div className="space-y-3 text-sm text-slate-500 dark:text-slate-300">
                <div className="flex items-center justify-between"><span>Subtotal</span><span>{money(totals.subtotal)}</span></div>
                <div className="flex items-center justify-between"><span>Tax ({Math.round((pricing.taxRate || 0) * 100)}%)</span><span>{money(totals.tax)}</span></div>
                <div className="flex items-center justify-between"><span>Delivery fee</span><span>{money(totals.deliveryFee)}</span></div>
                <div className="flex items-center justify-between border-t border-slate-200 pt-3 text-lg font-semibold text-ink dark:border-slate-700 dark:text-white"><span>Total</span><span>{money(totals.total)}</span></div>
              </div>
              <Button type="submit" onClick={handleSubmit} loading={loading} className="mt-6 w-full">
                Place order
              </Button>
            </motion.section>
          </aside>
        </div>
      </div>
    </main>
  );
}
