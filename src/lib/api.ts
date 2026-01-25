// src/lib/api.ts
import { supabase } from './supabase'

// track_id発行（フロントエンドで生成）
export const generateTrackId = () => {
  return Math.random().toString(36).slice(2, 10) // 8文字のID
}

// アイテム保存
export const saveExpense = async (expenseData: {
  track_id: string
  price: number
  category?: string
  user?: string
  description?: string
  expense_at?: string // ISO timestamp
}) => {
  const { data, error } = await supabase
    .from('expenses')
    .insert(expenseData)
    .select()

  if (error) throw error
  return data
}

// track_idで抽出
export const getexpensesByTrackId = async (trackId: string) => {
  const { data, error } = await supabase
    .from('expenses')
    .select('*')
    .eq('track_id', trackId)
    .order('expense_at', { ascending: false })
    .order('created_at', { ascending: false })

  if (error) throw error
  return data
}

// 統計計算
export const getTrackingStats = async (trackId: string) => {
  const expenses = await getexpensesByTrackId(trackId)
  
  return {
    total_saved: expenses.reduce((sum, item) => sum + item.price, 0),
    item_count: expenses.length,
    average_price: expenses.length > 0 ? 
      Math.round(expenses.reduce((sum, item) => sum + item.price, 0) / expenses.length) : 0
  }
}
