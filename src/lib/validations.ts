import { z } from "zod";

// ============================================
// TRANSACTION SCHEMA
// ============================================

export const transactionSchema = z.object({
  category_id: z
    .string({
      message: "Vui lòng chọn danh mục",
    })
    .uuid("ID danh mục không hợp lệ"),

  type: z.enum(["income", "expense"], {
    message: "Vui lòng chọn loại giao dịch",
  }),

  amount: z
    .number({
      message: "Vui lòng nhập số tiền hợp lệ",
    })
    .positive("Số tiền phải lớn hơn 0")
    .max(999999999999, "Số tiền quá lớn"),

  note: z
    .string()
    .max(500, "Ghi chú không được quá 500 ký tự")
    .optional()
    .nullable(),

  transaction_date: z
    .string({ message: "Vui lòng chọn ngày giao dịch" })
    .min(1, "Vui lòng chọn ngày giao dịch")
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Ngày phải có định dạng YYYY-MM-DD"),
});

export type TransactionFormData = z.infer<typeof transactionSchema>;

// ============================================
// CATEGORY SCHEMA
// ============================================

export const categorySchema = z.object({
  name: z
    .string({ message: "Vui lòng nhập tên danh mục" })
    .min(1, "Tên danh mục không được để trống")
    .max(50, "Tên danh mục không được quá 50 ký tự"),

  type: z.enum(["income", "expense"], {
    message: "Vui lòng chọn loại danh mục",
  }),

  icon: z.string().max(50).optional().nullable(),

  color: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/, "Mã màu không hợp lệ")
    .optional()
    .nullable(),
});

export type CategoryFormData = z.infer<typeof categorySchema>;
