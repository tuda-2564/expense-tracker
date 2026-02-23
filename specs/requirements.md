Software Requirement Specification: Expense Tracker

1. Tổng quan dự án
   Ứng dụng quản lý chi tiêu cá nhân giúp người dùng theo dõi dòng tiền (Thu/Chi), phân loại dữ liệu và xem báo cáo trực quan.

2. Các chức năng chính (Core Features)
   2.1 Quản lý giao dịch (Transactions)
   Tạo mới: Người dùng có thể nhập số tiền, chọn loại (Thu hoặc Chi), ngày giao dịch và ghi chú.

Gắn Category: Mỗi giao dịch bắt buộc thuộc về một danh mục (ví dụ: Ăn uống, Lương, Di chuyển, Shopping).

Danh sách: Hiển thị lịch sử giao dịch theo thứ tự thời gian mới nhất.

2.2 Dashboard & Báo cáo
Chế độ xem: Tổng hợp dữ liệu theo Ngày / Tuần / Tháng.

Visual: Biểu đồ (Pie Chart hoặc Bar Chart) thể hiện tỷ lệ chi tiêu giữa các Categories.

Số dư: Hiển thị Tổng thu, Tổng chi và Số dư hiện tại (Balance).

2.3 Bộ lọc & Tìm kiếm (Filter & Search)
Tìm kiếm: Theo từ khóa trong phần Ghi chú (Note).

Lọc: Theo Khoảng ngày (Date Range) và theo Danh mục (Category).

2.4 Xuất dữ liệu (Data Export)
Export CSV: Cho phép người dùng tải xuống toàn bộ hoặc danh sách giao dịch đã lọc dưới định dạng file .csv.

3. Yêu cầu kỹ thuật (Tech Stack)
   Frontend/Backend: Next.js (App Router).

Language: TypeScript.

Database & Auth: Supabase.

Styling: Tailwind CSS.

Deployment: Vercel hoặc Cloudflare Workers.
