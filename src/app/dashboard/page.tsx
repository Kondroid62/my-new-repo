'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { getexpensesByTrackId } from '@/lib/api';

interface SavedItem {
  id: string;
  itemName: string;
  price: number;
  category: string;
  date: string;
}

interface SupabaseExpense {
  id: string;
  item?: string;
  price: number;
  category?: string;
  user?: string;
  expense_at?: string;
}

export default function DashboardPage() {
  const [items, setItems] = useState<SavedItem[]>([]);
  const [allItems, setAllItems] = useState<SavedItem[]>([]);
  const [totalExpenses, setTotalExpenses] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });

  const filterItemsByMonth = useCallback((itemsToFilter: SavedItem[], month: string) => {
    const filtered = itemsToFilter.filter(item => {
      if (!item.date) return false;
      const itemMonth = item.date.substring(0, 7); // YYYY-MM format
      return itemMonth === month;
    });
    setItems(filtered);
    const total = filtered.reduce((sum: number, item: SavedItem) => sum + item.price, 0);
    setTotalExpenses(total);
  }, []);

  const fetchItems = useCallback(async (trackIdParam: string) => {
    try {
      setLoading(true);
      const items = await getexpensesByTrackId(trackIdParam);
      const formattedItems = items.map((item: SupabaseExpense) => ({
        id: item.id,
        itemName: item.item || 'No item',
        price: item.price,
        category: item.category || 'Other',
        date: item.expense_at || ''
      }));
      setAllItems(formattedItems);
      filterItemsByMonth(formattedItems, selectedMonth);
    } catch (error) {
      console.error('Error fetching items:', error);
    } finally {
      setLoading(false);
    }
  }, [selectedMonth, filterItemsByMonth]);

  useEffect(() => {
    // First try sessionStorage, then localStorage
    let storedTrackId = sessionStorage.getItem('trackId');
    if (!storedTrackId) {
      storedTrackId = localStorage.getItem('notTodayShopTrackId');
    }
    
    if (storedTrackId) {
      fetchItems(storedTrackId);
    } else {
      setLoading(false);
    }
  }, [fetchItems]);

  useEffect(() => {
    filterItemsByMonth(allItems, selectedMonth);
  }, [selectedMonth, allItems, filterItemsByMonth]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatPrice = (price: number) => {
    return `¥${price}`;
  };

  const getAvailableMonths = () => {
    const months = new Set<string>();
    allItems.forEach(item => {
      if (item.date) {
        const month = item.date.substring(0, 7);
        months.add(month);
      }
    });
    return Array.from(months).sort().reverse();
  };

  const formatMonthLabel = (monthString: string) => {
    const [year, month] = monthString.split('-');
    const date = new Date(parseInt(year), parseInt(month) - 1);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8 pt-8">
          <Link 
            href="/"
            className="inline-flex items-center text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Home
          </Link>
        </div>

        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-8">Dashboard</h1>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 mb-8">
          <div className="flex flex-col items-center gap-4">
            <div className="flex items-center gap-2">
              <label htmlFor="monthSelect" className="text-gray-700 dark:text-gray-300 font-medium">
                Month:
              </label>
              <select
                id="monthSelect"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                {getAvailableMonths().map((month) => (
                  <option key={month} value={month}>
                    {formatMonthLabel(month)}
                  </option>
                ))}
              </select>
            </div>
            <div className="text-center">
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Expenses</p>
              <p className="text-4xl font-bold text-green-600 dark:text-green-400">
                {formatPrice(totalExpenses)}
              </p>
              <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm">
                {items.length} {items.length === 1 ? 'item' : 'items'}
              </p>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-8">
            <p className="text-gray-600 dark:text-gray-400">Loading...</p>
          </div>
        ) : (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
              Expenses for {formatMonthLabel(selectedMonth)}
            </h2>
            
            {items.length === 0 ? (
              <p className="text-gray-500 dark:text-gray-400 text-center py-8">No expenses for this month</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b-2 border-gray-200 dark:border-gray-700">
                      <th className="text-center py-3 px-4 font-semibold text-gray-700 dark:text-gray-300">Date</th>
                      <th className="text-center py-3 px-4 font-semibold text-gray-700 dark:text-gray-300">Price</th>
                      <th className="text-center py-3 px-4 font-semibold text-gray-700 dark:text-gray-300">Item Name</th>
                      <th className="text-center py-3 px-4 font-semibold text-gray-700 dark:text-gray-300">Category</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item) => (
                      <tr key={item.id} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                        <td className="py-3 px-4 text-center text-gray-600 dark:text-gray-400 text-sm">{formatDate(item.date)}</td>
                        <td className="py-3 px-4 text-center font-semibold text-green-600 dark:text-green-400">
                          {formatPrice(item.price)}
                        </td>
                        <td className="py-3 px-4 text-center text-gray-800 dark:text-gray-200 font-medium">{item.itemName}</td>
                        <td className="py-3 px-4 text-center">
                          <span className="inline-block px-3 py-1 text-sm rounded-full bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200">
                            {item.category}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}