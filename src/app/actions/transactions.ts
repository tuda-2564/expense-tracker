"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/utils/supabase/server";
import type {
  Transaction,
  TransactionWithCategory,
  TransactionType,
  TransactionFilterParams,
  PaginationResponse,
} from "@/types/database";

// ============================================
// TYPES
// ============================================

export interface ActionResult<T = void> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface CreateTransactionInput {
  category_id: string;
  type: TransactionType;
  amount: number;
  note?: string;
  transaction_date: string; // Format: YYYY-MM-DD
}

export interface GetTransactionsResult {
  transactions: TransactionWithCategory[];
  pagination: PaginationResponse;
}

// ============================================
// CREATE TRANSACTION
// ============================================

export async function createTransaction(
  input: CreateTransactionInput,
): Promise<ActionResult<Transaction>> {
  try {
    const supabase = await createClient();

    // Get current user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return { success: false, error: "Unauthorized" };
    }

    // Validate amount
    if (input.amount <= 0) {
      return { success: false, error: "Amount must be greater than 0" };
    }

    // Validate date format
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(input.transaction_date)) {
      return { success: false, error: "Invalid date format. Use YYYY-MM-DD" };
    }

    // Verify category exists and belongs to user
    const { data: category, error: categoryError } = await supabase
      .from("categories")
      .select("id, type")
      .eq("id", input.category_id)
      .eq("user_id", user.id)
      .single();

    if (categoryError || !category) {
      return { success: false, error: "Category not found" };
    }

    // Insert transaction
    const { data, error } = await supabase
      .from("transactions")
      .insert({
        user_id: user.id,
        category_id: input.category_id,
        type: input.type,
        amount: input.amount,
        note: input.note || null,
        transaction_date: input.transaction_date,
      })
      .select()
      .single();

    if (error) {
      console.error("Create transaction error:", error);
      return { success: false, error: "Failed to create transaction" };
    }

    // Revalidate pages that show transactions
    revalidatePath("/dashboard");
    revalidatePath("/transactions");

    return { success: true, data };
  } catch (error) {
    console.error("Create transaction error:", error);
    return { success: false, error: "An unexpected error occurred" };
  }
}

// ============================================
// DELETE TRANSACTION
// ============================================

export async function deleteTransaction(
  transactionId: string,
): Promise<ActionResult> {
  try {
    const supabase = await createClient();

    // Get current user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return { success: false, error: "Unauthorized" };
    }

    // Validate UUID format
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(transactionId)) {
      return { success: false, error: "Invalid transaction ID" };
    }

    // Delete transaction (RLS will ensure user can only delete their own)
    const { error } = await supabase
      .from("transactions")
      .delete()
      .eq("id", transactionId)
      .eq("user_id", user.id);

    if (error) {
      console.error("Delete transaction error:", error);
      return { success: false, error: "Failed to delete transaction" };
    }

    // Revalidate pages
    revalidatePath("/dashboard");
    revalidatePath("/transactions");

    return { success: true };
  } catch (error) {
    console.error("Delete transaction error:", error);
    return { success: false, error: "An unexpected error occurred" };
  }
}

// ============================================
// GET TRANSACTIONS
// ============================================

export async function getTransactions(
  filters: TransactionFilterParams = {},
): Promise<ActionResult<GetTransactionsResult>> {
  try {
    const supabase = await createClient();

    // Get current user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return { success: false, error: "Unauthorized" };
    }

    // Set defaults
    const page = filters.page || 1;
    const limit = Math.min(filters.limit || 20, 100); // Max 100 items per page
    const offset = (page - 1) * limit;

    // Build query
    let query = supabase
      .from("transactions")
      .select("*, category:categories(*)", { count: "exact" })
      .eq("user_id", user.id);

    // Apply filters
    if (filters.type) {
      query = query.eq("type", filters.type);
    }

    if (filters.category_id) {
      query = query.eq("category_id", filters.category_id);
    }

    if (filters.start_date) {
      query = query.gte("transaction_date", filters.start_date);
    }

    if (filters.end_date) {
      query = query.lte("transaction_date", filters.end_date);
    }

    if (filters.search) {
      query = query.ilike("note", `%${filters.search}%`);
    }

    // Apply sorting
    switch (filters.sort) {
      case "date_asc":
        query = query.order("transaction_date", { ascending: true });
        break;
      case "amount_asc":
        query = query.order("amount", { ascending: true });
        break;
      case "amount_desc":
        query = query.order("amount", { ascending: false });
        break;
      case "date_desc":
      default:
        query = query.order("transaction_date", { ascending: false });
        break;
    }

    // Apply pagination
    query = query.range(offset, offset + limit - 1);

    const { data, error, count } = await query;

    if (error) {
      console.error("Get transactions error:", error);
      return { success: false, error: "Failed to fetch transactions" };
    }

    const total = count || 0;
    const totalPages = Math.ceil(total / limit);

    return {
      success: true,
      data: {
        transactions: data as TransactionWithCategory[],
        pagination: {
          page,
          limit,
          total,
          total_pages: totalPages,
        },
      },
    };
  } catch (error) {
    console.error("Get transactions error:", error);
    return { success: false, error: "An unexpected error occurred" };
  }
}

// ============================================
// GET TRANSACTIONS BY MONTH
// ============================================

export async function getTransactionsByMonth(
  year: number,
  month: number, // 1-12
): Promise<ActionResult<TransactionWithCategory[]>> {
  // Calculate start and end dates for the month
  const startDate = `${year}-${String(month).padStart(2, "0")}-01`;
  const lastDay = new Date(year, month, 0).getDate();
  const endDate = `${year}-${String(month).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`;

  const result = await getTransactions({
    start_date: startDate,
    end_date: endDate,
    limit: 100,
    sort: "date_desc",
  });

  if (!result.success) {
    return { success: false, error: result.error };
  }

  return { success: true, data: result.data?.transactions };
}

// ============================================
// GET TRANSACTION BY ID
// ============================================

export async function getTransactionById(
  transactionId: string,
): Promise<ActionResult<TransactionWithCategory>> {
  try {
    const supabase = await createClient();

    // Get current user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return { success: false, error: "Unauthorized" };
    }

    const { data, error } = await supabase
      .from("transactions")
      .select("*, category:categories(*)")
      .eq("id", transactionId)
      .eq("user_id", user.id)
      .single();

    if (error) {
      console.error("Get transaction error:", error);
      return { success: false, error: "Transaction not found" };
    }

    return { success: true, data: data as TransactionWithCategory };
  } catch (error) {
    console.error("Get transaction error:", error);
    return { success: false, error: "An unexpected error occurred" };
  }
}

// ============================================
// UPDATE TRANSACTION
// ============================================

export interface UpdateTransactionInput {
  category_id?: string;
  type?: TransactionType;
  amount?: number;
  note?: string;
  transaction_date?: string;
}

export async function updateTransaction(
  transactionId: string,
  input: UpdateTransactionInput,
): Promise<ActionResult<Transaction>> {
  try {
    const supabase = await createClient();

    // Get current user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return { success: false, error: "Unauthorized" };
    }

    // Validate amount if provided
    if (input.amount !== undefined && input.amount <= 0) {
      return { success: false, error: "Amount must be greater than 0" };
    }

    // Validate date format if provided
    if (input.transaction_date) {
      const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
      if (!dateRegex.test(input.transaction_date)) {
        return { success: false, error: "Invalid date format. Use YYYY-MM-DD" };
      }
    }

    // Verify category if provided
    if (input.category_id) {
      const { data: category, error: categoryError } = await supabase
        .from("categories")
        .select("id")
        .eq("id", input.category_id)
        .eq("user_id", user.id)
        .single();

      if (categoryError || !category) {
        return { success: false, error: "Category not found" };
      }
    }

    // Update transaction
    const { data, error } = await supabase
      .from("transactions")
      .update(input)
      .eq("id", transactionId)
      .eq("user_id", user.id)
      .select()
      .single();

    if (error) {
      console.error("Update transaction error:", error);
      return { success: false, error: "Failed to update transaction" };
    }

    // Revalidate pages
    revalidatePath("/dashboard");
    revalidatePath("/transactions");

    return { success: true, data };
  } catch (error) {
    console.error("Update transaction error:", error);
    return { success: false, error: "An unexpected error occurred" };
  }
}
