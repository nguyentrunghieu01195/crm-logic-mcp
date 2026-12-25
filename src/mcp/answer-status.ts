/**
 * @author Nguyễn Trung Hiếu <nguyentrunghieu@getflycrm.com>
 * @description Answer Status Resolver 2.0 (Section 4).
 *              Guarantees ONE single, consistent authoritative AnswerStatus per response
 *              across ALL MCP tools (preventing OUT_OF_DOMAIN + KNOWLEDGE_GAP contradictions).
 */

export type AnswerStatus =
  | 'ANSWER_FOUND'
  | 'PARTIAL_ANSWER'
  | 'KNOWLEDGE_GAP'
  | 'OUT_OF_DOMAIN'
  | 'AMBIGUOUS_QUERY'
  | 'CONFLICTING_EVIDENCE'
  | 'INSUFFICIENT_EVIDENCE'
  | 'ACCESS_DENIED'
  | 'INVALID_QUERY'
  | 'NEED_CLARIFICATION'
  | 'INTERNAL_ERROR'
  | 'SYSTEM_ERROR';

export interface AnswerStatusMeta {
  status: AnswerStatus;
  labelVi: string;
  guidanceVi: string;
}

const STATUS_DESCRIPTIONS: Readonly<Record<AnswerStatus, { labelVi: string; guidanceVi: string }>> = {
  ANSWER_FOUND: {
    labelVi: 'Đã tìm thấy kiến thức nghiệp vụ phù hợp',
    guidanceVi: 'Kết luận dựa trên quy tắc nghiệp vụ đã được đối chiếu trong kho kiến thức Getfly CRM v6.',
  },
  PARTIAL_ANSWER: {
    labelVi: 'Trả lời được một phần hoặc truy xuất bổ sung liên nguồn',
    guidanceVi: 'Hệ thống chỉ xác minh được một phần yêu cầu trong câu hỏi; cần đối chiếu thêm phần chưa xác minh trước khi kết luận toàn bộ.',
  },
  KNOWLEDGE_GAP: {
    labelVi: 'Thuộc phạm vi Getfly CRM nhưng kho kiến thức chưa có dữ liệu xác minh',
    guidanceVi: 'Chưa tìm thấy quy tắc xác minh trực tiếp trong kho kiến thức; không suy diễn rằng tính năng chắc chắn tồn tại hay không tồn tại.',
  },
  OUT_OF_DOMAIN: {
    labelVi: 'Câu hỏi nằm ngoài phạm vi nghiệp vụ Getfly CRM v6',
    guidanceVi: 'Ý định chính của câu hỏi không thuộc nghiệp vụ phần mềm Getfly CRM v6; hệ thống từ chối trả về quy tắc không liên quan.',
  },
  AMBIGUOUS_QUERY: {
    labelVi: 'Câu hỏi mơ hồ, cần làm rõ phạm vi hoặc đối tượng nghiệp vụ',
    guidanceVi: 'Vui lòng bổ sung tên phân hệ, chứng từ hoặc màn hình thao tác cụ thể để hệ thống trả lời chính xác.',
  },
  CONFLICTING_EVIDENCE: {
    labelVi: 'Phát hiện nguồn bằng chứng có khác biệt cần đối chiếu phạm vi/phiên bản',
    guidanceVi: 'Các nguồn hiện có mô tả khác nhau theo phiên bản hoặc màn hình; cần xác định đúng phiên bản/luồng đang dùng.',
  },
  INSUFFICIENT_EVIDENCE: {
    labelVi: 'Có mục liên quan gián tiếp nhưng chưa đủ bằng chứng để kết luận trực tiếp',
    guidanceVi: 'Các kết quả tìm được chỉ cung cấp ngữ cảnh tham khảo hoặc thuộc kênh khác, chưa đủ căn cứ khẳng định trực tiếp cho câu hỏi.',
  },
  ACCESS_DENIED: {
    labelVi: 'Từ chối truy cập dữ liệu nội bộ vượt phạm vi quyền được cấp',
    guidanceVi: 'Vai trò trình bày (Audience) không cấp quyền truy cập mã nguồn nội bộ, cấu trúc bảo mật, thông tin xác thực hoặc dữ liệu nhạy cảm của hệ thống.',
  },
  INVALID_QUERY: {
    labelVi: 'Truy vấn không hợp lệ hoặc quá ngắn',
    guidanceVi: 'Vui lòng nhập câu hỏi nghiệp vụ tiếng Việt có nghĩa (tối thiểu 2 ký tự chữ/số).',
  },
  NEED_CLARIFICATION: { labelVi:'Cần bổ sung thông tin', guidanceVi:'Xác định rõ đối tượng và trạng thái.' },
  INTERNAL_ERROR: { labelVi:'Lỗi xử lý nội bộ', guidanceVi:'Vui lòng thử lại.' },
  SYSTEM_ERROR: {
    labelVi: 'Lỗi xử lý nội bộ khi tra cứu kho kiến thức',
    guidanceVi: 'Đã phát sinh lỗi tạm thời trong quá trình xử lý truy vấn; vui lòng thử lại.',
  },
};

export function describeAnswerStatus(status: AnswerStatus): AnswerStatusMeta {
  const info = STATUS_DESCRIPTIONS[status];
  return {
    status,
    labelVi: info.labelVi,
    guidanceVi: info.guidanceVi,
  };
}

export function formatAnswerStatusLine(status: AnswerStatus, extraNoteVi?: string): string {
  const info = STATUS_DESCRIPTIONS[status];
  const suffix = extraNoteVi ? ` ${extraNoteVi}` : '';
  return `> **Trạng thái trả lời**: \`${status}\` — ${info.labelVi}.${suffix}`;
}

/**
 * Sanitizes any abstention/body text so it NEVER contains a second conflicting
 * AnswerStatus token (e.g., never emits KNOWLEDGE_GAP inside an OUT_OF_DOMAIN response).
 */
export function enforceSingleStatusText(authoritativeStatus: AnswerStatus, bodyText: string): string {
  const allStatuses: AnswerStatus[] = [
    'ANSWER_FOUND',
    'PARTIAL_ANSWER',
    'KNOWLEDGE_GAP',
    'OUT_OF_DOMAIN',
    'AMBIGUOUS_QUERY',
    'CONFLICTING_EVIDENCE',
    'INSUFFICIENT_EVIDENCE',
    'ACCESS_DENIED',
    'INVALID_QUERY',
    'NEED_CLARIFICATION',
    'INTERNAL_ERROR',
    'SYSTEM_ERROR',
  ];
  let out = bodyText;
  for (const other of allStatuses) {
    if (other === authoritativeStatus) continue;
    // Strip conflicting parenthetical or bold status tags emitted by lower-level helpers
    out = out.replace(new RegExp(`\\s*\\(\\*\\*${other}\\*\\*\\)`, 'g'), '');
    out = out.replace(new RegExp(`\\*\\*${other}\\*\\*`, 'g'), `**${authoritativeStatus}**`);
  }
  return out;
}
