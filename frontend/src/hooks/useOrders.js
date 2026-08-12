import { useCallback, useState } from 'react';
import { api } from '../lib/api';

export function useOrders(isAuthenticated) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadOrders = useCallback(async () => {
    if (!isAuthenticated) return [];

    setLoading(true);
    setError('');
    try {
      const data = await api('/orders');
      setOrders(data);
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  const cancelOrder = useCallback(async (orderId) => {
    await api(`/orders/${orderId}/cancel`, { method: 'POST' });
    return loadOrders();
  }, [loadOrders]);

  const submitReview = useCallback(async ({ orderId, menuItemId, rating, comment }) => {
    await api(`/reviews/orders/${orderId}/items/${menuItemId}`, {
      method: 'POST',
      body: JSON.stringify({ rating, comment })
    });
    return loadOrders();
  }, [loadOrders]);

  return {
    orders,
    loading,
    error,
    loadOrders,
    cancelOrder,
    submitReview,
    setOrders
  };
}
