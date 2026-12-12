# Tủ sách HCMUE

Website bán giáo trình đại học, tài liệu chuyên ngành và sổ tay phác thảo dành cho sinh viên Trường Đại học Sư phạm TP.HCM (HCMUE), xây dựng hoàn toàn bằng **HTML, CSS và JavaScript thuần** (lưu trữ trạng thái bằng `localStorage`).

## Cấu trúc thư mục

```text
5aeon1tank/
├── index.html                  # Trang chủ (Carousel Bán chạy nhất + Danh sách cửa hàng)
├── README.md                   # Tài liệu giới thiệu dự án
├── .gitignore
├── pages/
│   ├── shop.html               # Cửa hàng (tìm kiếm, lọc danh mục/giá, sắp xếp, phân trang)
│   ├── product.html            # Chi tiết sản phẩm, thư viện ảnh & sản phẩm liên quan
│   ├── cart.html               # Giỏ hàng & áp dụng mã giảm giá
│   ├── checkout.html           # Thông tin giao hàng & xác nhận đặt hàng
│   ├── login.html              # Đăng nhập (Khách hàng & Quản trị viên)
│   ├── register.html           # Đăng ký tài khoản bạn đọc mới
│   ├── account.html            # Hồ sơ cá nhân, đổi mật khẩu & theo dõi đơn hàng
│   └── admin.html              # Trang quản trị (KPI, biểu đồ 7 ngày, SP, danh mục, đơn, user)
├── css/
│   ├── base.css                # Biến màu sáng/tối, font chữ và reset dùng chung
│   ├── components.css          # Header, Footer, thẻ Polaroid, Modal, Toast & layout các trang con
│   ├── home.css                # Giao diện carousel Bán chạy nhất & Danh sách cửa hàng trang chủ
│   └── admin.css               # Giao diện trang quản trị
├── js/
│   ├── config.js               # Cấu hình hệ thống, admin mặc định, mã giảm giá & helper đường dẫn
│   ├── storage.js              # Khởi tạo dữ liệu mẫu (20 sản phẩm, 5 danh mục) & thao tác localStorage
│   ├── validate.js             # Kiểm tra hợp lệ dữ liệu biểu mẫu & báo lỗi từng ô
│   ├── ui.js                   # Render Header/Footer chung, thẻ sản phẩm, Toast, Modal, Dark Mode, tìm kiếm
│   ├── auth.js                 # Đăng ký, đăng nhập, bảo vệ trang & quản lý hồ sơ tài khoản
│   ├── cart.js                 # Logic giỏ hàng, tính phí vận chuyển, mã giảm giá & đặt hàng
│   ├── home.js                 # Carousel Bán chạy nhất (mũi tên, kéo chuột, cảm ứng) & danh sách trang chủ
│   ├── products.js             # Lọc, tìm kiếm tiếng Việt không dấu/lỗi gõ nhẹ, phân trang & chi tiết SP
│   └── admin.js                # Dashboard tổng quan, biểu đồ SVG 7 ngày & CRUD quản trị
└── assets/
    ├── doodles/                # Hình minh họa SVG trang trí
    └── images/                 # Logo và ảnh bìa giáo trình, văn phòng phẩm
```

## Tính năng chính

- **Trang chủ (`index.html`):**
  - **Bán chạy nhất:** Thanh trượt ngang kiểu Shopee có nút mũi tên trái/phải, hỗ trợ kéo chuột, vuốt cảm ứng và điều hướng bàn phím.
  - **Danh sách cửa hàng:** Tự động tổng hợp sản phẩm đa dạng chuyên ngành, lọc nhanh theo danh mục và nút **Xem thêm →** chuyển sang `pages/shop.html`.
- **Cửa hàng & Chi tiết sản phẩm (`pages/shop.html`, `pages/product.html`):**
  - Tìm kiếm tiếng Việt không dấu và dung sai 1 lỗi gõ, lọc theo danh mục & khoảng giá, sắp xếp, phân trang.
  - Xem thư viện nhiều ảnh, chọn số lượng theo tồn kho, thêm giỏ hàng / mua ngay và gợi ý sản phẩm liên quan.
- **Giỏ hàng & Thanh toán (`pages/cart.html`, `pages/checkout.html`):**
  - Tự động tính tạm tính, miễn phí giao hàng cho đơn từ `200.000₫`, hỗ trợ mã giảm giá (`SALE10`, `HCMUE10`, `FREESHIP`).
  - Trừ tồn kho và tăng lượt bán tự động khi đặt hàng thành công.
- **Tài khoản & Quản trị (`pages/account.html`, `pages/admin.html`):**
  - Bảo vệ đường dẫn đăng nhập/admin, khóa tài khoản vi phạm, cập nhật trạng thái đơn hàng đồng bộ tức thì với tài khoản sinh viên.
  - Hỗ trợ chế độ sáng / tối (**Night Sketchbook**) lưu theo trình duyệt.

## Cách chạy & Tài khoản thử nghiệm

Mở trực tiếp [`index.html`](index.html) bằng Chrome, Edge hoặc chạy qua máy chủ tĩnh bất kỳ (không cần cài đặt thư viện hay bước build).

| Vai trò | Email | Mật khẩu |
| --- | --- | --- |
| Quản trị viên (Admin) | `5aeon1tank@hcmue.edu.vn` | `hcmue.edu.vn` |
| Khách hàng mẫu | `thungoc@hcmue.edu.vn` | `user@1503` |

- **Mã giảm giá thử nghiệm:** `SALE10` (giảm 10%), `HCMUE10` (giảm 10%), `FREESHIP` (giảm 25.000₫ phí vận chuyển).

## Nhóm thực hiện

Sinh viên Khoa Công nghệ Thông tin – Trường Đại học Sư phạm TP.HCM:

1. Bùi Nhật Anh – MSSV: `52.01.103.003`
2. Nguyễn Hồng Lãm – MSSV: `52.01.103.047`
3. Nguyễn Trương Hoàng Thành – MSSV: `52.01.103.076`
4. Trương Anh Tài – MSSV: `52.01.103.074`
5. Hồ Đặng Long Vũ – MSSV: `52.01.103.100`
