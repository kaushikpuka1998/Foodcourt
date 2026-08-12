import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Minus, Plus, ShoppingBag, X } from 'lucide-react';
import { drawerMotion, listContainer, listItem } from '../../lib/motion';
import { money } from '../../lib/format';
import { Button } from '../ui/Button';

export function CartSidebar({ open, onClose, cart, totals, pricing, onUpdateQuantity, onRemoveItem, onCheckout }) {
  const reduceMotion = useReducedMotion();

  return (
    <AnimatePresence>
      {open ? (
        <>
          <motion.button
            type="button"
            aria-label="Close cart"
            className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.15 } }}
            onClick={onClose}
          />
          <motion.aside
            className="fixed right-0 top-0 z-50 flex h-dvh w-full max-w-xl flex-col border-l border-white/60 bg-[#fffaf5] shadow-[0_20px_80px_rgba(15,23,42,0.28)] dark:border-slate-800 dark:bg-slate-950"
            initial={reduceMotion ? false : drawerMotion.hidden}
            animate={reduceMotion ? {} : drawerMotion.visible}
            exit={reduceMotion ? {} : drawerMotion.exit}
          >
            <div className="flex items-center justify-between border-b border-slate-200/70 px-5 py-5 dark:border-slate-800 sm:px-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">Cart</p>
                <h2 className="font-display text-3xl text-ink dark:text-white">Ready for checkout</h2>
              </div>
              <motion.button
                type="button"
                whileHover={reduceMotion ? undefined : { rotate: 90, scale: 1.04 }}
                whileTap={reduceMotion ? undefined : { scale: 0.96 }}
                onClick={onClose}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition hover:text-ink focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/25 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                aria-label="Close cart"
              >
                <X size={18} />
              </motion.button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
              {cart.length ? (
                <motion.div
                  className="space-y-4"
                  variants={reduceMotion ? undefined : listContainer}
                  initial={reduceMotion ? false : 'hidden'}
                  animate={reduceMotion ? {} : 'visible'}
                >
                  {cart.map((item) => (
                    <motion.article key={item.menuItem} variants={reduceMotion ? undefined : listItem} layout className="flex gap-4 rounded-[24px] border border-white/70 bg-white/80 p-3 shadow-float dark:border-slate-800 dark:bg-slate-900/60">
                      <img src={item.image} alt={item.name} className="h-24 w-24 rounded-[18px] object-cover" />
                      <div className="flex flex-1 flex-col justify-between gap-3">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h3 className="text-lg font-semibold text-ink dark:text-white">{item.name}</h3>
                            <p className="text-sm text-slate-500 dark:text-slate-300">{money(item.price)} each</p>
                          </div>
                          <button type="button" onClick={() => onRemoveItem(item.menuItem)} className="text-sm font-medium text-slate-400 transition hover:text-red-600 dark:hover:text-red-300">
                            Remove
                          </button>
                        </div>
                        <div className="flex items-center justify-between gap-4">
                          <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-[#fffaf5] p-1 dark:border-slate-700 dark:bg-slate-950">
                            <motion.button type="button" whileTap={reduceMotion ? undefined : { scale: 0.92 }} onClick={() => onUpdateQuantity(item.menuItem, -1)} className="inline-flex h-9 w-9 items-center justify-center rounded-full text-slate-600 transition hover:bg-slate-100 hover:text-ink dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white" aria-label={`Decrease ${item.name}`}>
                              <Minus size={16} />
                            </motion.button>
                            <motion.span key={`${item.menuItem}-${item.quantity}`} initial={reduceMotion ? false : { y: 6, opacity: 0.55 }} animate={reduceMotion ? {} : { y: 0, opacity: 1 }} className="min-w-7 text-center text-sm font-semibold text-ink dark:text-white">
                              {item.quantity}
                            </motion.span>
                            <motion.button type="button" whileTap={reduceMotion ? undefined : { scale: 0.92 }} onClick={() => onUpdateQuantity(item.menuItem, 1)} className="inline-flex h-9 w-9 items-center justify-center rounded-full text-slate-600 transition hover:bg-slate-100 hover:text-ink dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white" aria-label={`Increase ${item.name}`}>
                              <Plus size={16} />
                            </motion.button>
                          </div>
                          <motion.strong key={`${item.menuItem}-${item.quantity}-price`} initial={reduceMotion ? false : { opacity: 0.6, y: 4 }} animate={reduceMotion ? {} : { opacity: 1, y: 0 }} className="text-lg text-ink dark:text-white">
                            {money(item.price * item.quantity)}
                          </motion.strong>
                        </div>
                      </div>
                    </motion.article>
                  ))}
                </motion.div>
              ) : (
                <div className="flex h-full min-h-[50dvh] flex-col items-center justify-center rounded-[28px] border border-dashed border-slate-300 bg-white/60 p-10 text-center dark:border-slate-700 dark:bg-slate-900/45">
                  <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                    <ShoppingBag size={28} />
                  </div>
                  <h3 className="text-2xl font-semibold text-ink dark:text-white">Your cart is empty</h3>
                  <p className="mt-2 max-w-sm text-slate-500 dark:text-slate-300">Add a few dishes and the totals will update here instantly.</p>
                </div>
              )}
            </div>

            <div className="border-t border-slate-200/70 bg-white/70 px-5 py-5 dark:border-slate-800 dark:bg-slate-950/80 sm:px-6">
              <div className="space-y-3 rounded-[28px] border border-white/70 bg-[#fffaf5] p-5 shadow-float dark:border-slate-800 dark:bg-slate-900/70">
                <div className="flex items-center justify-between text-sm text-slate-500 dark:text-slate-300"><span>Subtotal</span><span>{money(totals.subtotal)}</span></div>
                <div className="flex items-center justify-between text-sm text-slate-500 dark:text-slate-300"><span>Tax ({Math.round((pricing.taxRate || 0) * 100)}%)</span><span>{money(totals.tax)}</span></div>
                <div className="flex items-center justify-between text-sm text-slate-500 dark:text-slate-300"><span>Delivery</span><span>{money(totals.deliveryFee)}</span></div>
                <motion.div key={totals.total} initial={reduceMotion ? false : { opacity: 0.7, y: 4 }} animate={reduceMotion ? {} : { opacity: 1, y: 0 }} className="flex items-center justify-between border-t border-slate-200 pt-3 text-lg font-semibold text-ink dark:border-slate-700 dark:text-white"><span>Total</span><span>{money(totals.total)}</span></motion.div>
                <Button onClick={onCheckout} disabled={!cart.length} className="w-full">Proceed to checkout</Button>
              </div>
            </div>
          </motion.aside>
        </>
      ) : null}
    </AnimatePresence>
  );
}
