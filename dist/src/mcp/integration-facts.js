import { fold } from './business-focus.js';
import { getManifest, getQuestionAnswers } from './loader.js';
import { revision } from './reviewed-rules.js';
// Business projections of the reviewed invoice paths. A provider event name on
// the configuration screen alone is not evidence that Getfly consumes it.
export function integrationFact(question) {
    const q = fold(question)
        .replace(/\b(?:getfly|crm) v6\b/g, 'getfly')
        .replace(/[^a-z0-9]+/g, ' ')
        .trim()
        .replace(/\bkiot ?viet(salon)?\b/g, (_, salon) => (salon ? 'kiotviet salon' : 'kiotviet'));
    if (!/\bkiotviet\b/.test(q))
        return;
    const salon = /\bsalon\b/.test(q);
    if ((salon && /\b(?:ban le|retail)\b/.test(q)) ||
        /\b(?:v ?\d+|phien ban \d+|mobile|app di dong|android|ios|autofly|automation|tu dong hoa|excel|import|shopee|sapo|haravan|nhanh vn|pancake|lazada|google sheets?|tiktok|misa|safebooks|ecount|zalo|facebook|ghtk|ghn|viettel post|vnpost|ahamove)\b/.test(q) ||
        /\b(?:khong tinh|ngoai tru|khong phai|tru) kiotviet\b/.test(q))
        return;
    // In unaccented text "tra" alone is ambiguous (query, pay, return).
    const goods = /\b(?:hang|hoa don|don hang|san pham|kho|phieu)\b/.test(q);
    const returned = /\b(?:tra hang|hang (?:bi )?tra|hoan hang|nhap tra|doi tra|don tra lai|tra (?:lai )?(?:mot phan|toan bo|het)(?: so)? (?:hang|don|san pham)|hoan tra (?:mot phan|toan bo|hang)|tra lai (?:hang|san pham)|phieu tra|tra mot phan$)\b/.test(q) ||
        (goods &&
            /\btra (?:lai )?(?:1 phan|toan bo|het|mot phan)\b/.test(q) &&
            !/\b(?:tien|thanh toan|tra no)\b/.test(q));
    const partial = /\b(?:mot phan|tung phan|1 phan)\b/.test(q);
    const full = /\b(?:toan bo|tra het|tra du|tat ca|100 phan tram)\b/.test(q);
    const scope = partial && full ? ' một phần và toàn bộ' : partial ? ' một phần' : full ? ' toàn bộ' : '';
    const cancel = /\bhuy\b/.test(q) &&
        /\b(?:hoa don|don hang|don ban|huy don|don kiotviet)\b/.test(q) &&
        !/\b(?:huy xu ly|huy dang ky|huy ket noi|huy gui|huy dong bo|huy webhook)\b/.test(q);
    if (cancel && !returned && /\b(?:thong ke|diem thuong|thu hoi diem|quyen|phan quyen)\b/.test(q))
        return;
    const debt = /\b(?:cong no|phai thu|giam no|du no|so no|bu tru no)\b/.test(q);
    const refund = /\b(?:hoan tien|hoan lai tien|tra lai tien|tra tien|hoan tra tien|phieu thu|phieu chi)\b/.test(q);
    const stock = /\b(?:ton|kho|nhap tra|hoan nhap|phieu xuat|phieu nhap)\b/.test(q);
    function reviewed(fact) {
        const manifest = getManifest();
        const rows = getQuestionAnswers();
        if (!fact.evidenceIds.every((id) => rows.some((row) => row.id === id)))
            return;
        if (manifest?.be?.commitSha !== revision.be || manifest?.fe?.commitSha !== revision.fe) {
            fact.missing.push('Cần đối chiếu lại quy tắc tích hợp với phiên bản hiện tại.');
        }
        return fact;
    }
    if (salon) {
        if (!returned && !cancel)
            return;
        const action = returned ? 'trả hàng' + scope : 'hủy';
        const fact = {
            id: 'kiot.salon.invoice.changes',
            title: 'KiotViet Salon – thay đổi sau khi nhập hóa đơn',
            summary: 'KiotViet Salon chỉ lấy hóa đơn theo điều kiện trạng thái. Mã đơn đã có được bỏ qua. Chưa xác minh việc đồng bộ ' +
                action +
                ' từ Salon sang Getfly.',
            details: ['Đối chiếu mã đơn và trạng thái thực tế trên Getfly trước khi xử lý thay đổi từ Salon.'],
            evidenceIds: ['vi-8330', 'vi-5709'],
            missing: ['Chưa xác minh đường nhận chứng từ ' + action + ' riêng từ KiotViet Salon.'],
        };
        if (stock || returned) {
            fact.details.push('Đối chiếu phiếu xuất gốc và phiếu nhập trả thực tế trên Getfly. Chỉ thấy đơn Salon chưa chứng minh tồn kho đã thay đổi.');
            fact.evidenceIds.push('vi-8352');
        }
        if (debt) {
            fact.details.push('Kiểm tra khách liên kết, trạng thái duyệt và lịch sử thanh toán trên Getfly.');
            fact.missing.push('Chưa xác minh tự điều chỉnh công nợ từ giao dịch ' + action + ' bên Salon.');
            fact.evidenceIds.push('vi-8355');
        }
        if (refund) {
            fact.missing.push('Chưa xác minh tự hoàn tiền theo thay đổi hóa đơn Salon.');
            fact.evidenceIds.push('vi-8353');
        }
        return reviewed(fact);
    }
    if (returned || cancel) {
        const cancellation = 'Khi nhận hóa đơn hủy, Getfly tìm đơn còn hiệu lực theo mã hóa đơn và chi nhánh nếu có, rồi thử hủy theo điều kiện của đơn. Nếu không khớp, Getfly không lập đơn hủy mới.';
        const fact = {
            id: returned ? 'kiot.invoice.returns' : 'kiot.invoice.cancel',
            title: returned ? 'KiotViet bán lẻ – trả hàng' + scope : 'KiotViet bán lẻ – xử lý hóa đơn hủy',
            summary: returned
                ? 'Với trả hàng' +
                    scope +
                    ' ở KiotViet bán lẻ, không thấy luồng nhận hóa đơn đã đối chiếu tự lập phiếu nhập trả. Hủy hóa đơn chỉ dẫn tới thử hủy đơn Getfly nếu đủ điều kiện.'
                : 'Trong luồng KiotViet bán lẻ, ' + cancellation.replace('Khi', 'khi'),
            details: [],
            missing: [],
            evidenceIds: ['vi-1323'],
        };
        if (returned) {
            fact.evidenceIds.unshift('vi-5206');
            fact.details.push(cancellation);
            fact.missing.push('Chưa xác minh luồng nhận chứng từ trả hàng' +
                scope +
                ' riêng từ KiotViet' +
                (stock ? ' để tự lập phiếu nhập trả và cập nhật tồn kho.' : '.'));
        }
        if (cancel) {
            fact.details.push('Đang giao, Đã hoàn thành hoặc Đã hủy sẽ chặn hủy. Khi bị chặn, Getfly ghi nhận hủy thất bại. Kiểm tra lượng đã xuất và nhập trả trên từng dòng.');
            fact.evidenceIds.push('vi-5017', 'vi-9537');
            if (/\b(?:bo loc|loc trang thai|van don)\b/.test(q)) {
                fact.details.push('Hóa đơn hủy được xét trước bộ lọc vận đơn dành cho hóa đơn thường.');
                fact.evidenceIds.push('vi-5226');
            }
            if (/\b(?:that bai|loi)\b/.test(q) && /\b(?:dong bo lai|tu tao lai|thu lai)\b/.test(q)) {
                fact.details.push('Sau lỗi đồng bộ, Getfly không nhất thiết tự tạo lại đơn. Kiểm tra nhật ký theo mã trước khi lấy lại theo khoảng ngày mua.');
            }
            if (!/\bhoa don\b/.test(q) && !returned) {
                fact.missing.push('Chưa xác minh sự kiện hủy đơn hàng trực tiếp từ KiotViet ngoài luồng hóa đơn hủy.');
            }
        }
        if (stock || returned) {
            fact.details.push('Đối chiếu phiếu xuất gốc theo từng mặt hàng và phân loại. Lượng còn được trả bằng lượng đã xuất trừ lượng đã nhập trả. Phiếu nhập trả còn chờ duyệt chưa xác nhận tăng tồn.');
            fact.evidenceIds.push('vi-5227', 'vi-4809');
            if (/\b(?:chi nhanh|ma cua hang|ma kho)\b/.test(q)) {
                fact.details.push('Chi nhánh giúp đối chiếu mã đơn. Kiểm tra kho trên phiếu xuất gốc trước khi nhập trả.');
                fact.evidenceIds.push('vi-5221');
            }
            if (partial)
                fact.details.push('Nhập trả một phần chưa đủ để kết luận có thể hủy đơn.');
            if (full) {
                fact.details.push('Đối chiếu đủ số lượng từng dòng. Dấu đã trả hàng sau duyệt cuối không xác nhận đã trả hết hoặc đã hoàn tiền.');
                fact.evidenceIds.push('vi-748');
            }
            if (cancel) {
                fact.details.push('Hủy đơn thành công có thể từ chối phiếu kho đang chờ. Đối chiếu riêng các phiếu đã duyệt.');
                fact.evidenceIds.push('vi-5025');
            }
        }
        if (refund) {
            fact.details.push('Trong luồng hủy đơn không thấy bước hủy phiếu thu hoặc tự hoàn tiền. Kiểm tra từng giao dịch và chứng từ Quỹ.');
            fact.evidenceIds.push('vi-5220');
            if (returned)
                fact.missing.push('Chưa xác minh tự hoàn tiền theo chứng từ trả hàng' + scope + '.');
        }
        if (debt) {
            fact.details.push('Đối soát công nợ theo khách liên kết, đơn đã duyệt và khoản thanh toán thực ghi trên Getfly. Không sao chép nguyên số dư nguồn.');
            fact.evidenceIds.push('vi-5211');
            if (returned)
                fact.missing.push('Chưa xác minh tự điều chỉnh công nợ theo chứng từ trả hàng' + scope + '.');
            if (cancel) {
                fact.details.push('Hủy đơn thành công có bước xử lý công nợ riêng. Kiểm tra khoản đã thu trước khi kết luận số dư.');
                if (!refund)
                    fact.evidenceIds.push('vi-5220');
            }
        }
        return reviewed(fact);
    }
    // Preserve specialized Q&A (taxes, discounts, configuration etc.) when these
    // would require a different business decision from the facts below.
    if (/\b(?:quyen|nhan vien|chiet khau|thue|vat|kpi|phi van chuyen|khoa|mat khau|ket noi|gioi han|ngat|xoa|token)\b/.test(q))
        return;
    if (/\b(?:danh sach webhook|ten su kien|muc dang ky thong bao|ten webhook|loai thong bao|danh sach su kien)\b/.test(q))
        return;
    const invoice = /\b(?:hoa don|don hang|don ban|don cu|trung don|tao don|webhook)\b/.test(q);
    if (invoice &&
        /\b(?:da xu ly|da nhan|tiep nhan|so luong|bao nhieu|so hoa don)\b/.test(q) &&
        /\b(?:so don|tao|thanh cong|bang|doi soat)\b/.test(q)) {
        return reviewed({
            id: 'kiot.invoice.processed',
            title: 'KiotViet bán lẻ – số đơn thực tạo',
            summary: 'Số hóa đơn KiotViet đã xử lý có thể khác số đơn mới. Hóa đơn trùng bị bỏ qua, hóa đơn không qua bộ lọc không lập đơn và hóa đơn hủy được xét riêng.',
            details: [
                'Chọn cùng gian hàng và khoảng ngày mua. Đối chiếu từng mã hóa đơn và chi nhánh với đơn mới, đơn đã có, trạng thái hủy và lỗi sản phẩm. Kiểm tra khoản thanh toán riêng.',
            ],
            missing: [],
            evidenceIds: ['vi-5031', 'vi-1321', 'vi-5014'],
        });
    }
    if (/\b(?:khach hang|ma khach|trung khach|gan khach|lien ket khach|dong bo khach)\b/.test(q) &&
        /\b(?:doi chieu|trung|lien ket|gan khach|dong bo|tim kiem|ghep|cap nhat)\b/.test(q) &&
        !debt) {
        return reviewed({
            id: 'kiot.customer.match',
            title: 'KiotViet bán lẻ – đối chiếu khách hàng',
            summary: 'Getfly dò mã khách trước, sau đó mới dùng điện thoại hoặc email theo cấu hình. Nếu khớp mã, chỉ bổ sung điện thoại, email, địa chỉ thanh toán còn trống và có thể bổ sung nhóm khách.',
            details: [
                'Cách tìm khách hàng CRM dùng chung cho tích hợp. Bộ lọc vận đơn được đặt riêng cho từng gian hàng.',
                'Ở bước rà cuối trước khi tạo mới, nếu email và điện thoại chuẩn hóa khớp hai hồ sơ khác nhau, ưu tiên kết quả theo điện thoại.',
                'Nhận thay đổi khách và nhận hóa đơn có công tắc riêng. Dù tắt nhận thay đổi khách, hóa đơn đủ dữ liệu vẫn có thể tìm hoặc tạo khách. Thiếu định danh khách nguồn có thể dẫn đến đơn không gắn khách.',
            ],
            missing: [],
            evidenceIds: ['vi-1322', 'vi-5008', 'vi-5010', 'vi-5035'],
        });
    }
    if (/\b(?:san pham|danh muc hang|mat hang)\b/.test(q) &&
        /\b(?:dong bo|ghi de|cap nhat|ghep)\b/.test(q) &&
        !/\b(?:loi|bien the|don vi tinh|ton)\b/.test(q)) {
        return reviewed({
            id: 'kiot.invoice.products',
            title: 'KiotViet bán lẻ – sản phẩm trên hóa đơn',
            summary: 'Getfly tìm theo mã hàng từng dòng hóa đơn. Mã đã có dùng lại sản phẩm và không ghi đè danh mục. Mã mới có thể tạo từ mã, tên và giá nếu dữ liệu hợp lệ.',
            details: [
                'Luồng nhận hóa đơn không đồng bộ toàn bộ danh mục sản phẩm. Có sản phẩm mới chưa chứng minh đơn đã được tạo.',
            ],
            missing: [],
            evidenceIds: ['vi-5001', 'vi-5002', 'vi-8301'],
        });
    }
    const concurrent = /\b(?:cung luc|dong thoi|trung thoi diem|song song)\b/.test(q);
    if (invoice &&
        !/\b(?:hai lan|2 lan) (?:tra tien|thanh toan|thu tien)\b/.test(q) &&
        (concurrent || /\b(?:trung|hai lan|2 lan|lap lai|da co don|da ton tai|cap nhat (?:lai )?don cu)\b/.test(q))) {
        return reviewed({
            id: 'kiot.invoice.duplicate',
            title: 'KiotViet bán lẻ – hóa đơn trùng',
            summary: 'Nếu đã có đơn còn hiệu lực khớp mã hóa đơn và chi nhánh khi có, lần xử lý hóa đơn thường tiếp theo bị bỏ qua. Getfly không cập nhật đơn cũ, không tạo thêm đơn và không tự bù khoản thu thiếu.',
            details: ['Đối chiếu mã đơn và các khoản đã ghi trước khi lấy lại. Hóa đơn hủy đi theo nhánh riêng.'],
            missing: concurrent ? ['Chưa xác minh xử lý đúng một lần khi các yêu cầu đến đồng thời.'] : [],
            evidenceIds: concurrent ? ['vi-5014', 'vi-5202'] : ['vi-5014'],
        });
    }
    if (/\b(?:dong bo lai|thu lai|chay lai|retry|tu tao lai|lay lai)\b/.test(q) &&
        /\b(?:loi|that bai|gian doan|trang|429|mat mang)\b/.test(q)) {
        return reviewed({
            id: 'kiot.invoice.retry',
            title: 'KiotViet bán lẻ – lấy lại hóa đơn sau lỗi',
            summary: 'Đồng bộ ngay lấy lại từ đầu khoảng ngày mua đã chọn. Sau lỗi đồng bộ, Getfly không nhất thiết tự tạo lại đơn. Trang rỗng có thể do lỗi đọc và làm dừng lượt.',
            details: [
                'Đối chiếu đúng gian hàng, mã hóa đơn, chi nhánh, bộ lọc vận đơn, lỗi sản phẩm và khoản thu. Sau khi sửa lỗi, chọn khoảng ngày còn thiếu hẹp nhất.',
            ],
            missing: /\b(?:429|tu (?:dong )?thu lai|retry|dung (?:trang|tu|diem))\b/.test(q)
                ? ['Chưa xác minh tự thử lại theo từng lỗi hoặc tiếp tục đúng điểm dừng.']
                : [],
            evidenceIds: ['vi-5207', 'vi-8375', 'vi-1321', 'vi-9537', ...(/\b429\b/.test(q) ? ['vi-5208'] : [])],
        });
    }
    return undefined;
}
