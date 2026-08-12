import { CheckCircle2 } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';

export function SuccessModal({ open, orderId, onClose, onOpenOrders }) {
  return (
    <Modal open={open} onClose={onClose} title="Order placed" description="The kitchen has your ticket and your delivery flow is live." size="sm">
      <div className="text-center">
        <div className="mx-auto mb-5 inline-flex h-20 w-20 items-center justify-center rounded-full bg-brand-50 text-brand-500">
          <CheckCircle2 size={40} />
        </div>
        <p className="text-sm uppercase tracking-[0.24em] text-slate-400">Order number</p>
        <p className="mt-2 font-display text-4xl text-ink">#{orderId}</p>
        <p className="mt-4 text-slate-500">You can keep browsing or jump straight into your order history.</p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Button onClick={onOpenOrders}>View orders</Button>
          <Button variant="secondary" onClick={onClose}>Continue browsing</Button>
        </div>
      </div>
    </Modal>
  );
}
