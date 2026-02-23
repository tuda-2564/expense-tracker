"use client";

import { useState, useEffect } from "react";
import { Tags, Plus, Trash2, Edit } from "lucide-react";
import { getCategories, deleteCategory } from "@/app/actions/categories";
import CategoryModal from "@/components/CategoryModal";
import type { Category } from "@/types/database";

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [error, setError] = useState("");
  const [selectedType, setSelectedType] = useState<
    "all" | "income" | "expense"
  >("all");

  const loadCategories = async () => {
    try {
      const result = await getCategories();
      if (result.success && result.data) {
        setCategories(result.data);
      } else {
        setError(result.error || "Lỗi tải danh mục");
      }
    } catch (err) {
      setError("Có lỗi xảy ra khi tải danh mục");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleDeleteCategory = async (categoryId: string) => {
    if (!confirm("Bạn có chắc muốn xóa danh mục này?")) return;

    try {
      const result = await deleteCategory(categoryId);
      if (result.success) {
        await loadCategories();
      } else {
        alert(result.error || "Không thể xóa danh mục");
      }
    } catch (err) {
      alert("Có lỗi xảy ra khi xóa danh mục");
    }
  };

  const filteredCategories = categories.filter((category) => {
    if (selectedType === "all") return true;
    return category.type === selectedType;
  });

  if (isLoading) {
    return (
      <div className="p-4 sm:p-6 lg:p-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-500">Đang tải...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
            Danh mục
          </h1>
          <p className="mt-1 text-gray-500">Quản lý các danh mục thu chi</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700"
        >
          <Plus className="h-5 w-5" />
          <span>Thêm danh mục</span>
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-6 rounded-lg bg-red-50 p-4 text-red-600 text-sm">
          {error}
        </div>
      )}

      {/* Filter Tabs */}
      <div className="mb-6">
        <div className="flex space-x-1 rounded-lg bg-gray-100 p-1">
          {[
            { key: "all", label: "Tất cả" },
            { key: "income", label: "Thu nhập" },
            { key: "expense", label: "Chi tiêu" },
          ].map((tab) => (
            <button
              key={tab.key}
              // eslint-disable-next-line
              onClick={() => setSelectedType(tab.key as any)}
              className={`flex-1 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                selectedType === tab.key
                  ? "bg-white text-gray-900 shadow"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Categories Grid */}
      {filteredCategories.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white p-12 text-center shadow-sm">
          <Tags className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-4 text-lg font-medium text-gray-900">
            {selectedType === "all"
              ? "Chưa có danh mục"
              : `Chưa có danh mục ${selectedType === "income" ? "thu nhập" : "chi tiêu"}`}
          </h3>
          <p className="mt-2 text-gray-500">
            {/* eslint-disable-next-line */}
            Nhấn "Thêm danh mục" để tạo danh mục mới
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredCategories.map((category) => (
            <div
              key={category.id}
              className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-10 w-10 items-center justify-center rounded-lg text-lg"
                    style={{ backgroundColor: category.color || "#6B7280" }}
                  >
                    {category.icon || "📁"}
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900">
                      {category.name}
                    </h3>
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${
                        category.type === "income"
                          ? "bg-green-100 text-green-800"
                          : "bg-red-100 text-red-800"
                      }`}
                    >
                      {category.type === "income" ? "Thu nhập" : "Chi tiêu"}
                    </span>
                  </div>
                </div>

                {/* Action buttons */}
                <div className="flex gap-1">
                  <button
                    onClick={() => handleDeleteCategory(category.id)}
                    className="rounded-lg p-1 text-gray-400 hover:text-red-600 hover:bg-red-50"
                    title="Xóa danh mục"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Category Modal */}
      <CategoryModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={loadCategories}
      />
    </div>
  );
}
