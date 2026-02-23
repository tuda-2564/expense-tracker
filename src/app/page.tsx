import Link from "next/link";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-blue-50 to-white px-4">
      <main className="text-center">
        {/* Logo */}
        <div className="mb-8 flex justify-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-blue-600 text-4xl shadow-lg">
            💰
          </div>
        </div>

        {/* Title */}
        <h1 className="mb-4 text-4xl font-bold text-gray-900 sm:text-5xl">
          Expense Tracker
        </h1>
        <p className="mb-8 max-w-md text-lg text-gray-600 mx-auto">
          Quản lý chi tiêu cá nhân thông minh. Theo dõi thu chi, phân loại và
          xem báo cáo trực quan.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
          <Link
            href="/login"
            className="rounded-lg bg-blue-600 px-8 py-3 font-medium text-white shadow-md transition hover:bg-blue-700"
          >
            Đăng nhập
          </Link>
          <Link
            href="/signup"
            className="rounded-lg border border-gray-300 bg-white px-8 py-3 font-medium text-gray-700 shadow-sm transition hover:bg-gray-50"
          >
            Đăng ký
          </Link>
        </div>

        {/* Features */}
        <div className="mt-16 grid gap-8 sm:grid-cols-3">
          <Link
            href="/dashboard"
            className="group rounded-xl bg-white p-6 shadow-sm transition hover:shadow-md hover:bg-gray-50"
          >
            <div className="mb-4 text-3xl group-hover:scale-110 transition-transform">
              📊
            </div>
            <h3 className="mb-2 font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
              Dashboard
            </h3>
            <p className="text-sm text-gray-600">
              Xem tổng quan tài chính theo ngày, tuần, tháng
            </p>
          </Link>

          <Link
            href="/categories"
            className="group rounded-xl bg-white p-6 shadow-sm transition hover:shadow-md hover:bg-gray-50"
          >
            <div className="mb-4 text-3xl group-hover:scale-110 transition-transform">
              🏷️
            </div>
            <h3 className="mb-2 font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
              Phân loại
            </h3>
            <p className="text-sm text-gray-600">
              Tự động phân loại giao dịch theo danh mục
            </p>
          </Link>

          <Link
            href="/transactions"
            className="group rounded-xl bg-white p-6 shadow-sm transition hover:shadow-md hover:bg-gray-50"
          >
            <div className="mb-4 text-3xl group-hover:scale-110 transition-transform">
              📈
            </div>
            <h3 className="mb-2 font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
              Báo cáo
            </h3>
            <p className="text-sm text-gray-600">
              Biểu đồ trực quan giúp hiểu rõ chi tiêu
            </p>
          </Link>
        </div>

        {/* Call to Action Footer */}
        <div className="mt-12 rounded-xl bg-blue-50 p-6 text-center">
          <h3 className="mb-2 text-lg font-semibold text-gray-900">
            Bắt đầu quản lý tài chính ngay hôm nay!
          </h3>
          <p className="mb-4 text-gray-600">
            Miễn phí và dễ sử dụng cho mọi người
          </p>
          <Link
            href="/signup"
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-2 font-medium text-white shadow-sm transition hover:bg-blue-700"
          >
            <span>🚀</span>
            Tạo tài khoản miễn phí
          </Link>
        </div>
      </main>
    </div>
  );
}
