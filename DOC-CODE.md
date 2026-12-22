# Tự ôn trước buổi phỏng vấn

## 1. Nút thêm hoạt động ra sao?

Trong App.tsx tìm plus, toggle, add và commit. Khi bấm dấu cộng, toggle kiểm tra suất đã lưu chưa. Nếu trùng giờ, ask đặt ứng viên để React hiển thị Conflict. Khi đồng ý, replaceConflicts bỏ các suất trùng, commit giữ bản cũ để hoàn tác rồi cập nhật Redux. useEffect lưu ID vào localStorage.

Thử tự giải thích vì sao hai suất 16h–17h và 17h–18h không trùng. Đọc hàm clashes trong planner.ts rồi thay một mốc giờ trong bài test.

## 2. React quản lý những gì?

useState giữ bộ lọc, hộp thoại và chế độ xem. useEffect tải shows.json khi mở app, ghi dữ liệu khi lịch đổi và dọn bộ hẹn giờ. Redux chứa hai mảng ID. Tên nghệ sĩ và tổng thời lượng được tính từ dữ liệu gốc để tránh lưu trùng.

## 3. API hoạt động ra sao?

Trong DevTools mở Network, đăng ký thử và xem POST /api/register. PUT /api/me gửi tên hiển thị, danh sách suất và yêu thích. Máy chủ kiểm tra phiên, ID hợp lệ và xung đột trước khi ghi SQLite. GET /api/me lấy bản lưu. POST /api/logout hủy phiên.

## 4. Bài tập tự sửa

- Đổi số phút đi bộ mặc định trong App.tsx và kiểm tra hộp gợi ý.
- Trong Explore.tsx đổi thứ tự nghệ sĩ nổi bật. Kiểm tra cả màn hình nhỏ.
- Viết thêm test cho hai suất khác sân cách nhau 9 phút khi yêu cầu 10 phút.
- Chạy npm.cmd test và npm.cmd run build sau khi sửa.

Khi giới thiệu dự án, nói rõ phần có AI hỗ trợ, phần đã tự kiểm tra hoặc chỉnh sửa và giới hạn của bản demo. Chỉ ghi những công nghệ mình giải thích được.
