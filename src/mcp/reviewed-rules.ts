import { getManifest, getPlaybookSections } from './loader.js';
import type { SearchHitVi } from './search.js';
import type { AnswerStatus } from './answer-status.js';

export interface RuleReview {
  status: AnswerStatus;
  missing: string[];
  permissions: string[];
  blockers: string[];
  steps: string[];
  related: string[];
  target?: string;
  scope: string;
  verified: boolean;
}

export const revision = {
  be: 'b298a6c85a4b3e0056becd1843c88a906c1381dd',
  fe: '3196ce8251f401108d1cba465e9aaf396d9abb1d',
  date: '2026-12-25',
};

/** Public projections only. See the offline audit for source anchors. */
export function reviewedRule(q: string): SearchHitVi | undefined {
  const manifest = getManifest();
  const current = manifest?.be?.commitSha === revision.be && manifest?.fe?.commitSha === revision.fe;
  function hit(id: string, titleVi: string, categoryVi: string, summaryVi: string, data: Partial<RuleReview>) {
    const review: RuleReview = {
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
      type: 'quy_tac_nghiep_vu' as const,
      referenceId: id,
      titleVi,
      categoryVi,
      summaryVi,
      review,
      score: 950,
    };
  }
  if (
    /\b(?:api|webhook|sdk|excel|import|export|in an|in mau|dieu khien|du bao|tu vi|chan doan|v[1-57-9])\b/.test(q)
  )
    return;
  if (
    /\b(?:truong (?:tuy chinh|tu dinh nghia|mo rong)|custom fields?)\b/.test(q) &&
    /\b(?:luu|ghi nhan|ghi lai|nhap|them|quan ly|chua|khai bao)\b/.test(q) &&
    !/\b(?:lien he|ngay|gio|trung|bat buoc|dinh dang|tich hop|cai dat he thong|bieu mau|ket noi|cap nhat|an khi|xoa|ecount|autofly|trong file|phan quyen|loc|tim kiem|dong bo|san pham|don hang|hop dong|cong viec|bao gia|nha cung cap)\b/.test(
      q,
    )
  ) {
    const account = /\b(?:khach hang|ho so khach|kh)\b/.test(q);
    return hit(
      'field.account.values',
      'Kiểu dữ liệu của trường tùy chỉnh khách hàng',
      'Khách hàng',
      'Với hồ sơ khách hàng, có thể thiết lập trường tùy chỉnh dạng văn bản hoặc danh sách lựa chọn. Dùng danh sách nếu cần giới hạn các giá trị nhập. Khả năng cấu hình trường chưa xác nhận quyền lưu từng loại dữ liệu.',
      {
        status: account ? 'PARTIAL_ANSWER' : 'NEED_CLARIFICATION',
        missing: account
          ? ['Cần xác minh quyền và quy định lưu dữ liệu cụ thể.']
          : ['Bạn muốn thêm trường trên hồ sơ khách hàng hay đối tượng nào khác?'],
        steps: [
          'Chọn đúng phân hệ trong cấu hình trường tùy chỉnh.',
          'Kiểm tra loại trường và quyền truy cập trước khi nhập dữ liệu.',
        ],
        scope: 'Giao diện cấu hình trường khách hàng',
      },
    );
  }
  if (!/\b(?:tich hop|dong bo|api|excel|kpi|phan quyen)\b/.test(q)) {
    const debt =
      /^(?:(?:huong dan|tinh nang|cach|demo|tong quan|quan ly) )*(?:cong no)(?: khach hang| phai thu| phai tra)?$/.test(
        q,
      );
    const ai =
      /\bauto ?fly\b/.test(q) && /\b(?:dieu kien|kich hoat|khi nao chay)\b/.test(q) && q.split(' ').length <= 10;
    if (debt || ai) {
      const doc = getPlaybookSections().find(
        (s) => s.id === (debt ? 'bao-cao-cong-no-doanh-thu-theo-khach-2' : 'huong-dan-cham-soc-va-autofly-3'),
      );
      if (doc) {
        const guide = hit(
          doc.id,
          doc.playbookTitleVi,
          debt ? 'Công nợ' : 'AutoFly',
          doc.contentVi,
          ai
            ? {
                status: 'NEED_CLARIFICATION',
                missing: [
                  'Bạn cần điều kiện chạy mẫu AutoFly trên hồ sơ hay sự kiện kích hoạt quy trình Marketing Automation?',
                ],
              }
            : {},
        );
        return { ...guide, type: 'playbook', review: { ...guide.review, verified: false } };
      }
    }
  }
  if (/\bkiotviet\b/.test(q) && !/\bsalon\b/.test(q) && /\b(?:tra hang|hang tra|hoan hang|nhap tra)\b/.test(q)) {
    return hit(
      'kiot.invoice.returns',
      'KiotViet bán lẻ – phân biệt trả hàng và hủy hóa đơn',
      'Tích hợp KiotViet',
      'Trong luồng nhận hóa đơn KiotViet bán lẻ, hóa đơn hủy dẫn tới tìm đơn theo mã và thử hủy đơn nếu đủ điều kiện. Chưa thấy bước tự tạo phiếu nhập trả trong luồng này. Với hàng thực nhận lại, đối chiếu số lượng, mã đơn và phiếu nhập trả riêng.',
      {
        status: 'PARTIAL_ANSWER',
        missing: ['Cần xác minh luồng nhận chứng từ trả hàng riêng và phiên bản kết nối.'],
        steps: [
          'Đối chiếu loại chứng từ KiotViet và mã đơn theo chi nhánh.',
          'Kiểm tra trạng thái hủy trên đơn đồng bộ.',
          'Nếu thực nhận hàng trả, so sánh lượng trả với phiếu nhập trả trên Getfly.',
        ],
        related: ['Đơn hàng bán', 'Kho'],
        scope: 'Tiếp nhận hóa đơn bán lẻ, không bao gồm Salon',
      },
    );
  }
  if (
    /\b(?:kiotviet|shopee|lazada|pos|google|tu dong hoa|nhac|automation|autofly|thong bao|misa|hoa don|van don|bao gia|don nghi|don tu|don xin|don vi|don hang tra|phieu (?:xuat|nhap) kho co huy)\b/.test(
      q,
    )
  )
    return;
  // A reporting request can follow its topic. A linked order identifies the
  // payment period here, unless the user actually asks to cancel that order.
  const funds = [...q.matchAll(/\bphieu (thu|chi)\b/g)];
  const subject =
    funds.length === 1 &&
    /\bphieu (?:thu|chi)\b.*\bbao huy\b/.test(q) &&
    !/\bbao huy (?:duoc )?(?:don|phieu)|\bhuy (?:duoc )?don\b/.test(q)
      ? funds[0]
      : undefined;
  const voucher = q.match(/\bhuy (?:duoc |bo |mot )?phieu (thu|chi|nhap kho|xuat kho)\b/) ?? subject;
  if (
    voucher &&
    !/\b(?:va|hoac) (?:huy )?phieu\b|\b(?:huy don|chuyen kho|kiotviet|tra hang|bao cao|ke toan|doi soat)\b/.test(q)
  ) {
    const cash = voucher[1] === 'thu' || voucher[1] === 'chi';
    const label = (
      { thu: 'phiếu thu', chi: 'phiếu chi', 'xuat kho': 'phiếu xuất kho', 'nhap kho': 'phiếu nhập kho' } as const
    )[voucher[1] as 'thu' | 'chi' | 'nhap kho' | 'xuat kho'];
    const steps = ['Kiểm tra người lập, quyền thao tác và trạng thái của ' + label + '.'];
    if (cash) {
      const receipt = voucher[1] === 'thu';
      const period = receipt && /\bky thanh toan\b/.test(q);
      const blockers = [
        'Người đề nghị không phải người lập phiếu.',
        'Phiếu chưa ở trạng thái Hoàn thành khi đề nghị báo hủy.',
      ];
      if (receipt) blockers.push('Phiếu thu gắn kỳ thanh toán của đơn bán.');
      steps.push('Phân biệt bước đề nghị với bước xác nhận báo hủy.');
      if (receipt) steps.push('Đối chiếu kỳ thanh toán gắn với phiếu.');
      return hit(
        receipt ? 'fund.receipt.request' : 'fund.payment.request',
        'Đề nghị hủy ' + label,
        'Quỹ tiền',
        'Để đề nghị hủy ' +
          label +
          ' đã hoàn thành, người gửi phải là người lập phiếu. ' +
          (receipt
            ? 'Phiếu thu đang gắn kỳ thanh toán của đơn bán bị chặn báo hủy kể cả khi đúng người lập. '
            : '') +
          'Xác nhận báo hủy là bước riêng. Kiểm tra trạng thái của phiếu, không lấy trạng thái đơn làm căn cứ duy nhất.',
        {
          steps,
          blockers,
          permissions: ['Người lập phiếu ở bước đề nghị.'],
          scope: 'Đề nghị báo hủy ' + label + ' đã hoàn thành',
          status: period ? 'ANSWER_FOUND' : 'PARTIAL_ANSWER',
          missing: period ? [] : ['Cần biết trạng thái phiếu và bước hủy đang thực hiện.'],
        },
      );
    }
    steps.push('Kiểm tra Lý do hủy và trạng thái gửi yêu cầu trước khi xác nhận.');
    return hit(
      voucher[1] === 'nhap kho' ? 'stock.in.request' : 'stock.out.request',
      'Yêu cầu hủy ' + label,
      'Kho',
      'Khi yêu cầu hủy ' +
        label +
        ', kiểm tra phạm vi xem, quyền gửi yêu cầu và nội dung Lý do hủy. Chỉ có thể duyệt hoặc từ chối khi phiếu ở trạng thái yêu cầu hủy. Không suy ra đơn liên kết cũng đã hủy.',
      {
        steps,
        scope: 'Yêu cầu và xử lý yêu cầu hủy ' + label,
        status: 'PARTIAL_ANSWER',
        permissions: ['Quyền gửi yêu cầu hủy ' + label + '.'],
        missing: ['Cần biết trạng thái phiếu và thông báo khi thao tác.'],
      },
    );
  }
  // A linked order is not the object when the verb governs a voucher,
  // return, shipment or a payment. Keep these in their own catalogs.
  if (
    /\bhuy (?:duoc |bo )?(?:phieu|khoan|dot|ky|lich|lenh|yeu cau|giao dich|hoa don|van don|thanh toan)\b/.test(q)
  )
    return;
  const order = /\b(?:don (?:hang|ban|mua)|huy don|(?:sales?|purchase) order)\b/.test(q);
  const cancel =
    /\b(?:huy (?:duoc |bo )?don|huy (?:duoc|khong|the nao|nhu the nao)|cancel|(?:co |bi |muon |duoc |khong |thi |de )huy(?: duoc| khong| lai|$))\b/.test(
      q,
    );
  const unspecified =
    !cancel &&
    /\b(?:da xuat kho|da nhap kho)\b/.test(q) &&
    /\b(?:thu|thanh toan) mot phan\b/.test(q) &&
    /\b(?:xu ly|lam sao)\b/.test(q);
  if (order && unspecified)
    return hit(
      'order.reconcile',
      'Đối chiếu trạng thái đơn và thanh toán',
      'Đơn hàng',
      'Đối chiếu lượng hàng thực tế với phiếu kho đã duyệt và số tiền đã thu với chứng từ thanh toán. Chưa xác định thao tác tiếp theo.',
      {
        status: 'NEED_CLARIFICATION',
        missing: ['Bạn muốn hủy đơn, nhận hàng trả hay thu tiếp phần còn lại?'],
        related: ['Kho', 'Thanh toán'],
      },
    );
  if (
    !order ||
    !cancel ||
    /\b(?:huy (?:phieu|thanh toan)|huy lich|lich cham soc|khoi phuc|xoa don|khong phai huy)\b/.test(q)
  )
    return;
  const purchase = /\b(?:don (?:hang )?mua|purchase order|da nhap kho)\b/.test(q);
  const sale = /\b(?:don (?:hang )?ban|sales? order|xuat kho|phieu thu|da thu)\b/.test(q);
  if (sale && purchase) return;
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
  const missing: string[] = [];
  let status: AnswerStatus = 'ANSWER_FOUND';
  if (!sale && !purchase) {
    status = 'NEED_CLARIFICATION';
    missing.push('Bạn đang hỏi đơn bán hay đơn mua?');
  }
  if (
    /\b(?:bao cao|kpi|thue|diem|hoa hong|loi nhuan|hach toan|tu dong|rui ro|nguon xu ly|giao van|thu mot phan|thanh toan mot phan)\b/.test(
      q,
    )
  ) {
    if (status === 'ANSWER_FOUND') status = 'PARTIAL_ANSWER';
    missing.push(
      'Cần đối chiếu chứng từ liên kết và phạm vi tác động được hỏi. Không suy ra bút toán, hoàn tiền hay số liệu báo cáo từ trạng thái hủy.',
    );
  }
  if (!purchase && /\b(?:khong huy duoc|khong the huy|vi sao|tai sao)\b/.test(q)) {
    steps.push(
      'Nếu chưa rõ nguyên nhân, đối chiếu từng điều kiện trên với lỗi thực tế. Không mặc định do thiếu tồn kho.',
    );
  }
  if (purchase && /\b(?:nhap (?:kho )?(?:het|du|toan bo)|da nhap kho)\b/.test(q)) {
    status = 'CONFLICTING_EVIDENCE';
    missing.push(
      'Mô tả nhập đủ chưa trả và điều kiện kiểm tra từng dòng chưa thống nhất. Cần xác minh số lượng thực nhập và trả.',
    );
  }
  const scope = !sale && !purchase ? 'Đơn bán và đơn mua' : entity;
  const summary = [
    !sale && !purchase
      ? 'Cần phân biệt đơn bán và đơn mua để kiểm tra kho.'
      : 'Kiểm tra điều kiện hủy ' + entity + ' trước khi xử lý chứng từ liên quan.',
    'Đơn phải còn hiệu lực, trong phạm vi xem và có quyền hủy. Đã hủy, đã hoàn thành hoặc đang giao hàng đều bị chặn hủy.',
    purchase
      ? 'Kiểm tra số lượng nhập và trả theo từng dòng. Nhập một phần là điều kiện chặn.'
      : sale
        ? 'Đã xuất kho một phần hoặc xuất hết nhưng chưa hoàn trả thì bị chặn hủy. Kiểm tra phiếu nhập hoàn trả và lượng thực tế từng dòng.'
        : 'Đối chiếu xuất kho ở đơn bán và nhập kho ở đơn mua.',
    sale
      ? 'Sau khi hủy thành công, hệ thống xử lý lại công nợ nếu có khách hàng, lấy được công nợ hợp lệ và trạng thái trước đó khác Chờ duyệt. Không mặc định phiếu thu đã được hoàn.'
      : '',
    /\b(?:thu|thanh toan)\b/.test(q)
      ? 'Việc thu một phần chưa đủ kết luận. Đối chiếu phiếu thu, trạng thái đơn và số lượng hoàn trả.'
      : '',
  ]
    .filter(Boolean)
    .join(' ');
  return hit(
    'order.cancel.' + (purchase ? 'purchase' : sale ? 'sale' : 'shared'),
    'Hủy ' + scope + ' – điều kiện và đối chiếu chứng từ',
    'Đơn hàng',
    summary,
    {
      scope,
      status,
      missing,
      permissions: [!sale && !purchase ? 'Kiểm tra quyền hủy đúng loại đơn.' : permission],
      blockers: !sale && !purchase ? blockers.slice(0, 1) : blockers,
      steps: !sale && !purchase ? steps.slice(1) : steps,
      target: 'Đã hủy',
      related: sale ? ['Kho', 'Công nợ', 'Quỹ tiền'] : ['Kho'],
    },
  );
}
