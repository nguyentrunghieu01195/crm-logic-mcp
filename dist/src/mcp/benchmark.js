/**
 * @author Nguyễn Trung Hiếu <nguyentrunghieu@getflycrm.com>
 * @description Independent multi-module evaluation benchmark for the pure Vietnamese
 *              Getfly CRM v6 MCP search & ranking engine.
 *              Measures Top-1 (P@1), Top-3 (R@3), Top-5 (R@5), MRR, per-module weak spots,
 *              out-of-domain rejection rate, latency (avg/p50/p95/max), and zero-code-leakage.
 *              Every in-domain query is automatically verified NOT to be an exact copy of
 *              any canonical question or alias in qa-bank.json.
 */
import { performance } from 'node:perf_hooks';
import { getQuestionAnswers } from './loader.js';
import { normalizeVi, searchKnowledgeScopes, searchVietnameseLogic, } from './search.js';
const CODE_LEAK_RE = /\b(?:App\\|core\/Modules|app\/Http|src\/components|AclAco::|AclAxo::|\$this->|SELECT\s+\*\s+FROM|Repository\.php|Controller\.php)\b/i;
const BENCHMARK_CASES = [
    // =========================================================================
    // 1. Khách hàng, Liên hệ & Bảo mật dữ liệu (6 cases)
    // =========================================================================
    {
        id: 'crm-01',
        domain: 'Khách hàng & Bảo mật',
        query: 'Cho mình hỏi bên Getfly khi tạo khách hàng mới mà trùng sđt thì hệ thống có chặn không?',
        mustMatchGroups: [['khach hang', 'khach'], ['trung'], ['so dien thoai', 'dien thoai']],
    },
    {
        id: 'crm-02',
        domain: 'Khách hàng & Bảo mật',
        query: 'nhan vien duoc xem tat ca khach hang nhung khong duoc sua thi co doi duoc nguoi phu trach khong',
        mustMatchGroups: [['khach hang', 'khach'], ['sua', 'nguoi phu trach', 'chuyen giao', 'quyen']],
    },
    {
        id: 'crm-03',
        domain: 'Khách hàng & Bảo mật',
        query: 'Làm sao để che số điện thoại và email nhạy cảm của khách hàng với nhân viên kinh doanh?',
        mustMatchGroups: [['che', 'an', 'bao mat', 'nhay cam'], ['so dien thoai', 'dien thoai', 'email']],
    },
    {
        id: 'crm-04',
        domain: 'Khách hàng & Bảo mật',
        query: 'Đổi mối quan hệ khách hàng hàng loạt thì bị giới hạn tối đa bao nhiêu hồ sơ mỗi lần?',
        mustMatchGroups: [['moi quan he', 'quan he'], ['500', 'hang loat', 'gioi han', 'khach']],
    },
    {
        id: 'crm-05',
        domain: 'Khách hàng & Bảo mật',
        query: 'Khi import excel danh sách khách hàng mới mà file có nhiều sheet thì hệ thống đọc sheet nào?',
        mustMatchGroups: [['excel', 'nhap', 'tep', 'trang tinh'], ['khach']],
    },
    {
        id: 'crm-06',
        domain: 'Khách hàng & Bảo mật',
        query: 'Em ơi khách hàng mới tạo mà không điền mục người liên hệ thì hệ thống có tự tạo liên hệ đầu tiên không?',
        mustMatchGroups: [['lien he'], ['khach']],
    },
    // =========================================================================
    // 2. Đơn hàng bán / mua & POS bán lẻ (6 cases)
    // =========================================================================
    {
        id: 'order-01',
        domain: 'Đơn hàng & POS',
        query: 'Nhân viên cần những quyền gì để được phép tạo đơn hàng bán mới trên phần mềm?',
        mustMatchGroups: [['quyen'], ['tao', 'them'], ['don hang', 'don ban']],
    },
    {
        id: 'order-02',
        domain: 'Đơn hàng & POS',
        query: 'Sự khác nhau giữa cách tính chiết khấu trước thuế VAT và chiết khấu sau thuế VAT trên đơn bán là gì?',
        mustMatchGroups: [['chiet khau'], ['truoc thue', 'sau thue', 'thue']],
    },
    {
        id: 'order-03',
        domain: 'Đơn hàng & POS',
        query: 'Nếu công ty tắt tính năng duyệt đơn hàng thì khi lập đơn bán mới trạng thái đơn sẽ tự duyệt luôn à?',
        mustMatchGroups: [['duyet'], ['don ban', 'don hang']],
    },
    {
        id: 'order-04',
        domain: 'Đơn hàng & POS',
        query: 'Đơn bán đã xuất kho, thu tiền và hạch toán rồi thì trước khi hủy đơn cần xử lý những bước nào?',
        mustMatchGroups: [['huy'], ['don ban', 'don hang'], ['xuat kho', 'kho', 'thu', 'hach toan']],
    },
    {
        id: 'order-05',
        domain: 'Đơn hàng & POS',
        query: 'Bán hàng tại quầy POS quét mã vạch sản phẩm thì cần thao tác thế nào để tự cộng vào giỏ?',
        mustMatchGroups: [['pos', 'ban le', 'tai quay', 'quay'], ['quet', 'ma vach', 'them', 'san pham', 'mon']],
    },
    {
        id: 'order-06',
        domain: 'Đơn hàng & POS',
        query: 'cho hoi don mua hang sau khi tra hang cho nha cung cap thi xu ly kho va thanh toan ra sao',
        mustMatchGroups: [['don mua', 'don hang mua', 'tra hang'], ['nha cung cap', 'tra hang', 'don mua']],
    },
    // =========================================================================
    // 3. Chính sách giá, Quà tặng & Tích điểm (5 cases)
    // =========================================================================
    {
        id: 'price-01',
        domain: 'Chính sách giá & Điểm',
        query: 'Một khách hàng thỏa mãn cùng lúc 2 bảng giá khuyến mãi thì phần mềm ưu tiên chọn bảng giá nào?',
        mustMatchGroups: [['chinh sach gia', 'bang gia'], ['uu tien', 'thu tu']],
    },
    {
        id: 'price-02',
        domain: 'Chính sách giá & Điểm',
        query: 'Trong chính sách giá vừa nhập chiết khấu phần trăm vừa nhập tiền mặt thì hệ thống lấy cái nào?',
        mustMatchGroups: [['chinh sach gia', 'chiet khau'], ['phan tram', 'tien']],
    },
    {
        id: 'price-03',
        domain: 'Chính sách giá & Điểm',
        query: 'Khách đã dùng điểm tích lũy thanh toán đơn hàng, giờ xóa khoản thanh toán bằng điểm đó đi thì điểm có cộng lại không?',
        mustMatchGroups: [['diem'], ['xoa', 'huy', 'hoan', 'tra lai']],
    },
    {
        id: 'price-04',
        domain: 'Chính sách giá & Điểm',
        query: 'thiết lập chính sách quà tặng khi mua hàng thì điều kiện áp dụng hoạt động như thế nào',
        mustMatchGroups: [['qua tang'], ['chinh sach', 'dieu kien', 'ap dung', 'don']],
    },
    {
        id: 'price-05',
        domain: 'Chính sách giá & Điểm',
        query: 'sao don hang nay lai bi ap sai gia so voi bang gia minh cai',
        mustMatchGroups: [['chinh sach gia', 'gia'], ['uu tien', 'ap dung', 'dieu kien']],
    },
    // =========================================================================
    // 4. Báo giá & Hợp đồng (5 cases)
    // =========================================================================
    {
        id: 'quote-01',
        domain: 'Báo giá & Hợp đồng',
        query: 'Báo giá đúng đến ngày hết hiệu lực thì sale còn chuyển đổi sang đơn bán hàng được nữa không?',
        mustMatchGroups: [['bao gia'], ['het han', 'chuyen', 'don']],
    },
    {
        id: 'quote-02',
        domain: 'Báo giá & Hợp đồng',
        query: 'Tại sao lúc duyệt đơn hàng bán tạo từ hợp đồng lại bị hệ thống chặn báo vượt số lượng sản phẩm?',
        mustMatchGroups: [['hop dong'], ['vuot', 'so luong'], ['don hang', 'don ban']],
    },
    {
        id: 'quote-03',
        domain: 'Báo giá & Hợp đồng',
        query: 'Hợp đồng đã được duyệt rồi nhưng trên hệ thống không hiện nhắc lịch gia hạn thì kiểm tra lại trường ngày nào?',
        mustMatchGroups: [['hop dong'], ['gia han', 'nhac', 'het han']],
    },
    {
        id: 'quote-04',
        domain: 'Báo giá & Hợp đồng',
        query: 'trên báo giá khi xóa hết mục con thì giá gợi ý ở dòng cha thay đổi như thế nào',
        mustMatchGroups: [['bao gia'], ['muc con', 'dong cha', 'gia']],
    },
    {
        id: 'quote-05',
        domain: 'Báo giá & Hợp đồng',
        query: 'quy trình phê duyệt báo giá và hợp đồng bán hoạt động ra sao trên Getfly',
        mustMatchGroups: [['bao gia', 'hop dong'], ['duyet', 'quy trinh']],
    },
    // =========================================================================
    // 5. Kho hàng, Xuất nhập tồn, Chuyển kho & Kiểm kho (6 cases)
    // =========================================================================
    {
        id: 'inv-01',
        domain: 'Kho hàng & Tồn kho',
        query: 'Phiếu nhập kho trên hệ thống có thể được lập từ những màn hình hay nguồn chứng từ nào?',
        mustMatchGroups: [['phieu nhap kho', 'nhap kho'], ['tao tu', 'nguon', 'don mua', 'kiem kho', 'chuyen kho']],
    },
    {
        id: 'inv-02',
        domain: 'Kho hàng & Tồn kho',
        query: 'Kho hàng bị lỡ tay xóa mất thì muốn khôi phục lại cần cấp quyền sửa kho hay quyền xóa kho?',
        mustMatchGroups: [['kho'], ['khoi phuc'], ['quyen']],
    },
    {
        id: 'inv-03',
        domain: 'Kho hàng & Tồn kho',
        query: 'Khi lập phiếu điều chuyển hàng từ kho nguồn sang kho nhận mà đang chạy quy trình duyệt thì đổi người duyệt có bị reset về bước 1 không?',
        mustMatchGroups: [['kho', 'duyet'], ['buoc', 'quy trinh', 'nguoi duyet']],
    },
    {
        id: 'inv-04',
        domain: 'Kho hàng & Tồn kho',
        query: 'Tại sao khi xuất kho hệ thống báo lỗi không đủ tồn kho để xuất?',
        mustMatchGroups: [['ton kho', 'xuat kho'], ['khong du', 'so luong', 'chan', 'loi']],
    },
    {
        id: 'inv-05',
        domain: 'Kho hàng & Tồn kho',
        query: 'cách đối soát tồn kho sản phẩm theo từng biến thể phân loại và thẻ kho như thế nào',
        mustMatchGroups: [['ton kho', 'the kho', 'kho'], ['bien the', 'phan loai', 'doi soat']],
    },
    {
        id: 'inv-06',
        domain: 'Kho hàng & Tồn kho',
        query: 'Nhập excel phiếu kiểm kho và đối soát chênh lệch tồn kho hoạt động thế nào?',
        mustMatchGroups: [['kiem kho'], ['excel', 'nhap', 'ton kho', 'chenh lech']],
    },
    // =========================================================================
    // 6. Quỹ tiền, Phiếu thu/chi & Chuyển quỹ (6 cases)
    // =========================================================================
    {
        id: 'fund-01',
        domain: 'Quỹ & Thu Chi',
        query: 'Công thức tính tồn quỹ hiện tại và số dư đầu kỳ của một quỹ tiền trên Getfly là gì?',
        mustMatchGroups: [['ton quy', 'so du dau ky', 'quy'], ['phieu thu', 'phieu chi', 'chuyen quy', 'ngay chot']],
    },
    {
        id: 'fund-02',
        domain: 'Quỹ & Thu Chi',
        query: 'Vì sao nhân viên bấm xóa một quỹ tiền mà hệ thống không cho xóa?',
        mustMatchGroups: [['xoa'], ['quy'], ['khong the', 'chan', 'phieu', 'so du', 'tien']],
    },
    {
        id: 'fund-03',
        domain: 'Quỹ & Thu Chi',
        query: 'Nếu nhân viên chỉ là thủ quỹ chứ không phải quản lý quỹ thì có quyền duyệt phiếu thu chờ duyệt không?',
        mustMatchGroups: [['thu quy', 'quan ly quy'], ['duyet', 'phieu thu']],
    },
    {
        id: 'fund-04',
        domain: 'Quỹ & Thu Chi',
        query: 'Nếu quỹ đặt ngày chốt số dư nằm giữa khoảng thời gian lọc báo cáo thì số dư đầu kỳ và phát sinh trong kỳ tính thế nào?',
        mustMatchGroups: [['ngay chot', 'so du'], ['dau ky', 'trong ky']],
    },
    {
        id: 'fund-05',
        domain: 'Quỹ & Thu Chi',
        query: 'quỹ chưa khai báo ngày chốt số dư đầu kỳ thì tồn đầu kỳ được hiểu bằng bao nhiêu',
        mustMatchGroups: [['ngay chot', 'dau ky'], ['quy']],
    },
    {
        id: 'fund-06',
        domain: 'Quỹ & Thu Chi',
        query: 'Khi thực hiện kiểm kê quỹ tiền mặt thì thao tác đối chiếu với tồn sổ sách ra sao?',
        mustMatchGroups: [['kiem ke quy', 'quy'], ['doi soat', 'so du', 'ton', 'thu chi']],
    },
    // =========================================================================
    // 7. Hạch toán, Công nợ, Ngân sách & Đề nghị chi (6 cases)
    // =========================================================================
    {
        id: 'acc-01',
        domain: 'Kế toán & Ngân sách',
        query: 'Trên phần mềm thì chứng từ hạch toán kế toán có thể được sinh ra từ những nguồn nào?',
        mustMatchGroups: [['hach toan', 'but toan'], ['tao tu', 'nguon', 'phieu thu', 'phieu chi', 'don hang']],
    },
    {
        id: 'acc-02',
        domain: 'Kế toán & Ngân sách',
        query: 'Bật cài đặt khóa sổ hạch toán kế toán thì sẽ chặn những thao tác nào?',
        mustMatchGroups: [['khoa', 'hach toan'], ['chan', 'khong the', 'ngay', 'chinh sua', 'tao']],
    },
    {
        id: 'acc-03',
        domain: 'Kế toán & Ngân sách',
        query: 'Tôi là người quản lý ngân sách nhưng không phải người tạo ra bảng ngân sách đó thì có xóa được không?',
        mustMatchGroups: [['ngan sach'], ['xoa'], ['quan ly', 'nguoi tao', 'quyen']],
    },
    {
        id: 'acc-04',
        domain: 'Kế toán & Ngân sách',
        query: 'Khi sửa bảng đề nghị ngân sách thì chi phí đề nghị của hạng mục cha được cộng từ đâu?',
        mustMatchGroups: [['ngan sach', 'hang muc cha'], ['tong', 'muc con', 'chi phi de nghi']],
    },
    {
        id: 'acc-05',
        domain: 'Kế toán & Ngân sách',
        query: 'Muốn đối chiếu công nợ phải thu khách hàng tính đến ngày cuối tháng thì chọn mốc ngày lọc nào?',
        mustMatchGroups: [['cong no', 'phai thu'], ['ngay', 'cuoi thang', 'loc']],
    },
    {
        id: 'acc-06',
        domain: 'Kế toán & Ngân sách',
        query: 'Trong sổ cái và bảng cân đối, nếu hạch toán trực tiếp vào tài khoản tổng hợp thì có cộng vào dòng tài khoản cha không?',
        mustMatchGroups: [['tai khoan tong hop', 'tai khoan'], ['can doi', 'dong cha', 'hach toan', 'phat sinh']],
    },
    // =========================================================================
    // 8. Công việc & Dự án (5 cases)
    // =========================================================================
    {
        id: 'task-01',
        domain: 'Công việc & Dự án',
        query: 'Ai trong dự án có quyền chỉnh sửa công việc do người khác tạo hoặc giao?',
        mustMatchGroups: [['sua', 'chinh sua'], ['cong viec'], ['quyen', 'nguoi giao', 'quan tri', 'phu trach']],
    },
    {
        id: 'task-02',
        domain: 'Công việc & Dự án',
        query: 'Nhân viên được giao thực hiện công việc có tự xóa bình luận của người giao việc được không?',
        mustMatchGroups: [['binh luan'], ['cong viec'], ['xoa']],
    },
    {
        id: 'task-03',
        domain: 'Công việc & Dự án',
        query: 'Vòng đời một công việc trên Getfly trải qua những trạng thái nào và bị chặn khi nào?',
        mustMatchGroups: [['cong viec'], ['trang thai', 'vong doi', 'du an']],
    },
    {
        id: 'task-04',
        domain: 'Công việc & Dự án',
        query: 'Khi người tạo công việc muốn bấm bỏ theo dõi mà bị báo không thể hủy theo dõi thì đổi người thực hiện có hết không?',
        mustMatchGroups: [['huy theo doi', 'theo doi'], ['cong viec'], ['nguoi tao']],
    },
    {
        id: 'task-05',
        domain: 'Công việc & Dự án',
        query: 'Cấu trúc mẫu quy trình công việc và áp dụng thư viện nhóm quy trình hoạt động ra sao?',
        mustMatchGroups: [['mau quy trinh', 'nhom quy trinh', 'mau cong viec'], ['cong viec', 'ap dung', 'quy trinh']],
    },
    // =========================================================================
    // 9. Nhân sự, Hợp đồng lao động, Đơn từ & Phép năm (5 cases)
    // =========================================================================
    {
        id: 'hr-01',
        domain: 'Nhân sự & Phép năm',
        query: 'Nhân viên mới vào làm ở tháng đầu tiên thì phải đủ điều kiện công như nào mới được cộng phép năm?',
        mustMatchGroups: [['phep nam'], ['thang dau', 'thang bat dau', 'cong chuan', '50', 'ty le']],
    },
    {
        id: 'hr-02',
        domain: 'Nhân sự & Phép năm',
        query: 'Hạn mức làm thêm tối đa 10 tiếng, nhân viên đã làm 8 tiếng rồi nộp đơn xin OT thêm đúng 2 tiếng thì có bị báo vượt không?',
        mustMatchGroups: [['lam them', 'tang ca', 'ot'], ['gioi han', 'vuot', '10', 'don']],
    },
    {
        id: 'hr-03',
        domain: 'Nhân sự & Phép năm',
        query: 'Khi thiết lập ngày nghỉ lễ mà chỉ tick chọn phòng ban cha thì các phòng con trực thuộc có tự được áp dụng không?',
        mustMatchGroups: [['ngay nghi', 'nghi le'], ['phong', 'truc thuoc', 'con']],
    },
    {
        id: 'hr-04',
        domain: 'Nhân sự & Phép năm',
        query: 'quy trình phê duyệt đơn từ nhân sự trên Getfly thiết lập và trả kết quả như thế nào',
        mustMatchGroups: [['don tu'], ['quy trinh', 'duyet', 'nhan su']],
    },
    {
        id: 'hr-05',
        domain: 'Nhân sự & Phép năm',
        query: 'Số bảo hiểm xã hội BHXH trong hồ sơ nhân viên khai báo và kiểm tra ở đâu?',
        mustMatchGroups: [['bao hiem xa hoi', 'bhxh'], ['ho so', 'nhan su', 'nhan vien']],
    },
    // =========================================================================
    // 10. Chấm công, Ca làm việc & Bảng công (5 cases)
    // =========================================================================
    {
        id: 'att-01',
        domain: 'Chấm công & Ca làm',
        query: 'Nhân viên làm ca đêm chấm công ra sau 0 giờ sáng thì hệ thống có tự nối vào giờ vào ngày hôm trước không?',
        mustMatchGroups: [['cham', 'ca'], ['nua dem', 'hom truoc', 'gio vao', 'gio ra', 'qua dem']],
    },
    {
        id: 'att-02',
        domain: 'Chấm công & Ca làm',
        query: 'Chức năng tự chốt công tự động xử lý kỳ tháng trước hay kỳ tháng hiện tại?',
        mustMatchGroups: [['tu chot', 'chot cong'], ['thang', 'ky']],
    },
    {
        id: 'att-03',
        domain: 'Chấm công & Ca làm',
        query: 'Khi nhân sự nhập tay chỉnh sửa ngày công trực tiếp trên bảng chấm công thì nhật ký có lưu lại không?',
        mustMatchGroups: [['cham cong', 'nhap tay', 'cong'], ['bang cong', 'nhat ky', 'chinh', 'nhap']],
    },
    {
        id: 'att-04',
        domain: 'Chấm công & Ca làm',
        query: 'cách thiết lập ca làm việc và hình thức chấm công cho nhân viên trên Getfly',
        mustMatchGroups: [['ca lam viec', 'ca'], ['cham cong', 'thiet lap']],
    },
    {
        id: 'att-05',
        domain: 'Chấm công & Ca làm',
        query: 'Đơn từ thông thường có bắt buộc phải chọn giờ bắt đầu và giờ kết thúc không?',
        mustMatchGroups: [['don tu', 'don thuong'], ['gio bat dau', 'gio ket thuc', 'thoi gian']],
    },
    // =========================================================================
    // 11. Bảng lương, Phụ cấp, Tạm ứng, Thuế TNCN & Bảo hiểm (6 cases)
    // =========================================================================
    {
        id: 'pay-01',
        domain: 'Bảng lương & Thuế BH',
        query: 'Phụ cấp ăn trưa trên bảng lương được tính theo công đủ điều kiện và công chuẩn tháng như thế nào?',
        mustMatchGroups: [['an trua'], ['cong chuan', 'cong chinh thuc', 'hop dong', 'phep nam']],
    },
    {
        id: 'pay-02',
        domain: 'Bảng lương & Thuế BH',
        query: 'Phụ cấp xăng xe có bị giới hạn trần tối đa bằng 1 lần mức phụ cấp như ăn trưa không?',
        mustMatchGroups: [['xang xe'], ['cong', '100', 'chan', 'muc phu cap']],
    },
    {
        id: 'pay-03',
        domain: 'Bảng lương & Thuế BH',
        query: 'Công thức tính thu nhập sau thuế và tổng thanh toán cuối cùng trên dòng lương khác nhau chỗ nào?',
        mustMatchGroups: [['thu nhap sau thue', 'tong thanh toan'], ['phat', 'thue', 'bao hiem']],
    },
    {
        id: 'pay-04',
        domain: 'Bảng lương & Thuế BH',
        query: 'Tính lương P3 tháng và P3 sáu tháng khi bấm tính lại dòng lương dùng công thức gì?',
        mustMatchGroups: [['p3'], ['kpi', 'ty le']],
    },
    {
        id: 'pay-05',
        domain: 'Bảng lương & Thuế BH',
        query: 'Có 2 người phụ thuộc đủ điều kiện giảm trừ gia cảnh thì trong bảng lương tính số tiền giảm trừ ra sao?',
        mustMatchGroups: [['nguoi phu thuoc'], ['giam tru', 'giu tre', 'ho so', 'muc']],
    },
    {
        id: 'pay-06',
        domain: 'Bảng lương & Thuế BH',
        query: 'Tại sao trên báo cáo quỹ lương thấy chi phí lương doanh nghiệp cao hơn tổng số tiền nhân viên thực lĩnh?',
        mustMatchGroups: [['chi phi luong', 'luong'], ['bao hiem', 'doanh nghiep', 'thuc linh', 'nhan vien']],
    },
    // =========================================================================
    // 12. KPI & KPI v3 (5 cases)
    // =========================================================================
    {
        id: 'kpi-01',
        domain: 'KPI & KPI v3',
        query: 'Trên KPI v3 công thức tính tỷ lệ hoàn thành cho chỉ tiêu chiều giảm khi thực tế vượt mục tiêu là gì?',
        mustMatchGroups: [['kpi v3', 'kpi'], ['chieu giam', 'ty le', 'muc tieu']],
    },
    {
        id: 'kpi-02',
        domain: 'KPI & KPI v3',
        query: 'Điểm đóng góp của một chỉ tiêu KPI sau khi nhân trọng số được tính và làm tròn thế nào?',
        mustMatchGroups: [['kpi'], ['trong so'], ['diem', 'ty le']],
    },
    {
        id: 'kpi-03',
        domain: 'KPI & KPI v3',
        query: 'Chỉ tiêu KPI số khách hàng phát sinh đơn lần đầu sẽ căn cứ theo ngày lập đơn hàng hay ngày tạo hồ sơ khách?',
        mustMatchGroups: [['kpi'], ['don', 'lan dau'], ['ngay']],
    },
    {
        id: 'kpi-04',
        domain: 'KPI & KPI v3',
        query: 'Khi thêm bớt dòng chỉ tiêu trong phiếu KPI v3 tạo mới không dùng mẫu thì trọng số tự chia đều thế nào?',
        mustMatchGroups: [['kpi v3', 'kpi'], ['trong so'], ['100', 'chia deu', 'dong cuoi']],
    },
    {
        id: 'kpi-05',
        domain: 'KPI & KPI v3',
        query: 'Chỉ tiêu KPI tỷ lệ hoàn thành công việc tính mẫu số và tử số theo điều kiện gì?',
        mustMatchGroups: [['kpi'], ['cong viec'], ['hoan thanh', 'duoc giao', 'ty le']],
    },
    // =========================================================================
    // 13. CSKH, Yêu cầu hỗ trợ (Ticket), Bảo hành & C3S (5 cases)
    // =========================================================================
    {
        id: 'sup-01',
        domain: 'CSKH, Ticket & Bảo hành',
        query: 'Mức độ ưu tiên nghiêm trọng của phiếu yêu cầu hỗ trợ mặc định có thời hạn xử lý mấy ngày?',
        mustMatchGroups: [['nghiem trong', 'uu tien'], ['ho tro', 'ticket', 'ngay', 'xu ly']],
    },
    {
        id: 'sup-02',
        domain: 'CSKH, Ticket & Bảo hành',
        query: 'Khách hàng đang đăng nhập xem cổng C3S Circle mà tự dưng bị đăng xuất hết phiên thì có phải tài khoản bị khóa không?',
        mustMatchGroups: [['c3s', 'cong khach hang', 'circle'], ['phien', 'khoa', 'dang nhap']],
    },
    {
        id: 'sup-03',
        domain: 'CSKH, Ticket & Bảo hành',
        query: 'Quy trình tiếp nhận và xử lý phiếu bảo hành sản phẩm trên Getfly thực hiện như thế nào?',
        mustMatchGroups: [['bao hanh'], ['tiep nhan', 'yeu cau ho tro', 'phieu']],
    },
    {
        id: 'sup-04',
        domain: 'CSKH, Ticket & Bảo hành',
        query: 'Cách thiết lập bộ lọc kanban và mẫu phiếu hỗ trợ trong phân hệ chăm sóc khách hàng?',
        mustMatchGroups: [['ho tro', 'ticket'], ['kanban', 'bo loc', 'mau']],
    },
    {
        id: 'sup-05',
        domain: 'CSKH, Ticket & Bảo hành',
        query: 'cài đặt lịch chăm sóc khách hàng định kỳ hoạt động thế nào trên phần mềm',
        mustMatchGroups: [['lich cham soc', 'cham soc'], ['khach hang', 'ke hoach', 'dinh ky']],
    },
    // =========================================================================
    // 14. Marketing, Chiến dịch, Cơ hội, Automation, Autofly & Biểu mẫu (6 cases)
    // =========================================================================
    {
        id: 'mkt-01',
        domain: 'Marketing & Automation',
        query: 'Nếu đang có hành động đợi trong kịch bản Automation mà người dùng tắt kích hoạt rồi bật lại thì lịch hẹn cũ có chạy tiếp không?',
        mustMatchGroups: [['automation', 'tu dong hoa'], ['tat', 'bat lai', 'doi', 'lich']],
    },
    {
        id: 'mkt-02',
        domain: 'Marketing & Automation',
        query: 'Trong chiến dịch khi tắt nhận cơ hội của một sale nhưng vẫn để tỷ lệ chia 10% thì có lưu được không?',
        mustMatchGroups: [['co hoi', 'chien dich'], ['tat nhan', 'ty le', '10']],
    },
    {
        id: 'mkt-03',
        domain: 'Marketing & Automation',
        query: 'Biểu mẫu đăng ký Ladipage hoặc Facebook Lead Form khớp khách đã có, dù chiến dịch bật cho phép trùng cơ hội thì có tạo thêm khách mới không?',
        mustMatchGroups: [['ladipage', 'facebook', 'co hoi'], ['khach cu', 'khach moi', 'trung']],
    },
    {
        id: 'mkt-04',
        domain: 'Marketing & Automation',
        query: 'Trên báo cáo Email Marketing thì tỷ lệ nhấp chuột chia trên tổng email gửi thành công hay tổng email đã mở?',
        mustMatchGroups: [['email', 'thu'], ['ty le nhap', 'mo', 'gui thanh cong']],
    },
    {
        id: 'mkt-05',
        domain: 'Marketing & Automation',
        query: 'Khi duyệt đơn hàng bán thì hệ thống tự động thực hiện những tác động nào phía sau?',
        mustMatchGroups: [['duyet'], ['don hang ban', 'don ban', 'don hang'], ['tu dong', 'he thong', 'hach toan', 'kho', 'cong no']],
    },
    {
        id: 'mkt-06',
        domain: 'Marketing & Automation',
        query: 'Autofly trong Automation ghi nhận kết quả trước khi có bản tổng hợp thì sau này có bị mất dữ liệu đó không?',
        mustMatchGroups: [['autofly'], ['tong hop', 'ket qua', 'mat', 'ghi']],
    },
    // =========================================================================
    // 15. Tích hợp (KiotViet, Salon, Google Sheets, Vận chuyển, HĐĐT, Tổng đài, Social) (7 cases)
    // =========================================================================
    {
        id: 'int-01',
        domain: 'Tích hợp & Đa kênh',
        query: 'Tích hợp Google Sheets v2 có cho phép đồng bộ đơn hàng hay tự tạo cơ hội bán hàng vào Getfly không?',
        mustMatchGroups: [['google sheet', 'google sheets'], ['don hang', 'san pham', 'co hoi', 'khach hang']],
    },
    {
        id: 'int-02',
        domain: 'Tích hợp & Đa kênh',
        query: 'Nếu sửa dữ liệu trên một dòng đã từng được đồng bộ ở Google Sheets thì hồ sơ khách bên Getfly có tự cập nhật lại ngay không?',
        mustMatchGroups: [['google sheet', 'google sheets'], ['dong', 'sua', 'cap nhat']],
    },
    {
        id: 'int-03',
        domain: 'Tích hợp & Đa kênh',
        query: 'So sánh điểm khác nhau giữa tích hợp KiotViet bản bán lẻ thông thường và KiotViet Salon?',
        mustMatchGroups: [['kiotviet'], ['salon']],
    },
    {
        id: 'int-04',
        domain: 'Tích hợp & Đa kênh',
        query: 'Công thức quy đổi chiết khấu dòng và giảm giá toàn hóa đơn từ KiotViet về đơn hàng Getfly tính ra sao?',
        mustMatchGroups: [['kiotviet'], ['chiet khau', 'giam', 'don gia', 'thanh tien']],
        forbidInTitleOrCategory: ['salon'],
    },
    {
        id: 'int-05',
        domain: 'Tích hợp & Đa kênh',
        query: 'Vì sao đơn giao hàng qua GHN đã giao thành công nhưng Getfly không tự thêm khoản thu còn thiếu của đơn đã đặt cọc?',
        mustMatchGroups: [['ghn', 'giao hang nhanh'], ['dat coc', 'con thieu', 'giao']],
    },
    {
        id: 'int-06',
        domain: 'Tích hợp & Đa kênh',
        query: 'Báo cáo tổng đài điện thoại đếm gộp chung hay tách riêng cuộc gọi nhỡ chiều gọi đến và chiều gọi đi?',
        mustMatchGroups: [['tong dai', 'cuoc goi', 'goi den'], ['cuoc goi nho', 'cuoc goi lo', 'goi den lo', 'goi di lo', 'chieu den', 'chieu di']],
    },
    {
        id: 'int-07',
        domain: 'Tích hợp & Đa kênh',
        query: 'Hướng dẫn tích hợp và đối soát hóa đơn điện tử MISA AMIS trên Getfly CRM?',
        mustMatchGroups: [['misa'], ['hoa don', 'ke toan', 'tich hop', 'amis']],
    },
    // =========================================================================
    // 16. Đi tuyến DMS, Báo cáo, Tổ chức, Phân quyền, Tài liệu & Bảo mật 2FA (6 cases)
    // =========================================================================
    {
        id: 'ops-01',
        domain: 'DMS, Tổ chức & Hệ thống',
        query: 'Tỷ lệ phần trăm hoàn thành trên màn hình danh sách lịch đi tuyến DMS được tính bằng công thức nào?',
        mustMatchGroups: [['di tuyen'], ['ty le', 'hoan thanh'], ['can cham soc', 'luot']],
    },
    {
        id: 'ops-02',
        domain: 'DMS, Tổ chức & Hệ thống',
        query: 'Trên bảng chi tiết đi tuyến DMS thì cột lần mua cuối hiển thị tổng tiền hay thời điểm mua gần nhất?',
        mustMatchGroups: [['di tuyen', 'tuyen'], ['lan mua cuoi', 'lan cuoi mua hang', 'ngay mua gan nhat', 'thoi diem', 'so tien']],
    },
    {
        id: 'ops-03',
        domain: 'DMS, Tổ chức & Hệ thống',
        query: 'Khi thêm mới một phòng ban trong sơ đồ tổ chức thì có cần phải tự tạo thủ công đủ bốn cấp chức vụ không?',
        mustMatchGroups: [['phong ban', 'phong'], ['chuc vu', 'bon cap', '4 cap', 'tu dong']],
    },
    {
        id: 'ops-04',
        domain: 'DMS, Tổ chức & Hệ thống',
        query: 'Có tạo được trường dữ liệu tùy chỉnh custom field cho báo giá, bảo hành và hợp đồng không?',
        mustMatchGroups: [['truong', 'custom field'], ['bao gia', 'bao hanh', 'hop dong']],
    },
    {
        id: 'ops-05',
        domain: 'DMS, Tổ chức & Hệ thống',
        query: 'Bật xác thực bảo mật hai lớp 2FA lúc đăng nhập hoạt động thế nào trên hệ thống?',
        mustMatchGroups: [['2fa', 'hai lop'], ['dang nhap', 'xac thuc', 'bao mat']],
    },
    {
        id: 'ops-06',
        domain: 'DMS, Tổ chức & Hệ thống',
        query: 'Trong kho tài liệu nội bộ, tìm kiếm tên file ở một thư mục con có trả ra kết quả của thư mục cùng cấp bên cạnh không?',
        mustMatchGroups: [['thu muc', 'tai lieu', 'tep'], ['tim', 'con', 'ben canh', 'cung cap']],
    },
];
const OUT_OF_DOMAIN_CASES = [
    { id: 'ood-01', query: 'Nhiệt độ lõi của sao lùn trắng trong thiên hà Andromeda là bao nhiêu?', note: 'Thiên văn học' },
    { id: 'ood-02', query: 'Công thức nấu phở bò Hà Nội chuẩn vị bằng xương ống ninh 12 tiếng', note: 'Ẩm thực' },
    { id: 'ood-03', query: 'Cách viết Kubernetes Helm chart triển khai Kafka cluster đa vùng', note: 'DevOps ngoài CRM' },
    { id: 'ood-04', query: 'Thủ tục xin visa du lịch Schengen tại đại sứ quán Pháp cần giấy tờ gì?', note: 'Du lịch / hành chính' },
    { id: 'ood-05', query: 'Hướng dẫn lập trình shader GLSL tạo hiệu ứng phản xạ nước trong Unity 3D', note: 'Đồ họa 3D' },
    { id: 'ood-06', query: 'Triệu chứng thiếu vitamin D3 ở trẻ sơ sinh và liều lượng bổ sung khuyến nghị', note: 'Y tế' },
    { id: 'ood-07', query: 'So sánh kiến trúc bộ nhớ đệm L1 và L2 của vi xử lý ARM Cortex-X4', note: 'Phần cứng' },
    { id: 'ood-08', query: 'Luật việt vị mới nhất của FIFA áp dụng tại World Cup 2026 thay đổi thế nào?', note: 'Thể thao' },
    { id: 'ood-09', query: 'Phân tích bài thơ Tây Tiến của nhà thơ Quang Dũng khổ 1 và khổ 2', note: 'Văn học' },
    { id: 'ood-10', query: 'Thuật toán định tuyến BGP chống vòng lặp giữa các hệ thống tự trị AS', note: 'Mạng máy tính' },
];
function isHitRelevant(hit, testCase) {
    const titleCat = normalizeVi(`${hit.titleVi} ${hit.categoryVi}`);
    if (testCase.forbidInTitleOrCategory?.some((bad) => titleCat.includes(normalizeVi(bad)))) {
        return false;
    }
    const fullText = normalizeVi(`${hit.titleVi} ${hit.categoryVi} ${hit.summaryVi}`);
    return testCase.mustMatchGroups.every((orGroup) => orGroup.some((term) => fullText.includes(normalizeVi(term))));
}
function hasCodeLeakage(hit) {
    return CODE_LEAK_RE.test(`${hit.titleVi}\n${hit.categoryVi}\n${hit.summaryVi}`);
}
function percentile(sortedValues, p) {
    if (sortedValues.length === 0)
        return 0;
    const idx = Math.min(sortedValues.length - 1, Math.ceil((p / 100) * sortedValues.length) - 1);
    return sortedValues[idx] ?? 0;
}
function verifyQueryIndependence() {
    const qa = getQuestionAnswers();
    const known = new Set();
    for (const item of qa) {
        known.add(normalizeVi(item.questionVi));
        for (const alt of item.alternativeQuestionsVi ?? []) {
            known.add(normalizeVi(alt));
        }
    }
    const exactCopies = [];
    for (const tc of BENCHMARK_CASES) {
        if (known.has(normalizeVi(tc.query))) {
            exactCopies.push(`${tc.id}: ${tc.query}`);
        }
    }
    return { exactCopies };
}
function runBenchmark() {
    const jsonOutput = process.argv.includes('--json');
    // Warm up knowledge loader once (do not measure initial disk JSON load)
    searchVietnameseLogic('khởi động chỉ mục', 'all', 1);
    const independence = verifyQueryIndependence();
    if (independence.exactCopies.length > 0) {
        console.error('LỖI ĐỘC LẬP BENCHMARK: Phát hiện câu hỏi trùng nguyên văn với qa-bank.json:');
        for (const c of independence.exactCopies)
            console.error('  -', c);
        process.exit(1);
    }
    const evaluations = [];
    const latencies = [];
    for (const tc of BENCHMARK_CASES) {
        const start = performance.now();
        const hits = tc.mode === 'qa'
            ? searchKnowledgeScopes(tc.query, ['qa_bank', 'playbook'], 5)
            : searchVietnameseLogic(tc.query, tc.scope ?? 'all', 5);
        const elapsed = performance.now() - start;
        latencies.push(elapsed);
        let firstRelevantRank = null;
        let leakageDetected = false;
        for (let i = 0; i < hits.length; i++) {
            const hit = hits[i];
            if (hasCodeLeakage(hit))
                leakageDetected = true;
            if (firstRelevantRank === null && isHitRelevant(hit, tc)) {
                firstRelevantRank = i + 1;
            }
        }
        evaluations.push({
            id: tc.id,
            domain: tc.domain,
            query: tc.query,
            firstRelevantRank,
            top1Title: hits[0]?.titleVi ?? '(không có kết quả)',
            top1Type: hits[0]?.type ?? '-',
            top1Score: hits[0]?.score ?? 0,
            latencyMs: elapsed,
            leakageDetected,
        });
    }
    // Evaluate Out-of-Domain rejection
    const oodFailures = [];
    for (const ood of OUT_OF_DOMAIN_CASES) {
        const start = performance.now();
        const hits = searchVietnameseLogic(ood.query, 'all', 5);
        latencies.push(performance.now() - start);
        if (hits.length > 0) {
            oodFailures.push({
                id: ood.id,
                query: ood.query,
                hitCount: hits.length,
                top1: hits[0].titleVi,
                score: hits[0].score,
            });
        }
    }
    const total = evaluations.length;
    const top1Count = evaluations.filter((e) => e.firstRelevantRank === 1).length;
    const top3Count = evaluations.filter((e) => e.firstRelevantRank !== null && e.firstRelevantRank <= 3).length;
    const top5Count = evaluations.filter((e) => e.firstRelevantRank !== null && e.firstRelevantRank <= 5).length;
    const mrr = evaluations.reduce((sum, e) => sum + (e.firstRelevantRank ? 1 / e.firstRelevantRank : 0), 0) / total;
    const leakageCount = evaluations.filter((e) => e.leakageDetected).length;
    const oodRejectionRate = ((OUT_OF_DOMAIN_CASES.length - oodFailures.length) / OUT_OF_DOMAIN_CASES.length) * 100;
    const sortedLat = [...latencies].sort((a, b) => a - b);
    const avgLat = latencies.reduce((a, b) => a + b, 0) / latencies.length;
    const p50Lat = percentile(sortedLat, 50);
    const p95Lat = percentile(sortedLat, 95);
    const maxLat = sortedLat[sortedLat.length - 1] ?? 0;
    // Per-domain breakdown
    const domains = new Map();
    for (const ev of evaluations) {
        const list = domains.get(ev.domain) ?? [];
        list.push(ev);
        domains.set(ev.domain, list);
    }
    const domainSummary = [...domains.entries()].map(([domain, rows]) => {
        const n = rows.length;
        const p1 = (rows.filter((r) => r.firstRelevantRank === 1).length / n) * 100;
        const r3 = (rows.filter((r) => r.firstRelevantRank !== null && r.firstRelevantRank <= 3).length / n) * 100;
        const dMrr = rows.reduce((s, r) => s + (r.firstRelevantRank ? 1 / r.firstRelevantRank : 0), 0) / n;
        return { domain, count: n, p1, r3, mrr: dMrr };
    });
    const missedOrLow = evaluations.filter((e) => e.firstRelevantRank === null || e.firstRelevantRank > 1);
    if (jsonOutput) {
        console.log(JSON.stringify({
            totalInDomain: total,
            totalOutOfDomain: OUT_OF_DOMAIN_CASES.length,
            independentVerified: true,
            pAt1: Number(((top1Count / total) * 100).toFixed(2)),
            rAt3: Number(((top3Count / total) * 100).toFixed(2)),
            rAt5: Number(((top5Count / total) * 100).toFixed(2)),
            mrr: Number(mrr.toFixed(4)),
            oodRejectionRate: Number(oodRejectionRate.toFixed(2)),
            codeLeakageCount: leakageCount,
            latencyMs: {
                avg: Number(avgLat.toFixed(2)),
                p50: Number(p50Lat.toFixed(2)),
                p95: Number(p95Lat.toFixed(2)),
                max: Number(maxLat.toFixed(2)),
            },
            domainSummary,
            missedOrLow,
            oodFailures,
        }, null, 2));
        return;
    }
    console.log('====================================================================');
    console.log('BENCHMARK ĐỘC LẬP TOÀN BỘ PHÂN HỆ — GETFLY CRM V6 MCP');
    console.log('====================================================================');
    console.log(`Số câu hỏi độc lập trong phạm vi : ${total} (0 câu trùng qa-bank.json)`);
    console.log(`Số câu bẫy ngoài phạm vi (OOD)   : ${OUT_OF_DOMAIN_CASES.length}`);
    console.log(`Top-1 Accuracy (P@1)             : ${top1Count}/${total} (${((top1Count / total) * 100).toFixed(1)}%)`);
    console.log(`Top-3 Recall (R@3)               : ${top3Count}/${total} (${((top3Count / total) * 100).toFixed(1)}%)`);
    console.log(`Top-5 Recall (R@5)               : ${top5Count}/${total} (${((top5Count / total) * 100).toFixed(1)}%)`);
    console.log(`Mean Reciprocal Rank (MRR)       : ${mrr.toFixed(4)}`);
    console.log(`Từ chối ngoài phạm vi (OOD)      : ${OUT_OF_DOMAIN_CASES.length - oodFailures.length}/${OUT_OF_DOMAIN_CASES.length} (${oodRejectionRate.toFixed(1)}%)`);
    console.log(`Rò rỉ mã nguồn / kỹ thuật        : ${leakageCount}`);
    console.log(`Độ trễ truy vấn (ms)             : avg=${avgLat.toFixed(1)} | p50=${p50Lat.toFixed(1)} | p95=${p95Lat.toFixed(1)} | max=${maxLat.toFixed(1)}`);
    console.log('');
    console.log('--- CHI TIẾT THEO PHÂN HỆ ---');
    for (const d of domainSummary.sort((a, b) => a.p1 - b.p1 || a.mrr - b.mrr)) {
        console.log(`${d.domain.padEnd(26)} | n=${String(d.count).padStart(2)} | P@1=${d.p1.toFixed(0).padStart(3)}% | R@3=${d.r3.toFixed(0).padStart(3)}% | MRR=${d.mrr.toFixed(3)}`);
    }
    if (missedOrLow.length > 0) {
        console.log('');
        console.log(`--- CÁC CÂU CHƯA ĐẠT TOP-1 (${missedOrLow.length}) ---`);
        for (const m of missedOrLow) {
            const tag = m.firstRelevantRank === null ? 'MISS' : `R#${m.firstRelevantRank}`;
            console.log(`[${tag.padEnd(4)}] ${m.id} (${m.domain}) | "${m.query}"\n       -> Top1 [${m.top1Type}:${m.top1Score}]: ${m.top1Title}`);
        }
    }
    if (oodFailures.length > 0) {
        console.log('');
        console.log(`--- BẪY NGOÀI PHẠM VI BỊ TRẢ NHẦM (${oodFailures.length}) ---`);
        for (const f of oodFailures) {
            console.log(`[OOD FAIL] ${f.id}: "${f.query}" -> ${f.hitCount} hits, Top1 [${f.score}]: ${f.top1}`);
        }
    }
    if (leakageCount > 0) {
        console.error('\nLỖI NGHIÊM TRỌNG: Phát hiện rò rỉ nội dung kỹ thuật!');
        process.exit(1);
    }
}
runBenchmark();
