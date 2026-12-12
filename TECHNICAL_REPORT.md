# Báo cáo kỹ thuật và giải thích mã nguồn

Tài liệu này mô tả kiến trúc, cấu trúc dữ liệu và cách hoạt động của từng tệp mã nguồn trong website Tủ sách HCMUE.

## Kiến trúc tổng thể và thứ tự nạp mã

Toàn bộ phần logic JavaScript được đóng gói bằng mẫu IIFE `(function (global) { ... })(window);` để tránh làm ô nhiễm phạm vi toàn cục `window`. Các module giao tiếp với nhau qua một đối tượng dùng chung duy nhất là `window.SketchShop`, gồm các thành phần `CONFIG`, `Storage`, `Validate`, `UI`, `Auth`, `Cart` và `Products`.

Các thẻ `<script>` trên mỗi trang HTML đều dùng thuộc tính `defer` và sắp xếp theo đúng thứ tự phụ thuộc:

1. `js/config.js`: nạp đầu tiên vì khai báo hằng số và hàm điều giải đường dẫn cho mọi module sau.
2. `js/storage.js`: đọc `CONFIG.STORAGE_KEYS` và khởi tạo dữ liệu trong `localStorage`.
3. `js/validate.js`: các hàm kiểm tra chuỗi độc lập để `auth.js`, `cart.js` và `admin.js` dùng lại.
4. `js/ui.js`: dùng `CONFIG` và `Storage` để dựng header, footer, thẻ sản phẩm, hộp thoại và ô tìm kiếm.
5. `js/auth.js`: dùng `CONFIG`, `Storage`, `Validate` và `UI` để xử lý đăng nhập, bảo vệ trang và hồ sơ.
6. `js/cart.js`: dùng `CONFIG`, `Storage`, `UI` và `Validate` cho giỏ hàng và thanh toán.
7. Script riêng của từng trang: `js/home.js` cho `index.html`, `js/products.js` cho `pages/shop.html` và `pages/product.html`, `js/admin.js` cho `pages/admin.html`.

Phần giao diện CSS tách làm 4 tệp. `css/base.css` định nghĩa biến màu sáng/tối, font chữ và các quy tắc reset. `css/components.css` chứa giao diện dùng chung (header, footer, thẻ Polaroid, form, toast, modal) và phần trang con. `css/home.css` chỉ nạp ở `index.html` để định dạng carousel và lưới cửa hàng trang chủ. `css/admin.css` chỉ nạp ở `pages/admin.html` để định dạng thanh bên, thẻ KPI, biểu đồ SVG và bảng quản trị.

## Cấu hình và điều giải đường dẫn đa thư mục

Tệp `js/config.js` lưu cấu hình quản trị mặc định (`ADMIN`), danh sách khóa `localStorage` (`STORAGE_KEYS`), cấu hình mã giảm giá (`COUPONS`), các mốc trạng thái đơn hàng (`ORDER_STATUSES`), phí giao hàng (`25000`), ngưỡng miễn phí vận chuyển (`200000`) và số sản phẩm mỗi trang ở cửa hàng (`8`).

Vì `index.html` đặt ở thư mục gốc còn 8 trang con nằm trong thư mục `pages/`, các đường dẫn tương đối không thể viết giống nhau giữa hai cấp thư mục. Tệp `js/config.js` giải quyết việc này bằng cách kiểm tra `location.pathname` khi trang tải:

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

## Mô hình dữ liệu và quản lý localStorage

Tệp `js/storage.js` quản lý 5 thực thể chính lưu dưới dạng JSON trong `localStorage`:

| Khóa `localStorage` | Kiểu dữ liệu | Các trường chính |
| --- | --- | --- |
| `categories` | Mảng đối tượng | `id`, `name`, `slug`, `accent`, `description`, `order` |
| `products` | Mảng đối tượng | `id`, `name`, `slug`, `categoryId`, `price`, `salePrice`, `stock`, `image`, `gallery`, `author`, `publisher`, `pages`, `description`, `featured`, `bestSeller`, `soldCount`, `createdAt` |
| `users` | Mảng đối tượng | `id`, `name`, `email`, `phone`, `password`, `address`, `role`, `locked`, `avatarColor`, `createdAt` |
| `orders` | Mảng đối tượng | `id`, `userId`, `customerName`, `customerEmail`, `phone`, `address`, `note`, `paymentMethod`, `items`, `subtotal`, `couponCode`, `discountAmount`, `shippingFee`, `total`, `status`, `statusHistory`, `createdAt` |
| `cart` | Đối tượng | `items` (mảng `{ productId, quantity }`), `couponCode` |

Khi script nạp xong, `initStorage()` kiểm tra cờ `sketch_seeded_v1` cùng mảng `categories` và `products`. Nếu chưa có dữ liệu mẫu, hệ thống ghi 5 danh mục, 20 sản phẩm (gồm 3 ảnh bìa thật `book1.png` đến `book3.png` và 17 ảnh SVG minh họa), 3 tài khoản khách hàng (`usr-01` đến `usr-03`) và 6 đơn hàng mẫu dùng hàm `daysAgoIso(days, hour)` lùi thời gian 0 đến 6 ngày trước hiện tại. Nếu trình duyệt đã có sẵn dữ liệu cũ từ trước (ví dụ tài khoản `usr-01` mang email `minhanh@hcmue.edu.vn` hoặc tên cũ), nhánh `else` của `initStorage()` tự cập nhật `usr-01` và các đơn hàng của tài khoản này sang `Nguyễn Thị Thu Ngọc` (`thungoc@hcmue.edu.vn` / `user@1503`) mà không xóa giỏ hàng hoặc các dữ liệu khác.

Một số hàm tính toán quan trọng trong `js/storage.js`:
`getEffectivePrice(product)` trả về `salePrice` nếu giá khuyến mãi dương và nhỏ hơn `price`, ngược lại trả về `price`.
`getOrders()` đọc mảng đơn hàng và sắp xếp giảm dần theo `createdAt`.
`generateOrderId()` sinh mã đơn theo định dạng `DH-YYYYMMDD-XXXX` với 4 chữ số ngẫu nhiên.
`resetDemoData({ keepAdminSession })` nạp lại toàn bộ dữ liệu gốc ban đầu, tùy chọn giữ phiên đăng nhập của quản trị viên đang thao tác.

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

Trên `pages/product.html`, `initProductPage()` đọc tham số `id` từ URL, tìm sản phẩm bằng `Storage.getProductById(productId)`. Nếu không tìm thấy, trang hiển thị hộp thông báo không tồn tại và ẩn khối sản phẩm liên quan. Khi hợp lệ, trang dựng thư viện ảnh từ `product.gallery` (bấm ảnh nhỏ đổi `mainImg.src`), gắn bộ tăng giảm số lượng bị giới hạn trong `[1, stock]` qua `clampQuantity()`, xử lý nút Thêm vào giỏ hàng và nút Mua ngay (thêm vào giỏ rồi chuyển sang `pages/cart.html`), đồng thời gọi `getRelatedProducts(product, 4)` ưu tiên sách cùng danh mục và bán chạy nhất để điền vào lưới liên quan.

## Kiểm tra biểu mẫu, xác thực và bảo vệ trang

Tệp `js/validate.js` chuẩn hóa kiểm tra nhập liệu cho toàn bộ website:
`validateName` yêu cầu không rỗng và tối thiểu 2 ký tự.
`validateEmail` kiểm tra theo biểu thức `/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/`.
`validatePhone` loại bỏ khoảng trắng và kiểm tra đúng 10 chữ số bắt đầu bằng `0` (`/^0\d{9}$/`).
`validatePassword` yêu cầu tối thiểu 6 ký tự; `validateConfirmPassword` so khớp hai lần nhập.
`showFieldError` tự tìm phần tử `.field-error` qua thuộc tính `aria-describedby` trên ô nhập liệu, thêm lớp `.is-invalid` và đặt `aria-invalid="true"`.

Tệp `js/auth.js` xử lý đăng ký, đăng nhập và phân quyền:

1. `getSafeRedirect(fallback)` kiểm tra tham số `?redirect=...` trên URL, chặn mọi chuỗi bắt đầu bằng `http:`, `https:`, `//`, `javascript:`, `data:` hoặc chứa `\`, chỉ chấp nhận tên tệp `.html` nội bộ hợp lệ để tránh lỗ hổng chuyển hướng mở (open redirect).
2. `login(email, password)` kiểm tra trùng với tài khoản `CONFIG.ADMIN` trước; nếu không phải admin thì tra cứu trong `Storage.getUserByEmail(email)`, từ chối nếu `user.locked === true` hoặc sai mật khẩu. Phiên đăng nhập lưu vào `localStorage` qua `Storage.setCurrentUser(session)` (không lưu trường `password` vào đối tượng phiên).
3. `requireLogin(currentRelativeUrl)` đặt ở đầu `initCheckoutPage()` và `initAccountPage()`. Nếu chưa đăng nhập, trang gọi `window.location.replace(...)` về trang đăng nhập kèm tham số `redirect`. Nếu là tài khoản khách đang mở phiên nhưng đã bị Admin khóa trong `localStorage`, hàm xóa phiên hiện tại và đẩy về trang đăng nhập ngay.
4. `requireAdmin()` kiểm tra `current && current.role === 'admin'`, nếu sai thì đẩy về `pages/login.html?redirect=admin.html`.

## Giỏ hàng và quy trình thanh toán

Tệp `js/cart.js` quản lý giỏ hàng và đặt đơn:

1. `addToCart(productId, qty)` kiểm tra tồn kho thực tế; nếu đã đạt trần `product.stock` trong giỏ thì thông báo cảnh báo bằng `UI.toast` chứ không cộng vượt tồn kho.
2. `getCartSummary()` đối chiếu từng mục trong `cart` với danh sách sản phẩm mới nhất từ `Storage.getProducts()`. Nếu sản phẩm đã bị xóa hoặc hết hàng (`stock <= 0`), mục đó tự động bị lọc bỏ; nếu `quantity > stock`, số lượng tự điều chỉnh xuống `stock`. Phí vận chuyển mặc định `25.000₫` và về `0₫` khi giỏ trống hoặc `subtotal >= 200.000₫`. Nếu áp dụng mã giảm giá theo phần trăm (`SALE10`, `HCMUE10`) thì tính `Math.round(subtotal * (percent / 100))`, còn mã cố định (`FREESHIP`) giảm `Math.min(coupon.fixed, shippingFee || subtotal)`.
3. Khi gửi biểu mẫu đặt hàng ở `pages/checkout.html`, `initCheckoutPage()` kiểm tra lại họ tên, số điện thoại và địa chỉ giao hàng, tạo đơn hàng mới với `status: 'pending'` và mảng `statusHistory` ghi mốc thời gian đầu tiên. Hệ thống lưu đơn hàng lên đầu mảng `orders`, duyệt từng mặt hàng để trừ `target.stock` và cộng `target.soldCount`, lưu địa chỉ vào hồ sơ người dùng nếu hồ sơ chưa có địa chỉ, rồi xóa sạch giỏ hàng và hiển thị màn hình xác nhận kèm mã đơn `DH-...`.

## Trang quản trị và biểu đồ SVG 7 ngày

Tệp `js/admin.js` chạy trên `pages/admin.html` theo mô hình ứng dụng một trang 5 tab (`dashboard`, `products`, `categories`, `orders`, `users`), đồng bộ tab đang mở lên hash URL (`#dashboard`, `#products`, ...).

Điểm nổi bật ở tab Tổng quan là hàm `buildLast7DaysRevenue(orders)` và `renderRevenueSvgChart(days)`:
`buildLast7DaysRevenue()` tạo 7 nhóm ngày liên tiếp tính đến hôm nay (dùng khóa ngày địa phương `YYYY-MM-DD`), cộng dồn `order.total` và `orderCount` cho mọi đơn có `status !== 'cancelled'`.
`computeNiceChartMax(maxVal)` chia ngưỡng cao nhất thành 4 khoảng tròn số để trục tung hiển thị 5 vạch chia dễ đọc.
`renderRevenueSvgChart(days)` tạo hoàn toàn bằng SVG thuần (`viewBox="0 0 720 310"`), vẽ các thanh `<path>` có bo góc trên, bóng đổ lệch bên dưới và gắn `tabindex="0"` cùng `wireChartTooltip()` để hiển thị tooltip chi tiết ngày, doanh thu và số đơn khi di chuột hoặc nhấn phím `Tab`.

Các tab còn lại thực hiện đầy đủ CRUD trên `localStorage`:
Tab Sản phẩm hỗ trợ tìm kiếm không dấu đa từ khóa (`matchesSearch` chia token và kiểm tra mọi token đều xuất hiện), lọc theo danh mục, thêm/sửa qua modal có xem trước ảnh trực tiếp và xóa sản phẩm qua `UI.confirmModal()`.
Tab Danh mục cho phép chọn màu nhấn gouache qua bảng màu sẵn hoặc `<input type="color">`, kiểm tra trùng tên không phân biệt dấu, và chặn xóa danh mục nếu vẫn còn sản phẩm đang trỏ tới `categoryId` (đồng thời dẫn thẳng sang danh sách sản phẩm của danh mục đó).
Tab Đơn hàng cho phép đổi trạng thái trực tiếp trên bảng (`select`), tự thêm mốc mới vào `statusHistory`, nên phía tài khoản khách hàng (`pages/account.html#orders`) chỉ cần tải lại hoặc chuyển tab là thấy ngay tiến trình mới.
Tab Người dùng hiển thị số đơn của từng khách, modal xem danh sách đơn của riêng khách đó và nút Khóa / Mở khóa ảnh hưởng trực tiếp tới khả năng đăng nhập và thanh toán.

## Thiết kế đáp ứng màn hình và kiểm thử tự động

Hệ thống CSS responsive chia theo các điểm ngắt thống nhất:
`max-width: 1319.98px` đưa hai mũi tên carousel trang chủ từ `-20px` vào `6px` bên trong khung để không gây tràn chiều ngang tài liệu.
`max-width: 1080px` đổi lưới cửa hàng từ 4 cột xuống 3 cột, carousel từ 4 thẻ xuống 3 thẻ và thanh công cụ lọc sang 2 cột.
`max-width: 860px` thu thanh bên trang quản trị thành ngăn kéo trượt (mobile drawer) kèm lớp phủ tối và đưa các bố cục 2 cột (chi tiết sản phẩm, giỏ hàng, thanh toán, tài khoản, đăng nhập) về 1 cột.
`max-width: 768px` chuyển menu điều hướng header thành nút hamburger, lưới cửa hàng về 2 cột và carousel về 2 thẻ.
`max-width: 480px` đưa lưới cửa hàng về 1 cột và thu thẻ carousel thành `78%` bề rộng để nhìn thấy một phần thẻ kế tiếp.

Bộ kiểm thử tự động cục bộ (`tests/ui-smoke.mjs`) sử dụng Node.js kết nối tới Google Chrome headless qua Chrome DevTools Protocol (WebSocket) mà không cần cài thêm framework kiểm thử ngoài. Script lần lượt kiểm tra: không có lỗi console/runtime, không có ảnh hỏng (`naturalWidth === 0`), không tràn ngang ở `1440px`, `768px` và `375px` trên cả 9 trang, luồng trượt carousel, tìm kiếm không dấu/lỗi gõ, giỏ hàng với mã `SALE10`, đặt hàng, thao tác Admin (thêm/xóa sản phẩm, đổi trạng thái đơn, khóa người dùng, khôi phục dữ liệu mẫu) và đồng bộ ngược về tài khoản khách hàng.
