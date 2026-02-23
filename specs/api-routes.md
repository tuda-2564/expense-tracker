# API Routes - Expense Tracker

## Tổng quan

Định nghĩa các API endpoints cho ứng dụng Expense Tracker sử dụng Next.js App Router.

## Base URL

```
/api
```

## Authentication

Tất cả API routes (trừ auth) yêu cầu xác thực thông qua Supabase Auth session.

---

## API Endpoints Diagram

```speckit-api
---
title: Expense Tracker API Routes
baseUrl: /api
---

group Authentication {
  POST /auth/signup [tag: auth]
    description: "Đăng ký tài khoản mới"
    body: {
      email: string [required]
      password: string [required]
      full_name: string
    }
    response 201: {
      user: User
      session: Session
    }
    response 400: { error: string }

  POST /auth/login [tag: auth]
    description: "Đăng nhập"
    body: {
      email: string [required]
      password: string [required]
    }
    response 200: {
      user: User
      session: Session
    }
    response 401: { error: string }

  POST /auth/logout [tag: auth]
    description: "Đăng xuất"
    response 200: { message: string }

  GET /auth/me [tag: auth]
    description: "Lấy thông tin user hiện tại"
    response 200: { user: User }
    response 401: { error: string }
}

group Categories {
  GET /categories [tag: categories]
    description: "Lấy danh sách categories của user"
    query: {
      type: enum(income, expense) [optional, note: "Lọc theo loại"]
    }
    response 200: {
      categories: Category[]
    }

  POST /categories [tag: categories]
    description: "Tạo category mới"
    body: {
      name: string [required]
      type: enum(income, expense) [required]
      icon: string
      color: string
    }
    response 201: { category: Category }
    response 400: { error: string }

  GET /categories/:id [tag: categories]
    description: "Lấy chi tiết category"
    params: {
      id: uuid [required]
    }
    response 200: { category: Category }
    response 404: { error: string }

  PUT /categories/:id [tag: categories]
    description: "Cập nhật category"
    params: {
      id: uuid [required]
    }
    body: {
      name: string
      icon: string
      color: string
    }
    response 200: { category: Category }
    response 404: { error: string }

  DELETE /categories/:id [tag: categories]
    description: "Xóa category"
    params: {
      id: uuid [required]
    }
    response 200: { message: string }
    response 400: { error: "Cannot delete category with transactions" }
    response 404: { error: string }
}

group Transactions {
  GET /transactions [tag: transactions]
    description: "Lấy danh sách giao dịch với filter"
    query: {
      page: number [default: 1]
      limit: number [default: 20]
      type: enum(income, expense) [optional]
      category_id: uuid [optional]
      start_date: date [optional, note: "Format: YYYY-MM-DD"]
      end_date: date [optional, note: "Format: YYYY-MM-DD"]
      search: string [optional, note: "Tìm trong note"]
      sort: enum(date_asc, date_desc, amount_asc, amount_desc) [default: date_desc]
    }
    response 200: {
      transactions: Transaction[]
      pagination: {
        page: number
        limit: number
        total: number
        total_pages: number
      }
    }

  POST /transactions [tag: transactions]
    description: "Tạo giao dịch mới"
    body: {
      category_id: uuid [required]
      type: enum(income, expense) [required]
      amount: number [required, note: "Số dương"]
      note: string
      transaction_date: date [required, note: "Format: YYYY-MM-DD"]
    }
    response 201: { transaction: Transaction }
    response 400: { error: string }

  GET /transactions/:id [tag: transactions]
    description: "Lấy chi tiết giao dịch"
    params: {
      id: uuid [required]
    }
    response 200: { transaction: Transaction }
    response 404: { error: string }

  PUT /transactions/:id [tag: transactions]
    description: "Cập nhật giao dịch"
    params: {
      id: uuid [required]
    }
    body: {
      category_id: uuid
      type: enum(income, expense)
      amount: number
      note: string
      transaction_date: date
    }
    response 200: { transaction: Transaction }
    response 404: { error: string }

  DELETE /transactions/:id [tag: transactions]
    description: "Xóa giao dịch"
    params: {
      id: uuid [required]
    }
    response 200: { message: string }
    response 404: { error: string }
}

group Dashboard & Reports {
  GET /dashboard/summary [tag: dashboard]
    description: "Lấy tổng quan tài chính"
    query: {
      period: enum(day, week, month, year) [default: month]
      date: date [optional, note: "Ngày tham chiếu, mặc định là hôm nay"]
    }
    response 200: {
      total_income: number
      total_expense: number
      balance: number
      period_start: date
      period_end: date
    }

  GET /dashboard/chart [tag: dashboard]
    description: "Lấy dữ liệu biểu đồ chi tiêu theo category"
    query: {
      period: enum(day, week, month, year) [default: month]
      date: date [optional]
      type: enum(income, expense) [default: expense]
    }
    response 200: {
      chart_data: {
        category_id: uuid
        category_name: string
        category_color: string
        amount: number
        percentage: number
      }[]
    }

  GET /dashboard/trend [tag: dashboard]
    description: "Lấy xu hướng thu chi theo thời gian"
    query: {
      period: enum(week, month, year) [default: month]
      date: date [optional]
    }
    response 200: {
      trend_data: {
        date: string
        income: number
        expense: number
      }[]
    }
}

group Export {
  GET /export/csv [tag: export]
    description: "Xuất dữ liệu giao dịch ra file CSV"
    query: {
      start_date: date [optional]
      end_date: date [optional]
      category_id: uuid [optional]
      type: enum(income, expense) [optional]
    }
    response 200: file(text/csv)
    headers: {
      Content-Disposition: "attachment; filename=transactions.csv"
    }
}

group User Profile {
  GET /users/profile [tag: users]
    description: "Lấy thông tin profile"
    response 200: { user: User }

  PUT /users/profile [tag: users]
    description: "Cập nhật profile"
    body: {
      full_name: string
      avatar_url: string
    }
    response 200: { user: User }
}
```

---

## Data Types

### User

```typescript
interface User {
  id: string; // UUID
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  created_at: string; // ISO 8601
  updated_at: string; // ISO 8601
}
```

### Category

```typescript
interface Category {
  id: string; // UUID
  user_id: string; // UUID
  name: string;
  type: "income" | "expense";
  icon: string | null;
  color: string | null;
  is_default: boolean;
  created_at: string; // ISO 8601
  updated_at: string; // ISO 8601
}
```

### Transaction

```typescript
interface Transaction {
  id: string; // UUID
  user_id: string; // UUID
  category_id: string; // UUID
  category?: Category; // Included when populated
  type: "income" | "expense";
  amount: number;
  note: string | null;
  transaction_date: string; // YYYY-MM-DD
  created_at: string; // ISO 8601
  updated_at: string; // ISO 8601
}
```

---

## Error Response Format

Tất cả error responses theo format thống nhất:

```typescript
interface ErrorResponse {
  error: string;
  code?: string; // Error code for client handling
  details?: unknown; // Additional error details
}
```

### HTTP Status Codes

| Status | Ý nghĩa                            |
| ------ | ---------------------------------- |
| 200    | OK - Thành công                    |
| 201    | Created - Tạo mới thành công       |
| 400    | Bad Request - Request không hợp lệ |
| 401    | Unauthorized - Chưa xác thực       |
| 403    | Forbidden - Không có quyền         |
| 404    | Not Found - Không tìm thấy         |
| 500    | Internal Server Error - Lỗi server |

---

## Next.js App Router File Structure

```
src/app/api/
├── auth/
│   ├── signup/
│   │   └── route.ts
│   ├── login/
│   │   └── route.ts
│   ├── logout/
│   │   └── route.ts
│   └── me/
│       └── route.ts
├── categories/
│   ├── route.ts           # GET, POST
│   └── [id]/
│       └── route.ts       # GET, PUT, DELETE
├── transactions/
│   ├── route.ts           # GET, POST
│   └── [id]/
│       └── route.ts       # GET, PUT, DELETE
├── dashboard/
│   ├── summary/
│   │   └── route.ts       # GET
│   ├── chart/
│   │   └── route.ts       # GET
│   └── trend/
│       └── route.ts       # GET
├── export/
│   └── csv/
│       └── route.ts       # GET
└── users/
    └── profile/
        └── route.ts       # GET, PUT
```
