# Tài liệu kỹ thuật — Tủ sách HCMUE

| Thông tin | Nội dung |
| --- | --- |
| Học phần | COMP1802 |
| Đề tài | Xây dựng giao diện tra cứu giáo trình |
| Công nghệ | HTML, CSS và JavaScript thuần |
| Trạng thái | Bản mẫu frontend, chạy trực tiếp trong trình duyệt |

## Mục lục

1. [Tổng quan và phạm vi](#tổng-quan-và-phạm-vi)
2. [Hướng dẫn chạy](#hướng-dẫn-chạy)
3. [Kiến trúc và mã nguồn](#kiến-trúc-và-mã-nguồn)
4. [Triển khai kỹ thuật](#triển-khai-kỹ-thuật)
5. [Kiểm thử và nghiệm thu](#kiểm-thử-và-nghiệm-thu)
6. [Phụ lục thuyết trình](#phụ-lục-thuyết-trình)

## Tổng quan và phạm vi

Tủ sách HCMUE là website mẫu để sinh viên xem và tìm giáo trình. Dự án thực hành ba nội dung chính: xây dựng giao diện thích nghi với kích thước màn hình, xử lý sự kiện trên trình duyệt và kiểm tra dữ liệu biểu mẫu. Dữ liệu sách nằm trong HTML; trình duyệt xử lý các thao tác mà không cần backend hay cơ sở dữ liệu.

| Chức năng | Phạm vi thực hiện |
| --- | --- |
| Danh mục giáo trình | Hiển thị sách nổi bật và ba đầu sách mẫu kèm bìa, tên và giá |
| Tìm kiếm | Lọc theo tên, gợi ý khi đang gõ, hỗ trợ tiếng Việt không dấu và một lỗi gõ trên mỗi từ |
| Đăng nhập và đăng ký | Có giao diện và kiểm tra phía trình duyệt; biểu mẫu không gửi, không lưu dữ liệu và không tạo tài khoản thật |
| Giỏ hàng, sản phẩm và thanh toán | Biểu tượng giỏ hàng dẫn tới `pages/cart.html`; trang giỏ hàng và `pages/product.html` mới là tệp giữ chỗ, chưa có giao dịch |

Các mục Thư viện, Kích hoạt tài nguyên số và Tin tức hiện chỉ xuất hiện trong điều hướng, chưa có chức năng riêng.

## Hướng dẫn chạy

1. Tải hoặc clone dự án, giữ nguyên cấu trúc thư mục.
2. Mở [`index.html`](index.html) trong Chrome, Edge hoặc trình duyệt hiện đại. Không cần cài gói, chạy lệnh build hay khởi động máy chủ.
3. Tìm sách ở đầu trang. Bấm biểu tượng tài khoản để mở **Đăng nhập** hoặc **Đăng ký**.

Ảnh được lưu trong `assets/images/`. Lora và Be Vietnam Pro được tải qua Google Fonts; khi không có mạng, CSS dùng phông dự phòng nên vẫn có thể mở và trình diễn website.

## Kiến trúc và mã nguồn

Website không có bước biên dịch. Mỗi trang HTML nạp CSS chung và các script cần cho trang đó. Luồng tìm kiếm chạy hoàn toàn trong cùng trang:

```text
Thẻ sách HTML → catalog.js đọc và chuẩn hóa tên sách
Người dùng nhập → tính điểm khớp → cập nhật dropdown, số kết quả và lưới sách
```

| Tệp hoặc thư mục | Vai trò |
| --- | --- |
| [`index.html`](index.html) | Trang chủ, sách nổi bật, danh mục ba đầu sách mẫu và ô tìm kiếm |
| [`pages/signin.html`](pages/signin.html) | Biểu mẫu đăng nhập mẫu |
| [`pages/signup.html`](pages/signup.html) | Biểu mẫu đăng ký mẫu, quy tắc mật khẩu và xác nhận mật khẩu |
| [`css/style.css`](css/style.css) | Màu, kiểu chữ, bố cục theo kích thước màn hình và trạng thái tương tác dùng chung |
| [`js/catalog.js`](js/catalog.js) | Đọc dữ liệu từ thẻ sách, lọc danh mục và hiển thị gợi ý |
| [`js/site-header.js`](js/site-header.js) | Kết thúc thanh tải trang và đóng menu tài khoản |
| [`js/form-ui.js`](js/form-ui.js) | Hiện/ẩn mật khẩu, phản hồi quy tắc và xử lý gửi biểu mẫu tại chỗ |
| [`assets/images/`](assets/images/) | Logo, bìa giáo trình và hình ảnh của giao diện |

## Triển khai kỹ thuật

### Nguồn dữ liệu danh mục

Mỗi sách là một phần tử `.product-card`. Tiêu đề `h3` vừa để người dùng đọc, vừa là dữ liệu tìm kiếm. Khi `catalog.js` khởi tạo, nó đọc các tiêu đề một lần và giữ các từ đã chuẩn hóa trong bộ nhớ:

```javascript
const books = [...document.querySelectorAll('.product-card')].map(card => {
    const heading = card.querySelector('h3');
    return { card, heading, title: heading.textContent, words: words(heading.textContent) };
});
```

- `card` là phần tử sẽ được ẩn hoặc hiện khi lọc.
- `heading` nhận focus khi người dùng chọn một gợi ý.
- `title` giữ tên gốc có dấu để hiển thị; `words` chứa các từ đã chuẩn hóa để so khớp.

Vì dùng cùng một nguồn dữ liệu, khi thêm một `.product-card` với tiêu đề `h3` thì sách mới tự tham gia tìm kiếm ở lần tải trang sau. Nếu thay đổi số sách mẫu, cần cập nhật số hiển thị ban đầu trong HTML và ca kiểm thử đang giả định có ba thẻ.

### Thuật toán tìm kiếm theo tiền tố

Hàm `words()` chuyển về chữ thường, tách dấu bằng Unicode NFD, bỏ dấu kết hợp, đổi `đ` thành `d` rồi tách từ. Cả tên sách và từ khóa đi qua cùng bước này, nên `ĐẠI SỐ` và `dai so` đều thành `['dai', 'so']`.

Hàm `rank()` ưu tiên khớp tốt trước khi thử đoán chữ:

```javascript
function rank(term, word) {
    if (word === term) return 0;
    if (word.startsWith(term)) return 1;
    if (term.length >= 3 && [-1, 0, 1].some(offset => {
        const length = term.length + offset;
        return word.length >= length && oneEdit(term, word.slice(0, length));
    })) return 3;
    return Infinity;
}
```

| Điểm | Cách khớp | Ví dụ |
| --- | --- | --- |
| `0` | Trùng cả từ | `dai` → `dai` |
| `1` | Từ khóa là phần đầu của từ | `hin` → `hinh` |
| `3` | Khớp nếu sửa tối đa một lỗi ký tự | `toasn` hoặc `taon` → `toan` |
| `Infinity` | Không khớp | `zzzz` → `toan` |

**Đoán chữ hoạt động thế nào?** Với từ khóa dài `n ≥ 3`, code chỉ thử ba độ dài tiền tố: `n - 1`, `n` và `n + 1`. `oneEdit()` tìm vị trí khác nhau đầu tiên rồi đối chiếu hậu tố, cho phép thêm, thiếu, thay một ký tự hoặc đảo hai ký tự liền nhau. Đây là phép kiểm tra **Damerau–Levenshtein ở ngưỡng 1**, không phải thuật toán tính ma trận khoảng cách đầy đủ. Ví dụ `toasn` dài 5 ký tự; khi so với tiền tố `toan` dài 4, bỏ qua chữ `s` thừa thì phần còn lại khớp.

**Xếp hạng cả tên sách:** Với mỗi từ khóa, lấy điểm thấp nhất trong các từ của tên sách, sau đó cộng các điểm đó. `dai s` với *Giáo trình đại số sơ cấp* có điểm `0 + 1 = 1`: `dai` trùng từ, còn `s` khớp đầu từ `so`. Sách bị loại nếu bất kỳ từ khóa nào không khớp. Dropdown sắp xếp theo điểm tăng dần và lấy tối đa 5 mục; lưới sách giữ thứ tự HTML và hiển thị toàn bộ kết quả khớp.

Với `N` sách, `Q` từ khóa, tối đa `W` từ trong một tên, độ dài từ tối đa `L` và `M` sách khớp, lượt dò có chi phí xấu nhất `O(N × Q × W × L)`; sắp xếp gợi ý thêm `O(M log M)`. Danh mục nhỏ nên tìm trực tiếp trên dữ liệu đã chuẩn hóa, không cần thư viện tìm kiếm, chỉ mục riêng hay request mạng. Xem [giả mã và bảng ví dụ từng loại lỗi](catalog-search.md) để phân tích sâu hơn.

### Gợi ý tìm kiếm và điều khiển bằng bàn phím

Sự kiện `input` gọi `update()` ngay khi gõ. Hàm cập nhật thuộc tính `hidden` của thẻ sách, số kết quả và các mục trong dropdown. Mục gợi ý dùng `textContent` để chèn tên sách dưới dạng văn bản, không diễn giải thành HTML.

Ô nhập dùng `role="combobox"`; danh sách dùng `role="listbox"`. Khi nhấn `↑` hoặc `↓`, focus vẫn ở ô nhập và `aria-activedescendant` trỏ tới gợi ý đang chọn. `Enter` hoặc bấm chuột chọn sách và đưa focus tới tiêu đề tương ứng. `Esc` đóng gợi ý mà giữ nguyên từ khóa. Nếu không có kết quả, trang hiển thị thông báo thay cho một danh sách trống.

### Menu tài khoản và chỉ báo tải trang

Menu tài khoản dùng `<details>` và `<summary>` để trình duyệt tự mở/đóng. JavaScript bổ sung việc đóng khi bấm ra ngoài hoặc nhấn `Esc`; khi nhấn `Esc`, focus trở về nút tài khoản. Hai biểu tượng tài khoản và giỏ hàng là SVG của [Lucide](https://lucide.dev/), không cần nạp thư viện biểu tượng khi chạy.

Thanh loading là một dải CSS dày 3 px ở đầu trang. JavaScript đánh dấu hoàn tất khi tài liệu đã tải xong:

```javascript
const progress = document.querySelector('.page-progress');
const finish = () => { progress.dataset.done = ''; };
if (document.readyState === 'complete') finish();
else window.addEventListener('load', finish, { once: true });
```

Khi `data-done` xuất hiện, CSS chạy hiệu ứng đầy thanh rồi mờ đi. Đây là **chỉ báo đang tải trang**, không đo phần trăm dữ liệu tải được. Thanh không chặn thao tác và được ẩn nếu người dùng bật chế độ giảm chuyển động.

### Kiểm tra biểu mẫu đăng nhập và đăng ký

HTML đảm nhận kiểm tra cơ bản bằng `required`, `type="email"`, `pattern` và `minlength`. Riêng đăng ký yêu cầu tên người dùng dài 3–20 ký tự gồm chữ cái Latin, chữ số hoặc gạch dưới; mật khẩu tối thiểu 8 ký tự, có ít nhất một chữ cái Latin và một chữ số. JavaScript bổ sung những việc HTML không tự làm được, như so sánh hai ô mật khẩu:

```javascript
function checkMatch() {
    var wrong = confirmInput.value && confirmInput.value !== password.value;
    confirmInput.setCustomValidity(wrong ? 'Mật khẩu nhập lại không khớp' : '');
}
```

- Nút con mắt đổi `input.type` giữa `password` và `text`, đồng thời cập nhật `aria-pressed` và nhãn của nút.
- `passwordLevel()` cập nhật checklist theo ba điều kiện độ dài, chữ và số. Nếu đủ ba điều kiện và có ít nhất 12 ký tự, thanh hiển thị mức 4. Đây là **gợi ý giao diện**, không phải phép đo mức an toàn của mật khẩu.
- Khi biểu mẫu hợp lệ, `event.preventDefault()` chặn việc gửi. Trang chỉ thông báo đây là bản mẫu; không tạo tài khoản, không đăng nhập thật và không lưu mật khẩu vào `localStorage`.

### Hệ thống giao diện và bố cục co giãn

`style.css` dùng biến trong `:root` để chia sẻ màu nền giấy, màu chữ xanh mực, màu nhấn cam đất và bán kính bo góc. Flexbox căn các nút và ô tìm kiếm trong header; CSS Grid chia phần sách nổi bật, biểu mẫu và lưới sách. Lưới có **3 cột** trên màn hình rộng, **2 cột** khi rộng tối đa `760px` và **1 cột** khi rộng tối đa `440px`. Trang tài khoản chuyển thành một cột ở màn hình hẹp, ưu tiên nội dung biểu mẫu.

Kiểu trình bày lấy cảm hứng từ bố cục portfolio minh họa: tiêu đề serif lớn và ảnh bìa làm điểm nhấn. Giao diện dùng ảnh sách trong dự án, không dùng artwork của các portfolio tham khảo. Thông tin giấy phép biểu tượng xem tại [Lucide License](https://lucide.dev/license).

## Kiểm thử và nghiệm thu

### Kiểm tra thủ công

| Ca thử | Kết quả mong đợi |
| --- | --- |
| Gõ `dai s` hoặc `đại số` | Gợi ý *Giáo trình đại số sơ cấp* |
| Gõ `toasn` | Gợi ý *Giáo trình toán rời rạc* |
| Gõ `zzzz` rồi xóa từ khóa | Báo không có kết quả; xóa xong hiện lại ba sách |
| Mở menu tài khoản rồi nhấn `Esc` | Menu đóng và focus trở về biểu tượng tài khoản |
| Nhập mật khẩu mẫu `SachDemo2026` và xác nhận khác giá trị | Checklist đạt, nhưng ô xác nhận báo không khớp |
| Điền dữ liệu mẫu hợp lệ và gửi biểu mẫu | Hiện thông báo mẫu, không chuyển trang và không gửi dữ liệu |
| Thu màn hình về `390px` hoặc `320px` | Danh mục và biểu mẫu xếp dọc, không cần cuộn ngang |

### Kiểm tra tự động

Nếu bản làm việc có `tests/ui-smoke.mjs`, có thể chạy kiểm thử tự động bằng Node.js 22 trở lên và Chrome:

```powershell
node tests/ui-smoke.mjs
```

Script dùng Chrome headless để kiểm tra ba trang, luồng tìm kiếm, menu, biểu mẫu và bố cục. Thư mục `tests/` đang được `.gitignore` bỏ qua, nên khi bản tải xuống không có script thì dùng bảng kiểm thủ công ở trên. Node.js chỉ phục vụ kiểm thử; người xem không cần cài để mở website.

## Phụ lục thuyết trình

### Kịch bản trình diễn 4–5 phút

| Thời gian | Thao tác demo | Lời trình bày gợi ý |
| --- | --- | --- |
| 0:00–0:40 | Mở trang chủ, giới thiệu sách nổi bật rồi bấm **Xem danh mục sách** | “Nhóm xây dựng một tủ sách giáo trình mẫu cho sinh viên. Ba trang chạy trực tiếp trong trình duyệt bằng HTML, CSS và JavaScript.” |
| 0:40–1:30 | Gõ `dai s`, sau đó `toasn`; dùng `↓` và `Enter` để chọn | “Tên sách được chuẩn hóa bỏ dấu. Kết quả trùng từ hoặc trùng đầu từ được ưu tiên; gõ thừa một ký tự vẫn có thể tìm ra sách.” |
| 1:30–2:30 | Mở `rank()` và `update()` trong `js/catalog.js` | “Mỗi từ khóa có một điểm tốt nhất. Nhóm cộng điểm để xếp gợi ý; sách có từ khóa không khớp sẽ bị loại. Dropdown lấy tối đa năm mục, lưới sách vẫn hiện tất cả kết quả.” |
| 2:30–3:40 | Mở menu tài khoản, chọn **Đăng ký**, thử hai mật khẩu khác nhau rồi sửa lại | “HTML kiểm tra dữ liệu cơ bản. JavaScript theo dõi checklist và so hai ô mật khẩu. Đây là bản mẫu nên gửi biểu mẫu chỉ hiện thông báo chứ không gửi dữ liệu.” |
| 3:40–4:30 | Thu cửa sổ hoặc mở chế độ thiết bị di động; kết lại bằng phạm vi | “CSS đổi lưới sách từ ba cột xuống một cột. Bản hiện tại hoàn thành giao diện và tìm kiếm; giỏ hàng và xác thực thật chưa được triển khai.” |

### Câu hỏi có thể gặp

- **Vì sao không dùng thư viện tìm kiếm?** Danh mục hiện nhỏ, dữ liệu có sẵn trong HTML. Dò tuần tự dễ giải thích và không thêm phụ thuộc. Khi danh mục lớn, nên đo thời gian phản hồi trước khi thêm chỉ mục.
- **Có tạo được tài khoản thật không?** Không. Biểu mẫu chỉ trình diễn kiểm tra phía trình duyệt. Sản phẩm thật cần backend xác thực và kiểm tra lại dữ liệu ở máy chủ.
- **Thanh loading có đo phần trăm không?** Không. CSS biểu thị trạng thái đang tải; sự kiện `load` báo khi kết thúc.
