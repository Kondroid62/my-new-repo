"use client";

import { useState, useEffect } from "react";
import { saveExpense, getexpensesByTrackId} from "@/lib/api";
import TrackIdManager from "@/components/TrackIdManager";
import ErrorSnackbar from "@/components/ErrorSnackbar";
import SuccessSnackbar from "@/components/SuccessSnackbar";
import DialInput from "@/components/DialInput";
import RotateClockwiseIcon from "@/images/RotateClockwiseIcon";
import Image from "next/image";
import Logo from "@/images/not-today-shop-logo.svg";
import Link from "next/link";
import { CATEGORIES, CategoryKey } from "@/constants/categories";

interface SavedExpense {
  id: string;
  price: number;
  category: string;
  user: string;
  description?: string;
  expense_at?: string; // ISO timestamp
}

export default function Home() {
  const [expenseName, setExpenseName] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState<CategoryKey>("food_drinks");
  const [description, setNote] = useState("");
  const [expenseDate, setExpenseDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [savedExpenses, setSavedExpenses] = useState<SavedExpense[]>([]);
  const [totalSavings, setTotalSavings] = useState(0);
  const [trackId, setTrackId] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isDialOpen, setIsDialOpen] = useState(false);

  const fetchExpenses = async (trackIdParam: string) => {
    try {
      setLoading(true);
      const expenses = await getexpensesByTrackId(trackIdParam);
      const formattedExpenses = expenses.map((expense: SavedExpense) => ({
        id: expense.id,
        price: expense.price,
        category: expense.category,
        user: expense.user,
        description: expense.description,
        expense_at: expense.expense_at
      }));
      setSavedExpenses(formattedExpenses);
      calculateTotalSavings(formattedExpenses);
    } catch (error) {
      console.error("Error fetching expenses:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Try to initialize trackId from localStorage so the form works
    // even when the TrackIdManager (in the menu) hasn't been opened.
    const saved = typeof window !== 'undefined' ? localStorage.getItem('notTodayShopTrackId') : null;
    if (saved) {
      setTrackId(saved);
      sessionStorage.setItem('trackId', saved);
      fetchExpenses(saved);
    }
  }, []);

  const handleTrackIdChange = (newTrackId: string | null) => {
    if (newTrackId) {
      setTrackId(newTrackId);
      sessionStorage.setItem('trackId', newTrackId);
      fetchExpenses(newTrackId);
    }
  };

  const calculateTotalSavings = (expenses: SavedExpense[]) => {
    const total = expenses.reduce((sum, expense) => sum + expense.price, 0);
    setTotalSavings(total);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!expenseName || !price || !trackId) return;
    
    try {
      setLoading(true);
      setSaveError(null);
      
      // Save to Supabase
      await saveExpense({
        track_id: trackId,
        price: parseFloat(price),
        category,
        user: "anonymous", // 仮のユーザー名
        description: expenseName,
        expense_at: expenseDate
      });
      
      // Refresh expenses from Supabase
      await fetchExpenses(trackId);
      
      // Clear form
      setExpenseName("");
  setPrice("");
  setCategory("food_drinks");
  setNote("");
  setExpenseDate(new Date().toISOString().slice(0, 10));
      setSuccessMessage("Expense saved")
    } catch (error) {
      console.error("Error saving expense:", error);
      // show friendly but informative message in UI
      const msg = (error as any)?.message || String(error);
  setSaveError(msg);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric"
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-400 via-purple-500 to-pink-500 dark:from-gray-900 dark:via-blue-900 dark:to-purple-900 p-4">
      <div className="max-w-4xl mx-auto">
        <header className="text-center mb-8 pt-8">
          <Image
            src={Logo}
            alt="Not Today Shop Logo"
            width={200}
            height={80}
            className="mx-auto mb-2"
          />
          <h1 className="text-4xl font-bold text-white drop-shadow-lg mb-2">
            What Today Shop
          </h1>
        </header>

        {/* Fixed top-left hamburger shown only when menu is closed */}
        {!isMenuOpen && (
          <button
            aria-label="Open menu"
            onClick={() => setIsMenuOpen(true)}
            className="fixed top-4 left-4 z-50 p-2 rounded-md bg-white/10 hover:bg-white/20 text-white"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        )}

        {/* Slide-over / drawer for TrackIdManager */}
        {isMenuOpen && (
          <div className="fixed inset-0 z-40 flex">
            <div
              className="fixed inset-0 bg-black/50"
              onClick={() => setIsMenuOpen(false)}
            />

            <aside className="relative z-50 w-full max-w-xs bg-gradient-to-b from-gray-800 to-gray-900 p-4 pt-6 overflow-auto">
              <div className="flex items-center justify-start mb-4">
                <button
                  aria-label="Close menu"
                  onClick={() => setIsMenuOpen(false)}
                  className="p-2 rounded-md text-white/90 hover:text-white mr-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
              </div>

              <TrackIdManager onTrackIdChange={handleTrackIdChange} />
            </aside>
          </div>
        )}

        {/* メインカード - グラスモーフィズム */}
        <div className="glass-card p-6 mb-8">
          <div className="text-center mb-6">
            <p className="text-sm text-white/80 mb-2">Total Used</p>
            <p className="text-4xl font-bold text-white drop-shadow-lg">
              ¥{totalSavings}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="price" className="glass-label">
                  Price
                </label>
                <div className="relative flex items-center">
                  <input
                    type="text"
                    id="price"
                    value={price}
                    onChange={(e) => setPrice(e.target.value.replace(/,/g, ''))}
                    className="glass-input pr-12"
                    placeholder="0"
                    inputMode="numeric"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setIsDialOpen(true)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-md bg-white/10 hover:bg-white/20 text-white"
                    aria-label="Open dial"
                  >
                    <RotateClockwiseIcon size={18} className="text-white" />
                  </button>
                </div>
              </div>
              <div>
                <label htmlFor="category" className="glass-label">
                  Category
                </label>
                <div className="relative">
                  <select
                    id="category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as CategoryKey)}
                    className="glass-select"
                  >
                    {Object.entries(CATEGORIES).map(([key, label]) => (
                      <option key={key} value={key} className="bg-gray-800 text-white">
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="expenseName" className="glass-label">
                  Who bought
                </label>
                <input
                  type="text"
                  id="expenseName"
                  value={expenseName}
                  onChange={(e) => setExpenseName(e.target.value)}
                  className="glass-input"
                  placeholder="e.g., Coffee, New shoes, Video game"
                  required
                />
              </div>
              <div>
                <label htmlFor="expenseDate" className="glass-label">
                  Date
                </label>
                <input
                  type="date"
                  id="expenseDate"
                  value={expenseDate}
                  onChange={(e) => setExpenseDate(e.target.value)}
                  className="glass-input"
                  required
                />
              </div>
            </div>
            <div>
              <label htmlFor="description" className="glass-label">
                Note
              </label>
              <input
                type="description"
                id="description"
                value={description}
                onChange={(e) => setNote(e.target.value)}
                className="glass-input"
                placeholder="https://example.com/product"
              />
            </div>



            <button
              type="submit"
              disabled={loading}
              className="glass-button-primary w-full py-3 px-4 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Saving..." : "Add to Expenses"}
            </button>
          </form>
          {/* Snackbars */}
          <ErrorSnackbar open={!!saveError} message={saveError} onClose={() => setSaveError(null)} />
          <SuccessSnackbar open={!!successMessage} message={successMessage} onClose={() => setSuccessMessage(null)} />
          {/* Dial modal */}
          {isDialOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center">
              <div className="fixed inset-0 bg-black/50" onClick={() => setIsDialOpen(false)} />
              <div className="relative z-50 w-full max-w-md p-6">
                <div className="bg-white/5 backdrop-blur-md rounded-2xl p-6">
                  <DialInput value={price} onChange={setPrice} />
                  <div className="mt-4 flex justify-end gap-2">
                    <button className="glass-button-secondary px-4 py-2" onClick={() => setIsDialOpen(false)}>Done</button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {loading && (
          <div className="text-center py-8">
            <p className="text-white/80">Loading...</p>
          </div>
        )}
        
        {!loading && savedExpenses.length > 0 && (
          <div className="glass-card p-6">
            <h2 className="text-2xl font-bold text-white drop-shadow-lg mb-4">
              Expenses
            </h2>
            <div className="space-y-3">
              {savedExpenses.slice(0, 5).map((expense) => (
                <div
                  key={expense.id}
                  className="glass-item-card p-4"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-medium text-white">
                        {expense.description || "No description"}
                      </h3>
                    </div>
                    <p className="text-sm text-white/70">
                      {expense.category && CATEGORIES[expense.category as CategoryKey] ? CATEGORIES[expense.category as CategoryKey] : "その他"} • {expense.expense_at ? formatDate(expense.expense_at) : ""}
                    </p>
                  </div>
                  <div className="text-green-300 font-bold text-lg drop-shadow-md">
                    ¥{expense.price}
                  </div>
                </div>
              ))}
            </div>
            {savedExpenses.length > 5 && (
              <div className="mt-6 text-center">
                <Link
                  href="/dashboard"
                  className="glass-button-primary inline-flex items-center px-6 py-3 hover:scale-[1.05]"
                >
                  Show more
                  <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
