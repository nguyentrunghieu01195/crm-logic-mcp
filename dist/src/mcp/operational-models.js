// Reusable experiments on synthetic records. Each model is pinned to the reviewed
// wording. Inputs are illustrative, outcomes must follow from the cited documents.
import { canon, documentHit, qaById } from './fact-catalog.js';
import { projectionsCurrent } from './projection-ledger.js';
import { requestScope } from './requirements.js';
import { externalPurpose } from './business-focus.js';
const procedures = [
    {
        source: 'vi-2215',
        entity: 'Giờ ra trên bảng công quản lý',
        operation: 'Đối chiếu giờ thực chấm với giờ kết thúc trên phiếu về sớm',
        facets: [
            /ve som/,
            /(?:da |duoc )duyet/,
            /gio ra|cham ra|bam ra/,
            /khong (?:co (?:gio )?)?nghi trua|lien mach/,
        ],
        exclude: /chua duyet|khong duyet|tien luong|tinh luong|di muon|qua dem/,
        kind: 'DATA_SOURCE',
        compare: ['Giờ đối soát', 'Ý nghĩa'],
        given: 'Ca không có giờ nghỉ trưa, đơn về sớm đã duyệt. Có hai mốc riêng trên phiếu và nhật ký chấm công.',
        steps: [
            'Mở phiếu về sớm đã duyệt, kiểm tra ca không có giờ nghỉ trưa và giờ kết thúc trên phiếu.',
            'Đối chiếu giờ ra ở bảng công quản lý với giờ chấm ra thực tế của cùng người, cùng ca.',
        ],
        experiments: [
            [
                'positive',
                'Bảng công quản lý',
                'Ca A không có giờ nghỉ trưa. Phiếu về sớm kết thúc lúc 16 giờ, nhân viên chấm ra lúc 15 giờ 55.',
                'Mở bảng công quản lý và đối chiếu giờ ra của ca A với phiếu đã duyệt.',
                'Với ca không có giờ nghỉ trưa trong ví dụ, giờ ra lấy theo giờ kết thúc trên phiếu về sớm, hiển thị 16 giờ.',
                'Bảng công của ca A lấy 15 giờ 55 thay cho mốc 16 giờ trên phiếu.',
            ],
            [
                'edge',
                'Giờ chấm thực tế',
                'Phiếu về sớm của ca B kết thúc lúc 15 giờ, nhân viên bấm ra lúc 15 giờ 08.',
                'Kiểm tra thời điểm chấm ra ở dữ liệu chấm thực tế, so với mốc đối soát trên màn hình quản lý.',
                'Hiển thị 15 giờ không có nghĩa nhân viên đã chấm ra lúc 15 giờ. Mốc chấm thực tế trong dữ liệu thử là 15 giờ 08.',
                'Kết quả đối soát coi mốc 15 giờ trên phiếu là bằng chứng nhân viên bấm ra lúc đó.',
            ],
        ],
        risk: 'Dùng giờ ra theo phiếu thay cho giờ chấm thực tế có thể làm sai kết quả đối soát.',
    },
    {
        source: 'vi-2227',
        entity: 'Ca làm việc',
        operation: 'Kiểm tra phân công sau khôi phục ca',
        facets: [/khoi phuc|phuc hoi/, /ca lam|phan ca|gan ca|xoa ca/, /nhan vien|danh sach|gan lai|phan lai/],
        exclude: /tien luong|luong thang|lich su cham|phieu nghi|nhap tep/,
        given: 'Dùng ca mẫu có nhân viên được gán, chưa phát sinh dữ liệu thật. Tài khoản thử được phép xóa và khôi phục.',
        steps: [
            'Mở ca vừa khôi phục và kiểm tra Đối tượng áp dụng.',
            'Kiểm tra công tắc Bật/Tắt và xác nhận lại danh sách nhân viên trước khi dùng ca.',
        ],
        experiments: [
            [
                'positive',
                'Khôi phục bản ghi',
                'Ca CA-01 có hai nhân viên. Đã xóa ca thành công.',
                'Chọn khôi phục CA-01 và mở lại bản ghi ca.',
                'Khôi phục đưa bản ghi CA-01 trở lại. Khi xóa thành công, hệ thống đã bỏ các lượt gán nhân viên cũ.',
                'Không mở lại được bản ghi CA-01 sau khi báo khôi phục thành công.',
            ],
            [
                'negative',
                'Không phục hồi lượt gán',
                'Ca CA-02 từng gán NV-01. Xóa rồi khôi phục thành công, chưa phân công lại.',
                'Mở Đối tượng áp dụng của CA-02, kiểm tra NV-01 và công tắc Bật/Tắt.',
                'Khôi phục không tự gán lại NV-01. Kiểm tra Đối tượng áp dụng và Bật/Tắt trước khi dùng lại.',
                'NV-01 tự xuất hiện trong danh sách gán lại dù chưa phân công.',
            ],
        ],
        risk: 'Khôi phục không tự gán lại nhân viên. Có thể bỏ sót người khi đưa ca trở lại sử dụng.',
    },
    {
        source: 'vi-6113',
        entity: 'Kết quả duyệt theo ngày',
        operation: 'Đổi chế độ phân ca và số công',
        facets: [
            /ket qua duyet|ket qua phe duyet/,
            /ap dung (?:cho )?tat ca|doi che do/,
            /phan ca|so cong|chon ca/,
        ],
        exclude: /bang luong|chot cong|xuat tep/,
        given: 'Trên phiếu thử, nhập riêng ca và số công từng ngày, chưa bấm Cập nhật.',
        steps: [
            'Ghi lại số công, ca và loại kết quả đã nhập riêng khi thử đổi chế độ.',
            'Kiểm tra danh sách dựng lại khi đổi chế độ, rà số công và ca trước khi bấm Cập nhật.',
        ],
        experiments: [
            [
                'boundary',
                'Số công từng ngày',
                'Ngày 01 nhập 1 công, ngày 02 nhập 0,5 công trong Thiết lập riêng.',
                'Chọn Áp dụng cho tất cả rồi xem hai dòng trước khi cập nhật.',
                'Màn hình dựng lại danh sách khi đổi chế độ, số công trở về 0.',
                'Một dòng vẫn giữ số công cũ sau khi dựng lại danh sách.',
            ],
            [
                'edge',
                'Ca đã chọn',
                'Ngày 03 đã chọn ca A và nhập loại kết quả riêng.',
                'Chọn Áp dụng cho tất cả và kiểm tra lựa chọn ca, loại kết quả.',
                'Ca chưa chọn, loại kết quả được gợi ý theo loại quy trình.',
                'Ca A vẫn được chọn tự động sau khi đổi chế độ.',
            ],
        ],
        risk: 'Đổi chế độ có thể làm mất lựa chọn riêng và đưa số công về 0 trước khi cập nhật.',
    },
    {
        source: 'vi-9412',
        entity: 'Kỳ chốt công và bảng lương',
        operation: 'Đối soát số công đã sửa tay sau chốt',
        facets: [
            /chot cong|ky cong/,
            /bang luong|dong luong/,
            /sua tay|nhap tay|sua thu cong|dieu chinh tay|ghi de/,
        ],
        exclude: /thue|bao hiem|phu cap|tinh thuong/,
        given: 'Kỳ công thử ở Chưa chốt, có dòng lương đã sửa tay. Không thay đổi bảng lương thật.',
        steps: [
            'Kiểm tra trạng thái kỳ công và tùy chọn giữ giá trị nhập tay trên trường công.',
            'Đối chiếu số công trước và sau khi chốt, tách riêng lần bấm tính lại dòng lương.',
        ],
        settings: ['Giữ giá trị nhập tay ở trường công tương ứng.'],
        related: ['Bảng lương'],
        experiments: [
            [
                'positive',
                'Trạng thái kỳ công',
                'Kỳ tháng 4 ở Chưa chốt, tài khoản đủ quyền, thao tác chốt thành công.',
                'Mở lại kỳ công và kiểm tra trạng thái.',
                'Kỳ chốt công chuyển từ Chưa chốt sang Đã chốt. Cần tách bước tính lại dòng lương.',
                'Kỳ vẫn ở Chưa chốt sau thao tác thành công.',
            ],
            [
                'negative',
                'Bảo toàn công nhập tay',
                'Dòng lương chốt hoàn tất ghi tay 21 công, công mới là 22. Bật giữ giá trị nhập tay.',
                'Chốt kỳ công thử rồi kiểm tra dòng lương, không bấm tính lại dòng lương.',
                'Chốt công không tự động ghi đè số công trên bảng lương đã chốt hoàn tất. Khi giữ giá trị nhập tay và chưa bấm tính lại dòng lương, giá trị vẫn là 21.',
                'Giá trị 21 tự đổi sang 22 dù vẫn giữ giá trị nhập tay và chưa tính lại.',
            ],
        ],
        risk: 'Đồng nhất chốt công với tính lại dòng lương có thể làm sai đối chiếu lương đã sửa tay.',
    },
    {
        source: 'vi-6372',
        entity: 'Báo cáo bảo hiểm mẫu mới',
        operation: 'So sánh Tham gia tháng này và Đang làm việc',
        facets: [/bao hiem/, /tham gia/, /dang lam viec/, /mau moi/],
        exclude: /mau cu|theo phong|ti le dong|nghi thai san|nghi viec|nhom giam|bao giam/,
        kind: 'DATA_SOURCE',
        compare: ['Nhóm dữ liệu', 'Cách tính và kết quả minh họa'],
        given: 'Lọc cùng kỳ trên báo cáo bảo hiểm mẫu mới, đếm theo nhóm báo cáo.',
        steps: [
            'Kiểm tra số người Không đổi, Báo tăng và Thay đổi lương trong cùng kỳ.',
            'Đối chiếu Tham gia tháng này có cộng Báo tăng, còn Đang làm việc không cộng Báo tăng.',
        ],
        formulas: [
            'Tham gia tháng này = Không đổi + Báo tăng + Thay đổi lương.',
            'Đang làm việc = Không đổi + Thay đổi lương.',
        ],
        experiments: [
            [
                'positive',
                'Tham gia tháng này',
                'Ví dụ A gồm 8 Không đổi, 2 Báo tăng, 1 Thay đổi lương.',
                'Mở báo cáo và đối chiếu ô Tham gia tháng này với tổng ba nhóm.',
                'Tham gia tháng này cộng cả Báo tăng, kết quả là 8 + 2 + 1 = 11.',
                'Ô Tham gia tháng này không bằng 11, chẳng hạn bị thiếu nhóm Báo tăng.',
            ],
            [
                'negative',
                'Đang làm việc',
                'Cùng ví dụ A, tách 2 Báo tăng khỏi 8 Không đổi và 1 Thay đổi lương.',
                'Kiểm tra ô Đang làm việc và so sánh hai chỉ số.',
                'Đang làm việc chỉ cộng Không đổi và Thay đổi lương, không cộng Báo tăng. Hai ô lần lượt là 11 và 9.',
                'Ô Đang làm việc cộng cả Báo tăng thành 11 thay vì 9.',
            ],
        ],
        risk: 'Dùng Tham gia tháng này làm tổng nhân sự sẽ lẫn nhóm Báo tăng với số đang làm việc trong báo cáo.',
    },
    {
        source: 'vi-9164',
        entity: 'Báo tăng bảo hiểm khi đi làm lại',
        operation: 'Kiểm tra nhánh Đi làm lại của báo cáo mẫu mới',
        facets: [/bao hiem/, /bao tang/, /thu viec|hop dong chinh thuc/, /di lam lai|quay lai|tro lai/],
        exclude: /mau cu|dang nghi|nghi thai san/,
        given: 'Đã xác định sự kiện đi làm lại phù hợp. Cuối kỳ trước còn nghỉ, cuối tháng chọn đã trở lại.',
        steps: [
            'Kiểm tra trạng thái nghỉ ở hai mốc và sự kiện đi làm lại.',
            'Đối chiếu hợp đồng chính thức giao tháng chọn trước khi xem nhóm Báo tăng và cảnh báo.',
        ],
        required: ['Nhánh Đi làm lại cần hợp đồng chính thức giao tháng chọn và sự kiện trở lại phù hợp.'],
        experiments: [
            [
                'negative',
                'Thiếu hợp đồng chính thức',
                'NV-01 đi làm lại tháng 5 nhưng chỉ có hợp đồng thử việc.',
                'Mở gợi ý Báo tăng do đi làm lại của tháng 5, kiểm tra NV-01.',
                'Thiếu hợp đồng chính thức phù hợp nên NV-01 không tự vào nhóm Báo tăng theo nhánh này.',
                'NV-01 tự vào Báo tăng do đi làm lại dù chỉ có thử việc.',
            ],
            [
                'edge',
                'Cảnh báo hết hạn',
                'NV-02 đã trở lại tháng 6, hợp đồng chính thức cũ hết hạn từ tháng 4, tháng 6 chỉ có thử việc.',
                'Kiểm tra riêng cảnh báo hết hạn chưa gia hạn của nhánh Đi làm lại.',
                'Không có hợp đồng chính thức giao tháng chọn, nhánh này không sinh cảnh báo hết hạn chưa gia hạn.',
                'Nhánh Đi làm lại tạo cảnh báo hết hạn chưa gia hạn cho NV-02.',
            ],
        ],
        risk: 'Có thể bỏ sót hồ sơ cần rà thủ công vì người thiếu hợp đồng chính thức không tự vào nhóm Báo tăng.',
    },
    {
        source: 'vi-2244',
        entity: 'Chứng từ liên quan của lượt đi tuyến',
        operation: 'Đối chiếu chứng từ theo lượt và hồ sơ khách hàng',
        facets: [/di tuyen|luot tuyen/, /bao gia|don hang|chung tu/, /lien quan|ho so|cung khach|lan ghe/],
        exclude: /thu tien|thanh toan|xoa|sua|quyen tao|tao don/,
        kind: 'DATA_SCOPE',
        compare: ['Dữ liệu đối chiếu', 'Phạm vi hiển thị'],
        related: ['Đơn hàng', 'Báo giá', 'Khách hàng'],
        given: 'Tài khoản thử được xem đơn và báo giá của cùng một khách hàng. Có hai lượt đi tuyến riêng.',
        steps: [
            'Mở đúng lượt đi tuyến và kiểm tra tab Đơn hàng liên quan, Báo giá liên quan.',
            'Đối chiếu với tab chứng từ của hồ sơ khách trong phạm vi được xem.',
        ],
        experiments: [
            [
                'negative',
                'Lượt đi tuyến',
                'Đơn hàng D1 và báo giá B1 gắn với lượt L1. Mở lượt L2 của cùng khách.',
                'Kiểm tra hai tab liên quan ở lượt L2.',
                'Hai tab chỉ lấy chứng từ gắn với chính lượt đi tuyến đang mở. Cùng khách không đủ để D1 và B1 xuất hiện trên L2.',
                'Lượt L2 hiển thị D1 hoặc B1 chỉ vì trùng khách.',
            ],
            [
                'positive',
                'Hồ sơ khách',
                'Tài khoản có quyền xem đơn hàng D1 và báo giá B1 của KH-01, cả hai gắn lượt L1.',
                'Mở hồ sơ KH-01 và xem các tab đơn hàng, báo giá.',
                'Hồ sơ khách cho xem toàn bộ chứng từ trong phạm vi được phép, gồm D1 và B1.',
                'Hồ sơ chỉ hiển thị chứng từ của lượt gần nhất dù tài khoản được xem cả hai.',
            ],
        ],
        risk: 'Đối soát theo khách thay cho đúng lượt có thể gán nhầm đơn hàng hoặc báo giá giữa hai lần ghé.',
    },
    {
        source: 'vi-4760',
        supporting: ['vi-4761'],
        entity: 'Mốc chốt công theo ca',
        operation: 'Kiểm tra kỳ chốt công so với ngày cấu hình',
        facets: [/\bchot cong\b(?! no| viec)/, /thang|ky (?:nay|hien tai|truoc|tuong lai)|ngay cau hinh/],
        exclude: /chot cong no|nhac chot|phai (?:la )?nho hon|bao loi|thong bao loi|bang luong|da chot|mo chot|luong|hoan tat|trang thai|truoc thang|nghi phep|tien cong|bao cao|hop dong|quyen gi|\bai (?:duoc|co)/,
        given: 'Ca thử có mốc ngày 20. Dùng tài khoản có quyền phù hợp, chỉ đánh giá điều kiện thời gian.',
        settings: ['Thời gian cho phép nhắc chốt công của ca làm việc.'],
        steps: [
            'Kiểm tra kỳ cần chốt, ngày hiện tại và mốc cho phép trong cấu hình ca.',
            'Đối chiếu quyền thao tác và xác nhận mốc có để trống hay không.',
        ],
        missing: 'Cần biết ngày cho phép nhắc chốt công của ca và quyền thực tế để kết luận cho người thao tác.',
        experiments: [
            [
                'negative',
                'Trước mốc',
                'Kỳ hiện tại, ngày 19, mốc của ca là 20.',
                'Kiểm tra điều kiện chốt công của kỳ hiện tại trước mốc.',
                'Chưa đến ngày đã chọn nên không đạt điều kiện thời gian của ca.',
                'Điều kiện ngày được chấp nhận sớm hơn mốc 20.',
            ],
            [
                'boundary',
                'Đúng mốc',
                'Kỳ hiện tại, ngày 20, mốc của ca là 20.',
                'Kiểm tra điều kiện thời gian tại ngày đã chọn.',
                'Đúng ngày 20 thì không bị chặn bởi mốc này. Vẫn cần quyền phù hợp.',
                'Bị từ chối riêng vì chưa đến ngày dù đã đúng mốc 20.',
            ],
            [
                'edge',
                'Bỏ trống cấu hình',
                'Ca thứ hai không đặt ngày, xét kỳ hiện tại.',
                'Kiểm tra riêng điều kiện ngày khi cấu hình trống.',
                'Không bị chặn theo ngày trong tháng. Quyền vẫn áp dụng và kỳ tương lai vẫn bị chặn.',
                'Ngày chưa cấu hình lại làm kỳ hiện tại bị chặn theo ngày.',
                'vi-4761',
            ],
        ],
    },
    {
        source: 'vi-4848',
        entity: 'Thông báo kiểm tra tháng chốt công',
        operation: 'Xử lý lỗi tháng chốt công phải nhỏ hơn tháng hiện tại',
        facets: [/thang chot cong/, /nho hon thang hien tai/, /loi|bao|hien thong bao|canh bao/],
        exclude: /cong no|nhac chot|luong/,
        given: 'Đang xử lý đúng thông báo yêu cầu tháng chốt công nhỏ hơn tháng hiện tại. Không áp dụng cho mọi ca.',
        steps: [
            'Kiểm tra nguyên văn lỗi và tháng hiện tại.',
            'Chọn tháng chốt công trước tháng hiện tại rồi kiểm tra lại điều kiện tháng.',
        ],
        experiments: [
            [
                'boundary',
                'Bằng tháng hiện tại',
                'Giả sử tháng hiện tại là tháng 01/2026, chọn 01/2026.',
                'Đối chiếu hai kỳ với yêu cầu nhỏ hơn trong thông báo.',
                'Hai kỳ bằng nhau nên không đạt điều kiện tháng chốt công phải nhỏ hơn tháng hiện tại.',
                'Đánh giá hai kỳ bằng nhau là nhỏ hơn.',
            ],
            [
                'positive',
                'Kỳ liền trước',
                'Tháng hiện tại 01/2026, chọn 12/2025.',
                'Kiểm tra cả năm và tháng của kỳ được chọn.',
                '12/2025 trước 01/2026 nên đạt riêng ràng buộc trong thông báo. Chưa kết luận chốt thành công.',
                'Loại 12/2025 chỉ vì số tháng 12 lớn hơn 1.',
            ],
        ],
    },
    {
        source: 'vi-4064',
        entity: 'Hạn xử lý yêu cầu hỗ trợ',
        operation: 'Tính hạn SLA theo mức ưu tiên',
        kind: 'DATA_SOURCE',
        given: 'Lập phiếu chưa điền hạn xử lý. Mức ưu tiên đang dùng tự tính SLA theo ngày.',
        steps: [
            'Kiểm tra ngày giờ tạo và số ngày SLA của mức ưu tiên.',
            'Đối chiếu hạn, tính thứ Bảy, bỏ qua Chủ nhật và giữ giờ tạo.',
        ],
        experiments: [
            [
                'boundary',
                'Tính thứ Bảy',
                'Tạo thứ Sáu lúc 09 giờ, hạn SLA 1 ngày.',
                'Tạo phiếu thử, để trống hạn và xem hạn tự tính.',
                'Tính thứ Bảy nên hạn là thứ Bảy 09 giờ.',
                'Bỏ qua thứ Bảy hoặc đổi giờ tạo.',
            ],
            [
                'edge',
                'Bỏ Chủ nhật',
                'Tạo thứ Sáu lúc 10 giờ, SLA 2 ngày.',
                'Tạo phiếu thử và đối chiếu hạn sau cuối tuần.',
                'CRM bỏ qua Chủ nhật nhưng tính thứ Bảy và giữ giờ tạo. Hạn là thứ Hai 10 giờ, không phải ngày hoàn thành thực tế.',
                'Hạn là Chủ nhật hoặc khác 10 giờ thứ Hai.',
            ],
        ],
    },
    {
        source: 'vi-6354',
        entity: 'Mức lương tính theo công',
        operation: 'Kiểm tra lương theo từng hợp đồng',
        kind: 'DATA_SOURCE',
        given: 'Hợp đồng thử có P1, P2 và tỷ lệ hưởng, chưa quy đổi theo số công.',
        formulas: ['Mức dùng cho công = (P1 + P2) × tỷ lệ hưởng trên hợp đồng.'],
        steps: [
            'Kiểm tra P1 theo vị trí, P2 theo năng lực và tỷ lệ hưởng trên hợp đồng.',
            'Đối chiếu mức trước quy đổi công, tách P3 khỏi phép tính.',
        ],
        experiments: [
            [
                'positive',
                'Tỷ lệ hưởng',
                'P1 = 8 triệu, P2 = 4 triệu, hưởng 85%.',
                'Tính mức theo hợp đồng và so sánh trước khi quy đổi công.',
                'Mức dùng cho công là (P1 + P2) × tỷ lệ hưởng, tức 12 triệu × 85% = 10,2 triệu.',
                'Mức trước quy đổi khác 10,2 triệu.',
            ],
            [
                'edge',
                'P3 ghi riêng',
                'Giữ P1 + P2 = 12 triệu và tỷ lệ 85%, thêm P3 = 2 triệu.',
                'Kiểm tra lại mức dùng cho công sau khi thay P3.',
                'P3 được lưu riêng cho khoản hiệu quả. Mức trước quy đổi công vẫn là 10,2 triệu, chưa cộng P3.',
                'Mức tính công thay đổi do cộng P3.',
            ],
        ],
    },
    {
        source: 'vi-948',
        entity: 'Lượt đồng bộ đơn Haravan',
        operation: 'Đối soát số đơn đọc và xử lý thành công',
        kind: 'DATA_SOURCE',
        given: 'Lọc một lượt đồng bộ thủ công, biết kết quả xử lý từng đơn mẫu.',
        steps: [
            'Kiểm tra tổng số đơn được đọc và nhóm đơn xử lý thành công.',
            'Đối chiếu số tạo mới, cập nhật, bỏ qua và lỗi trong cùng lượt.',
        ],
        experiments: [
            [
                'positive',
                'Tạo mới và cập nhật',
                'Đọc 3 đơn, tạo 1 và cập nhật thành công 2 đơn có sẵn.',
                'Xem kết quả đồng bộ, kiểm tra số thành công và số tạo mới.',
                'Tổng số là lượng đơn được đọc, bằng 3. Thành công gồm cả đơn tạo mới và đơn đã có được cập nhật, bằng 3. Chỉ 1 đơn mới.',
                'Báo 3 đơn mới hoặc chỉ tính 1 đơn thành công.',
            ],
            [
                'edge',
                'Không có đơn mới',
                'Đọc 2 đơn đã có và cập nhật thành công cả 2.',
                'Đối chiếu danh sách đơn theo mã trước và sau lượt đồng bộ.',
                'Có 2 đơn thành công và 0 đơn tạo mới. Không dùng số thành công làm số đơn mới.',
                'Tính 2 đơn cập nhật thành 2 đơn mới.',
            ],
        ],
    },
    {
        source: 'vi-1351',
        entity: 'Danh sách người nhận ZNS',
        operation: 'Đếm hồ sơ dự kiến gửi ZNS',
        kind: 'DATA_SOURCE',
        given: 'Chọn cùng lúc danh sách trực tiếp và một nhóm khách hàng, chỉ xem bước đếm trước xác nhận.',
        steps: [
            'Kiểm tra các hồ sơ xuất hiện trong từng nguồn người nhận.',
            'Đối chiếu kết quả đếm sau khi hợp nhất và loại trùng theo hồ sơ khách hàng.',
        ],
        experiments: [
            [
                'edge',
                'Giao nhau một phần',
                'Chọn trực tiếp A và B, nhóm gồm A và C.',
                'Mở bước đếm trước khi xác nhận gửi và kiểm tra tổng.',
                'Hợp nhất các nguồn và loại trùng theo hồ sơ khách hàng, kết quả đếm là 3 hồ sơ khác nhau.',
                'A bị tính hai lần, tổng thành 4.',
            ],
            [
                'boundary',
                'Trùng hoàn toàn',
                'Chọn A trực tiếp và một nhóm chỉ chứa A.',
                'Kiểm tra số dự kiến gửi, dừng trước bước gửi thật.',
                'Có 1 hồ sơ sau loại trùng. Đây không phải số tin cuối cùng đã gửi thành công.',
                'Báo 2 hồ sơ hoặc coi số dự kiến là số đã gửi.',
            ],
        ],
    },
    {
        source: 'vi-515',
        entity: 'Phiếu khen thưởng',
        operation: 'Đối chiếu bước duyệt cuối',
        kind: 'STATE_TRANSITION',
        given: 'Phiếu khen thưởng đang chờ duyệt theo quy trình nhiều bước. Ngày chi hoặc kỳ lương hợp lệ.',
        steps: [
            'Kiểm tra bước hiện tại trong quy trình và ngày chi hoặc kỳ lương.',
            'Đối chiếu trạng thái toàn phiếu sau mỗi lần duyệt.',
        ],
        experiments: [
            [
                'negative',
                'Bước trung gian',
                'Phiếu KT-01 ở bước 2 trong 3 bước.',
                'Duyệt bước 2 rồi xem trạng thái phiếu.',
                'Duyệt bước chưa phải bước cuối không tự chuyển cả phiếu sang đã duyệt.',
                'Phiếu chuyển sang đã duyệt ngay ở bước 2.',
            ],
            [
                'positive',
                'Xác nhận cuối',
                'Phiếu KT-02 đã qua 2 bước và ngày chi được kiểm tra hợp lệ.',
                'Xác nhận bước thứ 3 là bước cuối, mở lại trạng thái phiếu.',
                'Lần xác nhận cuối đưa phiếu sang đã duyệt sau khi ngày chi hoặc kỳ lương được kiểm tra hợp lệ.',
                'Đã xác nhận cuối thành công nhưng phiếu vẫn ở chờ duyệt.',
            ],
        ],
    },
    {
        source: 'vi-5562',
        entity: 'Ánh xạ tab Google Sheets V2',
        operation: 'Kiểm tra ánh xạ độc lập của mỗi tab',
        given: 'Dùng tệp thử mà kết nối Google Sheets V2 đã đọc được tiêu đề. Tab A đã có ánh xạ.',
        steps: [
            'Chọn tab mới và kiểm tra tên cột ở dòng tiêu đề của chính tab đó.',
            'Đối chiếu hai bảng ánh xạ, kiểm tra riêng cột cần đồng bộ ở từng tab.',
        ],
        experiments: [
            [
                'positive',
                'Khác tiêu đề',
                'Tab A có cột Tên, tab B có cột Họ tên.',
                'Thêm tab B và xem danh sách cột sau khi nạp xong.',
                'Mỗi tab có một bảng ánh xạ riêng và nạp tiêu đề của chính tab đó. Tab B hiển thị Họ tên.',
                'Danh sách cột tab B lấy Tên của A.',
            ],
            [
                'negative',
                'Trùng tên cột',
                'Tab C mới có cùng tiêu đề Tên như tab A.',
                'Chọn thêm tab C và kiểm tra ánh xạ trước khi tự gán.',
                'Hệ thống không tự sao chép ánh xạ của tab cũ sang C.',
                'Tab C tự nhận ánh xạ của A chỉ vì trùng tiêu đề.',
            ],
        ],
    },
];
function build(p) {
    const ids = [p.source, ...(p.supporting ?? [])];
    if (!projectionsCurrent(ids))
        return;
    const examples = p.experiments.map(([type, title, input, action, expected, fail, source]) => ({
        type,
        title,
        given: p.given,
        input,
        action,
        expected,
        fail,
        source: source ?? p.source,
    }));
    const profile = {
        kind: p.kind ?? 'DOCUMENT',
        steps: p.steps,
        examples,
        data: examples[0]?.input,
        settings: p.settings,
        formulas: p.formulas,
        message: p.message,
        supporting: p.supporting?.map((id) => ({ id, statement: qaById(id).answerVi })),
        risks: p.risk ? [p.risk] : undefined,
        postconditions: examples.map((e) => e.expected),
        links: p.related?.map((target) => ({ target, source: p.source, relation: 'REFERENCES' })),
        columns: p.compare
            ? examples.map((e) => ({
                label: e.title,
                sources: [e.source],
                values: { [p.compare[0]]: e.input, [p.compare[1]]: e.expected },
            }))
            : undefined,
    };
    return documentHit(p.source, {
        profile,
        scope: p.entity,
        operation: p.operation,
        steps: p.steps,
        required: p.required,
        related: p.related ?? [],
        status: p.missing ? 'PARTIAL_ANSWER' : 'ANSWER_FOUND',
        missing: p.missing ? [p.missing] : [],
    });
}
// Broad retrieval stays with the normal search path. These signatures require a
// unique operation, matching qualifiers and the absence of conflicting channels.
export function operationalEvidence(text) {
    const q = canon(text), scope = requestScope(text);
    if (externalPurpose(text) ||
        scope.version.length ||
        scope.platform.length ||
        scope.screen.length ||
        scope.integration.length ||
        /\b(?:ngoai tru|tru khi|khong phai|mau cu|thu hoi|xuat excel|xuat file|import|webhook|hang loat|phan quyen|sms|email|xoa hang loat|ghi de du lieu|hoa don|chuyen quy|xuat kho|nhap kho|phieu thu|phieu chi|hoan tien|tru luong|roi (?:xoa|tao|gui|duyet|sua|xuat|nhap)|dong bo|ngoai gio|dien thoai|da huy|tu choi|chua duyet)\b/.test(q))
        return;
    const matches = procedures.filter((p) => p.facets?.every((re) => re.test(q)) && !p.exclude?.test(q));
    if (matches.length !== 1)
        return;
    const matched = matches[0];
    const hit = build(matched);
    // A general month question may refer to a validation message or to the shift.
    // Keep the message scoped to its observed error, never use it as the default cutoff.
    if (hit?.review?.profile &&
        matched.source === 'vi-4760' &&
        !/cau hinh|moc ngay|thiet lap|ca lam|theo ca|cai dat/.test(q) &&
        projectionsCurrent(['vi-4848'])) {
        hit.review.profile.supporting?.push({
            id: 'vi-4848',
            statement: 'Nếu gặp đúng thông báo “Tháng chốt công phải là nhỏ hơn tháng hiện tại”, chọn kỳ trước. Không suy rộng thông báo này cho mọi ca.',
        });
        hit.review.missing.push('Cần phân biệt mốc của ca với thông báo kiểm tra tháng đang xuất hiện trên màn hình.');
    }
    return hit;
}
// Exact catalog entries and paraphrases use the same experiments, but no
// experiment can promote a retrieval decision or replace an existing projection.
export function operationalReview(hit) {
    if (hit?.type !== 'qa_bank' ||
        hit.review?.profile?.examples?.length ||
        hit.summaryVi !== qaById(hit.referenceId)?.answerVi)
        return hit?.review;
    const item = procedures.find((p) => p.source === hit.referenceId);
    if (!item || item.missing)
        return hit.review;
    const review = build(item)?.review;
    if (!review?.profile)
        return hit.review;
    if (!hit.review)
        return review;
    return {
        ...hit.review,
        steps: review.steps,
        operation: review.operation,
        scope: review.scope,
        profile: {
            ...hit.review.profile,
            ...review.profile,
            risks: review.profile?.risks ?? hit.review.profile?.risks,
        },
    };
}
