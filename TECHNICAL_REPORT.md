# Báo cáo kỹ thuật và giải thích mã nguồn

Tài liệu này mô tả kiến trúc, cấu trúc dữ liệu và cách hoạt động của từng tệp mã nguồn trong website Tủ sách HCMUE.

## Kiến trúc tổng thể và thứ tự nạp mã

Toàn bộ phần logic JavaScript được đóng gói bằng mẫu IIFE `(function (global) { ... })(window);` để tránh làm ô nhiễm phạm vi toàn cục `window`. Các module giao tiếp với nhau qua một đối tượng dùng chung duy nhất là `window.SketchShop`, gồm các thành phần `CONFIG`, `Storage`, `Validate`, `UI`, `Auth`, `Cart`, `Feedback` và `Products`.

Trên 11 trang của cửa hàng, các tệp JavaScript ngoài dùng thuộc tính `defer` và sắp xếp theo đúng thứ tự phụ thuộc:

1. `js/config.js`: nạp đầu tiên vì khai báo hằng số và hàm điều giải đường dẫn cho mọi module sau.
2. `js/storage.js`: đọc `CONFIG.STORAGE_KEYS` và khởi tạo dữ liệu trong `localStorage`.
3. `js/validate.js`: các hàm kiểm tra chuỗi độc lập để `auth.js`, `cart.js` và `admin.js` dùng lại.
4. `js/ui.js`: dùng `CONFIG` và `Storage` để dựng header, footer, thẻ sản phẩm, hộp thoại và ô tìm kiếm.
5. `js/auth.js`: dùng `CONFIG`, `Storage`, `Validate` và `UI` để xử lý đăng nhập, bảo vệ trang và hồ sơ.
6. `js/feedback.js` trên các trang liên quan và `js/cart.js`: dùng `CONFIG`, `Storage`, `UI` và `Validate` cho giỏ hàng và thanh toán.
7. Script riêng của từng trang: `js/home.js` cho `index.html`, `js/products.js` cho `pages/shop.html` và `pages/product.html`, `js/admin.js` cho `pages/admin.html`, `js/semester.js` cho `pages/semester.html`.

Phần giao diện CSS tách làm 4 tệp. `css/base.css` định nghĩa biến màu sáng/tối, font chữ và các quy tắc reset. `css/components.css` chứa giao diện dùng chung (header, footer, thẻ Polaroid, form, toast, modal) và phần trang con. `css/home.css` chỉ nạp ở `index.html` để định dạng carousel và lưới cửa hàng trang chủ. `css/admin.css` chỉ nạp ở `pages/admin.html` để định dạng thanh bên, thẻ KPI, biểu đồ SVG và bảng quản trị.

### Trình chiếu và thực hành code trên cùng một trang

[pages/slide.html](pages/slide.html) mở từ nút **Thuyết trình** ở trang chủ hoặc liên kết trong chân trang. [css/slide.css](css/slide.css) và [js/slide.js](js/slide.js) quản lý khung 16:9, 13 slide, ghi chú, đồng hồ và 5 ví dụ tương tác. Trên điện thoại, nội dung chuyển sang một cột cuộn dọc. Các tài nguyên nằm trong dự án, không cần mạng.

Số trang nằm trong URL (`#6`); `?all` hiện sẵn các đáp án, [`?lab=1#6`](pages/slide.html?lab=1#6) mở đồng thời code và web. [css/slide-lab.css](css/slide-lab.css) và [js/slide-lab.js](js/slide-lab.js) tổ chức hai khung:

- **Mã nguồn:** mỗi slide chứa một khối `text/plain`. `data-lines` trỏ đến dòng thật của tệp, `data-at` chỉ vị trí trong ví dụ để tô sáng, `data-talk` chứa lời giải thích. Bộ kiểm thử đối chiếu 19 đoạn trích với tệp gốc. Khi đổi mã nguồn, cập nhật cả đoạn trích và số dòng. Dữ liệu thử và lệnh in kết quả nằm ngoài phần được tô sáng.
- **Chạy thử:** HTML/CSS hiển thị trong iframe sandbox không bật script. JavaScript chạy bằng Worker trong iframe chỉ cho phép script, không dùng chung origin với trang chính. CSP chặn tải tài nguyên ngoài, kết quả hiển thị dưới dạng văn bản, quá 2 giây thì dừng. Code đã sửa chỉ nằm trong bộ nhớ của trang, không đưa vào website hay ghi đè tệp.
- **Website:** iframe `hcmue-slide-web` tải các trang thật, gồm cả biểu mẫu đăng nhập Admin. Chỉ khi ở trong khung có tên này, `CONFIG.IN_LAB` mới bật. Dữ liệu và giao diện sáng/tối dùng các khóa `sessionStorage` cùng tên với cửa hàng nhưng có tiền tố `sketch_lab_v1:`. Không thêm khóa `localStorage`. Lần đầu có thêm đơn nhận tại trường `DH-DEMO-01` (23 đơn thay vì 22). Nút **Đặt lại web** yêu cầu xác nhận trước khi nạp lại mẫu trong khung. Tham số `lab-reset` ở trang cấp cao nhất không đặt lại cửa hàng.

## Cấu hình và điều giải đường dẫn đa thư mục

Tệp `js/config.js` lưu cấu hình quản trị mặc định (`ADMIN`), danh sách khóa `localStorage` (`STORAGE_KEYS`), cấu hình mã giảm giá (`COUPONS`), các mốc trạng thái đơn hàng (`ORDER_STATUSES`), phí giao hàng (`25000`), ngưỡng miễn phí vận chuyển (`200000`) và số sản phẩm mỗi trang ở cửa hàng (`8`).

Vì `index.html` đặt ở thư mục gốc còn 10 trang con nằm trong thư mục `pages/`, các đường dẫn tương đối không thể viết giống nhau giữa hai cấp thư mục. Tệp `js/config.js` giải quyết việc này bằng cách kiểm tra `location.pathname` khi trang tải:

```javascript
const IN_PAGES = /\/pages\/[^/]+$/i.test((global.location?.pathname || '').replace(/\\/g, '/'));
const ROOT_PREFIX = IN_PAGES ? '../' : '';

function assetUrl(relPath) {
    const s = String(relPath || '').trim();
    if (!s || /^(https?:|data:|blob:|\/|\.\.\/)/i.test(s)) return s;
    return ROOT_PREFIX + s.replace(/^\.\//, '');
}

function pageUrl(pagePath) {
    const s = String(pagePath || 'index.html').trim();
    if (/^(https?:|mailto:|tel:|#)/i.test(s)) return s;
    const clean = s.replace(/^(\.\.\/|\.\/|pages\/)/i, '');
    if (/^index\.html([?#].*)?$/i.test(clean)) {
        return IN_PAGES ? `../${clean}` : clean;
    }
    return IN_PAGES ? clean : `pages/${clean}`;
}
```

Cơ chế này cho phép dữ liệu ảnh trong `localStorage` luôn giữ một dạng chuẩn duy nhất là `assets/images/...` (hoặc `assets/doodles/...`). Bất kể trang nào render thẻ sản phẩm, giỏ hàng hay trang quản trị đều gọi qua `CONFIG.assetUrl(...)` và `CONFIG.pageUrl(...)` để sinh đường dẫn đúng cho cả giao thức `file://` lẫn GitHub Pages.

| Đầu vào | Khi đang ở `index.html` | Khi đang ở `pages/shop.html` |
| --- | --- | --- |
| `assetUrl("assets/images/book1.png")` | `assets/images/book1.png` | `../assets/images/book1.png` |
| `pageUrl("index.html")` | `index.html` | `../index.html` |
| `pageUrl("shop.html?category=cat-1")` | `pages/shop.html?category=cat-1` | `shop.html?category=cat-1` |
| `pageUrl("cart.html")` | `pages/cart.html` | `cart.html` |

## Dữ liệu cục bộ và nâng phiên bản

Dữ liệu nghiệp vụ là JSON. `sketch_theme` là chuỗi giao diện. Không lưu nội dung tệp ảnh. Đường dẫn ảnh danh mục được chuẩn hóa qua `CONFIG.assetUrl()` tại lúc hiển thị. Bản mẫu mới có 5 danh mục, 40 sản phẩm, 3 người dùng, 22 đơn và 48 phản hồi. Admin được định nghĩa riêng trong `CONFIG.ADMIN`.

| Khóa | Kiểu và trường quan trọng | Khi đọc |
| --- | --- | --- |
| `categories` | Mảng: `id, name, slug, accent, description, order` | Lọc bản ghi thiếu tên hoặc mã; sắp theo `order`. |
| `products` | Mảng: `id, categoryId, name, price, salePrice, stock, image, gallery, author, publisher, pages, description, soldCount` | Giá nguyên dương, tồn không âm. Giá giảm phải thấp hơn giá gốc. Ảnh sai định dạng dùng hình dự phòng. |
| `users` | Mảng khách: `id, name, email, phone, password, address, locked, role` | Chỉ dùng dữ liệu giả. Mật khẩu mẫu là văn bản, không có bảo mật máy chủ. |
| `currentUser` | Thông tin phiên không gồm mật khẩu | Thiếu trường bắt buộc trả về `null`. Đăng xuất xóa khóa phiên. |
| `cart` | `{items:[{productId,quantity}],couponCode}` | Gộp mã trùng, loại số lượng không hợp lệ. Nếu tồn thay đổi, giữ nguyên lựa chọn nhưng khóa bước thanh toán. |
| `orders` | Mảng đơn; đơn mới có `schemaVersion: 2` | Kiểm tra dòng hàng, số lượng và tổng, xếp mới nhất trước. Đơn cũ không bắt buộc có trường mới. |
| `sketch_semester_v1` | Mảng `{userId,major,term,course,budget,owned,skipped}` | Một bản dự toán mỗi người dùng hoặc `guest`. Mã không hợp lệ bị bỏ qua. Ngân sách trống là `null`, khác 0. |
| `sketch_feedback_v1` | Mảng `{orderId,productId,userId,rating,comment,seen,updatedAt,sample?}` | Đối chiếu chủ đơn, sản phẩm, trạng thái; loại trùng theo bộ ba mã. Sai kiểu thì trả danh sách rỗng. |
| `seedVersion` | Số phiên bản mẫu: `6` | Bản cũ được nâng một lần, không hạ cấp bản mới hơn. |
| `sketch_seeded_v1` | Cờ khởi tạo `1` | Giữ tương thích; mất cờ không đồng nghĩa mất dữ liệu. |
| `sketch_theme` | Chuỗi `light` hoặc `dark` | Mặc định sáng, không bị xóa khi nạp lại mẫu. |

### Nạp mẫu và bảo toàn dữ liệu

- `initStorage()` chỉ nạp trọn bộ khi chưa có các khóa nghiệp vụ. Nếu JSON lỗi hoặc cấu trúc cấp cao không phù hợp, từng khóa danh mục, sản phẩm, khách và đơn có dữ liệu dự phòng riêng; giỏ lỗi về giỏ trống. Dự toán và phản hồi dùng danh sách rỗng khi đọc lỗi. Không gọi `localStorage.clear()`.
- `upgradeSamples()` thay ảnh mặc định cũ, giữ ảnh tự nhập, giá và tồn đã chỉnh; thêm `prd-21` đến `prd-40` khi mã chưa tồn tại và danh mục còn hợp lệ. Các đơn mẫu mới dùng mã `DH-MAU-101` đến `DH-MAU-116`. Không thêm lặp phản hồi của đơn đã có. Tài khoản cũ không bị đặt lại mật khẩu trong quá trình nâng.
- `buildSampleActivity()` gắn 44 nhận xét với sản phẩm trong 16 đơn mẫu đã giao, thêm 4 khảo sát. Các dòng này có `sample: true`. Mỗi sản phẩm có ba đường dẫn: ảnh chính, góc học tập và phiếu thông tin. Bộ mẫu dùng 22 ảnh chính có sẵn và 18 bìa minh họa mới.
- `restoreDemoPassword()` chỉ cập nhật mật khẩu nếu đúng cả ID và email khách mẫu, không mở khóa hoặc tự đăng nhập. `resetDemoData()` thay các khóa nghiệp vụ sau xác nhận. Từ Admin có thể giữ phiên quản trị; từ đăng nhập thì không giữ phiên. Đây là nạp lại bộ mẫu, không phải phục hồi một bản sao lưu cá nhân.
- `saveBatch(changes)` đọc chuỗi cũ trước mỗi lần ghi. Nếu chẳng hạn ghi đơn thành công nhưng ghi tồn kho vượt dung lượng, hàm hoàn tác các khóa đã ghi theo thứ tự ngược. Đó là cơ chế khắc phục lỗi ghi đồng bộ, không phải giao dịch có khóa giữa nhiều tab.

## Giao diện dùng chung và tiện ích trong ui.js

Trong phần `<head>` của mọi trang HTML có một đoạn script đồng bộ chạy trước CSS:

```html
<script>try{var t=localStorage.getItem('sketch_theme');if(t==='dark')document.documentElement.setAttribute('data-theme','dark');}catch(e){}</script>
```

Cách đặt ở `<head>` giúp gắn `data-theme="dark"` trước lần vẽ đầu tiên của trình duyệt, loại bỏ hiện tượng màn hình sáng nháy lên rồi mới chuyển sang màu tối. Toàn bộ màu nền giấy, màu mực chữ, đường viền và 5 màu gouache danh mục đều dùng CSS custom properties trong `css/base.css` và đổi giá trị khi có `[data-theme="dark"]`.

Tệp `js/ui.js` cung cấp các thành phần dùng chung cho mọi trang khách hàng:

1. `renderHeader(activePage)` và `renderFooter()` tự dựng thanh điều hướng, logo, ô tìm kiếm nhanh, nút đổi sáng/tối, nút giỏ hàng kèm badge số lượng, menu tài khoản (hoặc nút Đăng nhập/Đăng ký nếu là khách) và chân trang.
2. `renderProductCard(product, category, options)` trả về chuỗi HTML chuẩn hóa cho thẻ Polaroid có dải băng dính trang trí `.washi-tape`, nhãn giảm giá phần trăm, ảnh sản phẩm, danh mục, tên, giá hiện tại, giá cũ gạch ngang và nút `+ Giỏ`.
3. Sự kiện click trên `document` bắt mọi nút `[data-add-cart]` ở bất kỳ trang nào và gọi `SketchShop.Cart.addToCart(productId, 1)`. Sự kiện `window.addEventListener('storage', ...)` lắng nghe thay đổi của khóa `cart` hoặc `products` từ tab khác để gọi `updateCartBadge(false)`.
4. `openModal()` và `confirmModal()` tạo hộp thoại dùng `MutationObserver` theo dõi khi DOM bị đóng bằng nút `X`, phím `Escape` hoặc bấm ra ngoài nền mờ để trả kết quả `false` về Promise và trả focus lại phần tử trước khi mở modal.

## Thuật toán tìm kiếm tiếng Việt và sửa một lỗi gõ

Tính năng tìm kiếm chạy trực tiếp trên thanh tìm kiếm header (`wireHeaderSearch` trong `js/ui.js`) và trang cửa hàng (`filterAndSortProducts` trong `js/products.js`), dùng chung bộ hàm so khớp của `js/ui.js`:

```javascript
function normalizeWords(text) {
    return String(text || '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/\p{M}/gu, '')
        .replaceAll('đ', 'd')
        .match(/[a-z0-9]+/g) || [];
}

function oneEdit(a, b) {
    if (a.length > b.length) [a, b] = [b, a];
    let i = 0;
    while (i < a.length && a[i] === b[i]) i++;
    if (a.length !== b.length) return a.slice(i) === b.slice(i + 1);
    return a.slice(i + 1) === b.slice(i + 1)
        || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
}

function rankWord(term, word) {
    if (word === term) return 0;
    if (word.startsWith(term)) return 1;
    if (term.length >= 3 && [-1, 0, 1].some(offset => {
        const len = term.length + offset;
        return len > 0 && word.length >= len && oneEdit(term, word.slice(0, len));
    })) {
        return 3;
    }
    return Infinity;
}
```

Quy trình hoạt động qua từng bước:

1. Hàm `normalizeWords()` đưa chuỗi về chữ thường, tách dấu theo chuẩn Unicode NFD rồi xóa toàn bộ ký tự dấu kết hợp `\p{M}`, sau đó đổi riêng ký tự `đ` thành `d` vì NFD không tách `đ`, cuối cùng tách thành mảng các từ chữ và số. Nhờ vậy chuỗi `"Đại số sơ cấp"` trở thành `["dai", "so", "so", "cap"]`.
2. Hàm `rankWord(term, word)` gán điểm cho từng từ khóa tìm kiếm so với từng từ trong tên sách hoặc mô tả. Điểm `0` nếu trùng khít cả từ, điểm `1` nếu trùng đầu từ (`startsWith`), và điểm `3` nếu từ khóa dài từ 3 ký tự trở lên và lệch tối đa 1 thao tác sửa so với tiền tố độ dài `n - 1`, `n` hoặc `n + 1` của từ đích.
3. Trong `oneEdit(a, b)`, hai chuỗi được duyệt đến vị trí khác nhau đầu tiên `i`. Nếu độ dài lệch 1 ký tự (lỗi gõ thiếu hoặc thừa), hàm so phần đuôi sau khi bỏ qua 1 ký tự ở chuỗi dài hơn. Nếu độ dài bằng nhau, hàm kiểm tra lỗi gõ nhầm 1 ký tự hoặc lỗi đảo vị trí hai ký tự kề nhau `a[i] === b[i + 1] && a[i + 1] === b[i]`. Ví dụ với từ khóa `"toasn"`, khi đối chiếu tiền tố 4 ký tự `"toan"` (nhánh `offset = -1`), độ dài lệch 1 và cắt ký tự `'s'` ở vị trí `3` cho phần còn lại khớp nhau, trả về điểm `3`.
4. `scoreTextQuery(query, targetText)` lấy điểm nhỏ nhất trên mọi từ của văn bản đích cho từng từ khóa rồi cộng lại. Nếu một từ khóa không khớp từ nào (`Infinity`), sản phẩm bị loại.

Ở trang cửa hàng, `filterAndSortProducts()` tách riêng điểm khớp trong tên sách (`nameScore`) và điểm trên toàn bộ thông tin (`totalScore`, gồm tên, mô tả, tác giả và tên danh mục). Khi sắp xếp mặc định có từ khóa, sản phẩm khớp trong tên được ưu tiên lên trên trước các sản phẩm chỉ khớp ở mô tả.

## Trang chủ: carousel bán chạy và danh sách cửa hàng

Tệp `js/home.js` dựng hai khu vực chính trên `index.html`:

1. Dải "Bán chạy nhất": hàm `pickBestsellers(products)` lấy các sản phẩm có `bestSeller === true`, sắp xếp giảm dần theo `soldCount`. Nếu số sản phẩm đánh dấu bán chạy ít hơn `BESTSELLERS_MIN_ITEMS` (`8`), hàm lấy thêm các sản phẩm có `soldCount` cao nhất còn lại cho đủ 8 sản phẩm để thanh trượt luôn có đủ mục cuộn qua lại.
2. Điều khiển trượt kiểu Shopee (`wireBestsellersCarousel()`): thẻ `.bestsellers-track` dùng CSS `display: flex`, `overflow-x: auto` và `scroll-snap-type: x mandatory` (ẩn thanh cuộn gốc). Trên desktop chia 4 thẻ trên một hàng (`calc((100% - 60px) / 4)`), giảm dần xuống 3 thẻ (`<= 1080px`), 2 thẻ (`< 768px`) và `78%` chiều rộng (`<= 480px`). Hàm `getSlideStep()` đo chiều rộng thẻ thực tế cộng khoảng cách `gap`, tính số thẻ đang hiện và trượt 2 thẻ mỗi lần bấm mũi tên trên màn hình rộng (hoặc 1 thẻ trên màn hình nhỏ). Khi gần mép đầu hoặc mép cuối trong phạm vi `step * 0.35`, `scrollByDirection()` tự bám sát về `0` hoặc `maxScroll`, còn `updateCarouselArrows()` tự cập nhật thuộc tính `disabled` cho `#btn-bestsellers-prev` và `#btn-bestsellers-next`.
3. Kéo chuột ngang trên desktop: lắng nghe `pointerdown`, `pointermove` và `pointerup` cho `pointerType === 'mouse'`. Nếu con trỏ di chuyển ngang trên `6px`, track chuyển sang lớp `.is-dragging` (tạm tắt `scroll-snap-type` để kéo mượt theo tay) và gán `suppressClickUntil = Date.now() + 120` để bộ lắng nghe pha capture chặn sự kiện `click` mở nhầm trang chi tiết sau khi người dùng vừa kéo chuột xong. Ảnh bên trong gắn `dragstart` `preventDefault()` để không kéo bóng ảnh mặc định của trình duyệt.
4. Danh sách cửa hàng trang chủ: khi chọn bộ lọc `"Tất cả"`, `pickHomeShopProducts()` gom sản phẩm vào từng nhóm theo danh mục rồi lấy xen kẽ vòng tròn (round-robin: sản phẩm đầu của cả 5 danh mục, rồi sản phẩm thứ hai của cả 5 danh mục) trước khi cắt 8 sản phẩm đầu tiên. Cách này giúp cả 5 chuyên ngành và các bìa sách thật đều xuất hiện trên trang chủ ngay lần đầu mở. Nút Xem thêm cập nhật thuộc tính `href` thành `pages/shop.html` hoặc `pages/shop.html?category=...` tương ứng với danh mục đang chọn.

## Cửa hàng và chi tiết sản phẩm

Tệp `js/products.js` phụ trách hai trang:

Trên `pages/shop.html`, `initShopPage()` duy trì đối tượng `state = { q, category, price, sort, page }` đồng bộ hai chiều với query string trên URL thông qua `URLSearchParams` và `history.replaceState`. Các bước xử lý khi người dùng gõ tìm kiếm, chọn khoảng giá (`under-60`, `60-100`, `over-100`), đổi cách sắp xếp hoặc bấm nút danh mục:

1. Cập nhật `state` và đưa `state.page` về `1`.
2. Gọi `filterAndSortProducts(state)` để lọc và sắp xếp.
3. Tính `totalPages = Math.max(1, Math.ceil(totalMatched / 8))`, cắt mảng `items.slice(startIdx, startIdx + 8)`.
4. Render lại thanh pill danh mục, cập nhật URL, dựng lưới `.shop-grid` hoặc hộp trống `.empty-sketch-box`, và dựng thanh phân trang `#shop-pagination`.
5. Lắng nghe sự kiện `popstate` (khi người dùng bấm Back/Forward trình duyệt) và sự kiện `storage` (khi Admin thêm/sửa sản phẩm ở tab khác).

Trên `pages/product.html`, `initProductPage()` đọc tham số `id` từ URL, tìm sản phẩm bằng `Storage.getProductById(productId)`. Nếu không tìm thấy, trang hiển thị hộp thông báo không tồn tại và ẩn khối sản phẩm liên quan. Khi hợp lệ, trang dựng thư viện ảnh từ `product.gallery` (bấm ảnh nhỏ đổi `mainImg.src`), gắn bộ tăng giảm số lượng bị giới hạn trong `[1, stock]` qua `clampQuantity()`, xử lý nút Thêm vào giỏ hàng và nút Mua ngay (chuyển thẳng đến checkout riêng với mã sản phẩm và số lượng), đồng thời gọi `getRelatedProducts(product, 4)` ưu tiên sách cùng danh mục và bán chạy nhất để điền vào lưới liên quan.

## Tủ sách học kỳ

[semester.js](js/semester.js) có 18 học phần thuộc 6 ngành và 2 học kỳ. Mỗi dòng chỉ tham chiếu mã sản phẩm trong hai mảng `required` và `extra`. Khi xem cả kỳ, `Set` khử trùng mã; sách vừa bắt buộc vừa tham khảo được xếp vào nhóm bắt buộc. Đây là dữ liệu tham khảo, không phải quy định của trường.

`wanted()` lấy sách còn hàng, chưa tích **Đã có**, không bị tạm bỏ. `estimate()` cộng giá bán hiện tại trước ưu đãi và phí giao. Với ngân sách hợp lệ, nếu tổng lớn hơn ngân sách, hệ thống duyệt riêng nhóm tham khảo theo giá giảm dần đến khi bù đủ thiếu hụt hoặc hết sách tham khảo. Cách này ưu tiên giảm số cuốn cần bỏ, không đảm bảo số tiền bỏ đi là nhỏ nhất. Chỉ khi bấm **Áp dụng gợi ý** mới đổi lựa chọn. Thêm vào giỏ kiểm tra giá và tồn lần nữa, chỉ nối sách chưa có, không ghi đè số lượng cũ hay mã giảm.

## Xác thực và quyền truy cập

- `Validate.normalizePhone()` bỏ khoảng trắng, dấu chấm và gạch nối, đổi tiền tố `+84` thành `0`. Số hợp lệ có 10 chữ số bắt đầu bằng 0. Đăng ký kiểm tra email, số điện thoại duy nhất, họ tên, mật khẩu ít nhất 6 ký tự và xác nhận. Không yêu cầu username.
- `Auth.login(identifier, password)` chấp nhận email hoặc số điện thoại, kể cả khi số điện thoại không hiển thị ở gợi ý mẫu. Nếu dữ liệu cũ có số trùng, yêu cầu dùng email. Tài khoản bị khóa không đăng nhập được.
- `wirePasswordReset()` chỉ áp dụng cho khách mẫu, không đặt lại mật khẩu quản trị. OTP 6 số mô phỏng sống trong hộp thoại 90 giây. Gửi lại thay mã trước; đóng hộp thoại hủy phiên. Khi đặt lại, kiểm tra lại tài khoản, mã, hạn và hai lần nhập mật khẩu.
- `requireLogin()` bảo vệ tài khoản và kiểm tra phiên thành viên ở checkout. Khách chưa đăng nhập vẫn được mua với cọc bắt buộc. `getSafeRedirect()` giới hạn chuyển hướng trong trang HTML nội bộ, giữ ngữ cảnh Mua ngay nếu người mua chọn đăng nhập. `requireAdmin()` bảo vệ trang quản trị và các thao tác chuyển trạng thái.

## Giỏ thường, Mua ngay và đơn khách

### Hai nguồn dòng hàng

| Nguồn | Dữ liệu vào | Ghi khi thành công |
| --- | --- | --- |
| `CART` | Giỏ và mã ưu đãi hiện tại | Lưu đơn, trừ kho, cộng số bán, làm trống giỏ. |
| `BUY_NOW` | `checkout.html?mode=BUY_NOW&productId=prd-01&quantity=1` | Chỉ lưu đơn và cập nhật kho sản phẩm đã chọn. Không đọc mã giảm của giỏ để tính tiền, không xóa giỏ. |

`checkoutSource()` từ chối ngữ cảnh Mua ngay hỏng thay vì quay về giỏ thường. URL chỉ chứa mã và số lượng; giá, tên, tồn được lấy từ danh mục. `summarize()` không ghi vào kho. `placeOrder()` đọc lại dữ liệu trước khi lưu để chặn đơn lỗi thời khi tài khoản, giỏ, mã, giá hoặc tồn không còn phù hợp.

### Tính tiền theo đồng Việt Nam

```text
tạm tính     = tổng (đơn giá hiện hành × số lượng)
phí giao     = 0 nếu nhận tại trường hoặc tạm tính ≥ 200.000; ngược lại 25.000
giảm         = làm tròn 10% tạm tính (SALE10/HCMUE10) hoặc min(25.000, phí giao) (FREESHIP)
tổng         = tạm tính − giảm + phí giao
tiền cọc     = làm tròn 30% tổng, tối thiểu 1 đồng nếu chọn cọc
còn phải thu = tổng − đã trả (bằng 0 nếu hủy)
```

Mã `FREESHIP` không trừ vào tiền sách khi phí đã bằng 0. Ví dụ Toán rời rạc 105.000₫ và Đại số sơ cấp 75.000₫ với `SALE10`: giao tận nơi tổng 187.000₫, cọc 56.100₫. Đổi sang nhận tại trường: tổng 162.000₫, cọc 48.600₫ và còn thu 113.400₫.

### Xác nhận cọc và tra cứu

- Thành viên có thể chọn COD hoặc chuyển khoản mô phỏng; khi nhận tại trường có thêm lựa chọn cọc. Khách vãng lai bắt buộc cọc cho cả hai cách nhận. `confirmGuestDeposit()` giữ thông tin đã xác nhận tối đa 15 phút trong bộ nhớ. Chỉ nút mô phỏng thành công mới quay lại `placeOrder()`. Cọc thất bại, hủy, hết hạn hoặc tải lại không tạo đơn, không trừ kho.
- Đơn mới có `checkoutMode, userId, isGuest, items, subtotal, couponCode, discountAmount, shippingFee, total, paymentMethod, paidAmount, deliveryMethod, status, statusHistory, createdAt` và thông tin người nhận. Đơn cọc có `depositAmount`; đơn tại trường có `pickupPoint, pickupSlot, pickupCode`. Dòng hàng ghi mã, tên, đơn giá, số lượng, thành tiền, không sao chép dữ liệu ảnh.
- Đơn khách có `isGuest: true, userId: null`, không tự lập tài khoản hay ghép đơn theo SĐT với thành viên. Tra cứu yêu cầu mã đơn và số điện thoại đã chuẩn hóa. Không đưa SĐT vào URL. Tải lại biên nhận khách yêu cầu tra cứu lại. Mã `DH-…` để tra cứu, khác mã `PK-…` để giao sách.

## Trạng thái đơn và doanh thu

| Nghiệp vụ | Tiến trình thông thường | Điều kiện hoàn tất |
| --- | --- | --- |
| Giao tận nơi | `pending → confirmed → shipping → delivered` | Với khách vãng lai, nhân viên xác nhận đã thu phần còn lại. |
| Nhận tại trường | `pending → confirmed → ready → delivered` | Chọn điểm và giờ mẫu. Chỉ giao khi đã `ready` và mã khách xuất trình khớp. |
| Yêu cầu hủy | Trước khi giao hoặc sẵn sàng, khách có thể gửi ở `pending` hoặc `confirmed` | `cancellation.state` là `pending`, `approved` hoặc `rejected`. Đang chờ duyệt thì khóa đổi trạng thái. Từ chối cần lý do. |

Hệ thống cho phép đi tắt một số bước xác nhận nội bộ. Riêng nhận tại trường không cho bỏ qua `ready` và mã nhận. `Storage.generatePickupCode()` dùng sáu chữ hoặc số dễ đọc, bỏ ký tự dễ nhầm, kiểm tra trùng mã tại chỗ. Không sinh QR. `updateOrderStatus()` kiểm tra quyền, đọc lại đơn và đối chiếu số tiền trước khi ghi. Khi giao xong, ghi `collectedAtPickup` hoặc `collectedAtDelivery` nếu có, `paidAmount = total`, `completedAt` và mốc lịch sử. Khi hủy đơn v2, ghi `refundedAmount`, trả kho và giảm số bán một lần. Đã giao hoặc đã hủy là trạng thái kết thúc.

Tổng quan cộng **toàn bộ giá trị đơn đã giao** một lần, không tính khoản cọc riêng. Biểu đồ SVG chia 7 ngày theo múi giờ máy, lấy `completedAt`, nếu thiếu thì dùng mốc đã giao trong lịch sử hoặc ngày tạo đơn cũ. Các tab còn lại quản lý sản phẩm, danh mục, đơn, phản hồi và người dùng. Danh mục còn sản phẩm không thể bị xóa.

## Khảo sát và đánh giá

- `Feedback.list()` đối chiếu phản hồi với đơn hiện có. Khảo sát có `productId: null`, không tính vào điểm sao. Chỉ sản phẩm thực sự thuộc đơn `delivered` mới có form đánh giá sách. Thành viên xem lịch sử tài khoản, khách dùng biên nhận sau tra cứu.
- `save()` kiểm tra lại chủ đơn và điều kiện ghi. Với khách, biên nhận còn phải khớp mã đơn và số điện thoại. Điểm nguyên 1–5, văn bản tối đa 400 ký tự; đánh giá sách phải có nhận xét. Từ chối dữ liệu ảnh nhúng. Khi hiển thị, dùng `UI.escapeHtml` để coi nội dung là văn bản.
- Định danh là `[orderId, productId, userId]`. Sửa cùng khóa thay dòng cũ, không tăng mẫu số. Gửi lại y nguyên không làm mới bộ đếm. Sửa nội dung đặt `seen: false`. Admin ưu tiên dòng chưa xem; đánh dấu đã xem kiểm tra phiên và mốc cập nhật.
- Trang sản phẩm tính trung bình số học từ nhận xét hợp lệ và làm tròn một chữ số thập phân. Ví dụ ba điểm 5, 4, 5 cho 4,7/5. Một đánh giá thứ tư sửa từ 4 thành 2 cho 4,0/5 trên bốn lượt, không phải năm.

## Kiểm thử và giới hạn

Chạy `node tests/ui-smoke.mjs` từ gốc dự án. Chrome headless chạy trong hồ sơ tạm; Node kết nối qua WebSocket gốc, không cần framework kiểm thử. 21 nhóm bao gồm điều hướng, tìm kiếm, biểu mẫu, đơn thành viên, ngân sách, OTP, ảnh, lỗi dung lượng, nâng dữ liệu v5, hai nguồn thanh toán, cọc, tra cứu, xác nhận, hủy, đánh giá và biểu đồ. Kiểm tra thủ công theo [README](README.md).

Thanh điều hướng thu gọn dưới 1.200 px; cửa hàng giảm cột ở 1.080, 768 và 480 px; chi tiết, giỏ, checkout và tài khoản về một cột dưới hoặc bằng 860 px. Màn hình nhỏ được kiểm tra bằng mô phỏng khung nhìn, không thay thế kiểm thử trên điện thoại thật.

Đây là bản trình diễn FE. Người có quyền truy cập hồ sơ trình duyệt có thể đọc và sửa dữ liệu. Không có đồng bộ liên thiết bị hay đảm bảo giao dịch giữa nhiều tab. Khi triển khai thật cần đưa xác thực, phân quyền, kiểm tra tồn, xác minh thanh toán và lưu trữ về máy chủ.
