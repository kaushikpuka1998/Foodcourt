import { useCallback, useState } from 'react';
import { api } from '../lib/api';

const USER_KEY = 'foodhub-user';

function persistProfile(data) {
  setTimeout(() => {
    localStorage.setItem(USER_KEY, JSON.stringify(data));
  }, 0);
}

export function useProfile() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api('/users/profile');
      setProfile(data);
      persistProfile(data);
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateProfile = useCallback(async (payload) => {
    setLoading(true);
    setError('');
    try {
      const data = await api('/users/profile', {
        method: 'PATCH',
        body: JSON.stringify(payload)
      });
      setProfile(data);
      persistProfile(data);
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const addAddress = useCallback(async (payload) => {
    setLoading(true);
    setError('');
    try {
      const data = await api('/users/address', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      setProfile(data);
      persistProfile(data);
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteAddress = useCallback(async (index) => {
    setLoading(true);
    setError('');
    try {
      const data = await api(`/users/address/${index}`, {
        method: 'DELETE'
      });
      setProfile(data);
      persistProfile(data);
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    profile,
    loading,
    error,
    loadProfile,
    updateProfile,
    addAddress,
    deleteAddress
  };
}
