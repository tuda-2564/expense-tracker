"use server";

import { createClient } from "@/utils/supabase/server";
import type {
  TransactionType,
  DashboardSummary,
  ChartDataItem,
  TrendDataItem,
} from "@/types/database";

// ============================================
// TYPES
// ============================================

export interface ActionResult<T = void> {
  success: boolean;
  data?: T;
  error?: string;
}

type Period = "day" | "week" | "month" | "year";

// ============================================
// HELPER FUNCTIONS
// ============================================

function getPeriodDates(period: Period, referenceDate: Date = new Date()) {
  const start = new Date(referenceDate);
  const end = new Date(referenceDate);

  switch (period) {
    case "day":
      start.setHours(0, 0, 0, 0);
      end.setHours(23, 59, 59, 999);
      break;
    case "week":
      const dayOfWeek = start.getDay();
      const diff = start.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
      start.setDate(diff);
      start.setHours(0, 0, 0, 0);
      end.setDate(start.getDate() + 6);
      end.setHours(23, 59, 59, 999);
      break;
    case "month":
      start.setDate(1);
      start.setHours(0, 0, 0, 0);
      end.setMonth(end.getMonth() + 1, 0);
      end.setHours(23, 59, 59, 999);
      break;
    case "year":
      start.setMonth(0, 1);
      start.setHours(0, 0, 0, 0);
      end.setMonth(11, 31);
      end.setHours(23, 59, 59, 999);
      break;
  }

  return {
    start: start.toISOString().split("T")[0],
    end: end.toISOString().split("T")[0],
  };
}

// ============================================
// GET DASHBOARD SUMMARY
// ============================================

export async function getDashboardSummary(
  period: Period = "month",
  referenceDate?: string,
): Promise<ActionResult<DashboardSummary>> {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return { success: false, error: "Unauthorized" };
    }

    const refDate = referenceDate ? new Date(referenceDate) : new Date();
    const { start, end } = getPeriodDates(period, refDate);

    // Get income total
    const { data: incomeData, error: incomeError } = await supabase
      .from("transactions")
      .select("amount")
      .eq("user_id", user.id)
      .eq("type", "income")
      .gte("transaction_date", start)
      .lte("transaction_date", end)
      .returns<{ amount: number }[]>();

    if (incomeError) {
      return { success: false, error: "Failed to fetch income data" };
    }

    // Get expense total
    const { data: expenseData, error: expenseError } = await supabase
      .from("transactions")
      .select("amount")
      .eq("user_id", user.id)
      .eq("type", "expense")
      .gte("transaction_date", start)
      .lte("transaction_date", end)
      .returns<{ amount: number }[]>();

    if (expenseError) {
      return { success: false, error: "Failed to fetch expense data" };
    }

    const totalIncome = incomeData.reduce(
      (sum, t) => sum + Number(t.amount),
      0,
    );
    const totalExpense = expenseData.reduce(
      (sum, t) => sum + Number(t.amount),
      0,
    );

    return {
      success: true,
      data: {
        total_income: totalIncome,
        total_expense: totalExpense,
        balance: totalIncome - totalExpense,
        period_start: start,
        period_end: end,
      },
    };
  } catch (error) {
    console.error("Get dashboard summary error:", error);
    return { success: false, error: "An unexpected error occurred" };
  }
}

// ============================================
// GET CATEGORY CHART DATA
// ============================================

export async function getCategoryChartData(
  period: Period = "month",
  type: TransactionType = "expense",
  referenceDate?: string,
): Promise<ActionResult<ChartDataItem[]>> {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return { success: false, error: "Unauthorized" };
    }

    const refDate = referenceDate ? new Date(referenceDate) : new Date();
    const { start, end } = getPeriodDates(period, refDate);

    // Get transactions with categories
    const { data: transactions, error } = await supabase
      .from("transactions")
      .select("amount, category:categories(id, name, color)")
      .eq("user_id", user.id)
      .eq("type", type)
      .gte("transaction_date", start)
      .lte("transaction_date", end)
      .returns<{ amount: number; category: { id: string; name: string; color: string | null } | null }[]>();

    if (error) {
      return { success: false, error: "Failed to fetch chart data" };
    }

    // Group by category
    const categoryTotals = new Map<
      string,
      { name: string; color: string; amount: number }
    >();

    transactions.forEach((t) => {
      const category = t.category as {
        id: string;
        name: string;
        color: string | null;
      };
      if (!category) return;

      const existing = categoryTotals.get(category.id);
      if (existing) {
        existing.amount += Number(t.amount);
      } else {
        categoryTotals.set(category.id, {
          name: category.name,
          color: category.color || "#6B7280",
          amount: Number(t.amount),
        });
      }
    });

    // Calculate percentages
    const totalAmount = Array.from(categoryTotals.values()).reduce(
      (sum, c) => sum + c.amount,
      0,
    );

    const chartData: ChartDataItem[] = Array.from(categoryTotals.entries()).map(
      ([id, data]) => ({
        category_id: id,
        category_name: data.name,
        category_color: data.color,
        amount: data.amount,
        percentage:
          totalAmount > 0 ? Math.round((data.amount / totalAmount) * 100) : 0,
      }),
    );

    // Sort by amount descending
    chartData.sort((a, b) => b.amount - a.amount);

    return { success: true, data: chartData };
  } catch (error) {
    console.error("Get category chart data error:", error);
    return { success: false, error: "An unexpected error occurred" };
  }
}

// ============================================
// GET MONTHLY TREND DATA
// ============================================

export async function getMonthlyTrendData(
  year: number = new Date().getFullYear(),
): Promise<ActionResult<TrendDataItem[]>> {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return { success: false, error: "Unauthorized" };
    }

    const startDate = `${year}-01-01`;
    const endDate = `${year}-12-31`;

    const { data: transactions, error } = await supabase
      .from("transactions")
      .select("type, amount, transaction_date")
      .eq("user_id", user.id)
      .gte("transaction_date", startDate)
      .lte("transaction_date", endDate)
      .returns<{ type: TransactionType; amount: number; transaction_date: string }[]>();

    if (error) {
      return { success: false, error: "Failed to fetch trend data" };
    }

    // Initialize months
    const months = [
      "Th1",
      "Th2",
      "Th3",
      "Th4",
      "Th5",
      "Th6",
      "Th7",
      "Th8",
      "Th9",
      "Th10",
      "Th11",
      "Th12",
    ];

    const trendData: TrendDataItem[] = months.map((month, index) => ({
      date: month,
      income: 0,
      expense: 0,
    }));

    // Aggregate by month
    transactions.forEach((t) => {
      const monthIndex = new Date(t.transaction_date).getMonth();
      if (t.type === "income") {
        trendData[monthIndex].income += Number(t.amount);
      } else {
        trendData[monthIndex].expense += Number(t.amount);
      }
    });

    return { success: true, data: trendData };
  } catch (error) {
    console.error("Get monthly trend data error:", error);
    return { success: false, error: "An unexpected error occurred" };
  }
}
