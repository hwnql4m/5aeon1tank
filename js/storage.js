// storage.js - Quản lý localStorage và dữ liệu mẫu
(function (global) {
    'use strict';

    const SketchShop = global.SketchShop || (global.SketchShop = {});
    const { STORAGE_KEYS, IN_LAB } = SketchShop.CONFIG;
    const store = IN_LAB ? global.sessionStorage : global.localStorage;

    const SEED_VERSION = 6;

    function daysAgoIso(days, hour = 14) {
        const d = new Date();
        d.setDate(d.getDate() - days);
        d.setHours(hour, 25, 0, 0);
        return d.toISOString();
    }

    function buildSeedCategories() {
        return [
            {
                id: 'cat-1',
                name: 'Toán – Tin học',
                slug: 'toan-tin-hoc',
                accent: '#E85D4A',
                description: 'Giáo trình Toán rời rạc, Đại số, Hình học và Lập trình.',
                order: 1
            },
            {
                id: 'cat-2',
                name: 'Khoa học Tự nhiên',
                slug: 'khoa-hoc-tu-nhien',
                accent: '#1E8A7A',
                description: 'Tài liệu nền tảng Vật lý, Hóa học, Sinh học và Xác suất.',
                order: 2
            },
            {
                id: 'cat-3',
                name: 'Xã hội & Giáo dục',
                slug: 'xa-hoi-giao-duc',
                accent: '#D98A1C',
                description: 'Tâm lý học, Giáo dục học và Lý luận dạy học Sư phạm.',
                order: 3
            },
            {
                id: 'cat-4',
                name: 'Ngoại ngữ & Kỹ năng',
                slug: 'ngoai-ngu-ky-nang',
                accent: '#2F64B8',
                description: 'Tiếng Anh học thuật, Tiếng Nhật và Kỹ năng thuyết trình.',
                order: 4
            },
            {
                id: 'cat-5',
                name: 'Sổ tay & Văn phòng phẩm',
                slug: 'so-tay-van-phong-pham',
                accent: '#C44569',
                description: 'Sổ sketchbook giấy kem, bút highlight pastel, sticker HCMUE.',
                order: 5
            }
        ];
    }

    function buildSeedProducts() {
        return [
            // Nhóm 1: Toán – Tin học
            {
                id: 'prd-01',
                name: 'Giáo trình Toán rời rạc',
                slug: 'giao-trinh-toan-roi-rac',
                categoryId: 'cat-1',
                price: 120000,
                salePrice: 105000,
                stock: 34,
                image: 'assets/images/book1.png',
                author: 'Phạm Thị Lan (Chủ biên) – HCMUE',
                publisher: 'NXB Đại học Sư phạm',
                pages: '284 trang',
                description: 'Trình bày có hệ thống logic mệnh đề, lý thuyết tập hợp, đồ thị, cây và các thuật toán đếm tổ hợp kèm nhiều bài tập có lời giải chi tiết.',
                featured: true,
                bestSeller: true,
                soldCount: 84,
                createdAt: daysAgoIso(25)
            },
            {
                id: 'prd-02',
                name: 'Giáo trình Đại số sơ cấp',
                slug: 'giao-trinh-dai-so-so-cap',
                categoryId: 'cat-1',
                price: 85000,
                salePrice: 75000,
                stock: 42,
                image: 'assets/images/book2.png',
                author: 'Khoa Toán – Tin học HCMUE',
                publisher: 'NXB ĐHSPTPHCM',
                pages: '236 trang',
                description: 'Cung cấp nền tảng vững chắc về đa thức, phương trình, bất đẳng thức và các chuyên đề bồi dưỡng Toán phổ thông cho sinh viên Sư phạm.',
                featured: true,
                bestSeller: true,
                soldCount: 72,
                createdAt: daysAgoIso(24)
            },
            {
                id: 'prd-03',
                name: 'Giáo trình Hình học tuyến tính',
                slug: 'giao-trinh-hinh-hoc-tuyen-tinh',
                categoryId: 'cat-1',
                price: 75000,
                salePrice: null,
                stock: 28,
                image: 'assets/images/book3.png',
                author: 'Bộ môn Hình học – HCMUE',
                publisher: 'NXB ĐHSPTPHCM',
                pages: '218 trang',
                description: 'Không gian vectơ, ánh xạ tuyến tính, phép biến đổi afin và hình học Ơ-clit cùng hệ thống ví dụ minh họa trực quan.',
                featured: true,
                bestSeller: false,
                soldCount: 49,
                createdAt: daysAgoIso(23)
            },
            {
                id: 'prd-04',
                name: 'Nhập môn Lập trình Web & JS',
                slug: 'nhap-mon-lap-trinh-web-js',
                categoryId: 'cat-1',
                price: 115000,
                salePrice: 98000,
                stock: 25,
                image: 'assets/images/placeholders/laptrinhweb_va_js.jfif',
                author: 'Khoa Công nghệ Thông tin – HCMUE',
                publisher: 'Tài liệu lưu hành nội bộ',
                pages: '310 trang',
                description: 'Hướng dẫn thực hành HTML5, CSS Grid/Flexbox, DOM và JavaScript thuần qua các bài tập xây dựng giao diện web hoàn chỉnh.',
                featured: false,
                bestSeller: true,
                soldCount: 65,
                createdAt: daysAgoIso(18)
            },

            // Nhóm 2: Khoa học Tự nhiên
            {
                id: 'prd-05',
                name: 'Giáo trình Vật lý đại cương',
                slug: 'giao-trinh-vat-ly-dai-cuong',
                categoryId: 'cat-2',
                price: 110000,
                salePrice: null,
                stock: 30,
                image: 'assets/images/placeholders/giao-trinh-vat-ly-dai-cuong.webp',
                author: 'Khoa Vật lý – HCMUE',
                publisher: 'NXB Giáo dục Việt Nam',
                pages: '320 trang',
                description: 'Tổng hợp kiến thức Cơ học, Nhiệt động lực học, Điện từ trường và Quang học sóng kèm sơ đồ tư duy ôn tập cuối chương.',
                featured: true,
                bestSeller: false,
                soldCount: 41,
                createdAt: daysAgoIso(22)
            },
            {
                id: 'prd-06',
                name: 'Giáo trình Hóa học hữu cơ',
                slug: 'giao-trinh-hoa-hoc-huu-co',
                categoryId: 'cat-2',
                price: 128000,
                salePrice: 109000,
                stock: 19,
                image: 'assets/images/placeholders/giao_trinh_hoa_hoc_huu_co.png',
                author: 'Khoa Hóa học – HCMUE',
                publisher: 'NXB ĐHSPTPHCM',
                pages: '344 trang',
                description: 'Cấu trúc phân tử, đồng phân lập thể, cơ chế phản ứng hữu cơ và ứng dụng thí nghiệm thực hành trong phòng lab sư phạm.',
                featured: true,
                bestSeller: false,
                soldCount: 38,
                createdAt: daysAgoIso(20)
            },
            {
                id: 'prd-07',
                name: 'Giáo trình Sinh học tế bào',
                slug: 'giao-trinh-sinh-hoc-te-bao',
                categoryId: 'cat-2',
                price: 96000,
                salePrice: null,
                stock: 27,
                image: 'assets/images/placeholders/giao_trinh_sinh_hoc_te_bao.jpg',
                author: 'Khoa Sinh học – HCMUE',
                publisher: 'NXB ĐHSPTPHCM',
                pages: '268 trang',
                description: 'Khám phá cấu tạo bào quan, màng sinh chất, chu kỳ tế bào và cơ chế truyền tin di truyền với hình vẽ giải phẫu rõ nét.',
                featured: true,
                bestSeller: false,
                soldCount: 31,
                createdAt: daysAgoIso(19)
            },
            {
                id: 'prd-08',
                name: 'Bài tập Xác suất thống kê',
                slug: 'bai-tap-xac-suat-thong-ke',
                categoryId: 'cat-2',
                price: 82000,
                salePrice: 70000,
                stock: 45,
                image: 'assets/images/placeholders/bai_tap_xstk.jfif',
                author: 'Tổ Xác suất – Thống kê HCMUE',
                publisher: 'NXB ĐHSPTPHCM',
                pages: '210 trang',
                description: 'Tuyển tập hơn 250 bài toán biến ngẫu nhiên, ước lượng tham số và kiểm định giả thuyết phục vụ phân tích dữ liệu giáo dục.',
                featured: false,
                bestSeller: false,
                soldCount: 44,
                createdAt: daysAgoIso(14)
            },

            // Nhóm 3: Xã hội & Giáo dục
            {
                id: 'prd-09',
                name: 'Giáo trình Tâm lý học đại cương',
                slug: 'giao-trinh-tam-ly-hoc-dai-cuong',
                categoryId: 'cat-3',
                price: 88000,
                salePrice: null,
                stock: 50,
                image: 'assets/images/giao_trinh_tam_ly_hoc_dai_cuong.jpg',
                author: 'Khoa Tâm lý học – HCMUE',
                publisher: 'NXB ĐHSPTPHCM',
                pages: '252 trang',
                description: 'Học phần bắt buộc khối ngành Sư phạm: hoạt động nhận thức, xúc cảm, nhân cách và tâm lý lứa tuổi học đường.',
                featured: true,
                bestSeller: true,
                soldCount: 79,
                createdAt: daysAgoIso(17)
            },
            {
                id: 'prd-10',
                name: 'Giáo trình Giáo dục học đại cương',
                slug: 'giao-trinh-giao-duc-hoc-dai-cuong',
                categoryId: 'cat-3',
                price: 79000,
                salePrice: 69000,
                stock: 38,
                image: 'assets/images/placeholders/giao_duc_hoc_dai_cuong.png',
                author: 'Khoa Khoa học Giáo dục – HCMUE',
                publisher: 'NXB ĐHSPTPHCM',
                pages: '240 trang',
                description: 'Những vấn đề cơ bản của khoa học giáo dục, mục tiêu – nguyên lý dạy học và tổ chức hoạt động trải nghiệm tại trường phổ thông.',
                featured: true,
                bestSeller: false,
                soldCount: 52,
                createdAt: daysAgoIso(16)
            },
            {
                id: 'prd-11',
                name: 'Lý luận dạy học hiện đại',
                slug: 'ly-luan-day-hoc-hien-dai',
                categoryId: 'cat-3',
                price: 105000,
                salePrice: null,
                stock: 22,
                image: 'assets/images/placeholders/ly_luan_day_hoc_hien_dai.png',
                author: 'PGS.TS Nguyễn Văn Hùng',
                publisher: 'NXB Đại học Sư phạm',
                pages: '296 trang',
                description: 'Phân tích dạy học phát triển năng lực, thiết kế kế hoạch bài dạy theo chương trình GDPT mới và đánh giá quá trình.',
                featured: true,
                bestSeller: false,
                soldCount: 36,
                createdAt: daysAgoIso(12)
            },
            {
                id: 'prd-12',
                name: 'Lịch sử Văn minh Thế giới',
                slug: 'lich-su-van-minh-the-gioi',
                categoryId: 'cat-3',
                price: 135000,
                salePrice: 118000,
                stock: 18,
                image: 'assets/images/placeholders/lich_su_van_minh_the_gioi.jpg',
                author: 'Khoa Lịch sử – HCMUE',
                publisher: 'NXB Chính trị Quốc gia',
                pages: '380 trang',
                description: 'Hành trình qua các nền văn minh Ai Cập, Lưỡng Hà, Hy Lạp – La Mã, Trung Hoa và châu Âu cận đại với bản đồ trực quan.',
                featured: false,
                bestSeller: false,
                soldCount: 29,
                createdAt: daysAgoIso(11)
            },

            // Nhóm 4: Ngoại ngữ & Kỹ năng
            {
                id: 'prd-13',
                name: 'Tiếng Anh học thuật B1–B2',
                slug: 'tieng-anh-hoc-thuat-b1-b2',
                categoryId: 'cat-4',
                price: 145000,
                salePrice: 129000,
                stock: 36,
                image: 'assets/images/placeholders/tieng_anh_b1_b2.jpg',
                author: 'Khoa Tiếng Anh – HCMUE',
                publisher: 'NXB ĐHSPTPHCM',
                pages: '276 trang',
                description: 'Luyện đọc hiểu bài báo khoa học, viết đoạn nghị luận học thuật và chuẩn bị cho kỳ thi chuẩn đầu ra ngoại ngữ B1–B2.',
                featured: true,
                bestSeller: true,
                soldCount: 68,
                createdAt: daysAgoIso(10)
            },
            {
                id: 'prd-14',
                name: 'Ngữ pháp Tiếng Nhật N4',
                slug: 'ngu-phap-tieng-nhat-n4',
                categoryId: 'cat-4',
                price: 98000,
                salePrice: null,
                stock: 24,
                image: 'assets/images/placeholders/ngu_phap_tieng_nhat_n4.jpg',
                author: 'Khoa Tiếng Nhật – HCMUE',
                publisher: 'NXB Trẻ',
                pages: '224 trang',
                description: 'Hệ thống 85 mẫu câu N4 kèm bài tập đối chiếu ngữ nghĩa, luyện dịch câu ngắn và đề thi thử có giải thích ngữ pháp.',
                featured: true,
                bestSeller: false,
                soldCount: 33,
                createdAt: daysAgoIso(9)
            },
            {
                id: 'prd-15',
                name: 'Kỹ năng Thuyết trình Giảng đường',
                slug: 'ky-nang-thuyet-trinh-giang-duong',
                categoryId: 'cat-4',
                price: 68000,
                salePrice: null,
                stock: 40,
                image: 'assets/images/placeholders/ky_nang_thuyet_trinh_hieu_qua.webp',
                author: 'Trung tâm Kỹ năng – HCMUE',
                publisher: 'NXB ĐHSPTPHCM',
                pages: '168 trang',
                description: 'Cẩm nang cấu trúc bài nói, kiểm soát giọng nói, thiết kế slide trực quan và ứng xử linh hoạt khi phản biện.',
                featured: true,
                bestSeller: false,
                soldCount: 47,
                createdAt: daysAgoIso(8)
            },
            {
                id: 'prd-16',
                name: 'Phương pháp Nghiên cứu Khoa học',
                slug: 'phuong-phap-nghien-cuu-khoa-hoc',
                categoryId: 'cat-4',
                price: 92000,
                salePrice: null,
                stock: 29,
                image: 'assets/images/placeholders/phuong_phap_nckh.jpg',
                author: 'Phòng KHCN & SĐH – HCMUE',
                publisher: 'NXB ĐHSPTPHCM',
                pages: '204 trang',
                description: 'Hướng dẫn chọn đề tài, tổng quan tài liệu, thiết kế bảng hỏi khảo sát, trích dẫn APA và trình bày khóa luận tốt nghiệp.',
                featured: false,
                bestSeller: false,
                soldCount: 35,
                createdAt: daysAgoIso(7)
            },

            // Nhóm 5: Sổ tay & VPP
            {
                id: 'prd-17',
                name: 'Sổ Sketchbook Ghi Chép A5 Giấy Kem',
                slug: 'so-sketchbook-ghi-chep-a5',
                categoryId: 'cat-5',
                price: 65000,
                salePrice: 55000,
                stock: 58,
                image: 'assets/images/placeholders/so_ghi_chep_a5_giay_kem.jfif',
                author: 'Xưởng Giấy HCMUE',
                publisher: 'Ấn phẩm Tủ sách HCMUE',
                pages: '160 trang chấm bi 120gsm',
                description: 'Sổ tay bìa cứng khâu gáy mở phẳng 180°, giấy kem 120gsm viết bút gel và vẽ mind-map không thấm sang mặt sau.',
                featured: true,
                bestSeller: true,
                soldCount: 96,
                createdAt: daysAgoIso(6)
            },
            {
                id: 'prd-18',
                name: 'Bộ 6 Bút Highlight Pastel Dịu Mắt',
                slug: 'bo-6-but-highlight-pastel',
                categoryId: 'cat-5',
                price: 54000,
                salePrice: null,
                stock: 64,
                image: 'assets/images/bo_6_but_highlight.jfif',
                author: 'Tủ sách Stationers',
                publisher: 'Phân phối chính hãng',
                pages: 'Hộp 6 màu pastel',
                description: 'Ngòi vát 2 đầu nét mảnh và nét dẹt, mực nhanh khô không lem chữ in giáo trình, tông màu dịu nhẹ cho trang vở sạch đẹp.',
                featured: true,
                bestSeller: false,
                soldCount: 61,
                createdAt: daysAgoIso(5)
            },
            {
                id: 'prd-19',
                name: 'Combo Bookmark & Sticker HCMUE',
                slug: 'combo-bookmark-sticker-hcmue',
                categoryId: 'cat-5',
                price: 35000,
                salePrice: null,
                stock: 80,
                image: 'assets/images/placeholders/sticker_hcmue.png',
                author: 'CLB Minh họa Sinh viên',
                publisher: 'Tủ sách HCMUE',
                pages: '3 bookmark + 18 sticker vinyl',
                description: 'Hình vẽ doodle đáng yêu về giảng đường, tách cà phê ôn thi và mascot sách đeo kính; chất liệu vinyl chống nước dán laptop, sổ tay.',
                featured: true,
                bestSeller: false,
                soldCount: 88,
                createdAt: daysAgoIso(3)
            },
            {
                id: 'prd-20',
                name: 'Túi Tote Canvas Tủ Sách HCMUE',
                slug: 'tui-tote-canvas-tu-sach',
                categoryId: 'cat-5',
                price: 135000,
                salePrice: 115000,
                stock: 20,
                image: 'assets/images/tui_tote_canvas_dhsp_4.jpg',
                author: 'Dự án Sinh viên HCMUE',
                publisher: 'Phiên bản giới hạn 2026',
                pages: 'Canvas 12oz • 35 × 40 cm',
                description: 'Túi vải bố màu kem mộc có khóa kéo và ngăn phụ bên trong, đựng thoải mái 4 cuốn giáo trình khổ lớn hoặc laptop 14 inch.',
                featured: false,
                bestSeller: false,
                soldCount: 42,
                createdAt: daysAgoIso(1)
            },
            {
                id: 'prd-21', categoryId: 'cat-3', slug: 'phuong-phap-phat-trien-tri-tue-cho-tre-em',
                name: 'Phương pháp phát triển trí tuệ cho trẻ em',
                author: 'Nguyễn Công Khanh', publisher: 'NXB Đại học Sư phạm', pages: 'Mầm non và Tiểu học',
                image: 'assets/images/book4.png',
                description: 'Gợi ý trò chơi phân loại, ghép cặp và luyện trí nhớ để sinh viên thiết kế hoạt động phù hợp với từng độ tuổi.',
                price: 98000, salePrice: 84000, stock: 21, soldCount: 38,
                featured: false, bestSeller: false, createdAt: daysAgoIso(8)
            },
            {
                id: 'prd-22', categoryId: 'cat-3', slug: 'giao-duc-hoa-nhap-tre-khuyet-tat-lua-tuoi-mam-non',
                name: 'Giáo dục hòa nhập trẻ khuyết tật lứa tuổi mầm non',
                author: 'Lã Thị Bắc Lý (Chủ biên)', publisher: 'NXB Đại học Sư phạm', pages: 'Chuyên khảo giáo dục mầm non',
                image: 'assets/images/book5.png',
                description: 'Các tình huống tổ chức lớp học hòa nhập, điều chỉnh hoạt động và phối hợp với gia đình để hỗ trợ trẻ tham gia.',
                price: 112000, salePrice: null, stock: 18, soldCount: 32,
                featured: false, bestSeller: false, createdAt: daysAgoIso(9)
            },
            {
                id: 'prd-23', categoryId: 'cat-1', slug: 'cau-truc-du-lieu-va-giai-thuat',
                name: 'Cấu trúc dữ liệu và giải thuật',
                author: 'Nhóm Tin học', publisher: 'Học liệu minh họa', pages: '264 trang',
                image: 'assets/images/catalog/prd-23.webp',
                description: 'Thực hành ngăn xếp, hàng đợi, cây và đồ thị qua bài toán xếp lịch, tìm đường và tổ chức danh mục thư viện.',
                price: 132000, salePrice: 115000, stock: 36, soldCount: 83,
                featured: true, bestSeller: true, createdAt: daysAgoIso(10)
            },
            {
                id: 'prd-24', categoryId: 'cat-1', slug: 'thiet-ke-co-so-du-lieu',
                name: 'Thiết kế cơ sở dữ liệu',
                author: 'Nhóm Hệ thống thông tin', publisher: 'Học liệu minh họa', pages: '208 trang',
                image: 'assets/images/catalog/prd-24.webp',
                description: 'Từ yêu cầu quản lý thư viện tới mô hình thực thể, chuẩn hóa bảng và truy vấn SQL theo các tình huống cụ thể.',
                price: 99000, salePrice: null, stock: 29, soldCount: 44,
                featured: false, bestSeller: false, createdAt: daysAgoIso(11)
            },
            {
                id: 'prd-25', categoryId: 'cat-1', slug: 'giai-tich-mot-bien',
                name: 'Giải tích một biến',
                author: 'Nhóm Toán học', publisher: 'Học liệu minh họa', pages: '312 trang',
                image: 'assets/images/catalog/prd-25.webp',
                description: 'Khảo sát giới hạn, đạo hàm và tích phân bằng đồ thị, ví dụ tính tay và bài tập kiểm tra sau từng chủ đề.',
                price: 125000, salePrice: 109000, stock: 24, soldCount: 59,
                featured: true, bestSeller: false, createdAt: daysAgoIso(12)
            },
            {
                id: 'prd-26', categoryId: 'cat-1', slug: 'thuc-hanh-python-cho-nguoi-moi',
                name: 'Thực hành Python cho người mới',
                author: 'Nhóm Tin học', publisher: 'Học liệu minh họa', pages: '192 trang',
                image: 'assets/images/catalog/prd-26.webp',
                description: 'Mười hai bài thực hành, từ xử lý chuỗi và danh sách đến đọc tệp CSV, tổng hợp điểm và vẽ biểu đồ.',
                price: 89000, salePrice: 79000, stock: 48, soldCount: 75,
                featured: true, bestSeller: true, createdAt: daysAgoIso(13)
            },
            {
                id: 'prd-27', categoryId: 'cat-2', slug: 'thien-van-hoc-nhap-mon',
                name: 'Thiên văn học nhập môn',
                author: 'Nhóm Vật lý', publisher: 'Học liệu minh họa', pages: '176 trang',
                image: 'assets/images/catalog/prd-27.webp',
                description: 'Cách đọc bản đồ sao, dự đoán pha Mặt Trăng và ghi nhật ký quan sát bầu trời bằng mắt thường.',
                price: 105000, salePrice: 92000, stock: 17, soldCount: 51,
                featured: true, bestSeller: false, createdAt: daysAgoIso(14)
            },
            {
                id: 'prd-28', categoryId: 'cat-2', slug: 'hoa-hoc-moi-truong',
                name: 'Hóa học môi trường',
                author: 'Nhóm Hóa học', publisher: 'Học liệu minh họa', pages: '230 trang',
                image: 'assets/images/catalog/prd-28.webp',
                description: 'Tìm hiểu vòng tuần hoàn vật chất và các chỉ số chất lượng không khí, đất, nước qua bộ số liệu minh họa.',
                price: 94000, salePrice: null, stock: 22, soldCount: 27,
                featured: false, bestSeller: false, createdAt: daysAgoIso(1)
            },
            {
                id: 'prd-29', categoryId: 'cat-2', slug: 'quang-hoc-va-anh-sang',
                name: 'Quang học và ánh sáng',
                author: 'Nhóm Vật lý', publisher: 'Học liệu minh họa', pages: '186 trang',
                image: 'assets/images/catalog/prd-29.webp',
                description: 'Phản xạ, khúc xạ, thấu kính và màu sắc được giải thích qua sơ đồ tia sáng cùng các ví dụ về máy ảnh.',
                price: 81000, salePrice: null, stock: 28, soldCount: 36,
                featured: false, bestSeller: false, createdAt: daysAgoIso(2)
            },
            {
                id: 'prd-30', categoryId: 'cat-2', slug: 'sinh-thai-hoc-dai-cuong',
                name: 'Sinh thái học đại cương',
                author: 'Nhóm Sinh học', publisher: 'Học liệu minh họa', pages: '244 trang',
                image: 'assets/images/catalog/prd-30.webp',
                description: 'Khảo sát quần thể, quần xã và mạng lưới thức ăn bằng các ví dụ gần gũi từ rừng ngập mặn và sân trường.',
                price: 118000, salePrice: 99000, stock: 33, soldCount: 53,
                featured: true, bestSeller: false, createdAt: daysAgoIso(3)
            },
            {
                id: 'prd-31', categoryId: 'cat-3', slug: 'van-hoa-viet-nam-qua-cac-vung-mien',
                name: 'Văn hóa Việt Nam qua các vùng miền',
                author: 'Nhóm Văn hóa học', publisher: 'Học liệu minh họa', pages: '228 trang',
                image: 'assets/images/catalog/prd-31.webp',
                description: 'Đọc bản đồ văn hóa qua kiến trúc, lễ hội, âm nhạc và sinh hoạt thường ngày ở các vùng miền Việt Nam.',
                price: 97000, salePrice: 85000, stock: 32, soldCount: 47,
                featured: false, bestSeller: false, createdAt: daysAgoIso(4)
            },
            {
                id: 'prd-32', categoryId: 'cat-3', slug: 'thiet-ke-bai-hoc-theo-du-an',
                name: 'Thiết kế bài học theo dự án',
                author: 'Nhóm Giáo dục học', publisher: 'Học liệu minh họa', pages: '164 trang',
                image: 'assets/images/catalog/prd-32.webp',
                description: 'Lập kế hoạch một dự án học tập theo tuần, phân vai trong nhóm và xây dựng bảng tiêu chí đánh giá sản phẩm.',
                price: 89000, salePrice: null, stock: 25, soldCount: 62,
                featured: true, bestSeller: false, createdAt: daysAgoIso(5)
            },
            {
                id: 'prd-33', categoryId: 'cat-4', slug: 'viet-luan-tieng-anh-hoc-thuat',
                name: 'Viết luận tiếng Anh học thuật',
                author: 'Nhóm Ngoại ngữ', publisher: 'Học liệu minh họa', pages: '182 trang',
                image: 'assets/images/catalog/prd-33.webp',
                description: 'Từ câu chủ đề tới dàn ý, dẫn chứng và phản biện. Mỗi bài có một đoạn văn mẫu để tự biên tập.',
                price: 102000, salePrice: 88000, stock: 38, soldCount: 59,
                featured: true, bestSeller: false, createdAt: daysAgoIso(6)
            },
            {
                id: 'prd-34', categoryId: 'cat-4', slug: 'tieng-han-so-cap',
                name: 'Tiếng Hàn sơ cấp',
                author: 'Nhóm Ngoại ngữ', publisher: 'Học liệu minh họa', pages: '212 trang',
                image: 'assets/images/catalog/prd-34.webp',
                description: 'Đọc bảng chữ cái Hangul, ghép âm tiết và thực hành hội thoại tại thư viện, lớp học và ký túc xá.',
                price: 114000, salePrice: null, stock: 23, soldCount: 43,
                featured: false, bestSeller: false, createdAt: daysAgoIso(7)
            },
            {
                id: 'prd-35', categoryId: 'cat-4', slug: 'tieng-nhat-qua-hoi-thoai',
                name: 'Tiếng Nhật qua hội thoại',
                author: 'Nhóm Ngoại ngữ', publisher: 'Học liệu minh họa', pages: '168 trang',
                image: 'assets/images/catalog/prd-35.webp',
                description: 'Hai mươi tình huống giao tiếp ở trình độ N5–N4, kèm phiên âm, cách lựa chọn kính ngữ và bài luyện theo cặp.',
                price: 92000, salePrice: 80000, stock: 31, soldCount: 54,
                featured: true, bestSeller: false, createdAt: daysAgoIso(8)
            },
            {
                id: 'prd-36', categoryId: 'cat-4', slug: 'tu-duy-phan-bien',
                name: 'Tư duy phản biện',
                author: 'Nhóm Kỹ năng học tập', publisher: 'Học liệu minh họa', pages: '196 trang',
                image: 'assets/images/catalog/prd-36.webp',
                description: 'Phân biệt ý kiến và dữ kiện, nhận ra ngụy biện và đặt câu hỏi trước khi trích dẫn nguồn trong bài thuyết trình.',
                price: 95000, salePrice: null, stock: 37, soldCount: 68,
                featured: true, bestSeller: false, createdAt: daysAgoIso(9)
            },
            {
                id: 'prd-37', categoryId: 'cat-5', slug: 'so-ke-hoach-hoc-ky-a5',
                name: 'Sổ kế hoạch học kỳ A5',
                author: 'Xưởng Sổ tay', publisher: 'Tủ sách HCMUE · Mẫu', pages: 'A5 · 112 trang · 16 tuần',
                image: 'assets/images/catalog/prd-37.webp',
                description: 'Lịch tuần không ghi sẵn ngày, bảng theo dõi hạn nộp và khung tự đánh giá sau mỗi học phần.',
                price: 65000, salePrice: 59000, stock: 76, soldCount: 87,
                featured: true, bestSeller: true, createdAt: daysAgoIso(10)
            },
            {
                id: 'prd-38', categoryId: 'cat-5', slug: 'so-tu-vung-bo-tui',
                name: 'Sổ từ vựng bỏ túi',
                author: 'Xưởng Sổ tay', publisher: 'Tủ sách HCMUE · Mẫu', pages: 'A6 · 96 trang',
                image: 'assets/images/catalog/prd-38.webp',
                description: 'Mỗi trang chia cột từ, phiên âm, nghĩa và câu ví dụ. Có ô đánh dấu các lượt ôn sau 1, 3 và 7 ngày.',
                price: 39000, salePrice: null, stock: 64, soldCount: 48,
                featured: false, bestSeller: false, createdAt: daysAgoIso(11)
            },
            {
                id: 'prd-39', categoryId: 'cat-5', slug: 'so-thuc-hanh-cornell',
                name: 'Sổ thực hành Cornell',
                author: 'Xưởng Sổ tay', publisher: 'Tủ sách HCMUE · Mẫu', pages: 'B5 · 128 trang',
                image: 'assets/images/catalog/prd-39.webp',
                description: 'Bố cục Cornell với lề đặt câu hỏi, vùng ghi bài và ô tóm tắt cuối trang dùng cho các buổi học lý thuyết.',
                price: 72000, salePrice: 62000, stock: 58, soldCount: 73,
                featured: true, bestSeller: false, createdAt: daysAgoIso(12)
            },
            {
                id: 'prd-40', categoryId: 'cat-5', slug: 'nhat-ky-doc-sach',
                name: 'Nhật ký đọc sách',
                author: 'Xưởng Sổ tay', publisher: 'Tủ sách HCMUE · Mẫu', pages: 'A5 · 144 trang',
                image: 'assets/images/catalog/prd-40.webp',
                description: 'Sổ lưu trích dẫn, số trang, ghi chú cá nhân và danh sách muốn đọc; mỗi cuốn có một trang tổng kết riêng.',
                price: 68000, salePrice: null, stock: 53, soldCount: 60,
                featured: true, bestSeller: false, createdAt: daysAgoIso(13)
            }
        ].map(product => ({
            ...product,
            gallery: [product.image, `assets/images/gallery/${product.id}-studio.webp`, `assets/images/gallery/${product.id}-note.webp`]
        }));
    }

    function buildSeedUsers() {
        return [
            {
                id: 'usr-01',
                name: 'Nguyễn Thị Thu Ngọc',
                email: 'thungoc@hcmue.edu.vn',
                phone: '0912345671',
                password: 'user@1503',
                address: '280 An Dương Vương, Quận 5, TP.HCM',
                role: 'customer',
                locked: false,
                avatarColor: '#1E8A7A',
                createdAt: daysAgoIso(20)
            },
            {
                id: 'usr-02',
                name: 'Trần Hoàng Nam',
                email: 'hoangnam@hcmue.edu.vn',
                phone: '0987654321',
                password: 'user123',
                address: '222 Lê Văn Sỹ, Quận 3, TP.HCM',
                role: 'customer',
                locked: false,
                avatarColor: '#2F64B8',
                createdAt: daysAgoIso(15)
            },
            {
                id: 'usr-03',
                name: 'Lê Thu Hà',
                email: 'thuha@hcmue.edu.vn',
                phone: '0933221100',
                password: 'user123',
                address: '351 Lạc Long Quân, Quận 11, TP.HCM',
                role: 'customer',
                locked: false,
                avatarColor: '#C44569',
                createdAt: daysAgoIso(10)
            }
        ];
    }

    function buildSeedOrders() {
        return [
            {
                id: 'DH-202601-101',
                userId: 'usr-01',
                customerName: 'Nguyễn Thị Thu Ngọc',
                customerEmail: 'thungoc@hcmue.edu.vn',
                phone: '0912345671',
                address: '280 An Dương Vương, Quận 5, TP.HCM',
                note: 'Giao giờ hành chính tại cổng chính',
                paymentMethod: 'cod',
                items: [
                    { productId: 'prd-01', name: 'Giáo trình Toán rời rạc', unitPrice: 105000, quantity: 1, lineTotal: 105000 },
                    { productId: 'prd-17', name: 'Sổ Sketchbook Ghi Chép A5 Giấy Kem', unitPrice: 55000, quantity: 2, lineTotal: 110000 }
                ],
                subtotal: 215000,
                couponCode: null,
                discountAmount: 0,
                shippingFee: 0,
                total: 215000,
                status: 'delivered',
                completedAt: daysAgoIso(4, 15),
                statusHistory: [{ status: 'pending', at: daysAgoIso(6, 9) }, { status: 'delivered', at: daysAgoIso(4, 15) }],
                createdAt: daysAgoIso(6, 9)
            },
            {
                id: 'DH-202601-102',
                userId: 'usr-02',
                customerName: 'Trần Hoàng Nam',
                customerEmail: 'hoangnam@hcmue.edu.vn',
                phone: '0987654321',
                address: '222 Lê Văn Sỹ, Quận 3, TP.HCM',
                note: '',
                paymentMethod: 'bank',
                items: [
                    { productId: 'prd-04', name: 'Nhập môn Lập trình Web & JS', unitPrice: 98000, quantity: 2, lineTotal: 196000 },
                    { productId: 'prd-19', name: 'Combo Bookmark & Sticker HCMUE', unitPrice: 35000, quantity: 1, lineTotal: 35000 }
                ],
                subtotal: 231000,
                couponCode: 'SALE10',
                discountAmount: 23100,
                shippingFee: 0,
                total: 207900,
                status: 'delivered',
                completedAt: daysAgoIso(3, 16),
                statusHistory: [{ status: 'pending', at: daysAgoIso(5, 11) }, { status: 'delivered', at: daysAgoIso(3, 16) }],
                createdAt: daysAgoIso(5, 11)
            },
            {
                id: 'DH-202601-103',
                userId: 'usr-03',
                customerName: 'Lê Thu Hà',
                customerEmail: 'thuha@hcmue.edu.vn',
                phone: '0933221100',
                address: '351 Lạc Long Quân, Quận 11, TP.HCM',
                note: 'Gọi trước khi giao 15 phút',
                paymentMethod: 'cod',
                items: [
                    { productId: 'prd-09', name: 'Giáo trình Tâm lý học đại cương', unitPrice: 88000, quantity: 1, lineTotal: 88000 },
                    { productId: 'prd-18', name: 'Bộ 6 Bút Highlight Pastel Dịu Mắt', unitPrice: 54000, quantity: 1, lineTotal: 54000 }
                ],
                subtotal: 142000,
                couponCode: null,
                discountAmount: 0,
                shippingFee: 25000,
                total: 167000,
                status: 'shipping',
                statusHistory: [{ status: 'pending', at: daysAgoIso(4, 14) }, { status: 'shipping', at: daysAgoIso(3, 10) }],
                createdAt: daysAgoIso(4, 14)
            },
            {
                id: 'DH-202601-104',
                userId: 'usr-01',
                customerName: 'Nguyễn Thị Thu Ngọc',
                customerEmail: 'thungoc@hcmue.edu.vn',
                phone: '0912345671',
                address: '280 An Dương Vương, Quận 5, TP.HCM',
                note: '',
                paymentMethod: 'bank',
                items: [
                    { productId: 'prd-13', name: 'Tiếng Anh học thuật B1–B2', unitPrice: 129000, quantity: 2, lineTotal: 258000 }
                ],
                subtotal: 258000,
                couponCode: null,
                discountAmount: 0,
                shippingFee: 0,
                total: 258000,
                status: 'confirmed',
                statusHistory: [{ status: 'pending', at: daysAgoIso(2, 16) }, { status: 'confirmed', at: daysAgoIso(1, 9) }],
                createdAt: daysAgoIso(2, 16)
            },
            {
                id: 'DH-202601-105',
                userId: 'usr-02',
                customerName: 'Trần Hoàng Nam',
                customerEmail: 'hoangnam@hcmue.edu.vn',
                phone: '0987654321',
                address: '222 Lê Văn Sỹ, Quận 3, TP.HCM',
                note: '',
                paymentMethod: 'cod',
                items: [
                    { productId: 'prd-02', name: 'Giáo trình Đại số sơ cấp', unitPrice: 75000, quantity: 2, lineTotal: 150000 },
                    { productId: 'prd-03', name: 'Giáo trình Hình học tuyến tính', unitPrice: 75000, quantity: 1, lineTotal: 75000 }
                ],
                subtotal: 225000,
                couponCode: 'SALE10',
                discountAmount: 22500,
                shippingFee: 0,
                total: 202500,
                status: 'confirmed',
                statusHistory: [{ status: 'pending', at: daysAgoIso(1, 13) }],
                createdAt: daysAgoIso(1, 13)
            },
            {
                id: 'DH-202601-106',
                userId: 'usr-01',
                customerName: 'Nguyễn Thị Thu Ngọc',
                customerEmail: 'thungoc@hcmue.edu.vn',
                phone: '0912345671',
                address: '280 An Dương Vương, Quận 5, TP.HCM',
                note: 'Bọc sách giúp mình nhé',
                paymentMethod: 'cod',
                items: [
                    { productId: 'prd-20', name: 'Túi Tote Canvas Tủ Sách HCMUE', unitPrice: 115000, quantity: 1, lineTotal: 115000 },
                    { productId: 'prd-19', name: 'Combo Bookmark & Sticker HCMUE', unitPrice: 35000, quantity: 2, lineTotal: 70000 }
                ],
                subtotal: 185000,
                couponCode: null,
                discountAmount: 0,
                shippingFee: 25000,
                total: 210000,
                status: 'pending',
                statusHistory: [{ status: 'pending', at: daysAgoIso(1, 18) }],
                createdAt: daysAgoIso(1, 18)
            }
        ];
    }

    // Mỗi nhận xét mẫu có một đơn đã giao tương ứng; không trừ tồn kho lần nữa.
    function buildSampleActivity(products, users) {
        const reviews = {
            1: [5, 'Phần cây và đồ thị có ví dụ từng bước. Mình dùng để ôn trước buổi thực hành.'],
            2: [4, 'Chuyên đề đa thức dễ theo dõi. Mong có thêm đáp án cho bài khó cuối chương.'],
            3: [4, 'Các hình minh họa giúp mình hình dung phép biến đổi tốt hơn.'],
            4: [5, 'Làm theo bài tập DOM là mình dựng được danh sách sản phẩm đầu tiên.'],
            5: [4, 'Sơ đồ về điện trường rõ. Phần tổng hợp công thức hơi ngắn.'],
            6: [4, 'Bảng phân biệt các nhóm chức hữu ích khi làm đề cương.'],
            7: [5, 'Hình cấu trúc tế bào dễ chú thích, phù hợp cho buổi thảo luận nhóm.'],
            8: [5, 'Bài tập chia theo dạng, mình dễ chọn phần cần luyện cho giữa kỳ.'],
            9: [4, 'Tình huống về trí nhớ gần gũi với việc học hằng ngày.'],
            10: [5, 'Mỗi mục có gợi ý để thảo luận, nhóm mình chuẩn bị bài nhanh hơn.'],
            11: [4, 'Phần đánh giá theo năng lực dùng được ngay khi tập soạn giáo án.'],
            12: [5, 'Các mốc lịch sử sắp xếp dễ đối chiếu khi làm sơ đồ thời gian.'],
            13: [4, 'Bài đọc vừa sức trình độ B1. Một số chủ đề B2 cần tra thêm từ.'],
            14: [5, 'Cặp mẫu câu hay nhầm được đặt cạnh nhau, rất tiện ôn N4.'],
            15: [4, 'Mình thích phần chuẩn bị câu trả lời cho buổi phản biện.'],
            16: [5, 'Các ví dụ thu hẹp câu hỏi nghiên cứu rất sát với bài tập của lớp.'],
            17: [4, 'Giấy màu kem dễ nhìn khi ghi bài dài. Kích thước vừa ba lô.'],
            18: [5, 'Sáu màu phân biệt rõ, mình dùng mỗi màu cho một loại ghi chú.'],
            19: [4, 'Bookmark gọn và vừa sách khổ nhỏ. Mình thích bộ hình trường.'],
            20: [5, 'Quai đeo vừa vai, đủ chỗ để mang hai quyển giáo trình và sổ.'],
            21: [4, 'Trò ghép cặp có thể điều chỉnh độ khó cho nhiều nhóm tuổi.'],
            22: [5, 'Các gợi ý điều chỉnh hoạt động giúp nhóm mình chuẩn bị tiết dạy mẫu.'],
            23: [5, 'Phần hàng đợi giải thích bằng tình huống xếp lịch nên rất dễ nhớ.'],
            24: [4, 'Từ sơ đồ sang truy vấn khá mạch lạc. Muốn có thêm bài về JOIN.'],
            25: [4, 'Đồ thị trực quan, phần bài tập đạo hàm cần dành nhiều thời gian.'],
            26: [5, 'Bài xử lý tệp điểm là ví dụ mình làm lại nhiều nhất.'],
            27: [5, 'Mình bắt đầu ghi nhật ký quan sát sau khi đọc phần pha Mặt Trăng.'],
            28: [4, 'Bảng số liệu giúp mình tập đọc biểu đồ thay vì chỉ học định nghĩa.'],
            29: [4, 'Sơ đồ thấu kính rõ ràng. Mình muốn có thêm ví dụ với máy ảnh.'],
            30: [5, 'Ví dụ từ rừng ngập mặn rất hợp cho đề tài nhóm của mình.'],
            31: [5, 'Đọc theo vùng miền giúp mình liên hệ được kiến trúc và lễ hội.'],
            32: [4, 'Mẫu bảng tiêu chí ngắn gọn, dễ chỉnh cho dự án của sinh viên.'],
            33: [5, 'Mình dùng bài biên tập đoạn văn để sửa phần mở đầu bài luận.'],
            34: [4, 'Bài ghép âm có nhịp vừa phải với người mới bắt đầu.'],
            35: [4, 'Đoạn hội thoại ngắn hợp để luyện nói theo cặp trước giờ học.'],
            36: [5, 'Các ví dụ về ngụy biện giúp nhóm mình rà lại dẫn chứng trên slide.'],
            37: [5, 'Bảng hạn nộp cho 16 tuần rất tiện khi học nhiều môn cùng lúc.'],
            38: [4, 'Nhẹ, mang đi xe buýt được. Cột ví dụ hơi nhỏ nếu viết câu dài.'],
            39: [5, 'Cột câu hỏi ở lề trái giúp mình tự kiểm tra sau buổi học.'],
            40: [4, 'Mỗi cuốn có một trang tổng kết nên cuối tháng xem lại rất nhanh.']
        };
        const groups = [
            [1, 2, 3], [4, 23, 24], [1, 25, 26], [5, 8, 27], [6, 28, 29], [7, 30],
            [9, 10, 11], [12, 31, 32], [21, 22], [13, 33, 34], [14, 35, 36], [15, 16],
            [17, 18, 19], [20, 37, 38], [39, 40], [1, 4, 8]
        ];
        const extra = {
            1: [[4, 'Mình muốn có thêm bài tập đếm nâng cao.'], [5, 'Ví dụ đường đi trên bản đồ giúp mình hiểu thuật toán nhanh hơn.']],
            4: [[4, 'Phần CSS Grid hữu ích khi làm bài tập bố cục trên điện thoại.']],
            8: [[4, 'Mong lần tới có thêm phần giải thích cách chọn phân phối.']]
        };
        const surveys = [
            'Chọn điểm nhận ngay trong lúc đặt rất tiện.',
            'Mong có thêm khung nhận sách sau giờ học.',
            'Số tiền sau giảm giá hiển thị rõ trước khi xác nhận.',
            'Mình tra được đơn ngay bằng mã trên biên nhận.'
        ];
        const orders = [];
        const feedback = [];
        const catalog = new Map(products.map(p => [p.id, p]));
        groups.forEach((numbers, index) => {
            const user = users.find(u => u.id === 'usr-0' + (index % 3 + 1));
            if (!user) return;
            const id = 'DH-MAU-' + (101 + index);
            const ago = 1 + index % 6;
            const createdAt = daysAgoIso(ago + 1, 9);
            const completedAt = daysAgoIso(ago, 11);
            const items = [];
            const addFeedback = (productId, rating, comment) => feedback.push({
                orderId: id, userId: user.id, productId, rating, comment, sample: true,
                updatedAt: daysAgoIso(ago, 13 + index % 7), seen: index !== 0
            });
            for (const number of numbers) {
                const product = catalog.get('prd-' + String(number).padStart(2, '0'));
                if (!product) continue;
                const unitPrice = getEffectivePrice(product);
                items.push({ productId: product.id, name: product.name, unitPrice, quantity: 1, lineTotal: unitPrice });
                addFeedback(product.id, ...reviews[number]);
                if (extra[number]?.length) reviews[number] = extra[number].shift();
            }
            if (!items.length) return;
            const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
            const shippingFee = subtotal >= SketchShop.CONFIG.FREE_SHIP_THRESHOLD ? 0 : SketchShop.CONFIG.SHIPPING_FEE;
            orders.push({
                id, userId: user.id, customerName: user.name, customerEmail: user.email, phone: user.phone,
                address: user.address, deliveryMethod: 'shipping', paymentMethod: 'bank', items,
                subtotal, shippingFee, discountAmount: 0, total: subtotal + shippingFee, paidAmount: subtotal + shippingFee,
                status: 'delivered', createdAt, completedAt, sample: true,
                statusHistory: [{ status: 'pending', at: createdAt }, { status: 'delivered', at: completedAt }]
            });
            if (index < surveys.length) addFeedback(null, index % 2 ? 4 : 5, surveys[index]);
        });
        return { orders, feedback };
    }

    function readJson(key, fallback) {
        try {
            const raw = store.getItem(key);
            if (!raw) return fallback;
            return JSON.parse(raw);
        } catch {
            return fallback;
        }
    }

    function writeJson(key, value) {
        store.setItem(key, JSON.stringify(value));
    }

    // Một khóa lỗi không được làm mất các khóa còn dùng được.
    function readList(key) {
        const rows = readJson(key, []);
        return Array.isArray(rows) ? rows.filter(row => row && typeof row.id === 'string') : [];
    }

    function upgradeSamples() {
        const defaults = buildSeedProducts();
        const catalog = new Map(defaults.map(p => [p.id, p]));
        const products = getProducts();
        const known = new Set(products.map(p => p.id));
        const categories = new Set(getCategories().map(c => c.id));
        for (const product of products) {
            const seed = catalog.get(product.id);
            if (!seed) continue;
            // Chỉ thay ảnh mặc định của bản cũ, không đụng giá, tồn kho và ảnh tự nhập.
            const oldImage = 'assets/images/placeholders/' + product.id + '.svg';
            if (product.image === seed.image || product.image === oldImage) {
                product.image = seed.image;
                if (product.gallery.every(src => src === seed.image || src === oldImage || src.includes('/placeholders/detail-'))) {
                    product.gallery = seed.gallery;
                }
            }
        }
        for (const p of defaults.slice(20)) {
            if (!known.has(p.id) && categories.has(p.categoryId)) products.push(p);
        }
        const orders = getOrders();
        const ids = new Set(orders.map(o => o.id));
        const activity = buildSampleActivity(products, buildSeedUsers().filter(u => isDemoUser(getUserById(u.id))));
        const newOrders = activity.orders.filter(o => !ids.has(o.id));
        const oldFeedback = readJson(STORAGE_KEYS.feedback, []);
        saveBatch({
            [STORAGE_KEYS.products]: products,
            [STORAGE_KEYS.orders]: [...orders, ...newOrders],
            [STORAGE_KEYS.feedback]: [...(Array.isArray(oldFeedback) ? oldFeedback : []),
                ...activity.feedback.filter(r => !ids.has(r.orderId))],
            [STORAGE_KEYS.seedVersion]: SEED_VERSION
        });
    }

    function initStorage() {
        if ([STORAGE_KEYS.users, STORAGE_KEYS.products, STORAGE_KEYS.orders, STORAGE_KEYS.categories,
            STORAGE_KEYS.cart, STORAGE_KEYS.feedback, STORAGE_KEYS.semester].every(key => store.getItem(key) === null)) {
            resetDemoData({ keepAdminSession: false });
            return;
        }
        const defaults = [
            [STORAGE_KEYS.categories, buildSeedCategories],
            [STORAGE_KEYS.products, buildSeedProducts],
            [STORAGE_KEYS.users, buildSeedUsers],
            [STORAGE_KEYS.orders, buildSeedOrders]
        ];
        for (const [key, build] of defaults) {
            if (!Array.isArray(readJson(key, null))) writeJson(key, build());
        }
        if (!Array.isArray(readJson(STORAGE_KEYS.cart, null)?.items)) {
            writeJson(STORAGE_KEYS.cart, { items: [], couponCode: null });
        }
        if (!store.getItem(STORAGE_KEYS.seeded)) store.setItem(STORAGE_KEYS.seeded, '1');

        // Tương thích dữ liệu mẫu trước khi đổi tên tài khoản.
        const users = getUsers();
        const legacyUser = !users.some(u => u.email === 'thungoc@hcmue.edu.vn')
            ? users.find(u => u.id === 'usr-01' && u.email === 'minhanh@hcmue.edu.vn')
            : users.find(u => u.id === 'usr-01' && u.email === 'thungoc@hcmue.edu.vn' && u.name === 'Nguyễn Thu Ngọc');
        if (legacyUser) {
            legacyUser.name = 'Nguyễn Thị Thu Ngọc';
            legacyUser.email = 'thungoc@hcmue.edu.vn';
            saveUsers(users);
        }

        const orders = getOrders();
        let ordersUpdated = false;
        for (const o of orders) {
            if (o.userId === 'usr-01' && (o.customerEmail === 'minhanh@hcmue.edu.vn' || o.customerName === 'Nguyễn Thu Ngọc')) {
                o.customerName = 'Nguyễn Thị Thu Ngọc';
                o.customerEmail = 'thungoc@hcmue.edu.vn';
                ordersUpdated = true;
            }
        }
        if (ordersUpdated) saveOrders(orders);
        const version = Number(store.getItem(STORAGE_KEYS.seedVersion));
        if (!Number.isInteger(version) || version < SEED_VERSION) {
            try {
                upgradeSamples();
            } catch {
                console.warn('Chưa thể cập nhật dữ liệu mẫu. Hãy kiểm tra dung lượng trình duyệt.');
            }
        }
    }

    // localStorage không có transaction: khôi phục các khóa đã ghi nếu hết dung lượng.
    function saveBatch(changes) {
        const previous = [];
        try {
            for (const [key, value] of Object.entries(changes)) {
                const old = store.getItem(key);
                if (value === null) store.removeItem(key);
                else writeJson(key, value);
                previous.push([key, old]);
            }
        } catch (error) {
            for (const [key, old] of previous.reverse()) {
                if (old === null) store.removeItem(key);
                else store.setItem(key, old);
            }
            throw error;
        }
    }

    function restoreDemoPassword() {
        const seed = buildSeedUsers()[0];
        const users = getUsers();
        const customer = users.find(u => u.id === seed.id && u.email === seed.email);
        if (!customer) return null;
        customer.password = seed.password;
        saveUsers(users);
        return customer.email;
    }

    function resetDemoData({ keepAdminSession = true } = {}) {
        const current = getCurrentUser();
        const products = buildSeedProducts();
        const users = buildSeedUsers();
        const activity = buildSampleActivity(products, users);
        const changes = {
            [STORAGE_KEYS.semester]: null,
            [STORAGE_KEYS.cart]: { items: [], couponCode: null },
            [STORAGE_KEYS.categories]: buildSeedCategories(),
            [STORAGE_KEYS.products]: products,
            [STORAGE_KEYS.users]: users,
            [STORAGE_KEYS.orders]: [...buildSeedOrders(), ...activity.orders],
            [STORAGE_KEYS.feedback]: activity.feedback,
            [STORAGE_KEYS.seeded]: 1,
            [STORAGE_KEYS.seedVersion]: SEED_VERSION
        };
        if (!keepAdminSession || current?.role !== 'admin') changes[STORAGE_KEYS.currentUser] = null;
        saveBatch(changes);
    }

    function getCategories() {
        return readList(STORAGE_KEYS.categories).filter(c => typeof c.name === 'string').sort((a, b) => (a.order || 99) - (b.order || 99));
    }

    function saveCategories(list) {
        writeJson(STORAGE_KEYS.categories, list);
    }

    function getCategoryById(id) {
        return getCategories().find(c => c.id === id) || null;
    }

    function isImagePath(value) {
        return typeof value === 'string' && value.length <= 512
            && /^(?:https?:\/\/|(?:\.\.?\/)?assets\/)/i.test(value)
            && !/base64,|[\x00-\x1f]/i.test(value);
    }

    function getProducts() {
        const products = readList(STORAGE_KEYS.products).filter(p =>
            typeof p.name === 'string' && Number.isSafeInteger(Number(p.price)) && p.price > 0
            && Number.isSafeInteger(Number(p.stock)) && p.stock >= 0);
        for (const p of products) {
            p.price = Number(p.price);
            p.stock = Number(p.stock);
            if (!Number.isSafeInteger(Number(p.salePrice)) || p.salePrice <= 0 || p.salePrice >= p.price) p.salePrice = null;
            if (!isImagePath(p.image)) p.image = 'assets/doodles/book-doodle.svg';
            p.gallery = Array.isArray(p.gallery) ? p.gallery.filter(isImagePath) : [];
        }
        return products;
    }

    function saveProducts(list) {
        writeJson(STORAGE_KEYS.products, list);
    }

    function getProductById(id) {
        return getProducts().find(p => p.id === id) || null;
    }

    function getEffectivePrice(product) {
        if (!product) return 0;
        const sale = Number(product.salePrice);
        const price = Number(product.price) || 0;
        return sale > 0 && sale < price ? sale : price;
    }

    function getUsers() {
        return readList(STORAGE_KEYS.users).filter(u =>
            typeof u.name === 'string' && typeof u.email === 'string' && typeof u.password === 'string');
    }

    function saveUsers(list) {
        writeJson(STORAGE_KEYS.users, list);
    }

    function getUserById(id) {
        return getUsers().find(u => u.id === id) || null;
    }

    function getUserByEmail(email) {
        const norm = String(email || '').trim().toLowerCase();
        return getUsers().find(u => String(u.email || '').trim().toLowerCase() === norm) || null;
    }

    function isDemoUser(user) {
        return !!user && buildSeedUsers().some(seed => seed.id === user.id && seed.email === user.email);
    }

    function getCurrentUser() {
        const user = readJson(STORAGE_KEYS.currentUser, null);
        if (typeof user?.id !== 'string' || !user.id || typeof user.name !== 'string' || !user.name.trim()
            || typeof user.email !== 'string') return null;
        if (user.role === 'admin' && user.id !== SketchShop.CONFIG.ADMIN.id) return null;
        return user;
    }

    function setCurrentUser(user) {
        writeJson(STORAGE_KEYS.currentUser, user);
    }

    function clearCurrentUser() {
        store.removeItem(STORAGE_KEYS.currentUser);
    }

    function getCart() {
        const c = readJson(STORAGE_KEYS.cart, null);
        const quantities = new Map();
        for (const entry of Array.isArray(c?.items) ? c.items : []) {
            const qty = Number(entry?.quantity);
            const id = entry?.productId;
            if (typeof id !== 'string' || !id || !Number.isSafeInteger(qty) || qty < 1) continue;
            const total = (quantities.get(id) || 0) + qty;
            if (Number.isSafeInteger(total)) quantities.set(id, total);
        }
        const items = Array.from(quantities, ([productId, quantity]) => ({ productId, quantity }));
        const couponCode = Object.hasOwn(SketchShop.CONFIG.COUPONS, c?.couponCode) ? c.couponCode : null;
        return { items, couponCode };
    }

    function saveCart(cartState) {
        writeJson(STORAGE_KEYS.cart, cartState);
    }

    function getOrders() {
        const orders = readList(STORAGE_KEYS.orders).filter(o =>
            Array.isArray(o.items) && o.items.every(i => typeof i?.productId === 'string'
                && Number.isSafeInteger(i.quantity) && i.quantity > 0)
            && Number.isSafeInteger(o.total) && o.total >= 0);
        for (const order of orders) {
            for (const item of order.items) {
                if (item.image && !isImagePath(item.image)) delete item.image;
            }
        }
        return orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    function saveOrders(list) {
        writeJson(STORAGE_KEYS.orders, list);
    }

    function getOrderById(id) {
        return getOrders().find(o => o.id === id) || null;
    }

    function getOrdersByUser(userId, email) {
        const normEmail = String(email || '').trim().toLowerCase();
        return getOrders().filter(o =>
            !o.isGuest && ((userId && o.userId === userId) ||
            (!o.userId && normEmail && String(o.customerEmail || '').trim().toLowerCase() === normEmail))
        );
    }

    function paymentSummary(order) {
        const recorded = Number(order.paidAmount ?? order.depositAmount) || 0;
        const paid = order.status === 'delivered' ? order.total : Math.min(order.total, Math.max(0, recorded));
        return { paid, balance: order.status === 'cancelled' ? 0 : order.total - paid };
    }

    function generatePickupCode() {
        const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        const existing = new Set(getOrders().map(o => o.pickupCode));
        let code;
        do {
            const bytes = crypto.getRandomValues(new Uint8Array(6));
            code = 'PK-' + Array.from(bytes, n => alphabet[n % alphabet.length]).join('');
        } while (existing.has(code));
        return code;
    }

    function generateId(prefix = 'id') {
        const rand = Math.random().toString(36).slice(2, 6);
        return `${prefix}-${Date.now().toString(36)}-${rand}`;
    }

    function generateOrderId() {
        const d = new Date();
        const ym = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
        const id = `DH-${ym}-${Math.floor(1000 + Math.random() * 9000)}`;
        return getOrderById(id) ? generateId('DH').toUpperCase() : id;
    }

    // Đơn trên slide 8 chỉ tồn tại trong phiên thực hành, không chạm dữ liệu cửa hàng.
    function initLab() {
        const url = new URL(global.location.href);
        const reset = url.searchParams.get('lab-reset');
        if (reset) {
            url.searchParams.delete('lab-reset');
            global.history.replaceState(null, '', url);
        }
        if (!reset && store.getItem(STORAGE_KEYS.seeded)) return initStorage();

        resetDemoData({ keepAdminSession: false });
        const products = getProducts();
        const items = ['prd-01', 'prd-02'].map(productId => {
            const product = products.find(p => p.id === productId);
            product.stock--;
            product.soldCount++;
            const unitPrice = getEffectivePrice(product);
            return { productId, name: product.name, unitPrice, quantity: 1, lineTotal: unitPrice };
        });
        const now = new Date().toISOString();
        const sample = {
            id: 'DH-DEMO-01', schemaVersion: 2, sample: true, isGuest: true, userId: null,
            customerName: 'Bạn đọc HCMUE', phone: '0900000012', deliveryMethod: 'pickup',
            pickupPoint: SketchShop.CONFIG.PICKUP_POINTS[0], pickupSlot: SketchShop.CONFIG.PICKUP_SLOTS[1],
            pickupCode: 'PK-FB8PSQ', paymentMethod: 'deposit', paidAmount: 48600, depositAmount: 48600,
            items, subtotal: 180000, couponCode: 'SALE10', discountAmount: 18000, shippingFee: 0, total: 162000,
            status: 'ready', createdAt: now, statusHistory: [{ status: 'ready', at: now }]
        };
        const cartBooks = reset === '5' ? items.slice(1) : items;
        saveBatch({
            [STORAGE_KEYS.products]: products,
            [STORAGE_KEYS.semester]: [{ userId: 'guest', course: 'it-logic', budget: 120000, owned: [], skipped: [] }],
            [STORAGE_KEYS.orders]: [sample, ...getOrders()],
            [STORAGE_KEYS.cart]: { items: cartBooks.map(({ productId, quantity }) => ({ productId, quantity })), couponCode: 'SALE10' }
        });
    }

    if (IN_LAB) initLab();
    else initStorage();

    SketchShop.Storage = {
        readJson,
        writeJson,
        saveBatch,
        isImagePath,
        isDemoUser,
        paymentSummary,
        generatePickupCode,
        initStorage,
        resetDemoData,
        restoreDemoPassword,
        getCategories,
        saveCategories,
        getCategoryById,
        getProducts,
        saveProducts,
        getProductById,
        getEffectivePrice,
        getUsers,
        saveUsers,
        getUserById,
        getUserByEmail,
        getCurrentUser,
        setCurrentUser,
        clearCurrentUser,
        getCart,
        saveCart,
        getOrders,
        saveOrders,
        getOrderById,
        getOrdersByUser,
        generateId,
        generateOrderId
    };
})(window);
