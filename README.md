# Getfly CRM v6 — Kho Kiến Thức Nghiệp Vụ MCP (`crm-logic-mcp`)

> Author: Nguyễn Trung Hiếu <nguyentrunghieu@getflycrm.com>

MCP Server (Streamable HTTP) triển khai trên **Vercel**, phục vụ các trợ lý AI (Cursor, Claude, Antigravity, ChatGPT, chatbot CSKH...) tra cứu **logic nghiệp vụ Getfly CRM v6 hoàn toàn bằng tiếng Việt** cho khách hàng, CSKH và BA.

- **Bảo mật tuyệt đối**: Repository này **chỉ chứa MCP Server và dữ liệu mô tả nghiệp vụ tiếng Việt (`knowledge/vi/`)** — không chứa mã nguồn sản phẩm, không chứa cấu trúc code hay bộ parser.

---

## 1. Các công cụ MCP (Tools)

| Tool | Mục đích |
| --- | --- |
| `ask_business_permission` | Trả lời "Ai có quyền tạo/sửa/xóa/duyệt/xem X?", điều kiện bắt buộc & ngoại lệ |
| `ask_business_rules` | Trả lời công thức tính toán (số dư đầu kỳ quỹ, tồn quỹ, công nợ...), điều kiện hợp lệ & quy tắc chặn |
| `search_logic` | Tìm kiếm tổng hợp toàn bộ kho logic nghiệp vụ tiếng Việt |
| `get_system_overview` | Tổng quan phạm vi kiến thức & ngày cập nhật gần nhất |
| `list_modules` | Danh sách các phân hệ nghiệp vụ |
| `get_module_guide` | Cẩm nang phân quyền & quy tắc của 1 phân hệ |
| `search_statuses` | Tra cứu các loại phiếu, nguồn hạch toán, phân loại trạng thái |
| `search_data_fields` | Giải thích ý nghĩa các trường thông tin trên màn hình / chứng từ |
| `search_automations` | Xem tác động tự động khi phát sinh thao tác nghiệp vụ |
| `search_screens` | Tra cứu quyền truy cập & phân hệ cần bật cho từng màn hình |
| `search_docs` / `read_doc` | Tìm và đọc tài liệu nghiệp vụ sản phẩm |
| `get_recent_changes` | Xem tóm tắt các thay đổi nghiệp vụ gần đây |

---

## 2. Deploy lên Vercel

1. Đẩy repository này lên Git (Private Repo):
   ```bash
   git remote add origin <YOUR_GIT_REPO_URL>
   git push -u origin main
   ```
2. Import vào **Vercel Dashboard** (Framework Preset: **Other**).
3. Thêm biến môi trường:
   - `MCP_API_KEY`: `<chuỗi secret ngẫu nhiên mạnh>`
4. Bấm **Deploy** và kiểm tra `GET https://<your-domain>.vercel.app/health`.

---

## 3. Kết nối AI Client

```json
{
  "mcpServers": {
    "getfly-crm-logic": {
      "url": "https://<your-domain>.vercel.app/mcp",
      "headers": {
        "Authorization": "Bearer <MCP_API_KEY>"
      }
    }
  }
}
```

---

## 4. Kiểm thử local

```bash
npm install
npm run typecheck
npm run test:mcp
npm run dev:mcp
```
