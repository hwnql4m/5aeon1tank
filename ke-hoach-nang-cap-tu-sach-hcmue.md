# Tủ sách HCMUE: đối chiếu tính năng và kế hoạch nâng cấp

**Trạng thái:** Đề xuất chờ duyệt, chưa triển khai.  
**Phạm vi:** HTML, CSS, JavaScript thuần và `localStorage`. Không thêm backend, thư viện hay dịch vụ trả phí.  
**Căn cứ:** `FileBaoCao.docx` (HCMUEAT, chương 1, 3, 4 và ảnh giao diện) và 9 trang HTML, 9 tệp JS của Tủ sách HCMUE trên nhánh `demo`, ngày 20/12/2026.

## 1. Nên làm gì trước?

**Ưu tiên mua sách không cần tài khoản, bắt buộc cọc mô phỏng và tra cứu đơn sau khi mua.** Đây là đề xuất mới, không phải yêu cầu có sẵn trong DOCX. Khách có thể mua nhanh, còn nhóm có thể trình diễn trọn quy trình từ lúc chọn sách đến khi nhận hàng hoặc hủy và hoàn cọc.

Điểm riêng của nhà sách sinh viên nên là **Tủ sách học kỳ**: chọn học phần, bỏ những cuốn đã có, xem tổng tiền theo ngân sách rồi chọn giao tận nơi hoặc nhận tại trường. Có thể dùng ngay dữ liệu sách hiện tại để dựng một bộ mẫu.

| Thứ tự | Phạm vi đề xuất | Khi nào coi là xong? |
| --- | --- | --- |
| P0 · Đợt 1 | Sửa cách tính phí, doanh thu và xử lý hoàn kho | Giá khách thấy khớp đơn được lưu; đơn hủy không làm sai tồn kho hoặc doanh thu. |
| P0 · Đợt 1 | Khách vãng lai, cọc, tra cứu, xử lý hủy | Mua được không cần tài khoản nhưng không thể hoàn tất qua giao diện nếu chưa cọc thành công. |
| P1 · Đợt 2 | Đánh giá sách, góp ý, yêu cầu sửa đơn, báo cáo tài chính | Khách và admin xử lý được các nghiệp vụ còn thiếu trong báo cáo. |
| P1 · Đợt 2 | Bộ sách học kỳ, chọn mã có lợi nhất, nhận tại trường | Demo được một tình huống mua giáo trình khác với website bán hàng thông thường. |
| P2 · Đợt 3 | Đăng nhập bằng SĐT, quên mật khẩu mô phỏng, trung tâm hỗ trợ và trang chủ | Hoàn thiện những điểm còn lại của mẫu mà không cần sao chép giao diện bán đồ ăn. |

Nếu chỉ đủ thời gian cho một đợt, chọn **P0**. Chưa cần làm ví điện tử, bản đồ trực tiếp hoặc nhiều trang nội dung riêng lẻ.

## 2. Source còn thiếu gì so với FileBaoCao.docx?

DOCX mô tả website **đặt đồ ăn HCMUEAT**, không phải đặc tả bắt buộc của Tủ sách HCMUE. Bảng dưới đối chiếu theo chức năng tương đương. Chi tiết chỉ xuất hiện trong ảnh được ghi riêng để tránh coi một nút trên ảnh là bằng chứng dịch vụ đã hoạt động.

| Mục trong chương 3 | Tủ sách HCMUE hiện có | Phần thiếu hoặc khác mẫu |
| --- | --- | --- |
| 1.1 · Trang chủ, hình 3.1 | Logo, đăng nhập, giỏ hàng, dải bán chạy, lọc danh mục, xem chi tiết, thêm vào giỏ. Cửa hàng có sắp xếp mới nhất. | Chưa có banner ưu đãi, mục **Sách mới về** riêng trên trang chủ, liên kết Liên hệ và khung xem nhanh giỏ hàng như trong ảnh. |
| 1.2–1.3 · Đăng ký, đăng nhập | Đăng ký có họ tên, email, SĐT, xác nhận mật khẩu; đăng nhập bằng email. | Mô tả cho phép đăng nhập bằng SĐT. Ảnh đăng ký còn có tên đăng nhập, liên kết điều khoản, chính sách và Google. Ưu tiên SĐT và liên kết chính sách; không cần thêm tên đăng nhập hoặc Google chỉ để giống ảnh. |
| 1.4 · Lấy lại mật khẩu | Thành viên đăng nhập rồi mới đổi được mật khẩu, phải nhập mật khẩu cũ. | Thiếu **Quên mật khẩu** từ màn hình đăng nhập. DOCX mô tả OTP qua SMS; bản FE chỉ nên minh họa nhập mã, hết hạn và đặt lại mật khẩu của tài khoản mẫu. |
| 1.5 · Giỏ và thanh toán | Số lượng, xóa, mã giảm giá, phí giao, tên, SĐT, địa chỉ, ghi chú, COD và chuyển khoản. | Source tách giỏ và thanh toán thành hai trang, không phải thiếu chức năng. FAQ của DOCX nhắc thẻ/ví nhưng ảnh không chứng minh có giao dịch thật. Không cần giả lập nhiều cổng. |
| 1.6 · Đặt thành công, hình 3.6 | Có mã đơn, người nhận, địa chỉ, phương thức, tổng tiền, theo dõi và mua tiếp. | Ảnh có ghi chú và biểu mẫu **Góp ý cho chúng tôi**. Source lưu ghi chú nhưng chưa hiện ở màn hình thành công; chưa có form góp ý hoặc nơi admin đọc góp ý. |
| 1.7 · Tài chính | Có tổng giá trị các đơn chưa hủy và biểu đồ theo ngày trong 7 ngày gần nhất. | Thiếu chọn kỳ ngày/tuần/tháng, ghi giá vốn, chi phí vận hành và tính lãi ròng. Cần tách giá trị đơn, tiền cọc và doanh thu đã hoàn tất. |
| 1.7 · Đơn và khách hàng | Admin tìm/lọc đơn, đổi trạng thái, xem lịch sử, thông tin người nhận, đơn theo khách và khóa tài khoản. Thành viên xem tiến trình. | Chưa có yêu cầu hủy/sửa từ khách, duyệt/từ chối kèm lý do, hoàn kho hoặc hoàn cọc. Trang tài khoản đang mở chưa tự vẽ lại khi đơn đổi ở tab khác. |
| 1.7 · Sản phẩm | Admin thêm, sửa, xóa sách và danh mục, quản lý tồn, xem trước ảnh. | Ảnh quản trị còn có điểm đánh giá theo sản phẩm và khu vực góp ý gần đây. Không cần viết lại phần quản lý sách. |
| 1.8 · Chi tiết sản phẩm | Ảnh, giá, mô tả, tác giả, NXB, số trang, tồn kho, số lượng, sách liên quan và nút Mua ngay. | Chưa có điểm trung bình, danh sách nhận xét, gửi đánh giá 1–5 sao. **Mua ngay** hiện thêm vào giỏ rồi mở giỏ, chưa đi thẳng đến thanh toán. |
| 1.9 · Các trang bổ trợ | Footer giới thiệu ngắn và có liên kết chính; thành viên có lịch sử đơn. | Thiếu nội dung riêng cho **Chính sách bảo mật, Điều khoản, FAQ, Hỗ trợ, Hướng dẫn theo dõi đơn (OT), Giới thiệu, Giao nhận (Express)**. Có thể gộp thành một Trung tâm hỗ trợ gồm 7 mục, thêm Liên hệ ở đầu/cuối trang. |

### Những phần không cần làm lại

- **Tìm kiếm:** chương 4 của mẫu coi tìm kiếm thông minh là hướng phát triển. Source đã hỗ trợ tiếng Việt không dấu, sai một ký tự, gợi ý, lọc giá/danh mục, sắp xếp và phân trang. Gợi ý hiện dựa vào danh mục/lượt bán, chưa theo học phần hoặc sách đã có.
- **Theo dõi đơn:** OT trong ảnh là trang hướng dẫn tra cứu qua tài khoản. Source đã có tiến trình đơn cho thành viên. Tra cứu dành cho khách không đăng nhập là phần mở rộng mới.
- **Đánh giá:** chương 3 có mô tả và ảnh nhưng chương 4 vẫn liệt kê là hướng phát triển. Nên coi đây là trải nghiệm tham khảo, không khẳng định hệ thống mẫu đã lưu đánh giá thật.
- **Ngoài phạm vi:** không chuyển sang Bootstrap chỉ vì chương 2 giới thiệu công nghệ này. GPS tài xế, SMS/email tự động, chat trực tiếp, đa ngôn ngữ và nhiều nhà cung cấp không phải điều kiện hoàn thành bản FE này.

## 3. Đợt 1: chốt tiền và tồn kho trước khi thêm cọc

| Điểm kiểm tra | Bằng chứng từ source hiện tại | Quy tắc đề xuất |
| --- | --- | --- |
| Mã `FREESHIP` | [js/cart.js:144–156](js/cart.js#L144) dùng phí giao hoặc tạm tính khi phí bằng 0. Hai sách `prd-01` và `prd-04` giá 203.000₫ đã miễn phí giao nhưng nhập mã vẫn còn 178.000₫. | Chỉ giảm tối đa phí giao thực tế. Nếu phí bằng 0, báo **Đơn đã được miễn phí giao hàng**, giữ 203.000₫ khi không có mã khác. |
| Doanh thu | [js/admin.js:162–169](js/admin.js#L162) và [323–335](js/admin.js#L323) chỉ loại đơn hủy. Với 6 đơn mẫu, tổng hiện là **1.260.400₫**, trong đó chỉ **422.900₫** thuộc 2 đơn đã giao. | Giữ tổng cũ với nhãn **Giá trị đơn chưa hủy**. Doanh thu theo đơn đã giao, dùng ngày giao; tiền cọc đang giữ là chỉ số riêng, không cộng lần hai. |
| Đơn hủy | [js/cart.js:556–569](js/cart.js#L556) trừ tồn và tăng số đã bán khi tạo đơn. [js/admin.js:1280–1304](js/admin.js#L1280) chỉ đổi trạng thái và ghi lịch sử. | Khi duyệt hủy, hoàn tồn và đảo số đã bán đúng một lần cho đơn đã trừ kho. Đơn đã hủy không quay lại luồng giao hàng. |
| Giá hoặc kho đổi trong lúc thanh toán | [js/cart.js:371–375](js/cart.js#L371) lấy tổng khi mở trang, sau đó dùng lại khi lưu đơn. | Đọc lại giá, số lượng, tồn, mã và phí ngay trước khi chốt. Nếu khác, báo rõ và yêu cầu xác nhận lại; không tự đổi số tiền khách sắp cọc. |

## 4. Đợt 1: mua không cần đăng nhập, bắt buộc cọc

### 4.1. Luồng khách nhìn thấy

1. **Chọn cách mua.** Trong giỏ có hai lựa chọn: **Đăng nhập để mua** và **Mua không cần tài khoản · cọc 30%**. Thành viên giữ nguyên COD hoặc chuyển khoản như hiện tại.
2. **Nhập thông tin.** Yêu cầu họ tên, SĐT hợp lệ và địa chỉ nếu giao tận nơi. Ghi chú tùy chọn. Không tạo tài khoản ngầm, không yêu cầu mật khẩu.
3. **Xem tiền trước khi xác nhận.** Tách rõ tiền sách, giảm giá, phí giao, tổng đơn, **cọc ngay** và **còn trả khi nhận**. Đề xuất cọc 30% tổng cuối sau ưu đãi và phí giao, làm tròn đến đồng. Mức 30% là phương án để duyệt, không phải quy định trong DOCX.
4. **Cọc mô phỏng.** Màn hình ghi rõ **DEMO – không chuyển tiền thật**, cho thử thành công, thất bại hoặc hủy. Không cho khách vãng lai chọn COD toàn bộ. Chỉ chọn chuyển khoản hoặc bấm “Tôi đã chuyển” không được xem là giao dịch thành công.
5. **Nhận biên nhận.** Chỉ khi mô phỏng thành công mới tạo đơn chờ xác nhận, trừ kho và xóa phần giỏ đã mua. Hiện mã đơn có nút sao chép, số đã cọc, số còn lại và nút **Tra cứu đơn**.
6. **Theo dõi không cần đăng nhập.** Nhập đúng mã đơn và SĐT để xem một đơn, các mốc xử lý, tiền cọc, số còn phải trả và yêu cầu hủy khi còn đủ điều kiện. Không chuyển khách đến trang tài khoản yêu cầu đăng nhập.

### 4.2. Ví dụ chạy demo bằng sách đang có

Chọn **Giáo trình Toán rời rạc** (105.000₫) và **Giáo trình Đại số sơ cấp** (75.000₫). Tiền sách 180.000₫, chưa đạt ngưỡng miễn phí giao 200.000₫.

| Phương án | Tiền sách | Phí giao | Giảm | Tổng đơn | Cọc 30% | Còn trả |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Giao tận nơi, không mã | 180.000₫ | 25.000₫ | 0₫ | 205.000₫ | 61.500₫ | 143.500₫ |
| Giao tận nơi, `SALE10` | 180.000₫ | 25.000₫ | 18.000₫ | 187.000₫ | 56.100₫ | 130.900₫ |
| Giao tận nơi, `FREESHIP` | 180.000₫ | 25.000₫ | 25.000₫ | **180.000₫** | **54.000₫** | **126.000₫** |
| Nhận tại trường, `SALE10` (đợt 2) | 180.000₫ | 0₫ | 18.000₫ | **162.000₫** | **48.600₫** | **113.400₫** |

Với giao tận nơi, hệ thống có thể gợi ý: **“Đổi sang FREESHIP để tiết kiệm thêm 7.000₫.”** Khi đổi sang nhận tại trường, mã giảm phí giao không còn tác dụng; đề xuất chuyển sang mã giảm tiền sách. Không tự đổi mã khi khách chưa đồng ý.

### 4.3. Quy tắc xử lý đơn

| Tình huống | Kết quả cần có |
| --- | --- |
| Chưa cọc, cọc lỗi hoặc khách thoát | Chưa tạo đơn bán, chưa trừ tồn, giữ giỏ và cho thử lại. Bản nháp cọc có thể hết hạn sau 15 phút; tải lại không kéo dài hạn. |
| Cọc thành công | Một lần thanh toán chỉ tạo một đơn. Trạng thái giao hàng là **Chờ xác nhận**, thanh toán là **Đã cọc**. Tải lại hoặc nhấn hai lần không tạo đơn thứ hai. |
| Admin xác nhận và giao | Giữ các mốc đang có. Admin thấy nhãn **Khách vãng lai**, tổng đơn, đã cọc, còn thu và lịch sử cập nhật. |
| Yêu cầu hủy trước khi giao | Cho yêu cầu khi chờ xác nhận hoặc đã xác nhận nhưng chưa giao đi. Admin duyệt hoặc từ chối kèm lý do. Trong lúc chờ, chưa hoàn tiền hoặc hoàn kho. |
| Duyệt hủy | Hoàn kho một lần, mô phỏng hoàn đủ cọc, số còn phải thu về 0, không ghi nhận doanh thu. Nếu từ chối, giữ nguyên đơn và tiền cọc. |
| Hoàn tất | Xác nhận đã thu phần còn lại khi nhận sách. Đơn 180.000₫ đã cọc 54.000₫ chỉ thu thêm 126.000₫; ghi doanh thu **180.000₫**, không phải 234.000₫. |

### 4.4. Những điểm cần chạm nếu được duyệt

- [js/cart.js:362–373](js/cart.js#L362): thêm nhánh khách rõ ràng, ví dụ `checkout.html?mode=guest`. Giữ kiểm tra đăng nhập cho luồng thành viên. Không chỉ xóa `requireLogin()` vì đoạn sau đang đọc `currentUser.role`, `id` và `email`.
- [js/cart.js:525–598](js/cart.js#L525): tách bản nháp khỏi đơn chính thức; bỏ qua thao tác lưu địa chỉ vào hồ sơ với khách. Đổi nút theo dõi theo loại đơn. Hình QR hiện tại là [SVG minh họa](js/cart.js#L433), không phải xác nhận ngân hàng.
- [js/storage.js:862–891](js/storage.js#L862): dùng chung danh sách đơn; đơn khách có `userId: null` và dấu hiệu khách vãng lai. Tách số tiền cọc và trạng thái thanh toán khỏi `status` giao hàng. Không tự gắn đơn khách vào tài khoản chỉ vì email trùng. Đơn cũ không có trường cọc vẫn đọc được.
- [js/auth.js:337–349](js/auth.js#L337) và [js/admin.js:1606](js/admin.js#L1606): giữ kiểm tra quyền tài khoản và quản trị. Dùng lại phần hiển thị tiến trình đơn cho trang tra cứu nhưng không mở toàn bộ lịch sử tài khoản cho khách.
- [js/admin.js:1194–1304](js/admin.js#L1194): thêm bộ lọc khách/thành viên, trạng thái cọc và xử lý yêu cầu hủy. Cập nhật thẻ tổng quan và biểu đồ theo cùng quy tắc doanh thu.
- [js/config.js:40–75](js/config.js#L40): tập trung tỷ lệ cọc, mã giảm giá và quy tắc trạng thái. Khi đặt lại dữ liệu demo, xóa cả bản nháp và dữ liệu bổ sung của demo, không xóa dữ liệu khác của trình duyệt.

**Giới hạn bắt buộc:** `localStorage` chỉ phục vụ demo trên cùng hồ sơ trình duyệt và cùng nguồn trang. Xóa dữ liệu hoặc chuyển máy có thể không tra được đơn. Mã đơn + SĐT là bộ lọc, không phải xác thực an toàn. Chỉ dùng dữ liệu giả; không lưu thông tin thẻ, không gửi OTP thật, không nhận tiền thật. FE không thể xác minh giao dịch ngân hàng hoặc bảo đảm chống sửa dữ liệu.

## 5. Đợt 2 và 3: điểm khác biệt và phần còn thiếu

### Đợt 2 — ưu tiên những tính năng có thể trình diễn

- **Tủ sách học kỳ:** chọn ngành/học kỳ hoặc học phần mẫu. Hiện sách bắt buộc và tham khảo, tích “Đã có” để loại khỏi giỏ, nhập ngân sách và xem còn thiếu hoặc dư bao nhiêu. Nếu vượt ngân sách, đề xuất bỏ sách tham khảo trước. Dữ liệu học phần cần nhóm tự xác nhận, không gắn nhãn giáo trình bắt buộc chính thức của trường.
- **Nhận tại trường:** chọn điểm và khung giờ mẫu, phí giao bằng 0. Admin chuyển sang “Sẵn sàng nhận”; khách đưa mã nhận sách, thanh toán phần còn lại. Có thể dùng mã chữ/số, chưa cần thư viện QR.
- **Gợi ý mã có lợi nhất:** so sánh tổng cuối của từng mã hợp lệ theo phương thức nhận. Dùng lại phép tính của giỏ, không ghi đè mã đang dùng khi mới xem gợi ý.
- **Đánh giá và góp ý:** sau checkout chỉ hỏi trải nghiệm đặt hàng. Sau khi đã nhận sách mới mở đánh giá 1–5 sao và nhận xét cho mỗi đầu sách trong đơn, cho sửa thay vì gửi trùng. Trang sách hiện điểm trung bình và số lượt; admin xem phản hồi mới. Ưu tiên văn bản để tránh đầy `localStorage` vì ảnh.
- **Sửa đơn và báo cáo:** cho đề nghị đổi địa chỉ/ghi chú trước khi giao. Admin ghi nhận lý do, thời gian duyệt. Báo cáo theo ngày, tuần, tháng; lãi ròng ước tính bằng doanh thu đơn hoàn tất trừ giá vốn và chi phí vận hành. Lưu giá vốn tại lúc bán, không lấy giá hiện tại để tính lại đơn cũ.
- **Mua ngay đúng nghĩa:** [js/products.js:618–625](js/products.js#L618) hiện đưa khách về giỏ. Đề xuất thanh toán riêng số lượng đang chọn, không kéo theo hoặc xóa sách đã để dành trong giỏ.

### Đợt 3 — hoàn thiện trải nghiệm

- Thêm đăng nhập bằng email hoặc SĐT. Trước đó cần chuẩn hóa số và kiểm tra trùng cả khi đăng ký lẫn sửa hồ sơ; hiện [js/auth.js:36–55](js/auth.js#L36) chỉ kiểm tra trùng email.
- Làm luồng quên mật khẩu bằng mã minh họa có hạn dùng, giới hạn lần thử và ghi rõ không gửi SMS.
- Gom 7 mục hỗ trợ tại một trang, dùng liên kết đến từng mục trong [footer](js/ui.js#L589). Bổ sung chính sách cọc/hoàn cọc, tra cứu và hướng dẫn nhận sách tại trường.
- Thêm banner học kỳ, mục sách mới, xem nhanh giỏ và thông báo ngay trong website khi trạng thái đơn thay đổi. Giữ phong cách sổ tay, giao diện tối, thao tác bàn phím và bố cục di động.

## 6. Kế hoạch kiểm thử và trình diễn

### Đã kiểm tra trên bản hiện tại

- Lệnh từ thư mục gốc: `node tests/ui-smoke.mjs`. Lần đầu trong sandbox hết thời gian chờ `DevToolsActivePort` (exit 1). Chạy lại Chrome headless với hồ sơ tạm ngoài sandbox: **7/7 nhóm đạt, exit 0**. Không có lỗi runtime trong các luồng được kiểm tra.
- Bộ test kiểm tra trang chủ, tìm kiếm, chi tiết, tài khoản, giỏ/checkout, admin đổi trạng thái và khôi phục dữ liệu mẫu. [Test hiện tại](tests/ui-smoke.mjs#L302) yêu cầu khách mở trực tiếp `checkout.html` bị chuyển về đăng nhập. Với nhánh `?mode=guest`, có thể giữ test cũ và bổ sung ca mới.
- Đã tính thử giỏ mẫu bằng `Cart.getCartSummary()` trong bộ nhớ và đối chiếu số liệu 6 đơn mẫu. Các con số cọc, nhận tại trường và hoàn cọc ở trên là **kết quả kỳ vọng**, không phải tính năng đã chạy.

### Ca nghiệm thu sau khi triển khai

| Ca | Thao tác | Kết quả mong đợi |
| --- | --- | --- |
| 01 | Mở giỏ khi chưa đăng nhập, chọn mua khách | Vào được nhánh cọc; tài khoản và admin vẫn yêu cầu đúng quyền. |
| 02 | Bỏ trống tên, sai SĐT, thiếu địa chỉ giao | Báo lỗi tại ô tương ứng, chưa bắt đầu cọc. |
| 03 | Thử 3 phương án giao tận nơi ở mục 4.2 | Tổng đơn, cọc và phần còn lại khớp bảng. Đơn đã miễn phí giao không giảm thêm bằng `FREESHIP`. |
| 04 | Cọc lỗi, hủy, hết hạn hoặc tải lại bản nháp | Không tạo đơn, không trừ kho, không mất giỏ. |
| 05 | Đổi giá hoặc hết hàng giữa lúc chờ cọc | Dừng và yêu cầu xem lại, không chốt theo dữ liệu cũ. |
| 06 | Cọc thành công rồi nhấn lặp hoặc tải lại | Chỉ một mã đơn, chỉ trừ kho một lần, không tự đăng nhập. |
| 07 | Nhập sai rồi đúng mã đơn và SĐT trên cùng trình duyệt | Sai không hiện thông tin; đúng chỉ hiện đơn tương ứng và trạng thái mới nhất. |
| 08 | Admin từ chối, sau đó duyệt một yêu cầu hủy hợp lệ | Từ chối không đổi tiền/kho. Duyệt hoàn đúng một lần, không còn tiền phải thu. |
| 09 | Giao thành công đơn mẫu 180.000₫ | Thu nốt 126.000₫; không tính cọc hai lần; không cho hủy như đơn chưa giao. |
| 10 | Thành viên mua COD/chuyển khoản; xem đơn cũ và đặt lại demo | Luồng cũ vẫn dùng được, không bị ép cọc; dữ liệu mới được đặt lại đúng phạm vi. |
| 11 | Dùng bàn phím và màn hình 375, 768, 1440 px ở chế độ sáng/tối | Thấy rõ tiền cần trả, thông báo lỗi và nút thao tác; không tràn ngang. |

**Kịch bản demo ngắn:** chọn hai giáo trình → so sánh mã → mua không cần tài khoản → thử cọc lỗi để chứng minh chưa tạo đơn → cọc thành công 54.000₫ → sao chép mã → đăng nhập admin và đổi trạng thái → đăng xuất, tra lại bằng mã đơn + SĐT → xác nhận còn 126.000₫. Dùng một đơn khác để trình diễn hủy và hoàn cọc.

## 7. Các quyết định cần duyệt trước khi viết code

- [ ] Đợt đầu chỉ thực hiện P0, chưa thay đổi quy trình của thành viên.
- [ ] Khách cọc **30% tổng cuối**, bản nháp có hạn **15 phút**, không giữ kho trước khi cọc thành công.
- [ ] Cho hủy trước khi giao đi, admin duyệt và hoàn **100% tiền cọc mô phỏng**.
- [ ] Đợt sau ưu tiên **Tủ sách học kỳ + nhận tại trường** thay vì thêm nhiều phương thức thanh toán giả.
