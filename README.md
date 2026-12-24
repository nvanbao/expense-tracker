# expense-tracker

![Tests](https://github.com/nvanbao/expense-tracker/actions/workflows/tests.yml/badge.svg)

Ứng dụng theo dõi chi tiêu cá nhân viết bằng HTML, CSS và JavaScript thuần, không cần cài thư viện. Phần xử lý nghiệp vụ nằm riêng trong `logic.js` và được kiểm thử tự động với **40 unit test** qua `node:test`.

## Tính năng
- Thêm và chỉnh sửa khoản chi: số tiền (gõ `50000`, `50.000`, `50k` hay `1,5tr` đều được), danh mục, ghi chú, ngày
- Kiểm tra dữ liệu chặt chẽ: số tiền, danh mục và ngày phải hợp lệ
- Đặt ngân sách theo tháng (`YYYY-MM`): hiển thị thanh tiến độ và cảnh báo màu vàng (≥ 80%) hoặc đỏ (vượt ngân sách)
- Lọc kết hợp theo tháng, danh mục và tìm kiếm nhanh theo từ khóa ghi chú
- Sắp xếp danh sách theo ngày (mới nhất/cũ nhất) hoặc theo số tiền (cao/thấp)
- Tổng chi, khoản chi lớn nhất, trung bình mỗi ngày và thống kê trực quan theo từng danh mục (có thanh phần trăm)
- Xuất CSV (mở được bằng Excel, hiển thị đúng tiếng Việt)
- Sao lưu & khôi phục dữ liệu qua file JSON (có kiểm tra dữ liệu hợp lệ), kèm nút Xóa tất cả có xác nhận
- Dữ liệu lưu tự động trong trình duyệt (`localStorage`)
- Giao diện tối (Dark mode) theo cài đặt hệ thống

## Cách chạy
Mở file `index.html` bằng trình duyệt hoặc dùng trực tiếp bản live trên GitHub Pages.

## Chạy test
Cần Node.js 20 trở lên:

    npm test

## Cấu trúc
- `logic.js`: các hàm thuần (đọc số tiền, định dạng VND, kiểm tra dữ liệu, cập nhật khoản chi, ngân sách, lọc & tìm kiếm, thống kê, CSV)
- `logic.test.js`: 40 unit test bằng `node:test`
- `app.js`: giao diện, sự kiện và lưu trữ `localStorage`
- `.github/workflows/tests.yml`: tự chạy test trên GitHub Actions

## Demo
https://nvanbao.github.io/expense-tracker/
