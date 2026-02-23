# Database Schema - Expense Tracker

## Tổng quan

Sơ đồ cơ sở dữ liệu cho ứng dụng quản lý chi tiêu cá nhân, sử dụng Supabase (PostgreSQL).

## Entity Relationship Diagram

```speckit-db
---
title: Expense Tracker Database Schema
---

table users {
  id uuid [pk, note: "Supabase Auth user ID"]
  email varchar(255) [unique, not null]
  full_name varchar(100)
  avatar_url text
  created_at timestamp [default: "now()"]
  updated_at timestamp [default: "now()"]
}

table categories {
  id uuid [pk, default: "gen_random_uuid()"]
  user_id uuid [ref: > users.id, not null, note: "Owner of the category"]
  name varchar(50) [not null, note: "Tên danh mục: Ăn uống, Lương, Di chuyển, Shopping..."]
  type enum("income", "expense") [not null, note: "Loại: Thu nhập hoặc Chi tiêu"]
  icon varchar(50) [note: "Icon name for UI display"]
  color varchar(7) [note: "Hex color code for UI"]
  is_default boolean [default: false, note: "Danh mục mặc định của hệ thống"]
  created_at timestamp [default: "now()"]
  updated_at timestamp [default: "now()"]

  indexes {
    (user_id, name) [unique]
  }
}

table transactions {
  id uuid [pk, default: "gen_random_uuid()"]
  user_id uuid [ref: > users.id, not null, note: "Owner of the transaction"]
  category_id uuid [ref: > categories.id, not null, note: "Danh mục giao dịch"]
  type enum("income", "expense") [not null, note: "Thu hoặc Chi"]
  amount decimal(15,2) [not null, note: "Số tiền giao dịch"]
  note text [note: "Ghi chú cho giao dịch"]
  transaction_date date [not null, note: "Ngày giao dịch"]
  created_at timestamp [default: "now()"]
  updated_at timestamp [default: "now()"]

  indexes {
    user_id [name: "idx_transactions_user"]
    transaction_date [name: "idx_transactions_date"]
    (user_id, transaction_date) [name: "idx_transactions_user_date"]
    (user_id, category_id) [name: "idx_transactions_user_category"]
  }
}
```

## Mô tả chi tiết các bảng

### 1. Users (Người dùng)

| Cột        | Kiểu dữ liệu | Ràng buộc        | Mô tả               |
| ---------- | ------------ | ---------------- | ------------------- |
| id         | UUID         | PK               | ID từ Supabase Auth |
| email      | VARCHAR(255) | UNIQUE, NOT NULL | Email đăng nhập     |
| full_name  | VARCHAR(100) | -                | Họ tên người dùng   |
| avatar_url | TEXT         | -                | URL ảnh đại diện    |
| created_at | TIMESTAMP    | DEFAULT now()    | Thời gian tạo       |
| updated_at | TIMESTAMP    | DEFAULT now()    | Thời gian cập nhật  |

### 2. Categories (Danh mục)

| Cột        | Kiểu dữ liệu | Ràng buộc               | Mô tả                   |
| ---------- | ------------ | ----------------------- | ----------------------- |
| id         | UUID         | PK                      | ID danh mục             |
| user_id    | UUID         | FK → users.id, NOT NULL | Chủ sở hữu danh mục     |
| name       | VARCHAR(50)  | NOT NULL                | Tên danh mục            |
| type       | ENUM         | NOT NULL                | "income" hoặc "expense" |
| icon       | VARCHAR(50)  | -                       | Tên icon hiển thị       |
| color      | VARCHAR(7)   | -                       | Mã màu hex              |
| is_default | BOOLEAN      | DEFAULT false           | Danh mục mặc định       |
| created_at | TIMESTAMP    | DEFAULT now()           | Thời gian tạo           |
| updated_at | TIMESTAMP    | DEFAULT now()           | Thời gian cập nhật      |

### 3. Transactions (Giao dịch)

| Cột              | Kiểu dữ liệu  | Ràng buộc                    | Mô tả                               |
| ---------------- | ------------- | ---------------------------- | ----------------------------------- |
| id               | UUID          | PK                           | ID giao dịch                        |
| user_id          | UUID          | FK → users.id, NOT NULL      | Chủ sở hữu giao dịch                |
| category_id      | UUID          | FK → categories.id, NOT NULL | Danh mục của giao dịch              |
| type             | ENUM          | NOT NULL                     | "income" (Thu) hoặc "expense" (Chi) |
| amount           | DECIMAL(15,2) | NOT NULL                     | Số tiền                             |
| note             | TEXT          | -                            | Ghi chú                             |
| transaction_date | DATE          | NOT NULL                     | Ngày giao dịch                      |
| created_at       | TIMESTAMP     | DEFAULT now()                | Thời gian tạo                       |
| updated_at       | TIMESTAMP     | DEFAULT now()                | Thời gian cập nhật                  |

## Danh mục mặc định (Default Categories)

### Thu nhập (Income)

- 💰 Lương (Salary)
- 🎁 Thưởng (Bonus)
- 📈 Đầu tư (Investment)
- 💵 Khác (Other Income)

### Chi tiêu (Expense)

- 🍔 Ăn uống (Food & Dining)
- 🚗 Di chuyển (Transportation)
- 🛍️ Shopping
- 🏠 Nhà cửa (Housing)
- ⚡ Hóa đơn (Bills & Utilities)
- 🎬 Giải trí (Entertainment)
- 🏥 Sức khỏe (Healthcare)
- 📚 Giáo dục (Education)
- 💳 Khác (Other Expense)

## Row Level Security (RLS) Policies

```sql
-- Users chỉ có thể xem/sửa dữ liệu của chính mình
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

-- Policy cho users
CREATE POLICY "Users can view own profile" ON users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON users
  FOR UPDATE USING (auth.uid() = id);

-- Policy cho categories
CREATE POLICY "Users can CRUD own categories" ON categories
  FOR ALL USING (auth.uid() = user_id);

-- Policy cho transactions
CREATE POLICY "Users can CRUD own transactions" ON transactions
  FOR ALL USING (auth.uid() = user_id);

-- Policy cho phép user tạo profile của chính mình
CREATE POLICY "Users can insert their own profile" ON users
FOR INSERT
WITH CHECK (auth.uid() = id);
```
