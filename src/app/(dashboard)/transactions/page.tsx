import { Receipt } from "lucide-react";
import { AddTransactionButton } from "@/components/transactions";

export default function TransactionsPage() {
  return (
    <div className="p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
            Giao dịch
          </h1>
          <p className="mt-1 text-gray-500">
            Quản lý tất cả các giao dịch thu chi
          </p>
        </div>
        <AddTransactionButton />
      </div>

      {/* Placeholder content */}
      <div className="rounded-xl border border-gray-200 bg-white p-12 text-center shadow-sm">
        <Receipt className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-4 text-lg font-medium text-gray-900">
          Trang giao dịch
        </h3>
        <p className="mt-2 text-gray-500">
          Danh sách giao dịch sẽ được hiển thị ở đây
        </p>
      </div>
    </div>
  );
}
