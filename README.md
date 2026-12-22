# Setlist Studio

Trình lập lịch cá nhân cho Sóng Festival, một lễ hội giả lập với 30 suất diễn, 3 sân khấu và 2 ngày tại TP.HCM. Dữ liệu nghệ sĩ, ca khúc, địa điểm và lịch biểu diễn được tạo cho bản demo.

![Trang khám phá](preview.png)

## Chạy trên Windows

Cần Node.js 24 và Internet khi cài gói lần đầu. Giải nén vào thư mục mới. Mở thư mục chứa package.json trong VS Code và dùng Terminal PowerShell.

~~~powershell
.\Chay-Windows.cmd
~~~

Hoặc chạy từng lệnh

~~~powershell
npm.cmd ci
npm.cmd test
npm.cmd run build
npm.cmd run dev -- --open
~~~

Giữ Terminal mở và dùng địa chỉ Local mà Vite in ra. Ctrl+C để dừng. Vite mặc định dùng 127.0.0.1 cổng 5188. Nếu dùng cổng khác, trình duyệt sẽ có vùng localStorage riêng. Không cần tự cài cơ sở dữ liệu.

## Thử trong 90 giây

1. Vào Lịch diễn, chọn Mây Lang Thang rồi chọn Luna K. Thử thay thế và hoàn tác.
2. Gõ Koi ở thứ bảy. Chuyển sang chủ nhật bằng kết quả gợi ý. Mở hồ sơ, thả tim rồi dùng nút Back.
3. Xóa từ khóa, lọc sân Lunar. Mở Gợi ý lịch, chọn một hoặc hai ngày và đặt 10 phút đi bộ. Các suất đã lưu luôn được giữ, kể cả khi nằm ngoài bộ lọc. Lịch mới chỉ thêm suất phù hợp. Tại Khám phá, gợi ý xét toàn bộ lễ hội.
4. Vào Lịch của tôi, xem tổng thời lượng, thể loại và xuất lịch .ics. Thử đổi sân và ngày trên Bản đồ.
5. Tạo tài khoản demo, nhập tên hiển thị và bấm Lưu vào tài khoản. Đăng xuất, thay đổi lịch, đăng nhập rồi chọn Khôi phục từ tài khoản.

## Cấu trúc

| File | Vai trò |
| --- | --- |
| src/main.tsx | Khởi tạo React, Redux Provider và HashRouter |
| src/App.tsx | Tải dữ liệu, quản lý bộ lọc và điều hướng |
| src/Explore.tsx | Banner, đếm ngược, danh sách nổi bật, bản đồ và thống kê |
| src/store.ts | Redux Toolkit quản lý ID suất đã chọn và yêu thích |
| src/planner.ts | Tìm kiếm không dấu, xử lý xung đột, tối ưu lịch và xuất iCalendar |
| src/Timeline.tsx và src/Dialogs.tsx | Trục thời gian và hộp thoại xác nhận |
| src/Account.tsx | Gọi API tài khoản và xử lý trạng thái biểu mẫu |
| api.mjs và vite.config.mjs | Express, SQLite và tích hợp máy chủ Vite |
| planner.test.mjs và account.test.mjs | Kiểm thử nghiệp vụ và API với node:test |

## Thuật toán

Sắp các suất theo ngày và giờ kết thúc. Với mỗi suất, xét các lịch tốt nhất kết thúc ở một suất trước đó còn đủ thời gian để di chuyển. Ưu tiên số nghệ sĩ yêu thích, sau đó số suất, cuối cùng luân phiên sân khấu khi bằng điểm. Độ phức tạp O(n²) với lịch hiện tại. Khoảng đi bộ áp dụng cho gợi ý mới. Khi thêm thủ công, hệ thống chỉ chặn trùng giờ và cảnh báo nếu đổi sân dưới 10 phút.

## Lưu dữ liệu và giới hạn

Lịch trên máy tự lưu vào localStorage, vẫn còn sau khi đăng xuất. Sao lưu và khôi phục tài khoản thực hiện thủ công. Chỉ dùng dữ liệu thử trên máy riêng. API chạy cùng Vite trên localhost. Tài khoản dùng mật khẩu băm scrypt và phiên cookie HttpOnly trong bộ nhớ. Phiên hết hạn sau 24 giờ hoặc khi khởi động lại máy chủ. SQLite nằm tại ~/.setlist-studio/festival.sqlite trong thư mục người dùng. Không đưa cơ sở dữ liệu lên GitHub. Đây là ứng dụng demo cục bộ.

## GitHub

Trong VS Code, mở đúng thư mục dự án, chọn Source Control và Publish to GitHub. Kiểm tra danh sách file trước khi đăng. Chỉ chia sẻ repository công khai khi đã sẵn sàng. Để bật demo tĩnh, vào Settings → Pages → Source chọn GitHub Actions, rồi Actions → Publish demo → Run workflow. Bản tĩnh dùng chế độ khách vì GitHub Pages chỉ phục vụ tệp tĩnh. Chạy tại máy để trình bày phần tài khoản. Workflow Test and build kiểm tra khi push.

<img src="mobile.png" alt="Bản điện thoại" width="320">

Ảnh minh họa được liệt kê tại [CREDITS.md](CREDITS.md).
