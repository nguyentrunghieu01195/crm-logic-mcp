import { projectionsCurrent } from './projection-ledger.js';
import { getManifest, getPlaybookSections } from './loader.js';
export const revision = {
    be: 'b298a6c85a4b3e0056becd1843c88a906c1381dd',
    fe: '3196ce8251f401108d1cba465e9aaf396d9abb1d',
    date: '2026-12-25',
};
/** Public projections only. See the offline audit for source anchors. */
export function reviewedRule(q) {
    const manifest = getManifest();
    const current = manifest?.be?.commitSha === revision.be && manifest?.fe?.commitSha === revision.fe;
    function hit(id, titleVi, categoryVi, summaryVi, data) {
        const review = {
            status: 'ANSWER_FOUND',
            permissions: [],
            missing: [],
            blockers: [],
            steps: [],
            related: [],
            scope: categoryVi,
            ...data,
            verified: current,
        };
        if (!current) {
            review.status = 'PARTIAL_ANSWER';
            review.missing = [...review.missing, 'Cần đối chiếu lại quy tắc với phiên bản hiện tại.'];
        }
        return {
            type: 'quy_tac_nghiep_vu',
            referenceId: id,
            titleVi,
            categoryVi,
            summaryVi,
            review,
            score: 950,
        };
    }
    if (/\b(?:khach hang|ho so khach)\b/.test(q) &&
        /\b(?:nut|cho nao|o dau|vi tri)\b/.test(q) &&
        /\bsua\b/.test(q) &&
        !/truong|nguon|xoa|mobile|lien he|api/.test(q)) {
        return hit('account.edit.web', 'Sửa hồ sơ khách hàng trên web', 'Khách hàng', 'Ở trang chi tiết hoặc khung xem nhanh của khách hàng trên web, biểu tượng Sửa chỉ hiện khi tài khoản được phép chỉnh sửa hồ sơ đang mở.', {
            scope: 'Hồ sơ khách hàng trên web',
            permissions: ['Được sửa hồ sơ khách hàng đang mở.'],
            steps: [
                'Mở danh sách Khách hàng rồi chọn đúng hồ sơ.',
                'Trong chi tiết hoặc xem nhanh, rê chuột lên biểu tượng để tìm nhãn Sửa.',
                'Chọn Sửa để mở biểu mẫu. Nếu không thấy biểu tượng, kiểm tra quyền sửa trên chính hồ sơ này.',
            ],
        });
    }
    if (/\b(?:tao|them)(?: moi)? khach hang\b/.test(q) &&
        !/\b(?:lien he|api|trung|tich hop|nhap|excel|quyen|don|dong bo|automation|mau|chien dich|google|sheets|nguon|quy trinh|tu dong|qua|cau hinh)\b/.test(q)) {
        const validation = [
            'Mã khách hàng được chỉ định đã tồn tại.',
            'Giới tính nằm ngoài danh sách được hỗ trợ.',
            'Loại người giới thiệu khác người dùng và khách hàng.',
            'Có mã tham chiếu người giới thiệu nhưng thiếu loại người giới thiệu.',
            'Có định danh người dùng mạng xã hội nhưng thiếu tên mạng xã hội.',
        ];
        return hit('account.create.validation', 'Kiểm tra khi tạo khách hàng', 'Khách hàng', 'Khi tạo khách hàng, hệ thống kiểm tra mã trùng và tính hợp lệ của thông tin được gửi. Các trường hợp bị từ chối gồm ' +
            validation.join(' '), {
            scope: 'Khách hàng',
            operation: 'Tạo khách hàng',
            blockers: validation,
            validation,
            steps: [
                'Gửi thông tin tạo khách hàng trên môi trường thử.',
                'Kiểm tra lỗi dữ liệu và xác nhận chưa phát sinh hồ sơ mới.',
            ],
        });
    }
    if (/\b(?:api|webhook|sdk|excel|import|export|in an|in mau|dieu khien|du bao|tu vi|chan doan|v[1-57-9])\b/.test(q))
        return;
    if (/\bphieu chuyen kho\b/.test(q) &&
        /\b(?:vong doi|trang thai|tu choi|duyet xuat|duyet nhap|cho nhap|cho xuat)\b/.test(q) &&
        !/\b(?:quyen|cau hinh|sua|xoa|nhap tep|ke toan|tra hang|dong bo)\b/.test(q)) {
        return hit('inventory.transfer.lifecycle', 'Trạng thái phiếu chuyển kho', 'Kho', 'Phiếu chuyển kho chờ duyệt xuất tại kho xuất. Sau khi xuất, phiếu chờ nhập tại kho nhận. Duyệt bước nhập cuối cùng mới hoàn thành. Không thể duyệt hoặc từ chối tiếp phiếu đã hoàn thành hay đã hủy.', {
            blockers: ['Phiếu đã hoàn thành hoặc đã hủy.'],
            steps: ['Kiểm tra trạng thái và kho đang xử lý.', 'Kiểm tra quyền duyệt ở bước tương ứng.'],
            scope: 'Duyệt và từ chối phiếu chuyển kho',
        });
    }
    if (/\bton quy (?:hien tai|bay gio)\b/.test(q) &&
        /\b(?:tinh|cong thuc|cach cong tru)\b/.test(q) &&
        !/\b(?:theo ky|cuoi ky|bao cao|kiem ke|sai lech|khong khop|quyen)\b/.test(q)) {
        return hit('fund.current.balance', 'Cách tính lại tồn quỹ hiện tại', 'Quỹ tiền', 'Tồn quỹ hiện tại bằng số dư đầu kỳ cộng phiếu thu hoàn thành, trừ phiếu chi hoàn thành, cộng chuyển đến và trừ chuyển đi đã duyệt hợp lệ. Nếu chưa khai báo ngày chốt thì phần số dư đầu kỳ bằng 0. Khi có mốc chốt, chỉ tính chứng từ có ngày giờ lớn hơn mốc chốt. Khi cập nhật riêng từng phiếu, kiểm tra theo ngày lịch có thể khác với tính lại toàn bộ.', {
            steps: [
                'Xác định quỹ, mốc chốt và số dư đầu kỳ.',
                'Đối chiếu trạng thái, ngày giờ và chiều của từng chứng từ.',
            ],
            scope: 'Tính lại số tồn hiện tại của một quỹ',
        });
    }
    if (/\bkhach (?:hang )?(?:khong (?:lay|nhan)|tu choi nhan)\b/.test(q) &&
        /\bxuat kho\b/.test(q) &&
        !/\bhuy\b/.test(q)) {
        return hit('order.delivery.refused', 'Khách từ chối nhận sau khi xuất kho', 'Đơn hàng', 'Đối chiếu lượng xuất kho và lượng hàng thực nhận lại. Không tự hủy đơn hoặc hoàn tiền chỉ vì khách từ chối nhận.', {
            status: 'NEED_CLARIFICATION',
            missing: ['Bạn cần hủy đơn bán hay ghi nhận hàng trả lại?'],
            related: ['Kho', 'Quỹ tiền'],
        });
    }
    if (/\bngay sinh\b/.test(q) &&
        /\bkhach hang\b/.test(q) &&
        /\b(?:luu|ghi nhan|nhap)\b/.test(q) &&
        !/\b(?:dong bo|tich hop|lien he|truong tuy chinh|tu dong|chi tiet|dinh dang|quyen|chan|bao loi)\b/.test(q)) {
        return hit('account.birthday', 'Ngày sinh khách hàng', 'Khách hàng', 'Có thể lưu ngày sinh trên hồ sơ khách hàng. Chỉ nhập khi được phép và kiểm tra quyền xem thông tin cá nhân. Chưa xác minh quyền của tài khoản hiện tại.', { steps: ['Kiểm tra trường ngày sinh trên hồ sơ khách hàng và phạm vi được phép chỉnh sửa.'] });
    }
    if (/\b(?:sua|cap nhat|chinh sua)\b/.test(q) &&
        /\bdon (?:hang )?(?:mua|ban)\b/.test(q) &&
        /\b(?:tat|vo hieu hoa) (?:phan he |module )?kho\b/.test(q)) {
        const rule = hit('order.edit.disabled-warehouse', 'Sửa đơn khi tắt phân hệ kho', 'Đơn hàng', 'Ở phiên bản đã cập nhật, khi sửa đơn bán hoặc đơn mua, nếu phân hệ kho đang tắt thì giá trị kho gửi lại bị bỏ qua và kho cũ được giữ nguyên. Phiên bản trước có thể báo lỗi. Quy tắc này chỉ áp dụng cho sửa đơn.', { status: 'PARTIAL_ANSWER', missing: ['Cần đối chiếu phiên bản đang chạy và trạng thái phân hệ kho.'] });
        rule.review.verified = false;
        return rule;
    }
    if (/\b(?:truong (?:tuy chinh|tu dinh nghia|mo rong)|custom fields?)\b/.test(q) &&
        /\b(?:luu|ghi nhan|ghi lai|nhap|them|quan ly|chua|khai bao)\b/.test(q) &&
        !/\b(?:lien he|ngay|gio|trung|bat buoc|dinh dang|tich hop|cai dat he thong|bieu mau|ket noi|cap nhat|an khi|xoa|ecount|autofly|trong file|phan quyen|loc|tim kiem|dong bo|san pham|don hang|hop dong|cong viec|bao gia|nha cung cap)\b/.test(q)) {
        const account = /\b(?:khach hang|ho so khach|kh|khach muon|khach can|ho so cua khach)\b/.test(q);
        const bounded = /\b(?:chi (?:cho )?chon|lua chon co dinh|gioi han (?:cac )?gia tri|chon (?:mot|1) trong|danh sach co san|danh sach lua chon)\b/.test(q);
        const choice = bounded && account && !/\b(?:nhom mau|benh|y te|ton giao|nhay cam|cccd|mat khau)\b/.test(q);
        return hit('field.account.values', 'Kiểu dữ liệu của trường tùy chỉnh khách hàng', 'Khách hàng', (choice
            ? 'Nên dùng danh sách lựa chọn. Khai báo từng giá trị cho phép trong danh sách, tránh nhập văn bản tự do. '
            : '') +
            'Với hồ sơ khách hàng, có thể thiết lập trường tùy chỉnh dạng văn bản hoặc danh sách lựa chọn. Dùng danh sách nếu cần giới hạn các giá trị nhập. Khả năng cấu hình trường chưa xác nhận quyền lưu từng loại dữ liệu.', {
            status: choice ? 'ANSWER_FOUND' : account ? 'PARTIAL_ANSWER' : 'NEED_CLARIFICATION',
            missing: choice
                ? []
                : account
                    ? ['Cần xác minh quyền và quy định lưu dữ liệu cụ thể.']
                    : ['Bạn muốn thêm trường trên hồ sơ khách hàng hay đối tượng nào khác?'],
            steps: [
                'Chọn đúng phân hệ trong cấu hình trường tùy chỉnh.',
                'Kiểm tra loại trường và quyền truy cập trước khi nhập dữ liệu.',
            ],
            scope: 'Giao diện cấu hình trường khách hàng',
        });
    }
    if (!/\b(?:tich hop|dong bo|api|excel|kpi|phan quyen)\b/.test(q)) {
        const debt = /^(?:(?:huong dan|tinh nang|cach|demo|tong quan|quan ly) )*(?:cong no)(?: khach hang| phai thu| phai tra)?$/.test(q);
        const ai = /\bauto ?fly\b/.test(q) &&
            /\b(?:dieu kien|kich hoat|khi nao chay)\b/.test(q) &&
            q.split(' ').length <= 10;
        if (debt || ai) {
            const doc = getPlaybookSections().find((s) => s.id === (debt ? 'bao-cao-cong-no-doanh-thu-theo-khach-2' : 'huong-dan-cham-soc-va-autofly-3'));
            if (doc) {
                const guide = hit(doc.id, doc.playbookTitleVi, debt ? 'Công nợ' : 'AutoFly', doc.contentVi, ai
                    ? {
                        status: 'NEED_CLARIFICATION',
                        missing: [
                            'Bạn cần điều kiện chạy mẫu AutoFly trên hồ sơ hay sự kiện kích hoạt quy trình Marketing Automation?',
                        ],
                    }
                    : {
                        operation: 'Đối chiếu công nợ theo khách',
                        profile: {
                            kind: 'DATA_SOURCE',
                            data: 'KH-01 có chứng từ tháng 6. Ngày cần đối chiếu 30/6.',
                            steps: [
                                'Mở Tài chính → Công nợ, chọn ngày 30/6 và tìm KH-01.',
                                'Mở chi tiết công nợ của KH-01, đối chiếu từng chứng từ phát sinh trong tháng 6.',
                            ],
                            postconditions: [
                                'Đối chiếu số dư lưu tại mốc ngày chọn với chi tiết phát sinh. Ngày tuổi công nợ không quay về 30/6.',
                            ],
                        },
                    });
                return { ...guide, type: 'playbook', review: { ...guide.review, verified: false } };
            }
        }
    }
    if (/\bkiotviet\b/.test(q) &&
        !/\bsalon\b/.test(q) &&
        /\b(?:tra hang|hang tra|hoan hang|nhap tra)\b/.test(q)) {
        return hit('kiot.invoice.returns', 'KiotViet bán lẻ – phân biệt trả hàng và hủy hóa đơn', 'Tích hợp KiotViet', 'Trong luồng nhận hóa đơn KiotViet bán lẻ, hóa đơn hủy dẫn tới tìm đơn theo mã và thử hủy đơn nếu đủ điều kiện. Chưa thấy bước tự tạo phiếu nhập trả trong luồng này. Với hàng thực nhận lại, đối chiếu số lượng, mã đơn và phiếu nhập trả riêng.', {
            status: 'PARTIAL_ANSWER',
            missing: ['Cần xác minh luồng nhận chứng từ trả hàng riêng và phiên bản kết nối.'],
            steps: [
                'Đối chiếu loại chứng từ KiotViet và mã đơn theo chi nhánh.',
                'Kiểm tra trạng thái hủy trên đơn đồng bộ.',
                'Nếu thực nhận hàng trả, so sánh lượng trả với phiếu nhập trả trên Getfly.',
            ],
            related: ['Đơn hàng bán', 'Kho'],
            scope: 'Tiếp nhận hóa đơn bán lẻ, không bao gồm Salon',
        });
    }
    if (/\b(?:kiotviet|shopee|lazada|pos|google|tu dong hoa|nhac|automation|autofly|thong bao|misa|hoa don|van don|bao gia|don nghi|don tu|don xin|don vi|don hang tra|phieu (?:xuat|nhap) kho co huy)\b/.test(q))
        return;
    // A reporting request can follow its topic. A linked order identifies the
    // payment period here, unless the user actually asks to cancel that order.
    const funds = [...q.matchAll(/\bphieu (thu|chi)\b/g)];
    const subject = funds.length === 1 &&
        /\bphieu (?:thu|chi)\b.*\bbao huy\b/.test(q) &&
        !/\bbao huy (?:duoc )?(?:don|phieu)|\bhuy (?:duoc )?don\b/.test(q)
        ? funds[0]
        : undefined;
    const voucher = q.match(/\bhuy (?:duoc |bo |mot )?phieu (thu|chi|nhap kho|xuat kho)\b/) ?? subject;
    if (voucher &&
        !/\b(?:va|hoac) (?:huy )?phieu\b|\b(?:huy don|chuyen kho|kiotviet|tra hang|bao cao|ke toan|doi soat)\b/.test(q)) {
        const cash = voucher[1] === 'thu' || voucher[1] === 'chi';
        const label = {
            thu: 'phiếu thu',
            chi: 'phiếu chi',
            'xuat kho': 'phiếu xuất kho',
            'nhap kho': 'phiếu nhập kho',
        }[voucher[1]];
        const steps = ['Kiểm tra người lập, quyền thao tác và trạng thái của ' + label + '.'];
        if (cash) {
            const receipt = voucher[1] === 'thu';
            const period = receipt && /\bky thanh toan\b/.test(q);
            const blockers = [
                'Người đề nghị không phải người lập phiếu.',
                'Phiếu chưa ở trạng thái Hoàn thành khi đề nghị báo hủy.',
            ];
            if (receipt)
                blockers.push('Phiếu thu gắn kỳ thanh toán của đơn bán.');
            steps.push('Phân biệt bước đề nghị với bước xác nhận báo hủy.');
            if (receipt)
                steps.push('Đối chiếu kỳ thanh toán gắn với phiếu.');
            return hit(receipt ? 'fund.receipt.request' : 'fund.payment.request', 'Đề nghị hủy ' + label, 'Quỹ tiền', 'Để đề nghị hủy ' +
                label +
                ' đã hoàn thành, người gửi phải là người lập phiếu. ' +
                (receipt
                    ? 'Phiếu thu đang gắn kỳ thanh toán của đơn bán bị chặn báo hủy kể cả khi đúng người lập. '
                    : '') +
                'Xác nhận báo hủy là bước riêng. Kiểm tra trạng thái của phiếu, không lấy trạng thái đơn làm căn cứ duy nhất.', {
                steps,
                blockers,
                permissions: ['Người lập phiếu ở bước đề nghị.'],
                scope: 'Đề nghị báo hủy ' + label + ' đã hoàn thành',
                status: period ? 'ANSWER_FOUND' : 'PARTIAL_ANSWER',
                missing: period ? [] : ['Cần biết trạng thái phiếu và bước hủy đang thực hiện.'],
            });
        }
        steps.push('Kiểm tra Lý do hủy và trạng thái gửi yêu cầu trước khi xác nhận.');
        return hit(voucher[1] === 'nhap kho' ? 'stock.in.request' : 'stock.out.request', 'Yêu cầu hủy ' + label, 'Kho', 'Khi yêu cầu hủy ' +
            label +
            ', kiểm tra phạm vi xem, quyền gửi yêu cầu và nội dung Lý do hủy. Chỉ có thể duyệt hoặc từ chối khi phiếu ở trạng thái yêu cầu hủy. Không suy ra đơn liên kết cũng đã hủy.', {
            steps,
            scope: 'Yêu cầu và xử lý yêu cầu hủy ' + label,
            status: 'PARTIAL_ANSWER',
            permissions: ['Quyền gửi yêu cầu hủy ' + label + '.'],
            missing: ['Cần biết trạng thái phiếu và thông báo khi thao tác.'],
        });
    }
    // A linked order is not the object when the verb governs a voucher,
    // return, shipment or a payment. Keep these in their own catalogs.
    if (/\bhuy (?:duoc |bo )?(?:phieu|khoan|dot|ky|lich|lenh|yeu cau|giao dich|hoa don|van don|thanh toan)\b/.test(q))
        return;
    if (/\bdon\b/.test(q) &&
        /\b(?:thu coc|nhan coc|da thu tien)\b/.test(q) &&
        /\b(?:khong lay|khong nhan|tu choi)\b/.test(q) &&
        !/\bhuy\b/.test(q))
        return hit('order.reconcile', 'Đối soát đơn và khoản đã thu', 'Đơn hàng', 'Đối chiếu khoản cọc đã thu với phiếu thu và trạng thái đơn. Chưa đủ dữ kiện để kết luận hủy đơn hay hoàn tiền.', {
            status: 'NEED_CLARIFICATION',
            missing: ['Đơn đã xuất kho chưa và khách muốn hủy hay trả hàng?'],
            related: ['Quỹ tiền', 'Kho'],
        });
    const order = /\b(?:don (?:hang|ban|mua)|huy don|(?:sales?|purchase) order)\b/.test(q);
    const cancel = /\b(?:huy (?:duoc |bo )?don|huy (?:duoc|khong|the nao|nhu the nao)|cancel|(?:co |bi |muon |duoc |khong |thi |de )huy(?: duoc| khong| lai|$))\b/.test(q);
    const unspecified = !cancel &&
        /\b(?:da xuat kho|da nhap kho)\b/.test(q) &&
        /\b(?:thu|thanh toan) mot phan\b/.test(q) &&
        /\b(?:xu ly|lam sao)\b/.test(q);
    if (order && unspecified)
        return hit('order.reconcile', 'Đối chiếu trạng thái đơn và thanh toán', 'Đơn hàng', 'Đối chiếu lượng hàng thực tế với phiếu kho đã duyệt và số tiền đã thu với chứng từ thanh toán. Chưa xác định thao tác tiếp theo.', {
            status: 'NEED_CLARIFICATION',
            missing: ['Bạn muốn hủy đơn, nhận hàng trả hay thu tiếp phần còn lại?'],
            related: ['Kho', 'Thanh toán'],
        });
    if (!order ||
        !cancel ||
        /\b(?:huy (?:phieu|thanh toan)|huy lich|lich cham soc|khoi phuc|xoa don|khong phai huy)\b/.test(q))
        return;
    const purchase = /\b(?:don (?:hang )?mua|purchase order|da nhap kho)\b/.test(q);
    const sale = /\b(?:don (?:hang )?ban|sales? order|xuat kho|phieu thu|da thu)\b/.test(q);
    if (sale && purchase)
        return;
    const entity = purchase ? 'đơn hàng mua' : 'đơn hàng bán';
    const permission = 'Kiểm tra phạm vi xem và quyền hủy ' + entity + '.';
    const blockers = [
        'Đơn không còn hiệu lực, đã hủy, đã hoàn thành hoặc đang giao hàng.',
        purchase
            ? 'Có dòng nhập kho một phần.'
            : 'Đã xuất kho một phần hoặc đã xuất hết nhưng chưa hoàn trả hàng theo điều kiện kho.',
    ];
    const steps = [
        permission,
        'Đối chiếu trạng thái đơn và số lượng từng dòng trên phiếu kho đã duyệt.',
        'Đối chiếu chứng từ hoàn trả trước khi thử hủy. Nếu vẫn bị chặn, cung cấp trạng thái và thông báo lỗi đã ẩn thông tin cá nhân.',
    ];
    const missing = [];
    let status = 'ANSWER_FOUND';
    if (!sale && !purchase) {
        status = 'NEED_CLARIFICATION';
        missing.push('Bạn đang hỏi đơn bán hay đơn mua?');
    }
    if (/\b(?:bao cao|kpi|thue|diem|hoa hong|loi nhuan|hach toan|tu dong|rui ro|nguon xu ly|giao van|thu mot phan|thanh toan mot phan)\b/.test(q)) {
        if (status === 'ANSWER_FOUND')
            status = 'PARTIAL_ANSWER';
        missing.push('Cần đối chiếu chứng từ liên kết và phạm vi tác động được hỏi. Không suy ra bút toán, hoàn tiền hay số liệu báo cáo từ trạng thái hủy.');
    }
    if (!purchase && /\b(?:khong huy duoc|khong the huy|vi sao|tai sao)\b/.test(q)) {
        steps.push('Nếu chưa rõ nguyên nhân, đối chiếu từng điều kiện trên với lỗi thực tế. Không mặc định do thiếu tồn kho.');
    }
    if (purchase &&
        /\b(?:nhap (?:kho )?(?:het|du|toan bo)|da nhap kho(?! (?:mot phan|mot nua|chua du)))\b/.test(q)) {
        status = 'CONFLICTING_EVIDENCE';
        missing.push('Mô tả nhập đủ chưa trả và điều kiện kiểm tra từng dòng chưa thống nhất. Cần xác minh số lượng thực nhập và trả.');
    }
    const scope = !sale && !purchase ? 'Đơn bán và đơn mua' : entity;
    const unissued = sale && /(?:chua xuat|chua co phieu xuat)/.test(q);
    if (unissued) {
        blockers.pop();
        steps.splice(1, 2, 'Kiểm tra đơn đang chọn còn hiệu lực và không ở trạng thái chặn hủy.', 'Sau khi thao tác, kiểm tra trạng thái Đã hủy. Nếu bị chặn, ghi nhận trạng thái và thông báo lỗi.');
    }
    const saleState = !sale
        ? ''
        : /\b(?:chua xuat|chua co phieu xuat)\b/.test(q)
            ? 'Chưa xuất kho thì chưa có điều kiện chặn do đã xuất. Vẫn phải kiểm tra quyền và trạng thái đơn.'
            : /\b(?:hoan tra|tra lai|tra hang) (?:mot phan|het|toan bo)\b/.test(q)
                ? 'Cần kiểm tra từng dòng xuất và hoàn trả. Không suy ra được quyền hủy chỉ từ tổng số hàng trả.'
                : /\bxuat (?:kho )?(?:mot phan|mot nua)\b/.test(q)
                    ? 'Đơn đã xuất kho một phần bị chặn hủy.'
                    : '';
    const summary = [
        saleState,
        !sale && !purchase
            ? 'Cần phân biệt đơn bán và đơn mua để kiểm tra kho.'
            : 'Kiểm tra điều kiện hủy ' + entity + ' trước khi xử lý chứng từ liên quan.',
        'Đơn phải còn hiệu lực, trong phạm vi xem và có quyền hủy. Đã hủy, đã hoàn thành hoặc đang giao hàng đều bị chặn hủy.',
        purchase
            ? 'Kiểm tra số lượng nhập và trả theo từng dòng. Nhập một phần là điều kiện chặn.'
            : unissued
                ? ''
                : sale
                    ? 'Đã xuất kho một phần hoặc xuất hết nhưng chưa hoàn trả thì bị chặn hủy. Kiểm tra phiếu nhập hoàn trả và lượng thực tế từng dòng.'
                    : 'Đối chiếu xuất kho ở đơn bán và nhập kho ở đơn mua.',
        sale
            ? 'Sau khi hủy thành công, hệ thống xử lý lại công nợ nếu có khách hàng, lấy được công nợ hợp lệ và trạng thái trước đó khác Chờ duyệt. Không mặc định phiếu thu đã được hoàn.'
            : '',
        /\b(?:thu|thanh toan)\b/.test(q)
            ? (/\b(?:thu|thanh toan) mot phan\b/.test(q) ? 'Việc thu một phần' : 'Thông tin thu tiền') +
                ' chưa đủ kết luận. Đối chiếu phiếu thu, trạng thái đơn và chứng từ liên quan.'
            : '',
    ]
        .filter(Boolean)
        .join(' ');
    return hit('order.cancel.' + (purchase ? 'purchase' : sale ? 'sale' : 'shared'), 'Hủy ' + scope + ' – điều kiện và đối chiếu chứng từ', 'Đơn hàng', summary, {
        scope,
        status,
        missing,
        permissions: [!sale && !purchase ? 'Kiểm tra quyền hủy đúng loại đơn.' : permission],
        blockers: !sale && !purchase ? blockers.slice(0, 1) : blockers,
        steps: !sale && !purchase ? steps.slice(1) : steps,
        profile: {
            kind: 'STATE_TRANSITION',
            postconditions: ['Nếu hủy thành công, trạng thái sau thao tác là Đã hủy.'],
            supporting: sale && projectionsCurrent(['vi-10081'])
                ? [
                    {
                        id: 'vi-10081',
                        statement: 'Đơn bán Chờ duyệt hoặc Đã duyệt, chưa xuất kho, đủ quyền và thỏa các điều kiện khác có thể hủy.',
                    },
                ]
                : [],
            effects: sale
                ? ['Xử lý lại công nợ nếu có khách, lấy được công nợ hợp lệ và trạng thái trước hủy khác Chờ duyệt.']
                : [],
            risks: sale
                ? ['Cần đối soát tồn kho, công nợ, phiếu thu và báo cáo. Xác minh việc hoàn tiền riêng.']
                : undefined,
            controls: sale
                ? ['Đối soát khoản đã thu, phiếu thu, quyền phê duyệt và lịch sử thay đổi trước khi chốt báo cáo.']
                : undefined,
            links: sale
                ? [
                    {
                        relation: 'AFFECTS',
                        target: 'Công nợ',
                        source: 'order.cancel.sale',
                        condition: 'Hủy thành công, có khách, công nợ hợp lệ, đơn trước đó khác Chờ duyệt.',
                    },
                ]
                : [],
        },
        target: 'Đã hủy',
        related: sale ? ['Kho', 'Công nợ', 'Quỹ tiền'] : ['Kho'],
    });
}
