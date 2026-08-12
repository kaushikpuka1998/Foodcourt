import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { BarChart3, ChefHat, Clock3, ImagePlus, PackageCheck, Pencil, Plus, Trash2 } from 'lucide-react';
import { api } from '../lib/api';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { money, orderStatusLabel, shortOrderId } from '../lib/format';
import { listContainer, listItem, statCardMotion } from '../lib/motion';

const categories = ['burgers', 'pizza', 'asian', 'mexican', 'salads', 'desserts', 'beverages', 'sides'];
const statuses = ['pending', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered'];
const toggleCards = [
  { key: 'isAvailable', label: 'Available', hint: 'Show this dish to customers right now.' },
  { key: 'featured', label: 'Featured', hint: 'Highlight this dish in chef picks.' },
  { key: 'isVegetarian', label: 'Vegetarian', hint: 'Mark this dish as meat-free.' },
  { key: 'isVegan', label: 'Vegan', hint: 'Mark this dish as plant-based.' }
];
const imageModes = [
  { value: 'url', label: 'Image URL' },
  { value: 'upload', label: 'Upload file' }
];
const spiceLabels = ['No spice', 'Mild', 'Medium', 'Hot'];

const emptyForm = {
  id: '',
  name: '',
  description: '',
  price: '',
  category: 'burgers',
  image: '',
  preparationTime: '15',
  calories: '',
  ingredients: '',
  allergens: '',
  spicyLevel: '0',
  featured: false,
  isAvailable: true,
  isVegetarian: false,
  isVegan: false
};

function getStatusOptions(order) {
  if (Array.isArray(order?.allowedNextStatuses) && order.allowedNextStatuses.length) {
    return order.allowedNextStatuses;
  }
  if (order?.status === 'cancelled') return ['cancelled'];
  return [...statuses.slice(statuses.indexOf(order?.status)).filter(Boolean), 'cancelled'];
}

function parseList(value) {
  return value.split(',').map((item) => item.trim()).filter(Boolean);
}

function toFormState(item) {
  if (!item) return { ...emptyForm };

  return {
    id: item._id,
    name: item.name || '',
    description: item.description || '',
    price: String(item.price || ''),
    category: item.category || 'burgers',
    image: item.image || '',
    preparationTime: String(item.preparationTime || 15),
    calories: item.calories === undefined ? '' : String(item.calories),
    ingredients: (item.ingredients || []).join(', '),
    allergens: (item.allergens || []).join(', '),
    spicyLevel: String(item.spicyLevel || 0),
    featured: Boolean(item.featured),
    isAvailable: Boolean(item.isAvailable),
    isVegetarian: Boolean(item.isVegetarian),
    isVegan: Boolean(item.isVegan)
  };
}

function buildPayload(editing, image) {
  return {
    name: editing.name.trim(),
    description: editing.description.trim(),
    price: Number(editing.price),
    category: editing.category,
    image,
    preparationTime: Number(editing.preparationTime),
    calories: editing.calories === '' ? undefined : Number(editing.calories),
    ingredients: parseList(editing.ingredients),
    allergens: parseList(editing.allergens),
    spicyLevel: Number(editing.spicyLevel),
    featured: editing.featured,
    isAvailable: editing.isAvailable,
    isVegetarian: editing.isVegetarian,
    isVegan: editing.isVegan
  };
}

function buildRequestBody(payload, file) {
  if (!file) return JSON.stringify(payload);

  const formData = new FormData();
  Object.entries(payload).forEach(([key, value]) => {
    if (value === undefined) return;
    formData.append(key, Array.isArray(value) ? JSON.stringify(value) : String(value));
  });
  formData.append('image', file);
  return formData;
}

function imageModeFor(item) {
  return item?.image?.startsWith('/uploads/') ? 'upload' : 'url';
}

function previewImage(image) {
  if (!image) return 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80';
  return image;
}

function ToggleCard({ checked, label, hint, onChange }) {
  return (
    <label className={[
      'flex cursor-pointer items-start gap-3 rounded-[22px] border px-4 py-4 transition',
      checked
        ? 'border-slate-950 bg-slate-950 text-white shadow-card dark:border-white dark:bg-white dark:text-slate-950'
        : 'border-slate-200 bg-white/70 text-slate-600 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900/40 dark:text-slate-200 dark:hover:border-slate-500'
    ].join(' ')}>
      <input type="checkbox" checked={checked} onChange={onChange} className="mt-1 h-4 w-4 rounded border-current" />
      <span>
        <span className="block text-sm font-semibold">{label}</span>
        <span className={['mt-1 block text-sm leading-6', checked ? 'text-white/75 dark:text-slate-700' : 'text-slate-500 dark:text-slate-300'].join(' ')}>{hint}</span>
      </span>
    </label>
  );
}

function Field({ label, hint, children }) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-medium text-slate-700 dark:text-slate-200">{label}</span>
      {children}
      {hint ? <p className="text-sm text-slate-500 dark:text-slate-400">{hint}</p> : null}
    </label>
  );
}

export function AdminDashboard({ onLogout }) {
  const [orders, setOrders] = useState([]);
  const [menu, setMenu] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState({ ...emptyForm });
  const [message, setMessage] = useState('');
  const [imageMode, setImageMode] = useState('url');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const fileInputRef = useRef(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => () => {
    if (imagePreview.startsWith('blob:')) URL.revokeObjectURL(imagePreview);
  }, [imagePreview]);

  async function loadData() {
    setLoading(true);
    setError('');
    try {
      const [orderData, menuData] = await Promise.all([
        api('/orders'),
        api('/menu')
      ]);
      setOrders(orderData);
      setMenu(menuData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const stats = useMemo(() => ({
    revenue: orders.filter((order) => order.status !== 'cancelled').reduce((sum, order) => sum + Number(order.total || 0), 0),
    pending: orders.filter((order) => ['pending', 'confirmed', 'preparing'].includes(order.status)).length,
    delivered: orders.filter((order) => order.status === 'delivered').length,
    featured: menu.filter((item) => item.featured).length
  }), [orders, menu]);

  const formPreview = imageMode === 'upload'
    ? (imagePreview || (editing.image.startsWith('/uploads/') ? editing.image : ''))
    : editing.image.trim();

  async function updateOrderStatus(orderId, status) {
    setSaving(true);
    setMessage('');
    setError('');
    try {
      await api(`/orders/${orderId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status })
      });
      setMessage('Order status updated');
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  function resetImageState(nextMode = 'url') {
    if (imagePreview.startsWith('blob:')) URL.revokeObjectURL(imagePreview);
    setImageMode(nextMode);
    setImageFile(null);
    setImagePreview('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  function startEdit(item) {
    setEditing(toFormState(item));
    resetImageState(imageModeFor(item));
  }

  function handleImageModeChange(nextMode) {
    if (nextMode === imageMode) return;
    resetImageState(nextMode);
  }

  function handleImageFileChange(event) {
    const file = event.target.files?.[0] || null;
    if (imagePreview.startsWith('blob:')) URL.revokeObjectURL(imagePreview);
    setImageFile(file);
    setImagePreview(file ? URL.createObjectURL(file) : '');
  }

  async function saveMenuItem(event) {
    event.preventDefault();
    setSaving(true);
    setMessage('');
    setError('');

    const payload = buildPayload(editing, imageMode === 'upload' && imageFile ? '' : editing.image.trim());
    const body = buildRequestBody(payload, imageMode === 'upload' ? imageFile : null);

    try {
      await api(editing.id ? `/menu/${editing.id}` : '/menu', {
        method: editing.id ? 'PUT' : 'POST',
        body
      });
      setMessage(editing.id ? 'Menu item updated' : 'Menu item created');
      setEditing({ ...emptyForm });
      resetImageState('url');
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function removeMenuItem(item) {
    if (!window.confirm(`Delete ${item.name}?`)) return;

    setSaving(true);
    setMessage('');
    setError('');
    try {
      await api(`/menu/${item._id}`, { method: 'DELETE' });
      setMessage(`${item.name} deleted`);
      if (editing.id === item._id) {
        setEditing({ ...emptyForm });
        resetImageState('url');
      }
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="px-4 pb-20 pt-8 sm:px-6 lg:px-8 lg:pt-10">
      <div className="mx-auto max-w-7xl">
        <section className="rounded-[36px] bg-slate-950 p-8 text-white shadow-panel md:p-10">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-brand-300">Admin dashboard</p>
              <h1 className="mt-3 font-display text-5xl leading-[0.95] sm:text-6xl">Operations without clutter.</h1>
              <p className="mt-4 max-w-2xl text-lg leading-8 text-slate-300">Manage the live order queue, update menu inventory, and keep service metrics visible.</p>
            </div>
            <Button variant="secondary" onClick={onLogout}>Sign out</Button>
          </div>
        </section>

        <motion.section
          className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
          variants={reduceMotion ? undefined : listContainer}
          initial={reduceMotion ? false : 'hidden'}
          animate={reduceMotion ? {} : 'visible'}
        >
          <motion.div variants={reduceMotion ? undefined : statCardMotion} className="panel-soft rounded-[28px] p-5"><BarChart3 size={18} className="text-brand-500" /><p className="mt-4 text-xs uppercase tracking-[0.24em] text-slate-400">Revenue</p><p className="mt-2 text-3xl font-semibold text-ink dark:text-white">{money(stats.revenue)}</p></motion.div>
          <motion.div variants={reduceMotion ? undefined : statCardMotion} className="panel-soft rounded-[28px] p-5"><Clock3 size={18} className="text-brand-500" /><p className="mt-4 text-xs uppercase tracking-[0.24em] text-slate-400">Active queue</p><p className="mt-2 text-3xl font-semibold text-ink dark:text-white">{stats.pending}</p></motion.div>
          <motion.div variants={reduceMotion ? undefined : statCardMotion} className="panel-soft rounded-[28px] p-5"><PackageCheck size={18} className="text-brand-500" /><p className="mt-4 text-xs uppercase tracking-[0.24em] text-slate-400">Delivered</p><p className="mt-2 text-3xl font-semibold text-ink dark:text-white">{stats.delivered}</p></motion.div>
          <motion.div variants={reduceMotion ? undefined : statCardMotion} className="panel-soft rounded-[28px] p-5"><ChefHat size={18} className="text-brand-500" /><p className="mt-4 text-xs uppercase tracking-[0.24em] text-slate-400">Featured dishes</p><p className="mt-2 text-3xl font-semibold text-ink dark:text-white">{stats.featured}</p></motion.div>
        </motion.section>

        {message ? <p className="mt-4 text-sm text-emerald-600 dark:text-emerald-300">{message}</p> : null}
        {error ? <p className="mt-4 text-sm text-red-600 dark:text-red-300">{error}</p> : null}

        <div className="mt-8 grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
          <section className="panel-surface p-6 sm:p-8">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-semibold text-ink dark:text-white">Order queue</h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-300">All orders from the shared backend endpoint.</p>
              </div>
              {loading ? <span className="text-sm text-slate-500 dark:text-slate-300">Loading…</span> : null}
            </div>
            <motion.div className="mt-6 space-y-4" variants={reduceMotion ? undefined : listContainer} initial={reduceMotion ? false : 'hidden'} animate={reduceMotion ? {} : 'visible'}>
              {orders.map((order) => (
                <motion.article key={order._id} variants={reduceMotion ? undefined : listItem} className="rounded-[24px] border border-slate-200 bg-white/70 p-4 dark:border-slate-700 dark:bg-slate-900/40" layout>
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-xl font-semibold text-ink dark:text-white">Order #{shortOrderId(order._id)}</h3>
                        <span className={`status-pill status-${order.status}`}>{orderStatusLabel(order.status)}</span>
                      </div>
                      <p className="mt-2 text-sm text-slate-500 dark:text-slate-300">{order.user?.name || 'Customer'} · {order.user?.email || 'No email'}</p>
                      <p className="mt-2 text-sm text-slate-500 dark:text-slate-300">{order.items.length} items · {money(order.total)}</p>
                    </div>
                    <select
                      value={order.status}
                      onChange={(event) => updateOrderStatus(order._id, event.target.value)}
                      disabled={saving || order.status === 'cancelled' || order.status === 'delivered'}
                      className="input-surface min-h-11 rounded-full px-4 py-0 text-sm font-medium"
                    >
                      {getStatusOptions(order).map((status) => <option key={status} value={status}>{orderStatusLabel(status)}</option>)}
                    </select>
                  </div>
                </motion.article>
              ))}
              {!loading && !orders.length ? <p className="text-sm text-slate-500 dark:text-slate-300">No orders found.</p> : null}
            </motion.div>
          </section>

          <section className="space-y-6">
            <div className="panel-surface p-6 sm:p-8">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-semibold text-ink dark:text-white">Menu manager</h2>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-300">Create, edit, or remove dishes using existing admin CRUD routes.</p>
                </div>
                <Button variant="secondary" onClick={() => startEdit(null)}>
                  <Plus size={16} />
                  New item
                </Button>
              </div>
              <motion.div className="mt-6 space-y-3 max-h-[440px] overflow-y-auto pr-1" variants={reduceMotion ? undefined : listContainer} initial={reduceMotion ? false : 'hidden'} animate={reduceMotion ? {} : 'visible'}>
                {menu.map((item) => (
                  <motion.article key={item._id} variants={reduceMotion ? undefined : listItem} className="rounded-[22px] border border-slate-200 bg-white/70 p-3 dark:border-slate-700 dark:bg-slate-900/40" layout>
                    <div className="flex items-center gap-3">
                      <img src={previewImage(item.image)} alt={item.name} className="h-16 w-16 rounded-2xl object-cover" />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="truncate font-semibold text-ink dark:text-white">{item.name}</p>
                          <span className={item.isAvailable ? 'status-pill status-delivered' : 'status-pill status-cancelled'}>{item.isAvailable ? 'Live' : 'Hidden'}</span>
                        </div>
                        <p className="text-sm text-slate-500 dark:text-slate-300">{item.category} · {money(item.price)} · {spiceLabels[Number(item.spicyLevel) || 0]}</p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {item.featured ? <span className="status-pill status-confirmed">Featured</span> : null}
                          {item.isVegetarian ? <span className="status-pill status-pending">Vegetarian</span> : null}
                          {item.isVegan ? <span className="status-pill status-pending">Vegan</span> : null}
                        </div>
                      </div>
                      <Button variant="ghost" onClick={() => startEdit(item)}><Pencil size={16} /></Button>
                      <Button variant="ghost" onClick={() => removeMenuItem(item)}><Trash2 size={16} /></Button>
                    </div>
                  </motion.article>
                ))}
              </motion.div>
            </div>

            <form className="panel-surface p-6 sm:p-8" onSubmit={saveMenuItem}>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-semibold text-ink dark:text-white">{editing.id ? 'Edit menu item' : 'Create menu item'}</h2>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-300">{editing.id ? 'Update this dish and save the new live settings.' : 'Add a new dish with pricing, dietary details, and activation.'}</p>
                </div>
                <div className="rounded-full bg-brand-50 px-3 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-brand-600 dark:bg-brand-500/15 dark:text-brand-200">
                  {editing.isAvailable ? 'Live item' : 'Hidden item'}
                </div>
              </div>

              <div className="mt-6 grid gap-4">
                <Input label="Name" value={editing.name} onChange={(event) => setEditing((current) => ({ ...current, name: event.target.value }))} />
                <Field label="Description">
                  <textarea value={editing.description} onChange={(event) => setEditing((current) => ({ ...current, description: event.target.value }))} rows={4} className="input-surface" />
                </Field>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Input label="Price" type="number" step="0.01" value={editing.price} onChange={(event) => setEditing((current) => ({ ...current, price: event.target.value }))} />
                  <Field label="Category">
                    <select value={editing.category} onChange={(event) => setEditing((current) => ({ ...current, category: event.target.value }))} className="input-surface">
                      {categories.map((category) => <option key={category} value={category}>{category}</option>)}
                    </select>
                  </Field>
                </div>

                <section className="rounded-[28px] border border-slate-200 bg-white/70 p-4 dark:border-slate-700 dark:bg-slate-900/40">
                  <div className="flex items-center gap-3">
                    <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-50 text-brand-500 dark:bg-brand-500/15 dark:text-brand-200">
                      <ImagePlus size={18} />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-ink dark:text-white">Image source</h3>
                      <p className="text-sm text-slate-500 dark:text-slate-300">Use a public URL or upload a local image file.</p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {imageModes.map((mode) => (
                      <button
                        key={mode.value}
                        type="button"
                        onClick={() => handleImageModeChange(mode.value)}
                        className={[
                          'min-h-11 rounded-full px-4 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/20',
                          imageMode === mode.value
                            ? 'bg-slate-950 text-white dark:bg-white dark:text-slate-950'
                            : 'bg-white/75 text-slate-600 ring-1 ring-slate-200 hover:bg-white dark:bg-slate-900/50 dark:text-slate-300 dark:ring-slate-700 dark:hover:bg-slate-900'
                        ].join(' ')}
                      >
                        {mode.label}
                      </button>
                    ))}
                  </div>

                  <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_220px]">
                    <div className="space-y-4">
                      <Input
                        label="Image URL"
                        value={imageMode === 'upload' && imageFile ? imageFile.name : editing.image}
                        onChange={(event) => setEditing((current) => ({ ...current, image: event.target.value }))}
                        placeholder="https://example.com/food.jpg"
                        disabled={imageMode === 'upload' && Boolean(imageFile)}
                        hint={imageMode === 'upload' ? 'Choose a file below. The upload replaces the current image when you save.' : 'Paste any public image URL.'}
                      />

                      <Field label="Upload image" hint="PNG, JPG, or WebP up to 5MB.">
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          onChange={handleImageFileChange}
                          className="input-surface file:mr-3 file:rounded-full file:border-0 file:bg-slate-950 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white dark:file:bg-white dark:file:text-slate-950"
                        />
                      </Field>
                    </div>

                    <div className="rounded-[24px] border border-slate-200 bg-slate-50/80 p-3 dark:border-slate-700 dark:bg-slate-950/50">
                      {formPreview ? (
                        <img src={formPreview} alt={editing.name?.trim() ? `${editing.name} preview` : 'Menu item preview'} className="h-44 w-full rounded-[20px] object-cover" />
                      ) : (
                        <div className="flex h-44 items-center justify-center rounded-[20px] border border-dashed border-slate-300 text-sm text-slate-500 dark:border-slate-600 dark:text-slate-300">
                          Add an image to preview it here
                        </div>
                      )}
                      <p className="mt-3 text-sm text-slate-500 dark:text-slate-300">{imageMode === 'upload' && imageFile ? 'New file ready to save' : formPreview ? 'Current image preview' : 'No image selected yet'}</p>
                    </div>
                  </div>
                </section>

                <div className="grid gap-4 sm:grid-cols-3">
                  <Input label="Prep time" type="number" value={editing.preparationTime} onChange={(event) => setEditing((current) => ({ ...current, preparationTime: event.target.value }))} />
                  <Input label="Calories" type="number" value={editing.calories} onChange={(event) => setEditing((current) => ({ ...current, calories: event.target.value }))} />
                  <Field label="Spicy level" hint={spiceLabels[Number(editing.spicyLevel) || 0]}>
                    <select value={editing.spicyLevel} onChange={(event) => setEditing((current) => ({ ...current, spicyLevel: event.target.value }))} className="input-surface">
                      {spiceLabels.map((label, index) => <option key={label} value={index}>{label}</option>)}
                    </select>
                  </Field>
                </div>

                <Input label="Ingredients" value={editing.ingredients} onChange={(event) => setEditing((current) => ({ ...current, ingredients: event.target.value }))} hint="Comma separated" />
                <Input label="Allergens" value={editing.allergens} onChange={(event) => setEditing((current) => ({ ...current, allergens: event.target.value }))} hint="Comma separated" />

                <section className="rounded-[28px] border border-slate-200 bg-white/70 p-4 dark:border-slate-700 dark:bg-slate-900/40">
                  <div>
                    <h3 className="text-lg font-semibold text-ink dark:text-white">Availability and checks</h3>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-300">Control activation, featured placement, and dietary tags.</p>
                  </div>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {toggleCards.map((option) => (
                      <ToggleCard
                        key={option.key}
                        checked={editing[option.key]}
                        label={option.label}
                        hint={option.hint}
                        onChange={(event) => setEditing((current) => ({ ...current, [option.key]: event.target.checked }))}
                      />
                    ))}
                  </div>
                </section>

                <div className="flex flex-wrap gap-3">
                  <Button type="submit" loading={saving}>{editing.id ? 'Save changes' : 'Create item'}</Button>
                  {editing.id ? <Button type="button" variant="ghost" onClick={() => startEdit(null)}>Cancel edit</Button> : null}
                </div>
              </div>
            </form>
          </section>
        </div>
      </div>
    </main>
  );
}
