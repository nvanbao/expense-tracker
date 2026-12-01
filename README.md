# expense-tracker

![Tests](https://github.com/nvanbao/expense-tracker/actions/workflows/tests.yml/badge.svg)

Ứng dụng theo dõi chi tiêu cá nhân viết bằng HTML, CSS và JavaScript thuần, không cần cài thư viện. Phần xử lý nghiệp vụ nằm riêng trong `logic.js` và được kiểm thử tự động.

## Tính năng
- Thêm khoản chi: số tiền (gõ `50000`, `50.000`, `50k` hay `1,5tr` đều được), danh mục, ghi chú, ngày
- Kiểm tra dữ liệu: số tiền, danh mục và ngày phải hợp lệ
- Danh sách khoản chi (mới nhất trước), xóa từng khoản
- Lọc theo tháng, tổng chi và thống kê theo danh mục (có thanh phần trăm)
- Xuất CSV (mở được bằng Excel, hiển thị đúng tiếng Việt)
- Dữ liệu lưu trong trình duyệt (localStorage)
- Giao diện tối theo cài đặt hệ thống

## Cách chạy
Mở file `index.html` bằng trình duyệt.

## Chạy test
Cần Node.js 20 trở lên:

    npm test

## Cấu trúc
- `logic.js`: các hàm thuần (đọc số tiền, định dạng VND, kiểm tra dữ liệu, thống kê, CSV)
- `logic.test.js`: unit test bằng `node:test`
- `app.js`: giao diện và lưu trữ
- `.github/workflows/tests.yml`: tự chạy test trên GitHub Actions

## Demo
https://nvanbao.github.io/expense-tracker/
