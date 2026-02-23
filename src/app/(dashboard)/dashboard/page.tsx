import { Suspense } from "react";
import {
  getDashboardSummary,
  getCategoryChartData,
  getMonthlyTrendData,
} from "@/app/actions/dashboard";
import { ExpensePieChart, MonthlyBarChart } from "@/components/charts";
import { AddTransactionButton } from "@/components/transactions";

// ============================================
// SUMMARY CARDS
// ============================================

async function SummaryCards() {
  const result = await getDashboardSummary("month");

  if (!result.success || !result.data) {
    return (
      <div className="rounded-lg bg-red-50 p-4 text-red-600">
        Không thể tải dữ liệu tổng quan
      </div>
    );
  }

  const { total_income, total_expense, balance } = result.data;

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
      maximumFractionDigits: 0,
    }).format(value);
  };

  const cards = [
    {
      title: "Tổng thu nhập",
      value: formatCurrency(total_income),
      icon: "💰",
      color: "bg-green-50 text-green-700 border-green-200",
    },
    {
      title: "Tổng chi tiêu",
      value: formatCurrency(total_expense),
      icon: "💸",
      color: "bg-red-50 text-red-700 border-red-200",
    },
    {
      title: "Số dư",
      value: formatCurrency(balance),
      icon: "💵",
      color:
        balance >= 0
          ? "bg-blue-50 text-blue-700 border-blue-200"
          : "bg-orange-50 text-orange-700 border-orange-200",
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-3">
      {cards.map((card) => (
        <div key={card.title} className={`rounded-xl border p-6 ${card.color}`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium opacity-80">{card.title}</p>
              <p className="mt-2 text-2xl font-bold">{card.value}</p>
            </div>
            <span className="text-3xl">{card.icon}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

// ============================================
// EXPENSE PIE CHART SECTION
// ============================================

async function ExpenseChartSection() {
  const result = await getCategoryChartData("month", "expense");

  if (!result.success || !result.data) {
    return (
      <div className="rounded-lg bg-red-50 p-4 text-red-600">
        Không thể tải dữ liệu biểu đồ
      </div>
    );
  }

  return <ExpensePieChart data={result.data} />;
}

// ============================================
// MONTHLY TREND CHART SECTION
// ============================================

async function MonthlyTrendSection() {
  const currentYear = new Date().getFullYear();
  const result = await getMonthlyTrendData(currentYear);

  if (!result.success || !result.data) {
    return (
      <div className="rounded-lg bg-red-50 p-4 text-red-600">
        Không thể tải dữ liệu xu hướng
      </div>
    );
  }

  return <MonthlyBarChart data={result.data} />;
}

// ============================================
// LOADING SKELETONS
// ============================================

function SummaryCardsSkeleton() {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className="animate-pulse rounded-xl border border-gray-200 bg-gray-50 p-6"
        >
          <div className="h-4 w-24 rounded bg-gray-200" />
          <div className="mt-4 h-8 w-32 rounded bg-gray-200" />
        </div>
      ))}
    </div>
  );
}

function ChartSkeleton() {
  return (
    <div className="flex h-[300px] animate-pulse items-center justify-center rounded-lg bg-gray-100">
      <div className="h-32 w-32 rounded-full bg-gray-200" />
    </div>
  );
}

// ============================================
// MAIN DASHBOARD PAGE
// ============================================

export default function DashboardPage() {
  const currentMonth = new Date().toLocaleDateString("vi-VN", {
    month: "long",
    year: "numeric",
  });

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
            Dashboard
          </h1>
          <p className="mt-1 text-gray-500">
            Tổng quan tài chính {currentMonth}
          </p>
        </div>
        <AddTransactionButton />
      </div>

      {/* Summary Cards */}
      <Suspense fallback={<SummaryCardsSkeleton />}>
        <SummaryCards />
      </Suspense>

      {/* Charts Grid */}
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {/* Expense Pie Chart */}
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-gray-900">
            Chi tiêu theo danh mục
          </h2>
          <Suspense fallback={<ChartSkeleton />}>
            <ExpenseChartSection />
          </Suspense>
        </div>

        {/* Monthly Bar Chart */}
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-gray-900">
            Thu nhập & Chi tiêu theo tháng
          </h2>
          <Suspense fallback={<ChartSkeleton />}>
            <MonthlyTrendSection />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
