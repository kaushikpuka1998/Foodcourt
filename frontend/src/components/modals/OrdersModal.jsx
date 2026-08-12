import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { money, orderStatusLabel, shortOrderId } from '../../lib/format';

export function OrdersModal({ open, onClose, loading, orders, error, onCancelOrder, onOpenReview, onLogout }) {
  return (
    <Modal open={open} onClose={onClose} title="Your orders" description="Track recent orders, reopen the story, and review delivered dishes." size="lg">
      <div className="mb-6 flex items-center justify-end">
        <Button variant="ghost" onClick={onLogout}>Sign out</Button>
      </div>

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="rounded-[28px] border border-white/70 bg-white/70 p-6 shadow-float">
              <div className="h-6 w-40 animate-pulse rounded-full bg-slate-200/70" />
              <div className="mt-4 h-4 w-full animate-pulse rounded-full bg-slate-200/70" />
              <div className="mt-3 h-4 w-2/3 animate-pulse rounded-full bg-slate-200/70" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="rounded-[28px] border border-red-200 bg-red-50 p-8 text-center text-red-700">
          <h3 className="text-xl font-semibold">Could not load your orders</h3>
          <p className="mt-2 text-sm">{error}</p>
        </div>
      ) : orders.length ? (
        <div className="space-y-4">
          {orders.map((order) => (
            <article key={order._id} className="rounded-[28px] border border-white/70 bg-white/80 p-6 shadow-float">
              <div className="flex flex-col gap-4 border-b border-slate-200/70 pb-5 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h3 className="text-2xl font-semibold text-ink">Order #{shortOrderId(order._id)}</h3>
                  <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-slate-500">
                    <span>{new Date(order.createdAt).toLocaleString()}</span>
                    <span>{order.items.length} item{order.items.length > 1 ? 's' : ''}</span>
                    <span>Total {money(order.total)}</span>
                  </div>
                </div>
                <span className="inline-flex rounded-full bg-brand-50 px-4 py-2 text-sm font-semibold capitalize text-brand-600">{orderStatusLabel(order.status)}</span>
              </div>

              <div className="space-y-3 py-5">
                {order.items.map((item, index) => {
                  const menuItemId = item.menuItem?._id || item.menuItem;
                  return (
                    <div key={`${order._id}-${menuItemId || index}`} className="flex flex-col gap-3 rounded-[22px] bg-[#fffaf5] p-4 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <div className="text-lg font-semibold text-ink">{item.name}</div>
                        <div className="mt-1 text-sm text-slate-500">{item.quantity} × {money(item.price)}</div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="text-sm font-semibold text-ink">{money(item.price * item.quantity)}</div>
                        {item.canReview ? (
                          <Button variant="outline" onClick={() => onOpenReview(order._id, menuItemId, item.name)}>Leave review</Button>
                        ) : null}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-col gap-4 border-t border-slate-200/70 pt-5 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-slate-500">
                  Deliver to {order.deliveryAddress.street}, {order.deliveryAddress.city}
                </p>
                <div className="flex flex-col items-start gap-2 sm:items-end">
                  {order.canCancel ? <Button variant="danger" onClick={() => onCancelOrder(order._id)}>Cancel order</Button> : null}
                  {!order.canCancel && order.cancelMessage ? <p className="text-sm text-slate-500">{order.cancelMessage}</p> : null}
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-[28px] border border-dashed border-slate-300 bg-white/70 p-10 text-center">
          <h3 className="text-2xl font-semibold text-ink">No orders yet</h3>
          <p className="mt-2 text-slate-500">Place your first order and it will appear here with live status.</p>
        </div>
      )}
    </Modal>
  );
}
