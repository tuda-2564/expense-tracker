"use client";

import { useState } from "react";
import { X, Plus } from "lucide-react";
import {
  createCategory,
  testConnection,
  ensureUserProfile,
  type CreateCategoryInput,
} from "@/app/actions/categories";

interface CategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const iconOptions = [
  "💰",
  "🎁",
  "📈",
  "💵",
  "🍔",
  "🚗",
  "🛍️",
  "🏠",
  "⚡",
  "🎬",
  "🏥",
  "📚",
  "💳",
  "🎯",
  "🎨",
  "✈️",
  "☕",
  "🎮",
  "💊",
  "📱",
  "💻",
  "🚲",
  "🏋️",
  "👕",
];

const colorOptions = [
  "#EF4444",
  "#F97316",
  "#F59E0B",
  "#EAB308",
  "#84CC16",
  "#22C55E",
  "#10B981",
  "#059669",
  "#06B6D4",
  "#0EA5E9",
  "#3B82F6",
  "#6366F1",
  "#8B5CF6",
  "#A855F7",
  "#D946EF",
  "#EC4899",
  "#F43F5E",
  "#6B7280",
];

export default function CategoryModal({
  isOpen,
  onClose,
  onSuccess,
}: CategoryModalProps) {
  const [formData, setFormData] = useState<CreateCategoryInput>({
    name: "",
    type: "expense",
    icon: "💳",
    color: "#EF4444",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleTestConnection = async () => {
    setError("");
    setIsLoading(true);
    try {
      console.log("Testing user profile...");
      const profileResult = await ensureUserProfile();
      console.log("Profile result:", profileResult);

      console.log("Testing connection...");
      const result = await testConnection();
      console.log("Connection result:", result);

      if (result.success) {
        setError(
          `✅ Connection OK: User ${result.data?.user?.email} | Profile: ${profileResult.success ? "✅" : "❌"}`,
        );
      } else {
        setError(`❌ Connection Error: ${result.error}`);
      }
    } catch (err) {
      console.error("Test error:", err);
      setError(`❌ Test failed: ${err}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    if (!formData.name.trim()) {
      setError("Tên danh mục không được để trống");
      setIsLoading(false);
      return;
    }

    try {
      const result = await createCategory(formData);

      if (result.success) {
        // Reset form
        setFormData({
          name: "",
          type: "expense",
          icon: "💳",
          color: "#EF4444",
        });
        onSuccess();
        onClose();
      } else {
        if (result.error === "Category name already exists") {
          setError("Tên danh mục đã tồn tại");
        } else {
          setError(result.error || "Có lỗi xảy ra");
        }
      }
    } catch (err) {
      setError("Có lỗi xảy ra khi tạo danh mục");
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex min-h-screen items-center justify-center p-4">
        <div
          className="fixed inset-0 bg-black bg-opacity-50"
          onClick={onClose}
        />

        <div className="relative w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900">
              Thêm danh mục mới
            </h2>
            <button
              onClick={onClose}
              className="rounded-lg p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-100"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="rounded-lg bg-red-50 p-3 text-red-600 text-sm">
                {error}
              </div>
            )}

            {/* Category Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tên danh mục
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, name: e.target.value }))
                }
                className="block w-full rounded-lg border border-gray-300 px-3 py-2 placeholder-gray-400 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
                placeholder="Nhập tên danh mục"
                required
              />
            </div>

            {/* Transaction Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Loại
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setFormData((prev) => ({ ...prev, type: "income" }))
                  }
                  className={`rounded-lg border px-3 py-2 text-sm font-medium ${
                    formData.type === "income"
                      ? "border-green-500 bg-green-50 text-green-700"
                      : "border-gray-300 text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  Thu nhập
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setFormData((prev) => ({ ...prev, type: "expense" }))
                  }
                  className={`rounded-lg border px-3 py-2 text-sm font-medium ${
                    formData.type === "expense"
                      ? "border-red-500 bg-red-50 text-red-700"
                      : "border-gray-300 text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  Chi tiêu
                </button>
              </div>
            </div>

            {/* Icon Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Biểu tượng
              </label>
              <div className="grid grid-cols-8 gap-2">
                {iconOptions.map((icon) => (
                  <button
                    key={icon}
                    type="button"
                    onClick={() => setFormData((prev) => ({ ...prev, icon }))}
                    className={`rounded-lg border p-2 text-xl hover:bg-gray-50 ${
                      formData.icon === icon
                        ? "border-blue-500 bg-blue-50"
                        : "border-gray-300"
                    }`}
                  >
                    {icon}
                  </button>
                ))}
              </div>
            </div>

            {/* Color Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Màu sắc
              </label>
              <div className="grid grid-cols-9 gap-2">
                {colorOptions.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setFormData((prev) => ({ ...prev, color }))}
                    className={`h-8 w-8 rounded-lg border-2 ${
                      formData.color === color
                        ? "border-gray-800"
                        : "border-gray-300"
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex gap-2 pt-4">
              <button
                type="button"
                onClick={handleTestConnection}
                disabled={isLoading}
                className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                Test
              </button>
              <button
                type="button"
                onClick={onClose}
                className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="flex-1 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? "Đang tạo..." : "Tạo danh mục"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
