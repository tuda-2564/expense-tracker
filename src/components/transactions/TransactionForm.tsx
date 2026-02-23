"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { transactionSchema, type TransactionFormData } from "@/lib/validations";
import { createTransaction } from "@/app/actions/transactions";
import { getCategories } from "@/app/actions/categories";
import type { Category, TransactionType } from "@/types/database";

interface TransactionFormProps {
  onSuccess?: () => void;
  onCancel?: () => void;
  defaultType?: TransactionType;
}

export function TransactionForm({
  onSuccess,
  onCancel,
  defaultType = "expense",
}: TransactionFormProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<TransactionFormData>({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      type: defaultType,
      transaction_date: new Date().toISOString().split("T")[0],
      note: "",
    },
  });

  const selectedType = watch("type");

  // Load categories when type changes
  useEffect(() => {
    async function loadCategories() {
      setIsLoadingCategories(true);
      const result = await getCategories(selectedType);
      if (result.success && result.data) {
        setCategories(result.data);
        // Reset category selection when type changes
        setValue("category_id", "");
      }
      setIsLoadingCategories(false);
    }
    loadCategories();
  }, [selectedType, setValue]);

  const onSubmit = async (data: TransactionFormData) => {
    setSubmitError(null);

    const result = await createTransaction({
      category_id: data.category_id,
      type: data.type,
      amount: data.amount,
      note: data.note || undefined,
      transaction_date: data.transaction_date,
    });

    if (result.success) {
      reset();
      onSuccess?.();
    } else {
      setSubmitError(result.error || "Có lỗi xảy ra");
    }
  };

  const formatCurrency = (value: string) => {
    const number = value.replace(/\D/g, "");
    return number ? parseInt(number, 10).toLocaleString("vi-VN") : "";
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {/* Transaction Type */}
      <div>
        <label className="mb-2 block text-sm font-medium text-gray-700">
          Loại giao dịch <span className="text-red-500">*</span>
        </label>
        <div className="flex gap-3">
          <label
            className={`flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border-2 p-3 transition-all ${
              selectedType === "expense"
                ? "border-red-500 bg-red-50 text-red-700"
                : "border-gray-200 hover:border-gray-300"
            }`}
          >
            <input
              type="radio"
              value="expense"
              {...register("type")}
              className="sr-only"
            />
            <span className="text-xl">💸</span>
            <span className="font-medium">Chi tiêu</span>
          </label>
          <label
            className={`flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border-2 p-3 transition-all ${
              selectedType === "income"
                ? "border-green-500 bg-green-50 text-green-700"
                : "border-gray-200 hover:border-gray-300"
            }`}
          >
            <input
              type="radio"
              value="income"
              {...register("type")}
              className="sr-only"
            />
            <span className="text-xl">💰</span>
            <span className="font-medium">Thu nhập</span>
          </label>
        </div>
        {errors.type && (
          <p className="mt-1 text-sm text-red-600">{errors.type.message}</p>
        )}
      </div>

      {/* Amount */}
      <div>
        <label
          htmlFor="amount"
          className="mb-2 block text-sm font-medium text-gray-700"
        >
          Số tiền (VND) <span className="text-red-500">*</span>
        </label>
        <input
          id="amount"
          type="number"
          placeholder="0"
          {...register("amount", { valueAsNumber: true })}
          className={`w-full rounded-lg border px-4 py-3 text-lg font-semibold focus:outline-none focus:ring-2 ${
            errors.amount
              ? "border-red-300 focus:ring-red-500"
              : "border-gray-300 focus:ring-blue-500"
          }`}
        />
        {errors.amount && (
          <p className="mt-1 text-sm text-red-600">{errors.amount.message}</p>
        )}
      </div>

      {/* Category */}
      <div>
        <label
          htmlFor="category"
          className="mb-2 block text-sm font-medium text-gray-700"
        >
          Danh mục <span className="text-red-500">*</span>
        </label>
        {isLoadingCategories ? (
          <div className="flex h-12 items-center justify-center rounded-lg border border-gray-300 bg-gray-50">
            <span className="text-sm text-gray-500">Đang tải...</span>
          </div>
        ) : categories.length === 0 ? (
          <div className="rounded-lg border border-yellow-300 bg-yellow-50 p-3 text-sm text-yellow-700">
            Chưa có danh mục nào. Vui lòng tạo danh mục trước.
          </div>
        ) : (
          <select
            id="category"
            {...register("category_id")}
            className={`w-full rounded-lg border px-4 py-3 focus:outline-none focus:ring-2 ${
              errors.category_id
                ? "border-red-300 focus:ring-red-500"
                : "border-gray-300 focus:ring-blue-500"
            }`}
          >
            <option value="">-- Chọn danh mục --</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.icon} {category.name}
              </option>
            ))}
          </select>
        )}
        {errors.category_id && (
          <p className="mt-1 text-sm text-red-600">
            {errors.category_id.message}
          </p>
        )}
      </div>

      {/* Date */}
      <div>
        <label
          htmlFor="date"
          className="mb-2 block text-sm font-medium text-gray-700"
        >
          Ngày giao dịch <span className="text-red-500">*</span>
        </label>
        <input
          id="date"
          type="date"
          {...register("transaction_date")}
          className={`w-full rounded-lg border px-4 py-3 focus:outline-none focus:ring-2 ${
            errors.transaction_date
              ? "border-red-300 focus:ring-red-500"
              : "border-gray-300 focus:ring-blue-500"
          }`}
        />
        {errors.transaction_date && (
          <p className="mt-1 text-sm text-red-600">
            {errors.transaction_date.message}
          </p>
        )}
      </div>

      {/* Note */}
      <div>
        <label
          htmlFor="note"
          className="mb-2 block text-sm font-medium text-gray-700"
        >
          Ghi chú
        </label>
        <textarea
          id="note"
          rows={3}
          placeholder="Nhập ghi chú (không bắt buộc)"
          {...register("note")}
          className={`w-full resize-none rounded-lg border px-4 py-3 focus:outline-none focus:ring-2 ${
            errors.note
              ? "border-red-300 focus:ring-red-500"
              : "border-gray-300 focus:ring-blue-500"
          }`}
        />
        {errors.note && (
          <p className="mt-1 text-sm text-red-600">{errors.note.message}</p>
        )}
      </div>

      {/* Submit Error */}
      {submitError && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {submitError}
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 rounded-lg border border-gray-300 px-4 py-3 font-medium text-gray-700 hover:bg-gray-50"
          >
            Hủy
          </button>
        )}
        <button
          type="submit"
          disabled={isSubmitting || categories.length === 0}
          className={`flex-1 rounded-lg px-4 py-3 font-medium text-white transition-colors ${
            selectedType === "expense"
              ? "bg-red-600 hover:bg-red-700 disabled:bg-red-300"
              : "bg-green-600 hover:bg-green-700 disabled:bg-green-300"
          } disabled:cursor-not-allowed`}
        >
          {isSubmitting ? "Đang lưu..." : "Lưu giao dịch"}
        </button>
      </div>
    </form>
  );
}
