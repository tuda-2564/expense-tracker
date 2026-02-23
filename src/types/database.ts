/**
 * Database Types for Expense Tracker
 * Based on Supabase PostgreSQL schema
 */

// ============================================
// ENUM TYPES
// ============================================

export type TransactionType = "income" | "expense";

// ============================================
// TABLE TYPES
// ============================================

/**
 * User profile (extends Supabase Auth)
 */
export interface User {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

/**
 * Category for transactions
 */
export interface Category {
  id: string;
  user_id: string;
  name: string;
  type: TransactionType;
  icon: string | null;
  color: string | null;
  is_default: boolean;
  created_at: string;
  updated_at: string;
}

/**
 * Financial transaction
 */
export interface Transaction {
  id: string;
  user_id: string;
  category_id: string;
  type: TransactionType;
  amount: number;
  note: string | null;
  transaction_date: string; // Format: YYYY-MM-DD
  created_at: string;
  updated_at: string;
}

/**
 * Transaction with category details (joined)
 */
export interface TransactionWithCategory extends Transaction {
  category: Category;
}

// ============================================
// INSERT/UPDATE TYPES
// ============================================

export type UserInsert = Omit<User, "created_at" | "updated_at">;
export type UserUpdate = Partial<
  Omit<User, "id" | "created_at" | "updated_at">
>;

export type CategoryInsert = {
  id?: string;
  user_id: string;
  name: string;
  type: TransactionType;
  icon?: string | null;
  color?: string | null;
  is_default?: boolean;
  created_at?: string;
  updated_at?: string;
};
export type CategoryUpdate = Partial<
  Omit<Category, "id" | "user_id" | "created_at" | "updated_at">
>;

export type TransactionInsert = {
  id?: string;
  user_id: string;
  category_id: string;
  type: TransactionType;
  amount: number;
  note?: string | null;
  transaction_date: string;
  created_at?: string;
  updated_at?: string;
};
export type TransactionUpdate = Partial<
  Omit<Transaction, "id" | "user_id" | "created_at" | "updated_at">
>;

// ============================================
// SUPABASE DATABASE SCHEMA TYPE
// ============================================

export interface Database {
  public: {
    Tables: {
      users: {
        Row: User;
        Insert: UserInsert;
        Update: UserUpdate;
      };
      categories: {
        Row: Category;
        Insert: CategoryInsert;
        Update: CategoryUpdate;
      };
      transactions: {
        Row: Transaction;
        Insert: TransactionInsert;
        Update: TransactionUpdate;
      };
    };
    Enums: {
      transaction_type: TransactionType;
    };
  };
}

// ============================================
// API REQUEST/RESPONSE TYPES
// ============================================

/**
 * Pagination params
 */
export interface PaginationParams {
  page?: number;
  limit?: number;
}

/**
 * Pagination response
 */
export interface PaginationResponse {
  page: number;
  limit: number;
  total: number;
  total_pages: number;
}

/**
 * Transaction filter params
 */
export interface TransactionFilterParams extends PaginationParams {
  type?: TransactionType;
  category_id?: string;
  start_date?: string;
  end_date?: string;
  search?: string;
  sort?: "date_asc" | "date_desc" | "amount_asc" | "amount_desc";
}

/**
 * Dashboard summary
 */
export interface DashboardSummary {
  total_income: number;
  total_expense: number;
  balance: number;
  period_start: string;
  period_end: string;
}

/**
 * Chart data item
 */
export interface ChartDataItem {
  category_id: string;
  category_name: string;
  category_color: string;
  amount: number;
  percentage: number;
}

/**
 * Trend data item
 */
export interface TrendDataItem {
  date: string;
  income: number;
  expense: number;
}
