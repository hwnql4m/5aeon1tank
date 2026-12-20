// storage.js - Quản lý localStorage và dữ liệu mẫu
(function (global) {
    'use strict';

    const SketchShop = global.SketchShop || (global.SketchShop = {});
    const { STORAGE_KEYS } = SketchShop.CONFIG;

    const SEED_VERSION = '5';
    const SEED_VERSION_KEY = 'seedVersion';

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
                gallery: [
                    'assets/images/book1.png',
                    'assets/images/placeholders/detail-pages.svg',
                    'assets/images/placeholders/detail-back.svg'
                ],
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
                gallery: [
                    'assets/images/book2.png',
                    'assets/images/placeholders/detail-pages.svg',
                    'assets/images/placeholders/detail-back.svg'
                ],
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
                gallery: [
                    'assets/images/book3.png',
                    'assets/images/placeholders/detail-pages.svg',
                    'assets/images/placeholders/detail-back.svg'
                ],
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
                gallery: [
                    'assets/images/placeholders/laptrinhweb_va_js.jfif',
                    'assets/images/placeholders/detail-pages.svg',
                    'assets/images/placeholders/detail-back.svg'
                ],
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
                gallery: [
                    'assets/images/placeholders/giao-trinh-vat-ly-dai-cuong.webp',
                    'assets/images/placeholders/detail-pages.svg',
                    'assets/images/placeholders/detail-back.svg'
                ],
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
                gallery: [
                    'assets/images/placeholders/giao_trinh_hoa_hoc_huu_co.png',
                    'assets/images/placeholders/detail-pages.svg',
                    'assets/images/placeholders/detail-back.svg'
                ],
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
                gallery: [
                    'assets/images/placeholders/giao_trinh_sinh_hoc_te_bao.jpg',
                    'assets/images/placeholders/detail-pages.svg',
                    'assets/images/placeholders/detail-back.svg'
                ],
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
                gallery: [
                    'assets/images/placeholders/bai_tap_xstk.jfif',
                    'assets/images/placeholders/detail-pages.svg',
                    'assets/images/placeholders/detail-back.svg'
                ],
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
                gallery: [
                    'assets/images/giao_trinh_tam_ly_hoc_dai_cuong.jpg',
                    'assets/images/placeholders/detail-pages.svg',
                    'assets/images/placeholders/detail-back.svg'
                ],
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
                gallery: [
                    'assets/images/placeholders/giao_duc_hoc_dai_cuong.png',
                    'assets/images/placeholders/detail-pages.svg',
                    'assets/images/placeholders/detail-back.svg'
                ],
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
                // Trước đây gắn nhầm ảnh của Tâm lý học, đã trả về ảnh tạm.
                // Có ảnh riêng thì đổi thành đường dẫn ảnh đó.
                image: 'assets/images/placeholders/ly_luan_day_hoc_hien_dai.png',
                gallery: [
                    'assets/images/placeholders/ly_luan_day_hoc_hien_dai.png',
                    'assets/images/placeholders/detail-pages.svg',
                    'assets/images/placeholders/detail-back.svg'
                ],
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
                gallery: [
                    'assets/images/placeholders/lich_su_van_minh_the_gioi.jpg',
                    'assets/images/placeholders/detail-pages.svg',
                    'assets/images/placeholders/detail-back.svg'
                ],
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
                gallery: [
                    'assets/images/placeholders/tieng_anh_b1_b2.jpg',
                    'assets/images/placeholders/detail-pages.svg',
                    'assets/images/placeholders/detail-back.svg'
                ],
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
                gallery: [
                    'assets/images/placeholders/ngu_phap_tieng_nhat_n4.jpg',
                    'assets/images/placeholders/detail-pages.svg',
                    'assets/images/placeholders/detail-back.svg'
                ],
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
                gallery: [
                    'assets/images/placeholders/ky_nang_thuyet_trinh_hieu_qua.webp',
                    'assets/images/placeholders/detail-pages.svg',
                    'assets/images/placeholders/detail-back.svg'
                ],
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
                gallery: [
                    'assets/images/placeholders/phuong_phap_nckh.jpg',
                    'assets/images/placeholders/detail-pages.svg',
                    'assets/images/placeholders/detail-back.svg'
                ],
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
                gallery: [
                    'assets/images/placeholders/so_ghi_chep_a5_giay_kem.jfif',
                    'assets/images/placeholders/detail-closeup.svg',
                    'assets/images/placeholders/detail-pages.svg'
                ],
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
                gallery: [
                    'assets/images/bo_6_but_highlight.jfif',
                    'assets/images/placeholders/detail-closeup.svg',
                    'assets/images/placeholders/detail-back.svg'
                ],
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
                gallery: [
                    'assets/images/placeholders/sticker_hcmue.png',
                    'assets/images/placeholders/detail-closeup.svg',
                    'assets/images/placeholders/detail-back.svg'
                ],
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
                gallery: [
                    'assets/images/tui_tote_canvas_dhsp_4.jpg',
                    'assets/images/placeholders/detail-closeup.svg',
                    'assets/images/placeholders/detail-back.svg'
                ],
                author: 'Dự án Sinh viên HCMUE',
                publisher: 'Phiên bản giới hạn 2026',
                pages: 'Canvas 12oz • 35 × 40 cm',
                description: 'Túi vải bố màu kem mộc có khóa kéo và ngăn phụ bên trong, đựng thoải mái 4 cuốn giáo trình khổ lớn hoặc laptop 14 inch.',
                featured: false,
                bestSeller: false,
                soldCount: 42,
                createdAt: daysAgoIso(1)
            }
        ];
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
                    { productId: 'prd-01', name: 'Giáo trình Toán rời rạc', image: 'assets/images/book1.png', unitPrice: 105000, quantity: 1, lineTotal: 105000 },
                    { productId: 'prd-17', name: 'Sổ Sketchbook Ghi Chép A5 Giấy Kem', image: 'assets/images/placeholders/prd-17.svg', unitPrice: 55000, quantity: 2, lineTotal: 110000 }
                ],
                subtotal: 215000,
                couponCode: null,
                discountAmount: 0,
                shippingFee: 0,
                total: 215000,
                status: 'delivered',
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
                    { productId: 'prd-04', name: 'Nhập môn Lập trình Web & JS', image: 'assets/images/placeholders/prd-04.svg', unitPrice: 98000, quantity: 2, lineTotal: 196000 },
                    { productId: 'prd-19', name: 'Combo Bookmark & Sticker HCMUE', image: 'assets/images/placeholders/prd-19.svg', unitPrice: 35000, quantity: 1, lineTotal: 35000 }
                ],
                subtotal: 231000,
                couponCode: 'SALE10',
                discountAmount: 23100,
                shippingFee: 0,
                total: 207900,
                status: 'delivered',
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
                    // Đã đồng bộ ảnh với sản phẩm prd-09
                    { productId: 'prd-09', name: 'Giáo trình Tâm lý học đại cương', image: 'assets/images/giao_trinh_tam_ly_hoc_dai_cuong.jpg', unitPrice: 88000, quantity: 1, lineTotal: 88000 },
                    { productId: 'prd-18', name: 'Bộ 6 Bút Highlight Pastel Dịu Mắt', image: 'assets/images/placeholders/prd-18.svg', unitPrice: 54000, quantity: 1, lineTotal: 54000 }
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
                    { productId: 'prd-13', name: 'Tiếng Anh học thuật B1–B2', image: 'assets/images/placeholders/prd-13.svg', unitPrice: 129000, quantity: 2, lineTotal: 258000 }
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
                    { productId: 'prd-02', name: 'Giáo trình Đại số sơ cấp', image: 'assets/images/book2.png', unitPrice: 75000, quantity: 2, lineTotal: 150000 },
                    { productId: 'prd-03', name: 'Giáo trình Hình học tuyến tính', image: 'assets/images/book3.png', unitPrice: 75000, quantity: 1, lineTotal: 75000 }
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
                    { productId: 'prd-20', name: 'Túi Tote Canvas Tủ Sách HCMUE', image: 'assets/images/placeholders/prd-20.svg', unitPrice: 115000, quantity: 1, lineTotal: 115000 },
                    { productId: 'prd-19', name: 'Combo Bookmark & Sticker HCMUE', image: 'assets/images/placeholders/prd-19.svg', unitPrice: 35000, quantity: 2, lineTotal: 70000 }
                ],
                subtotal: 185000,
                couponCode: null,
                discountAmount: 0,
                shippingFee: 25000,
                total: 210000,
                status: 'pending',
                statusHistory: [{ status: 'pending', at: daysAgoIso(0, 10) }],
                createdAt: daysAgoIso(0, 10)
            }
        ];
    }

    function readJson(key, fallback) {
        try {
            const raw = localStorage.getItem(key);
            if (!raw) return fallback;
            return JSON.parse(raw);
        } catch {
            return fallback;
        }
    }

    function writeJson(key, value) {
        localStorage.setItem(key, JSON.stringify(value));
    }

    function initStorage() {
        const seeded = localStorage.getItem(STORAGE_KEYS.seeded);
        const hasCats = Array.isArray(readJson(STORAGE_KEYS.categories, null));
        const hasProds = Array.isArray(readJson(STORAGE_KEYS.products, null));

        if (!seeded || !hasCats || !hasProds) {
            writeJson(STORAGE_KEYS.categories, buildSeedCategories());
            writeJson(STORAGE_KEYS.products, buildSeedProducts());
            writeJson(STORAGE_KEYS.users, buildSeedUsers());
            writeJson(STORAGE_KEYS.orders, buildSeedOrders());
            writeJson(STORAGE_KEYS.cart, { items: [], couponCode: null });
            localStorage.setItem(STORAGE_KEYS.seeded, '1');
            localStorage.setItem(SEED_VERSION_KEY, SEED_VERSION);
        } else {
            // Nếu số phiên bản dữ liệu mẫu đã đổi thì nạp lại danh mục và sản phẩm mới
            // (không đụng tới giỏ hàng, người dùng, đơn hàng)
            if (localStorage.getItem(SEED_VERSION_KEY) !== SEED_VERSION) {
                writeJson(STORAGE_KEYS.categories, buildSeedCategories());
                writeJson(STORAGE_KEYS.products, buildSeedProducts());
                localStorage.setItem(SEED_VERSION_KEY, SEED_VERSION);
            }

            const existingUsers = readJson(STORAGE_KEYS.users, null);
            if (!Array.isArray(existingUsers)) {
                writeJson(STORAGE_KEYS.users, buildSeedUsers());
            } else {
                let usersUpdated = false;
                const legacyUser = !existingUsers.some(u => u.email === 'thungoc@hcmue.edu.vn')
                    ? existingUsers.find(u => u.id === 'usr-01' && u.email === 'minhanh@hcmue.edu.vn')
                    : existingUsers.find(u => u.id === 'usr-01' && u.email === 'thungoc@hcmue.edu.vn' && u.name === 'Nguyễn Thu Ngọc');
                if (legacyUser) {
                    legacyUser.name = 'Nguyễn Thị Thu Ngọc';
                    legacyUser.email = 'thungoc@hcmue.edu.vn';
                    legacyUser.password = 'user@1503';
                    usersUpdated = true;
                }
                if (usersUpdated) writeJson(STORAGE_KEYS.users, existingUsers);
            }

            const existingOrders = readJson(STORAGE_KEYS.orders, null);
            if (!Array.isArray(existingOrders)) {
                writeJson(STORAGE_KEYS.orders, buildSeedOrders());
            } else {
                let ordersUpdated = false;
                for (const o of existingOrders) {
                    if (o.userId === 'usr-01' && (o.customerEmail === 'minhanh@hcmue.edu.vn' || o.customerName === 'Nguyễn Thu Ngọc')) {
                        o.customerName = 'Nguyễn Thị Thu Ngọc';
                        o.customerEmail = 'thungoc@hcmue.edu.vn';
                        ordersUpdated = true;
                    }
                }
                if (ordersUpdated) writeJson(STORAGE_KEYS.orders, existingOrders);
            }

            const cart = readJson(STORAGE_KEYS.cart, null);
            if (!cart || !Array.isArray(cart.items)) {
                writeJson(STORAGE_KEYS.cart, { items: [], couponCode: null });
            }
        }
    }

    function resetDemoData({ keepAdminSession = true } = {}) {
        const current = getCurrentUser();
        writeJson(STORAGE_KEYS.categories, buildSeedCategories());
        writeJson(STORAGE_KEYS.products, buildSeedProducts());
        writeJson(STORAGE_KEYS.users, buildSeedUsers());
        writeJson(STORAGE_KEYS.orders, buildSeedOrders());
        writeJson(STORAGE_KEYS.cart, { items: [], couponCode: null });
        localStorage.setItem(STORAGE_KEYS.seeded, '1');
        localStorage.setItem(SEED_VERSION_KEY, SEED_VERSION);

        if (!keepAdminSession || !current || current.role !== 'admin') {
            clearCurrentUser();
        }
    }

    function getCategories() {
        return readJson(STORAGE_KEYS.categories, []).slice().sort((a, b) => (a.order || 99) - (b.order || 99));
    }

    function saveCategories(list) {
        writeJson(STORAGE_KEYS.categories, list);
    }

    function getCategoryById(id) {
        return getCategories().find(c => c.id === id) || null;
    }

    function getProducts() {
        return readJson(STORAGE_KEYS.products, []);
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
        return readJson(STORAGE_KEYS.users, []);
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

    function getCurrentUser() {
        return readJson(STORAGE_KEYS.currentUser, null);
    }

    function setCurrentUser(user) {
        writeJson(STORAGE_KEYS.currentUser, user);
    }

    function clearCurrentUser() {
        localStorage.removeItem(STORAGE_KEYS.currentUser);
    }

    function getCart() {
        const c = readJson(STORAGE_KEYS.cart, null);
        if (!c || !Array.isArray(c.items)) return { items: [], couponCode: null };
        return c;
    }

    function saveCart(cartState) {
        writeJson(STORAGE_KEYS.cart, cartState);
    }

    function getOrders() {
        return readJson(STORAGE_KEYS.orders, []).slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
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
            (userId && o.userId === userId) ||
            (normEmail && String(o.customerEmail || '').trim().toLowerCase() === normEmail)
        );
    }

    function generateId(prefix = 'id') {
        const rand = Math.random().toString(36).slice(2, 6);
        return `${prefix}-${Date.now().toString(36)}-${rand}`;
    }

    function generateOrderId() {
        const d = new Date();
        const ym = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
        const rand = Math.floor(1000 + Math.random() * 9000);
        return `DH-${ym}-${rand}`;
    }

    // Khởi tạo dữ liệu mẫu lần đầu
    initStorage();

    SketchShop.Storage = {
        initStorage,
        resetDemoData,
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