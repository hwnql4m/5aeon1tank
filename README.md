# Tủ sách HCMUE

Website mua giáo trình và văn phòng phẩm dành cho sinh viên Trường Đại học Sư phạm TP.HCM, học phần **COMP1802**. Ứng dụng dùng HTML, CSS và JavaScript thuần. Dữ liệu chỉ nằm trong trình duyệt, không cần cài gói hay biên dịch.

![Bốn sản phẩm trên trang chủ Tủ sách HCMUE](docs/minh-hoa/trang-chu.jpg)

## Chạy thử

Từ thư mục có `index.html`, chạy:

```powershell
python -m http.server 8000 --bind 127.0.0.1
```

Mở [http://127.0.0.1:8000/](http://127.0.0.1:8000/). Có thể mở trực tiếp [index.html](index.html) trong Chrome. Khi báo cáo nên dùng một địa chỉ, một cổng và một hồ sơ trình duyệt từ đầu đến cuối: dữ liệu giữa `file://`, `localhost` và `127.0.0.1` không dùng chung. Dừng máy chủ bằng `Ctrl+C`.

**Đây là mô phỏng frontend.** Không chuyển tiền thật, không nhập mật khẩu hay thông tin cá nhân thật. OTP, cọc, thu phần còn lại và hoàn tiền đều được mô phỏng. Không có SMS, cổng thanh toán hoặc máy chủ xác thực.

## Thuyết trình ngay trên web

Ở trang chủ, chọn **Thuyết trình** cạnh **Xem tất cả**, hoặc mở [32 slide báo cáo đồ án](pages/thuyet-trinh.html): bìa, luồng mua hàng, **danh mục toàn bộ tính năng theo 5 tầng** (chi tiết giao diện → thành phần → trang → nghiệp vụ → nền tảng), **10 slide giải thích mã nguồn** (từng đoạn code thật đánh số dòng kèm lời giải thích, và bảng nói rõ phần nào dùng AI) slide giới thiệu thành viên và lời cảm ơn, có nhúng chính website để demo trực tiếp và đồng hồ 20 phút. Kịch bản đọc từng slide, chia đều 4 phút cho 5 người: [internal/KICH_BAN_20_PHUT.md](internal/KICH_BAN_20_PHUT.md). Liên kết ở chân trang cũng mở bài trình chiếu.

Bản cũ [13 slide có khung thực hành code](pages/slide.html) vẫn giữ nguyên, dùng khi cần vừa trình bày code vừa thao tác trên cửa hàng. Cả hai bản đều trình chiếu ngoại tuyến, không cần PowerPoint.

- Dùng **← / →**, **Space** hoặc vuốt ngang. **M** mở mục lục, **N** mở ghi chú và đồng hồ 11 phút 30 giây, **F** bật toàn màn hình, **?** xem phím tắt. Ghi chú hiện cùng màn hình với slide.
- Thử [đổi ảnh](pages/slide.html#3), [dự toán](pages/slide.html#4), [đổi cách nhận](pages/slide.html#6), [đối chiếu mã](pages/slide.html#9) và [sửa điểm](pages/slide.html#10). Ví dụ trên slide không ghi vào giỏ, đơn hàng hay phản hồi.
- Liên kết → mở đúng trang trong khung thực hành. Bản PDF ↗ mở thẻ mới. Dùng **Trang chủ** để quay về cửa hàng. Mở [bản hiện sẵn đáp án](pages/slide.html?all) khi ôn tập.

### Vừa trình bày code vừa thao tác

Bấm **Thực hành** hoặc **C** trên bất kỳ slide nào. Mỗi bài có một đoạn code chạy được và một trang của chính website. Chọn **Code / Cả hai / Web** để phóng to phần cần trình bày. Bấm **N** để xem lời giải thích code của người đang nói.

1. Mở [bài 6 · Phí giao và cọc 30%](pages/slide.html?lab=1#6). Bấm `js/cart.js:676–677` để tô sáng phép tính cọc. Trong khung web, chọn **Nhận tại trường**: tiền cọc giảm từ 56.100₫ xuống 48.600₫.
2. Chọn **Sửa code**, thay `180000` bằng `100000`, bấm **Chạy** hoặc **Ctrl + Enter**. Kết quả riêng là 27.000₫; đơn trên web không đổi. **Mã gốc** khôi phục ví dụ. Bản nháp chỉ giữ đến lúc tải lại trang.
3. Để thử giao đơn sẵn có, vào [bài 8](pages/slide.html?lab=1#8), tra `DH-DEMO-01` với số `0900000012`. Sang bài 9, đăng nhập Admin mẫu, mở đơn đó, thử mã sai rồi nhập `PK-FB8PSQ`. Sang bài 10, tra lại để đánh giá và sửa số sao. Nếu tự đặt đơn ở bài 6, dùng mã và số điện thoại của đơn vừa đặt.

Chuyển bài trong **cùng thẻ** để giữ phiên. Khung web dùng `sessionStorage` với tiền tố `sketch_lab_v1:`, tách khỏi `localStorage` của cửa hàng. **Đặt lại web** nạp lại dữ liệu thực hành sau khi xác nhận, gồm giỏ hai cuốn với SALE10 (riêng bài 5 chỉ có Đại số). Không đặt lại giữa lúc đặt và giao đơn. Bấm **Về slide** để trở lại đúng trang đang nói.

## Đăng nhập và khôi phục

| Vai trò | Tài khoản / mật khẩu mẫu |
| --- | --- |
| Admin | `5aeon1tank@hcmue.edu.vn` / `hcmue.edu.vn` |
| Khách mẫu | `thungoc@hcmue.edu.vn` / `user@1503` |
| Khách vãng lai | Không cần tài khoản. Đặt cọc mô phỏng **30% tổng đơn**. |

- Nếu chỉ quên mật khẩu khách mẫu: [Đăng nhập](pages/login.html) → **Khôi phục dữ liệu mẫu** → **Khôi phục mật khẩu khách mẫu**. Mật khẩu về `user@1503`; đơn hàng, giỏ, trạng thái khóa và tài khoản khác không đổi.
- Chọn **Đặt lại toàn bộ cửa hàng…** chỉ khi muốn bắt đầu lại. Phải xác nhận lần nữa. Thao tác xóa thay đổi cục bộ của cửa hàng, gồm tài khoản tự đăng ký, đơn, giỏ, dự toán và phản hồi, rồi nạp bộ mẫu. Chủ đề và khóa ngoài ứng dụng được giữ.
- [Đăng ký](pages/register.html) cần họ tên, email, số điện thoại, mật khẩu và xác nhận. Có thể đăng nhập bằng email hoặc số điện thoại. **Quên mật khẩu?** cấp mã thử nghiệm 6 chữ số cho tài khoản khách mẫu; hết hạn sau 90 giây, gửi lại sẽ vô hiệu mã cũ. Xem [điều khoản và chính sách](pages/policies.html).

## Dữ liệu mẫu

| Danh mục | Sản phẩm | Ảnh sản phẩm | Học phần | Đơn | Phản hồi |
| --- | --- | --- | --- | --- | --- |
| 5 | 40 (8 mỗi nhóm) | 120 (3 mỗi sản phẩm) | 18 thuộc 6 ngành | 22 | 44 đánh giá + 4 khảo sát |

Bộ mẫu có 3 tài khoản khách và 4 phản hồi chưa xem. Mỗi sản phẩm có ảnh chính, minh họa góc học tập và phiếu thông tin. Ảnh gốc lấy từ cây `cuu-ho`; 18 bìa minh họa mới ở [catalog](assets/images/catalog), các ảnh bổ sung ở [gallery](assets/images/gallery). Không lưu ảnh hay base64 vào `localStorage`. Phản hồi tạo sẵn được đánh dấu **mẫu**, không phải ý kiến khách hàng thật.

## Demo nhanh và kiểm tra thủ công

| Thử | Thao tác | Kết quả cần thấy |
| --- | --- | --- |
| Tìm sách | [Cửa hàng](pages/shop.html) → gõ `dai so` hoặc `toasn` | Tìm được Đại số sơ cấp hoặc Toán rời rạc. Lọc, sắp xếp và phân trang 8 sản phẩm. |
| Chi tiết | Mở [Toán rời rạc](pages/product.html?id=prd-01), đổi ảnh, tăng số lượng | Có giá, tác giả, NXB, quy cách, mô tả, tồn kho, sách liên quan, 3 đánh giá mẫu và điểm 4,7/5. |
| Ngân sách | [Tủ sách học kỳ](pages/semester.html) → Toán rời rạc → nhập `120000` → áp dụng gợi ý | Tổng 250.000₫, bỏ hai sách tham khảo còn 105.000₫, dư 15.000₫. Tích/bỏ **Đã có** thay đổi dự toán. Thêm vào giỏ không ghi đè giỏ cũ. |
| Mua ngay | Để Đại số và `SALE10` trong giỏ. Tại Toán rời rạc chọn một cuốn → **Mua ngay** | Chỉ thanh toán Toán rời rạc. Khi giao tận nơi: tổng 130.000₫, cọc 39.000₫. Hủy hoặc đặt xong vẫn giữ Đại số và mã giảm. |
| Đơn khách | Trong [giỏ](pages/cart.html) chọn một Toán rời rạc và một Đại số, nhập `SALE10` → **Mua không cần đăng nhập** | Giao tận nơi 187.000₫. Chuyển sang nhận tại trường: phí 0₫, tổng 162.000₫, cọc 48.600₫, còn 113.400₫. Cọc lỗi hoặc hủy không tạo đơn và không trừ kho. |
| Nhận sách | Chọn điểm và giờ → cọc thành công → lưu mã đơn và mã nhận. Admin → Đơn hàng → **Sẵn sàng nhận** → **Đối chiếu mã nhận** | Mã sai không giao được. Mã `PK-…` đúng và xác nhận thu đủ sẽ hoàn tất đơn; số còn trả về 0₫. |
| Tra cứu | [Tra cứu đơn](pages/checkout.html?lookup=1) bằng mã `DH-…` và số điện thoại lúc mua | Chỉ hiện đúng đơn khách trên trình duyệt đã đặt. Đơn thành viên xem tại [Tài khoản](pages/account.html#orders). |
| Phản hồi | Gửi khảo sát ngay sau đặt. Sau khi nhận, chấm sao từng sản phẩm rồi sửa lại | Khảo sát không tính vào điểm sách. Sửa thay vì thêm bản ghi. [Admin](pages/admin.html#feedback) có bộ đếm chưa xem và nút đánh dấu đã xem. |
| Hủy và hoàn | Dùng một đơn khách khác còn chờ hoặc đã xác nhận, yêu cầu hủy rồi vào Admin → Chờ duyệt hủy | Duyệt hủy hoàn cọc và trả kho một lần. Từ chối cần lý do. Dashboard chỉ tính doanh thu đơn đã hoàn tất. |

Dữ liệu học phần mang tính tham khảo, cần nhóm tự xác nhận — không phải giáo trình bắt buộc chính thức của trường.

## Cấu trúc và lưu trữ

- [Trang chủ](index.html) có thanh trượt sách bán chạy và bộ lọc nhanh. Thư mục [pages](pages) chứa 10 trang con của cửa hàng và 1 trang trình chiếu độc lập. [css](css) định nghĩa chủ đề sáng/tối và bố cục theo màn hình.
- [config.js](js/config.js), [storage.js](js/storage.js), [validate.js](js/validate.js), [ui.js](js/ui.js) dùng chung qua `window.SketchShop`. Các tệp [auth](js/auth.js), [home](js/home.js), [products](js/products.js), [semester](js/semester.js), [cart](js/cart.js), [feedback](js/feedback.js) và [admin](js/admin.js) xử lý từng luồng.
- `sketch_semester_v1`: dự toán theo người dùng hoặc khách; `sketch_feedback_v1`: phản hồi dạng chữ; `seedVersion`: phiên bản mẫu hiện tại **6**. Đơn mới lưu trong `orders` với `schemaVersion: 2`. Không có khóa giỏ Mua ngay, phiên cọc hay OTP dài hạn.
- Nâng dữ liệu cũ bổ sung sản phẩm, ảnh mặc định và phản hồi mẫu một lần; không đặt lại mật khẩu, giá và tồn kho đã chỉnh. Khóa JSON lỗi được xử lý riêng. [Báo cáo kỹ thuật](TECHNICAL_REPORT.md) mô tả schema và các trường hợp ngoại lệ.

## Kiểm thử tự động

Cần Chrome và Node.js có `WebSocket` toàn cục (đã thử với Node 26). Dùng `CHROME` nếu trình duyệt không ở vị trí mặc định. Bộ kiểm thử tạo hồ sơ tạm độc lập, không dùng dữ liệu trình duyệt của người báo cáo.

```powershell
node tests/ui-smoke.mjs
```

Bộ kiểm thử cục bộ gồm 21 nhóm của cửa hàng, điều khiển trình chiếu, 19 đoạn trích ở 13 bài thực hành và các ca chạy code. Có thể đặt `$env:SHOP_ORIGIN = 'http://127.0.0.1:8000/'` trước lệnh trên để kiểm tra máy chủ tĩnh. Thư mục `tests/` đang được Git bỏ qua và có trong gói bàn giao cục bộ.

## Tài liệu báo cáo

- [Báo cáo Word](docs/bao-cao-tu-sach-hcmue.docx) · [Bản in PDF](docs/bao-cao-tu-sach-hcmue.pdf) · [Nội dung Markdown](internal/BAO_CAO_NOP_THAY.md)
- [PowerPoint có ghi chú người nói](docs/tu-sach-hcmue.pptx) · [Slide PDF](docs/tu-sach-hcmue.pdf) · [Kịch bản 5 người](internal/THUYET_TRINH.md)

## Nhóm thực hiện

Dự án của nhóm sinh viên Khoa Công nghệ Thông tin, Trường Đại học Sư phạm TP.HCM:

| STT | Họ và tên | MSSV |
| --- | --- | --- |
| 1 | Bùi Nhật Anh | `52.01.103.003` |
| 2 | Nguyễn Hồng Lãm | `52.01.103.047` |
| 3 | Nguyễn Trương Hoàng Thành | `52.01.103.076` |
| 4 | Trương Anh Tài | `52.01.103.074` |
| 5 | Hồ Đặng Long Vũ | `52.01.103.100` |
