import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'framer-motion';
import { MapPin, Package, PencilLine, Star, UserRound } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useProfile } from '../hooks/useProfile';
import { money, orderStatusLabel, shortOrderId } from '../lib/format';
import { listContainer, listItem, statCardMotion, tabMotion } from '../lib/motion';

const tabs = [
  { key: 'orders', label: 'Orders', icon: Package },
  { key: 'profile', label: 'Profile', icon: UserRound },
  { key: 'addresses', label: 'Addresses', icon: MapPin },
  { key: 'reviews', label: 'Reviews', icon: Star }
];

export function CustomerDashboard({ user, orders, loading, error, pricing, onLoadOrders, onCancelOrder, onOpenReview, onLogout }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const currentTab = tabs.find((tab) => tab.key === searchParams.get('tab'))?.key || 'orders';
  const { profile, loading: profileLoading, error: profileError, loadProfile, updateProfile, addAddress, deleteAddress } = useProfile();
  const reduceMotion = useReducedMotion();

  const [profileForm, setProfileForm] = useState({ name: '', phone: '' });
  const [addressForm, setAddressForm] = useState({ label: '', street: '', city: '', zipCode: '', isDefault: true });
  const [profileSaving, setProfileSaving] = useState(false);
  const [addressSaving, setAddressSaving] = useState(false);
  const [profileMessage, setProfileMessage] = useState('');
  const [addressMessage, setAddressMessage] = useState('');

  useEffect(() => {
    onLoadOrders().catch(() => {});
    loadProfile().catch(() => {});
  }, [onLoadOrders, loadProfile]);

  useEffect(() => {
    if (profile) {
      setProfileForm({ name: profile.name || '', phone: profile.phone || '' });
    }
  }, [profile]);

  const deliveredItems = useMemo(() => orders
    .filter((order) => order.status === 'delivered')
    .flatMap((order) => order.items.map((item) => ({
      orderId: order._id,
      orderLabel: shortOrderId(order._id),
      name: item.menuItem?.name || 'Dish',
      canReview: item.canReview
    }))), [orders]);

  const orderStats = useMemo(() => ({
    orders: orders.length,
    active: orders.filter((order) => ['pending', 'confirmed', 'preparing', 'out_for_delivery'].includes(order.status)).length,
    delivered: orders.filter((order) => order.status === 'delivered').length,
    spend: money(orders.reduce((sum, order) => sum + Number(order.total || 0), 0))
  }), [orders]);

  async function handleProfileSubmit(event) {
    event.preventDefault();
    setProfileSaving(true);
    setProfileMessage('');
    try {
      await updateProfile({
        name: profileForm.name.trim(),
        phone: profileForm.phone.trim()
      });
      setProfileMessage('Profile saved');
    } finally {
      setProfileSaving(false);
    }
  }

  async function handleAddressSubmit(event) {
    event.preventDefault();
    setAddressSaving(true);
    setAddressMessage('');
    try {
      await addAddress({
        label: addressForm.label.trim(),
        street: addressForm.street.trim(),
        city: addressForm.city.trim(),
        zipCode: addressForm.zipCode.trim(),
        isDefault: Boolean(addressForm.isDefault)
      });
      setAddressForm({ label: '', street: '', city: '', zipCode: '', isDefault: false });
      setAddressMessage('Address added');
    } finally {
      setAddressSaving(false);
    }
  }

  function setTab(nextTab) {
    setSearchParams({ tab: nextTab });
  }

  return (
    <main className="px-4 pb-20 pt-8 sm:px-6 lg:px-8 lg:pt-10">
      <div className="mx-auto max-w-7xl">
        <section className="rounded-[36px] bg-slate-950 p-8 text-white shadow-panel md:p-10">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-brand-300">Customer dashboard</p>
              <h1 className="mt-3 font-display text-5xl leading-[0.95] sm:text-6xl">Welcome back, {user?.name?.split(' ')[0] || 'guest'}.</h1>
              <p className="mt-4 max-w-2xl text-lg leading-8 text-slate-300">Track orders, save delivery details, and review delivered dishes from one calm control panel.</p>
            </div>
            <Button variant="secondary" onClick={onLogout}>Sign out</Button>
          </div>
        </section>

        <motion.section
          className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
          variants={reduceMotion ? undefined : listContainer}
          initial={reduceMotion ? false : 'hidden'}
          animate={reduceMotion ? {} : 'visible'}
        >
          <motion.div variants={reduceMotion ? undefined : statCardMotion} className="panel-soft rounded-[28px] p-5">
            <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Orders</p>
            <p className="mt-2 text-3xl font-semibold text-ink dark:text-white">{orderStats.orders}</p>
          </motion.div>
          <motion.div variants={reduceMotion ? undefined : statCardMotion} className="panel-soft rounded-[28px] p-5">
            <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Active</p>
            <p className="mt-2 text-3xl font-semibold text-ink dark:text-white">{orderStats.active}</p>
          </motion.div>
          <motion.div variants={reduceMotion ? undefined : statCardMotion} className="panel-soft rounded-[28px] p-5">
            <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Delivered</p>
            <p className="mt-2 text-3xl font-semibold text-ink dark:text-white">{orderStats.delivered}</p>
          </motion.div>
          <motion.div variants={reduceMotion ? undefined : statCardMotion} className="panel-soft rounded-[28px] p-5">
            <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Spend</p>
            <p className="mt-2 text-3xl font-semibold text-ink dark:text-white">{orderStats.spend}</p>
          </motion.div>
        </motion.section>

        <div className="mt-8 grid gap-6 lg:grid-cols-[260px_1fr]">
          <aside className="panel-surface p-4">
            <LayoutGroup>
              <div className="grid gap-2">
                {tabs.map(({ key, label, icon: Icon }) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setTab(key)}
                    className={[
                      'relative flex min-h-12 items-center gap-3 overflow-hidden rounded-[22px] px-4 py-3 text-left text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/20',
                      currentTab === key ? 'text-slate-950 shadow-card dark:text-slate-950' : 'text-slate-600 hover:bg-slate-900/5 hover:text-ink dark:text-slate-200 dark:hover:bg-white/10 dark:hover:text-white'
                    ].join(' ')}
                  >
                    {currentTab === key ? <motion.span layoutId="dashboard-tab-pill" className="absolute inset-0 rounded-[22px] bg-white dark:bg-white/92" transition={reduceMotion ? { duration: 0 } : { type: 'spring', bounce: 0.22, duration: 0.46 }} /> : null}
                    <span className="relative z-10 flex items-center gap-3"><Icon size={17} />{label}</span>
                  </button>
                ))}
              </div>
            </LayoutGroup>
          </aside>

          <section className="space-y-6">
            <AnimatePresence mode="wait">
              {currentTab === 'orders' ? (
                <motion.div key="orders" {...tabMotion} className="space-y-4">
                  {loading ? <div className="panel-surface p-8 text-slate-500 dark:text-slate-300">Loading orders…</div> : null}
                  {!loading && error ? <div className="panel-surface p-8 text-red-600 dark:text-red-300">{error}</div> : null}
                  {!loading && !error && !orders.length ? <div className="panel-surface p-8 text-slate-500 dark:text-slate-300">No orders yet. Place one from the menu to start your history.</div> : null}
                  {!loading && !error && (
                    <motion.div className="space-y-4" variants={reduceMotion ? undefined : listContainer} initial={reduceMotion ? false : 'hidden'} animate={reduceMotion ? {} : 'visible'}>
                      {orders.map((order) => (
                        <motion.article key={order._id} variants={reduceMotion ? undefined : listItem} className="panel-surface p-6" layout>
                          <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                            <div>
                              <div className="flex flex-wrap items-center gap-3">
                                <h2 className="text-2xl font-semibold text-ink dark:text-white">Order #{shortOrderId(order._id)}</h2>
                                <span className={`status-pill status-${order.status}`}>{orderStatusLabel(order.status)}</span>
                              </div>
                              <p className="mt-2 text-sm text-slate-500 dark:text-slate-300">{new Date(order.createdAt).toLocaleString()}</p>
                              <p className="mt-3 text-sm text-slate-500 dark:text-slate-300">{order.items.length} dishes · ${Number(order.total || 0).toFixed(2)}</p>
                            </div>
                            {order.canCancel ? <Button variant="danger" onClick={() => onCancelOrder(order._id)}>Cancel order</Button> : null}
                          </div>
                          {!order.canCancel && order.cancelMessage ? <p className="mt-3 text-sm text-slate-500 dark:text-slate-300">{order.cancelMessage}</p> : null}
                          <motion.div className="mt-5 grid gap-3" variants={reduceMotion ? undefined : listContainer} initial={reduceMotion ? false : 'hidden'} animate={reduceMotion ? {} : 'visible'}>
                            {order.items.map((item, index) => (
                              <motion.div key={`${order._id}-${index}`} variants={reduceMotion ? undefined : listItem} className="flex flex-col gap-3 rounded-[22px] border border-slate-200 bg-white/70 p-4 dark:border-slate-700 dark:bg-slate-900/40 sm:flex-row sm:items-center sm:justify-between">
                                <div>
                                  <p className="font-semibold text-ink dark:text-white">{item.menuItem?.name || 'Dish'}</p>
                                  <p className="text-sm text-slate-500 dark:text-slate-300">Qty {item.quantity} · ${Number(item.price || 0).toFixed(2)}</p>
                                </div>
                                {item.canReview ? (
                                  <Button variant="secondary" onClick={() => onOpenReview(order._id, item.menuItem?._id || item.menuItem, item.menuItem?.name || 'Dish')}>
                                    Review dish
                                  </Button>
                                ) : null}
                              </motion.div>
                            ))}
                          </motion.div>
                        </motion.article>
                      ))}
                    </motion.div>
                  )}
                </motion.div>
              ) : null}

              {currentTab === 'profile' ? (
                <motion.div key="profile" {...tabMotion} className="panel-surface p-6 sm:p-8">
                  <div className="flex items-center gap-3">
                    <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                      <PencilLine size={18} />
                    </div>
                    <div>
                      <h2 className="text-2xl font-semibold text-ink dark:text-white">Profile</h2>
                      <p className="text-sm text-slate-500 dark:text-slate-300">Keep your name and phone ready for faster ordering.</p>
                    </div>
                  </div>
                  <form className="mt-6 grid gap-4 sm:grid-cols-2" onSubmit={handleProfileSubmit}>
                    <Input label="Full name" value={profileForm.name} onChange={(event) => setProfileForm((current) => ({ ...current, name: event.target.value }))} className="sm:col-span-2" />
                    <Input label="Email" value={profile?.email || user?.email || ''} disabled className="sm:col-span-2 opacity-70" />
                    <Input label="Phone" type="tel" value={profileForm.phone} onChange={(event) => setProfileForm((current) => ({ ...current, phone: event.target.value }))} className="sm:col-span-2" />
                    <div className="sm:col-span-2 flex flex-wrap items-center gap-3">
                      <Button type="submit" loading={profileSaving}>Save changes</Button>
                      {profileLoading ? <p className="text-sm text-slate-500 dark:text-slate-300">Loading profile…</p> : null}
                      {profileError ? <p className="text-sm text-red-600 dark:text-red-300">{profileError}</p> : null}
                      {profileMessage ? <p className="text-sm text-emerald-600 dark:text-emerald-300">{profileMessage}</p> : null}
                    </div>
                  </form>
                </motion.div>
              ) : null}

              {currentTab === 'addresses' ? (
                <motion.div key="addresses" {...tabMotion} className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
                  <div className="panel-surface p-6 sm:p-8">
                    <h2 className="text-2xl font-semibold text-ink dark:text-white">Saved addresses</h2>
                    <motion.div className="mt-6 space-y-3" variants={reduceMotion ? undefined : listContainer} initial={reduceMotion ? false : 'hidden'} animate={reduceMotion ? {} : 'visible'}>
                      {profile?.addresses?.length ? profile.addresses.map((address, index) => (
                        <motion.article key={`${address.street}-${index}`} variants={reduceMotion ? undefined : listItem} className="rounded-[24px] border border-slate-200 bg-white/80 p-5 shadow-card dark:border-slate-600/80 dark:bg-slate-800/80" layout>
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              <div className="flex items-center gap-2">
                                <p className="font-semibold text-ink dark:text-white">{address.label}</p>
                                {address.isDefault ? <span className="status-pill status-delivered">Default</span> : null}
                              </div>
                              <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-100">{address.street}<br />{address.city}, {address.zipCode}</p>
                            </div>
                            <Button variant="ghost" onClick={() => deleteAddress(index)}>Remove</Button>
                          </div>
                        </motion.article>
                      )) : <p className="text-sm text-slate-500 dark:text-slate-300">No saved addresses yet.</p>}
                    </motion.div>
                  </div>
                  <form className="panel-surface p-6 sm:p-8" onSubmit={handleAddressSubmit}>
                    <h2 className="text-2xl font-semibold text-ink dark:text-white">Add address</h2>
                    <div className="mt-6 grid gap-4">
                      <Input label="Label" value={addressForm.label} onChange={(event) => setAddressForm((current) => ({ ...current, label: event.target.value }))} hint="Home, work, studio" />
                      <Input label="Street" value={addressForm.street} onChange={(event) => setAddressForm((current) => ({ ...current, street: event.target.value }))} />
                      <div className="grid gap-4 sm:grid-cols-2">
                        <Input label="City" value={addressForm.city} onChange={(event) => setAddressForm((current) => ({ ...current, city: event.target.value }))} />
                        <Input label="Zip code" value={addressForm.zipCode} onChange={(event) => setAddressForm((current) => ({ ...current, zipCode: event.target.value }))} />
                      </div>
                      <label className="flex items-center gap-3 rounded-[18px] border border-slate-200 bg-white/80 px-4 py-3 text-sm text-slate-700 shadow-card dark:border-slate-600/80 dark:bg-slate-800/80 dark:text-slate-100">
                        <input type="checkbox" checked={addressForm.isDefault} onChange={(event) => setAddressForm((current) => ({ ...current, isDefault: event.target.checked }))} />
                        Set as default address
                      </label>
                      <div className="flex flex-wrap items-center gap-3">
                        <Button type="submit" loading={addressSaving}>Save address</Button>
                        {addressMessage ? <p className="text-sm text-emerald-600 dark:text-emerald-300">{addressMessage}</p> : null}
                      </div>
                    </div>
                  </form>
                </motion.div>
              ) : null}

              {currentTab === 'reviews' ? (
                <motion.div key="reviews" {...tabMotion} className="panel-surface p-6 sm:p-8">
                  <h2 className="text-2xl font-semibold text-ink dark:text-white">Review-ready dishes</h2>
                  <p className="mt-2 text-sm text-slate-500 dark:text-slate-300">Only delivered items can be reviewed, matching the backend rules.</p>
                  <motion.div className="mt-6 grid gap-3" variants={reduceMotion ? undefined : listContainer} initial={reduceMotion ? false : 'hidden'} animate={reduceMotion ? {} : 'visible'}>
                    {deliveredItems.length ? deliveredItems.map((item, index) => (
                      <motion.div key={`${item.orderId}-${index}`} variants={reduceMotion ? undefined : listItem} className="flex flex-col gap-3 rounded-[22px] border border-slate-200 bg-white/70 p-4 dark:border-slate-700 dark:bg-slate-900/40 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <p className="font-semibold text-ink dark:text-white">{item.name}</p>
                          <p className="text-sm text-slate-500 dark:text-slate-300">Order #{item.orderLabel}</p>
                        </div>
                        {item.canReview ? <Button variant="secondary" onClick={() => {
                          const order = orders.find((entry) => entry._id === item.orderId);
                          const menuItem = order?.items.find((entry) => (entry.menuItem?._id || entry.menuItem) && (entry.menuItem?.name || 'Dish') === item.name);
                          onOpenReview(item.orderId, menuItem?.menuItem?._id || menuItem?.menuItem, item.name);
                        }}>Leave review</Button> : <span className="status-pill status-confirmed">Reviewed</span>}
                      </motion.div>
                    )) : <p className="text-sm text-slate-500 dark:text-slate-300">Delivered dishes will appear here when they are ready for feedback.</p>}
                  </motion.div>
                  <motion.div className="mt-8 grid gap-4 sm:grid-cols-3" variants={reduceMotion ? undefined : listContainer} initial={reduceMotion ? false : 'hidden'} animate={reduceMotion ? {} : 'visible'}>
                    <motion.div variants={reduceMotion ? undefined : statCardMotion} className="panel-soft rounded-[24px] p-4">
                      <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Orders</p>
                      <p className="mt-2 text-3xl font-semibold text-ink dark:text-white">{orders.length}</p>
                    </motion.div>
                    <motion.div variants={reduceMotion ? undefined : statCardMotion} className="panel-soft rounded-[24px] p-4">
                      <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Delivered</p>
                      <p className="mt-2 text-3xl font-semibold text-ink dark:text-white">{orders.filter((order) => order.status === 'delivered').length}</p>
                    </motion.div>
                    <motion.div variants={reduceMotion ? undefined : statCardMotion} className="panel-soft rounded-[24px] p-4">
                      <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Spend</p>
                      <p className="mt-2 text-3xl font-semibold text-ink dark:text-white">{money(orders.reduce((sum, order) => sum + Number(order.total || 0), 0))}</p>
                    </motion.div>
                  </motion.div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </section>
        </div>
      </div>
    </main>
  );
}
