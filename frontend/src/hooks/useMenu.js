import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api';

export function useMenu() {
  const [menu, setMenu] = useState([]);
  const [categories, setCategories] = useState([]);
  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadMenu = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [menuData, categoryData] = await Promise.all([
        api('/menu'),
        api('/menu/categories').catch(() => [])
      ]);
      setMenu(menuData);
      setCategories(categoryData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMenu();
  }, [loadMenu]);

  const filteredMenu = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return menu.filter((item) => {
      const categoryMatch = category === 'all' || item.category === category;
      const queryMatch = !normalizedQuery || `${item.name} ${item.description}`.toLowerCase().includes(normalizedQuery);
      return categoryMatch && queryMatch;
    });
  }, [menu, category, query]);

  return {
    menu,
    categories,
    category,
    setCategory,
    query,
    setQuery,
    filteredMenu,
    loading,
    error,
    reload: loadMenu
  };
}
