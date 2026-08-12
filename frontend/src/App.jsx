import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { api } from './lib/api';
import { useTheme } from './context/ThemeContext';
import { useAuth } from './context/AuthContext';
import { useCart } from './context/CartContext';
import { useOrders } from './hooks/useOrders';
import { Navbar } from './components/layout/Navbar';
import { CartSidebar } from './components/layout/CartSidebar';
import { AuthModal } from './components/modals/AuthModal';
import { ReviewModal } from './components/modals/ReviewModal';
import { ToastRegion } from './components/ui/ToastRegion';
import { ProtectedRoute } from './components/routing/ProtectedRoute';
import { AdminRoute } from './components/routing/AdminRoute';
import { LandingPage } from './pages/LandingPage';
import { MenuPage } from './pages/MenuPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { CustomerDashboard } from './pages/CustomerDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { pageMotion } from './lib/motion';

function useToasts() {
  const [toasts, setToasts] = useState([]);

  function pushToast(message) {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    setToasts((current) => [...current, { id, message }]);
    window.setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id));
    }, 3200);
  }

  return { toasts, pushToast };
}

function PageFrame({ children }) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={reduceMotion ? false : pageMotion.initial}
      animate={reduceMotion ? {} : pageMotion.animate}
      exit={reduceMotion ? {} : pageMotion.exit}
    >
      {children}
    </motion.div>
  );
}

function AppShell() {
  const location = useLocation();
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const { user, isAuthenticated, authReady, login, register, logout } = useAuth();
  const { cart, pricing, totals, setPricing, addItem, updateQuantity, removeItem, clearCart } = useCart();
  const { orders, loading: ordersLoading, error: ordersError, loadOrders, cancelOrder, submitReview } = useOrders(isAuthenticated);
  const { toasts, pushToast } = useToasts();

  const [cartOpen, setCartOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [reviewState, setReviewState] = useState({ open: false, orderId: '', menuItemId: '', itemName: '' });

  useEffect(() => {
    api('/menu/config/pricing')
      .then(setPricing)
      .catch(() => pushToast('Using default pricing'));
  }, [setPricing]);

  useEffect(() => {
    if (location.state?.toast) {
      pushToast(location.state.toast);
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.pathname, location.state, navigate]);

  function handleAddToCart(item) {
    addItem(item);
    pushToast(`${item.name} added to cart`);
  }

  async function handleLogin(payload) {
    try {
      const nextUser = await login(payload);
      pushToast('Signed in');
      return nextUser;
    } catch (error) {
      pushToast(error.message);
      throw error;
    }
  }

  async function handleRegister(payload) {
    try {
      const nextUser = await register(payload);
      pushToast('Account created');
      return nextUser;
    } catch (error) {
      pushToast(error.message);
      throw error;
    }
  }

  function openAuth(mode = 'login') {
    setAuthMode(mode);
    setAuthOpen(true);
  }

  function openDashboard() {
    if (!isAuthenticated) {
      openAuth('login');
      pushToast('Sign in to view your dashboard');
      return;
    }

    navigate(user?.isAdmin ? '/admin' : '/dashboard');
  }

  function beginCheckout() {
    if (!cart.length) return;
    if (!isAuthenticated) {
      setCartOpen(false);
      openAuth('login');
      pushToast('Sign in to place your order');
      return;
    }

    navigate('/checkout');
    setCartOpen(false);
  }

  async function handleCheckout(payload) {
    const order = await api('/orders', {
      method: 'POST',
      body: JSON.stringify({
        items: cart.map((item) => ({ menuItem: item.menuItem, quantity: item.quantity })),
        ...payload
      })
    });

    clearCart();
    await loadOrders().catch(() => {});
    navigate('/dashboard?tab=orders', {
      state: { toast: `Order #${order._id.slice(-6).toUpperCase()} placed` }
    });
  }

  async function handleCancelOrder(orderId) {
    try {
      await cancelOrder(orderId);
      pushToast('Order cancelled');
    } catch (error) {
      pushToast(error.message);
    }
  }

  async function handleReviewSubmit({ rating, comment }) {
    try {
      await submitReview({
        orderId: reviewState.orderId,
        menuItemId: reviewState.menuItemId,
        rating,
        comment
      });
      pushToast('Review submitted');
      setReviewState({ open: false, orderId: '', menuItemId: '', itemName: '' });
    } catch (error) {
      pushToast(error.message);
      throw error;
    }
  }

  function handleLogout() {
    logout();
    setCartOpen(false);
    setAuthOpen(false);
    setReviewState({ open: false, orderId: '', menuItemId: '', itemName: '' });
    pushToast('Signed out');
    window.location.assign('/');
  }

  async function handleAdminLogin(payload) {
    const nextUser = await handleLogin(payload);

    if (!nextUser?.isAdmin) {
      logout();
      pushToast('Admin access required');
    }

    return nextUser;
  }

  if (!authReady) {
    return (
      <div className="flex min-h-dvh items-center justify-center px-6">
        <div className="panel-surface max-w-lg px-8 py-10 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-brand-500">FoodHub</p>
          <h1 className="mt-3 font-display text-4xl text-ink dark:text-white">Loading your table</h1>
          <p className="mt-2 text-slate-500 dark:text-slate-300">Restoring session and menu state.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh">
      <ToastRegion toasts={toasts} />

      <Navbar
        cartCount={totals.count}
        user={user}
        theme={theme}
        onToggleTheme={toggleTheme}
        onOpenCart={() => setCartOpen(true)}
        onOpenAuth={() => openAuth('login')}
        onOpenDashboard={openDashboard}
      />

      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname + location.search}>
          <Route path="/" element={<PageFrame><LandingPage onBrowseMenu={() => navigate('/menu')} onOpenCart={() => setCartOpen(true)} onOpenAuth={openAuth} user={user} /></PageFrame>} />
          <Route path="/menu" element={<PageFrame><MenuPage onAddToCart={handleAddToCart} onOpenCart={() => setCartOpen(true)} totals={totals} /></PageFrame>} />
          <Route
            path="/checkout"
            element={(
              <ProtectedRoute>
                <PageFrame>
                  <CheckoutPage
                    cart={cart}
                    totals={totals}
                    pricing={pricing}
                    user={user}
                    onSubmit={handleCheckout}
                    onBackToMenu={() => navigate('/menu')}
                  />
                </PageFrame>
              </ProtectedRoute>
            )}
          />
          <Route
            path="/dashboard"
            element={(
              <ProtectedRoute>
                <PageFrame>
                  <CustomerDashboard
                    user={user}
                    pricing={pricing}
                    orders={orders}
                    loading={ordersLoading}
                    error={ordersError}
                    onLoadOrders={loadOrders}
                    onCancelOrder={handleCancelOrder}
                    onOpenReview={(orderId, menuItemId, itemName) => setReviewState({ open: true, orderId, menuItemId, itemName })}
                    onLogout={handleLogout}
                  />
                </PageFrame>
              </ProtectedRoute>
            )}
          />
          <Route
            path="/admin/login"
            element={<PageFrame><AdminLoginPage onAdminLogin={handleAdminLogin} /></PageFrame>}
          />
          <Route
            path="/admin"
            element={(
              <AdminRoute>
                <PageFrame>
                  <AdminDashboard onLogout={handleLogout} />
                </PageFrame>
              </AdminRoute>
            )}
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AnimatePresence>

      <CartSidebar
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        totals={totals}
        pricing={pricing}
        onUpdateQuantity={updateQuantity}
        onRemoveItem={removeItem}
        onCheckout={beginCheckout}
      />

      <AuthModal
        open={authOpen}
        mode={authMode}
        onModeChange={setAuthMode}
        onClose={() => setAuthOpen(false)}
        onLogin={handleLogin}
        onRegister={handleRegister}
      />

      <ReviewModal
        open={reviewState.open}
        itemName={reviewState.itemName}
        onClose={() => setReviewState({ open: false, orderId: '', menuItemId: '', itemName: '' })}
        onSubmit={handleReviewSubmit}
      />
    </div>
  );
}

export default function App() {
  return <AppShell />;
}
