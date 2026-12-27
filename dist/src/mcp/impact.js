import { canon } from './fact-catalog.js';
// Operational consequences are review hypotheses. Their basis is a full sentence
// from the current behavior, never a claim about a proposed future implementation.
export function impactReview(b, statement) {
    const sentences = statement
        .split(/(?<=[.!?])\s+/u)
        .filter((s) => s.length >= 16 && s.length <= 320 && !/[|…]/.test(s));
    const families = [
        {
            pattern: /\b(?:quyen|pham vi|nguoi tao|nguoi phu trach|nhay cam)\b/,
            risk: 'Thay đổi có thể mở rộng truy cập hoặc chặn nhầm người đang đủ quyền.',
            control: 'So sánh hai tài khoản chỉ khác quyền hoặc phạm vi. Kiểm tra nhật ký mà không sao chép dữ liệu thật.',
        },
        {
            pattern: /\b(?:dong bo|tich hop|hang cho|trung|nhap lai|ghi de)\b/,
            risk: 'Có thể bỏ sót dữ liệu hoặc tạo trùng khi xử lý lại.',
            control: 'Đối chiếu mã nguồn và mã đích cho một lượt thành công và một lượt gửi lại. Tách bản ghi tạo mới, cập nhật và lỗi.',
        },
        {
            pattern: /\b(?:chot|so du|thanh toan|cong no|so tien|ky luong|cong thuc|ty le)\b/,
            risk: 'Số tổng hợp có thể lệch giữa các kỳ hoặc sai so với chứng từ gốc.',
            control: 'Chốt cùng kỳ và phạm vi, đối chiếu từng phát sinh rồi tính lại tổng độc lập trước khi ký xác nhận.',
        },
        {
            pattern: /\b(?:trang thai|da xoa|khoi phuc|duyet|da huy|khoa)\b/,
            risk: 'Bản ghi đang xử lý có thể bị kẹt hoặc đi sai bước khi đổi quy tắc.',
            control: 'Lưu trạng thái trước thử nghiệm. Kiểm tra thao tác hợp lệ, thao tác bị chặn và trạng thái sau mỗi lần.',
        },
        {
            pattern: /\b(?:hien thi|bieu tuong|lua chon|chon mau|nut|man hinh)\b/,
            risk: 'Người dùng có thể không tìm được thao tác cũ hoặc hiểu nhầm việc nhìn thấy nút là có quyền.',
            control: 'Thử cùng hồ sơ và quyền trên các màn hình có tài liệu. Đối chiếu kết quả sau khi lưu riêng với khả năng hiển thị.',
        },
    ];
    return families
        .flatMap((f) => {
        const basis = sentences.find((s) => f.pattern.test(canon(s)));
        return basis ? [{ basis, risk: f.risk, control: f.control, scope: b.scope }] : [];
    })
        .slice(0, 2);
}
