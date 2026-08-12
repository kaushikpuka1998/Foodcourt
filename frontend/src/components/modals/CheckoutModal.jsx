import { useEffect, useState } from 'react';
import { Modal } from '../ui/Modal';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { money } from '../../lib/format';

export function CheckoutModal({ open, onClose, totals, pricing, user, onSubmit }) {
  const [form, setForm] = useState({
    street: '',
    city: '',
    zipCode: '',
    phone: user?.phone || '',
    notes: '',
    paymentMethod: 'card'
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      setForm((current) => ({ ...current, phone: user?.phone || current.phone || '' }));
      setErrors({});
    }
  }, [open, user]);

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: '' }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};

    if (form.street.trim().length < 4) nextErrors.street = 'Street address is required';
    if (form.city.trim().length < 2) nextErrors.city = 'City is required';
    if (form.zipCode.trim().length < 3) nextErrors.zipCode = 'ZIP code is required';
    if (form.phone.trim().length < 7) nextErrors.phone = 'Phone number is required';
    if (form.notes.trim().length > 300) nextErrors.notes = 'Notes must be 300 characters or fewer';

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
      onClose();
      setForm({ street: '', city: '', zipCode: '', phone: user?.phone || '', notes: '', paymentMethod: 'card' });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Checkout" description="One clean step to confirm your delivery details and place the order." size="lg">
      <form className="grid gap-8 lg:grid-cols-[1fr_340px]" onSubmit={handleSubmit}>
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Input label="Street address" value={form.street} error={errors.street} onChange={(event) => updateField('street', event.target.value)} autoComplete="street-address" />
            </div>
            <Input label="City" value={form.city} error={errors.city} onChange={(event) => updateField('city', event.target.value)} autoComplete="address-level2" />
            <Input label="ZIP code" value={form.zipCode} error={errors.zipCode} onChange={(event) => updateField('zipCode', event.target.value)} autoComplete="postal-code" />
            <div className="sm:col-span-2">
              <Input label="Phone" type="tel" value={form.phone} error={errors.phone} onChange={(event) => updateField('phone', event.target.value)} autoComplete="tel" />
            </div>
          </div>

          <fieldset className="space-y-3">
            <legend className="text-sm font-medium text-slate-700">Payment method</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                { value: 'card', label: 'Card on delivery' },
                { value: 'cash', label: 'Cash on delivery' }
              ].map((option) => (
                <label key={option.value} className={`flex min-h-12 cursor-pointer items-center justify-between rounded-2xl border px-4 py-3 text-sm font-medium transition ${form.paymentMethod === option.value ? 'border-ink bg-ink text-white' : 'border-slate-200 bg-white/80 text-slate-600'}`}>
                  <span>{option.label}</span>
                  <input type="radio" name="paymentMethod" value={option.value} checked={form.paymentMethod === option.value} onChange={(event) => updateField('paymentMethod', event.target.value)} className="sr-only" />
                </label>
              ))}
            </div>
          </fieldset>

          <label className="block space-y-2">
            <span className="text-sm font-medium text-slate-700">Delivery notes</span>
            <textarea
              value={form.notes}
              onChange={(event) => updateField('notes', event.target.value)}
              rows={5}
              className={`w-full rounded-2xl border bg-white/80 px-4 py-3 text-base text-ink outline-none transition placeholder:text-slate-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15 ${errors.notes ? 'border-red-400' : 'border-slate-200'}`}
              placeholder="Apartment, gate code, or any handoff detail"
            />
            {errors.notes ? <p className="text-sm text-red-600" role="alert">{errors.notes}</p> : <p className="text-sm text-slate-500">Optional. Keep it short so the kitchen and rider can act on it fast.</p>}
          </label>
        </div>

        <aside className="rounded-[28px] border border-white/70 bg-white/80 p-5 shadow-float">
          <h3 className="font-display text-2xl text-ink">Order summary</h3>
          <div className="mt-5 space-y-3 text-sm text-slate-500">
            <div className="flex items-center justify-between"><span>Subtotal</span><span>{money(totals.subtotal)}</span></div>
            <div className="flex items-center justify-between"><span>Tax ({Math.round((pricing.taxRate || 0) * 100)}%)</span><span>{money(totals.tax)}</span></div>
            <div className="flex items-center justify-between"><span>Delivery fee</span><span>{money(totals.deliveryFee)}</span></div>
            <div className="flex items-center justify-between border-t border-slate-200 pt-3 text-base font-semibold text-ink"><span>Total</span><span>{money(totals.total)}</span></div>
          </div>
          <Button type="submit" loading={loading} className="mt-6 w-full">Place order</Button>
        </aside>
      </form>
    </Modal>
  );
}
