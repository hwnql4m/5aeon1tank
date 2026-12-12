# Tủ sách HCMUE

Tủ sách HCMUE là website bán giáo trình đại học, tài liệu chuyên ngành và sổ tay phác thảo cho sinh viên Trường Đại học Sư phạm TP.HCM (học phần `COMP1802`, Khoa Công nghệ Thông tin). Toàn bộ giao diện và nghiệp vụ chạy bằng HTML, CSS và JavaScript thuần ngay trên trình duyệt, lưu dữ liệu vào `localStorage` mà không cần máy chủ backend.

Tài liệu giải thích chi tiết từng hàm và thuật toán nằm trong [TECHNICAL_REPORT.md](TECHNICAL_REPORT.md).

## Phạm vi chức năng

Trang chủ tại [`index.html`](index.html) hiển thị dải sản phẩm bán chạy nhất ở đầu trang dưới dạng thanh trượt ngang kiểu Shopee có mũi tên trái phải, hỗ trợ kéo chuột và vuốt cảm ứng. Bên dưới là danh sách cửa hàng tự trộn sản phẩm từ 5 chuyên ngành, kèm thanh lọc nhanh theo danh mục và nút Xem thêm dẫn sang [`pages/shop.html`](pages/shop.html).

Trang cửa hàng và chi tiết sản phẩm tại [`pages/shop.html`](pages/shop.html) và [`pages/product.html`](pages/product.html) hỗ trợ tìm kiếm tiếng Việt không dấu, sửa một lỗi gõ trên mỗi từ, lọc theo danh mục và khoảng giá, sắp xếp theo giá hoặc tên, phân trang 8 sản phẩm mỗi trang và đồng bộ trạng thái bộ lọc lên URL. Trang chi tiết cho phép đổi ảnh xem trước trong thư viện ảnh, chọn số lượng theo tồn kho, thêm vào giỏ hoặc mua ngay, và gợi ý tối đa 4 sản phẩm liên quan.

Luồng giỏ hàng, thanh toán và tài khoản gồm [`pages/cart.html`](pages/cart.html), [`pages/checkout.html`](pages/checkout.html), [`pages/login.html`](pages/login.html), [`pages/register.html`](pages/register.html) và [`pages/account.html`](pages/account.html). Hệ thống kiểm tra hợp lệ từng ô nhập liệu, tự miễn phí giao hàng từ `200.000₫`, tính giảm giá theo mã (`SALE10`, `HCMUE10`, `FREESHIP`), chặn truy cập trang thanh toán hoặc tài khoản khi chưa đăng nhập, trừ tồn kho khi đặt đơn và cho phép theo dõi trạng thái xử lý đơn hàng.

Trang quản trị tại [`pages/admin.html`](pages/admin.html) gồm 5 mục: tổng quan kèm biểu đồ cột SVG doanh thu 7 ngày gần nhất, quản lý sản phẩm (thêm, sửa, xóa, xem trước ảnh), quản lý danh mục kèm chọn màu gouache, cập nhật trạng thái đơn hàng đồng bộ ngay sang tài khoản khách hàng, và khóa hoặc mở khóa tài khoản người dùng. Giao diện trên toàn trang có chế độ sáng và chế độ tối (Night Sketchbook) lưu trong `localStorage`.

## Hướng dẫn chạy và tài khoản thử nghiệm

Tải hoặc clone mã nguồn về máy, giữ nguyên cấu trúc thư mục và mở trực tiếp [`index.html`](index.html) bằng Chrome hoặc Edge, hoặc phục vụ qua một máy chủ tĩnh bất kỳ. Website không cần cài gói phụ thuộc hay bước biên dịch.

| Vai trò | Email | Mật khẩu |
| --- | --- | --- |
| Quản trị viên (Admin) | `5aeon1tank@hcmue.edu.vn` | `hcmue.edu.vn` |
| Khách hàng mẫu | `thungoc@hcmue.edu.vn` | `user@1503` |

Ba mã giảm giá thử nghiệm trong giỏ hàng gồm `SALE10` (giảm 10% giá trị đơn), `HCMUE10` (giảm 10% giá trị đơn) và `FREESHIP` (giảm tối đa `25.000₫` phí vận chuyển). Đơn hàng từ `200.000₫` tự động miễn phí giao hàng.

## Cấu trúc thư mục

```text
5aeon1tank/
├── index.html                  # Trang chủ (Bán chạy nhất + Danh sách cửa hàng)
├── README.md                   # Tổng quan dự án
├── TECHNICAL_REPORT.md         # Báo cáo kỹ thuật và giải thích mã nguồn
├── .gitignore
├── pages/
│   ├── shop.html               # Cửa hàng (tìm kiếm, lọc, sắp xếp, phân trang)
│   ├── product.html            # Chi tiết sản phẩm và thư viện ảnh
│   ├── cart.html               # Giỏ hàng và áp dụng mã giảm giá
│   ├── checkout.html           # Thông tin giao hàng và đặt hàng
│   ├── login.html              # Đăng nhập khách hàng và quản trị viên
│   ├── register.html           # Đăng ký tài khoản mới
│   ├── account.html            # Hồ sơ, đổi mật khẩu và lịch sử đơn hàng
│   └── admin.html              # Bảng điều khiển quản trị 5 mục
├── css/
│   ├── base.css                # Biến màu sáng/tối, font chữ và reset
│   ├── components.css          # Header, Footer, thẻ Polaroid, Modal, Toast và layout các trang
│   ├── home.css                # Giao diện carousel và danh sách cửa hàng ở trang chủ
│   └── admin.css               # Bố cục trang quản trị
├── js/
│   ├── config.js               # Hằng số cấu hình và helper điều giải đường dẫn
│   ├── storage.js              # Khởi tạo dữ liệu mẫu và thao tác localStorage
│   ├── validate.js             # Kiểm tra dữ liệu biểu mẫu và báo lỗi từng ô
│   ├── ui.js                   # Header, Footer, thẻ SP, Toast, Modal, Dark Mode, tìm kiếm
│   ├── auth.js                 # Đăng ký, đăng nhập, bảo vệ trang và hồ sơ
│   ├── cart.js                 # Giỏ hàng, mã giảm giá và tạo đơn hàng
│   ├── home.js                 # Logic carousel và lọc nhanh ở trang chủ
│   ├── products.js             # Tìm kiếm, lọc URL, phân trang và chi tiết sản phẩm
│   └── admin.js                # Tổng quan KPI, biểu đồ SVG 7 ngày và CRUD quản trị
└── assets/
    ├── doodles/                # Hình minh họa SVG dùng cho trạng thái trống và khung đăng nhập
    └── images/                 # Logo trường/khoa, ảnh bìa thật và ảnh SVG giữ chỗ
```

## Kiến trúc và điểm kỹ thuật chính

Mã JavaScript tổ chức theo từng hàm tự gọi (IIFE) gắn lên không gian tên chung `window.SketchShop` và nạp qua thuộc tính `defer` theo đúng thứ tự phụ thuộc: `config.js`, `storage.js`, `validate.js`, `ui.js`, `auth.js`, `cart.js`, rồi tới script riêng của từng trang.

Vì `index.html` nằm ở thư mục gốc còn 8 trang con nằm trong `pages/`, tệp `js/config.js` cung cấp hai hàm `CONFIG.assetUrl()` và `CONFIG.pageUrl()` dựa trên biến `IN_PAGES`. Dữ liệu trong `localStorage` luôn lưu đường dẫn chuẩn tính từ gốc như `assets/images/book1.png`, rồi các hàm render tự đổi thành `../assets/...` hoặc `../index.html` khi người dùng mở trang trong `pages/`. Cách này giúp trang chạy đồng nhất cả khi mở qua `file://` lẫn khi triển khai lên GitHub Pages.

Trạng thái ứng dụng lưu trong các khóa `localStorage` (`categories`, `products`, `users`, `orders`, `cart`, `currentUser`, `sketch_theme`, `sketch_seeded_v1`). Lần đầu mở trang, `Storage.initStorage()` nạp sẵn 5 danh mục, 20 sản phẩm, 3 tài khoản mẫu và 6 đơn hàng trải đều trong 7 ngày gần nhất để biểu đồ quản trị có số liệu ngay. Khi mở nhiều tab cùng lúc, sự kiện `storage` trên `window` tự động đồng bộ lại số lượng giỏ hàng, danh sách sản phẩm và trạng thái đơn hàng.

Tìm kiếm sản phẩm hoạt động ngay trên trình duyệt mà không gọi API. Hàm `UI.normalizeWords()` bỏ dấu tiếng Việt theo chuẩn Unicode NFD và chuyển `đ` sang `d`, sau đó `UI.scoreTextQuery()` và `oneEdit()` xếp hạng ưu tiên trùng nguyên từ, trùng đầu từ, rồi đến sai khác tối đa 1 thao tác sửa (thêm, xóa, thay thế hoặc đảo hai ký tự kề nhau).

Giao diện áp dụng bảng màu kiểu sổ phác thảo qua biến CSS trong `css/base.css`. Một đoạn script ngắn đặt ở đầu thẻ `<head>` đọc `localStorage.getItem('sketch_theme')` và gắn thuộc tính `data-theme="dark"` trước khi trình duyệt nạp CSS, tránh nháy màn hình trắng khi đang bật chế độ tối. Các quy tắc responsive giữ bố cục không bị tràn ngang ở các mốc `1440px`, `768px` và `375px`.

## Kiểm thử

Khi mở website bằng trình duyệt, có thể kiểm tra nhanh các luồng chính theo các ca sau:

| Ca kiểm thử | Thao tác | Kết quả mong đợi |
| --- | --- | --- |
| Tìm kiếm không dấu | Gõ `dai so` trên thanh tìm kiếm hoặc `pages/shop.html` | Hiển thị `Giáo trình Đại số sơ cấp` |
| Tìm kiếm sai một ký tự | Gõ `toasn` | Hiển thị `Giáo trình Toán rời rạc` |
| Carousel bán chạy | Nhấn nút mũi tên phải, mũi tên trái hoặc kéo chuột ngang | Danh sách trượt mượt, hai nút mũi tên tự khóa ở hai đầu |
| Bảo vệ trang đăng nhập | Truy cập `pages/checkout.html` khi chưa đăng nhập | Tự chuyển về `pages/login.html?redirect=checkout.html` |
| Mã giảm giá và miễn phí ship | Thêm 2 cuốn `prd-01` vào giỏ, áp dụng mã `SALE10` | Giảm 10% tạm tính và tính lại tổng cộng |
| Đồng bộ trạng thái Admin | Đăng nhập Admin đổi đơn sang `Đang giao hàng` | Tài khoản khách thấy trạng thái mới trong `pages/account.html#orders` |
| Khóa tài khoản | Admin khóa tài khoản `thungoc@hcmue.edu.vn` rồi đăng xuất | Đăng nhập lại bằng `thungoc@hcmue.edu.vn` báo tài khoản bị khóa |
| Giao diện di động | Thu hẹp cửa sổ về `375px` và bật chế độ tối | Thẻ xếp dọc gọn, không có thanh cuộn ngang, giữ màu tối khi tải lại |

Nếu môi trường làm việc có thư mục `tests/` cục bộ cùng Node.js 22 trở lên và Google Chrome, chạy lệnh kiểm thử tự động toàn luồng:

```powershell
node tests/ui-smoke.mjs
```

## Giới hạn hiện tại

Website là bản mẫu frontend thuần chạy trên một trình duyệt. Dữ liệu sản phẩm, tài khoản và đơn hàng lưu cục bộ trong `localStorage` của máy người dùng chứ không đồng bộ qua cơ sở dữ liệu máy chủ. Mật khẩu mẫu và thông tin tài khoản quản trị mặc định nằm trực tiếp trong mã JavaScript phía client để phục vụ demo, vì vậy sản phẩm thực tế cần chuyển phần xác thực, băm mật khẩu, kiểm tra tồn kho và cổng thanh toán về backend.

## Nhóm thực hiện

Dự án của nhóm sinh viên Khoa Công nghệ Thông tin, Trường Đại học Sư phạm TP.HCM:

| STT | Họ và tên | MSSV |
| --- | --- | --- |
| 1 | Bùi Nhật Anh | `52.01.103.003` |
| 2 | Nguyễn Hồng Lãm | `52.01.103.047` |
| 3 | Nguyễn Trương Hoàng Thành | `52.01.103.076` |
| 4 | Trương Anh Tài | `52.01.103.074` |
| 5 | Hồ Đặng Long Vũ | `52.01.103.100` |
