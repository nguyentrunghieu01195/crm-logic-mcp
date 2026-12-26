# Getfly CRM v6 — Kho Kiến Thức Nghiệp Vụ MCP (`crm-logic-mcp`)

> Author: Nguyễn Trung Hiếu <nguyentrunghieu@getflycrm.com>

MCP Server (Streamable HTTP) phục vụ các trợ lý AI (Cursor, Claude, Antigravity, VS Code, chatbot CSKH...) tra cứu **logic nghiệp vụ Getfly CRM v6 hoàn toàn bằng tiếng Việt** cho khách hàng, CSKH và BA.

- **Bảo mật tuyệt đối**: Repository này **chỉ chứa MCP Server và dữ liệu mô tả nghiệp vụ tiếng Việt (`knowledge/vi/`)** — không chứa mã nguồn sản phẩm, không chứa cấu trúc code hay bộ parser.
- **Triển khai linh hoạt**: Hỗ trợ chạy trực tiếp trên **Node.js VPS / Pterodactyl Panel** lẫn **Vercel**.

---

## 1. Triển khai lên Node.js VPS / Pterodactyl Panel

### Bước 1: Đẩy repo lên Git (Private Repo)
```bash
git remote add origin <YOUR_GIT_REPO_URL>
git push -u origin main
```

### Bước 2: Cấu hình trên Panel Pterodactyl (Node.js)
1. Trong tab **Cài đặt / Startup**:
   - **Git Repo Address**: `<YOUR_GIT_REPO_URL>`
   - **Branch**: `main`
   - **Auto Update / Git Pull**: Bật (nếu có) + điền Git Username & Access Token.
   - **Startup Command** (hoặc `MAIN FILE`):
     - Cách chuẩn (nhẹ RAM nhất): `npm install && npm run build && npm start`
     - Hoặc nếu Panel mặc định chạy `node index.js`: chỉ cần chạy `npm install && npm run build` trước (hoặc đổi Startup thành `npm run build && node index.js`).
2. Tạo file `.env` trên máy chủ (hoặc nhập vào mục Biến môi trường của Panel):
   ```env
   NODE_ENV=production
   HOST=0.0.0.0
   PORT=25700
   MCP_API_KEY=<chuỗi secret ngẫu nhiên mạnh>
   AUTO_GIT_PULL_MINUTES=60
   GIT_BRANCH=main
   ```
   *(Server tự ưu tiên đọc `SERVER_PORT` do Pterodactyl cấp, fallback sang `PORT` hoặc `25700`.)*

### Bước 3: Kiểm tra hoạt động
- Health check: `GET http://185.181.63.86:25700/health`
- MCP Endpoint: `http://185.181.63.86:25700/mcp`
- Tự cập nhật ngay lập tức không cần restart (zero-downtime):
  ```bash
  curl -X POST http://185.181.63.86:25700/admin/sync \
    -H "Authorization: Bearer <MCP_API_KEY>"
  ```

---

## 2. Kết nối AI Client (Cursor / Antigravity / Claude / VS Code)

```json
{
  "mcpServers": {
    "getfly-crm-logic": {
      "url": "http://185.181.63.86:25700/mcp",
      "headers": {
        "Authorization": "Bearer <MCP_API_KEY>"
      }
    }
  }
}
```

*(Nếu AI client dạng Web yêu cầu HTTPS, trỏ một tên miền qua Cloudflare Tunnel / Reverse Proxy HTTPS về `http://185.181.63.86:25700`.)*

---

## 3. Kiểm thử local

Xem [kiểm thử theo vai trò](docs/ADVANCED_QUALITY.md) và [kết quả so sánh trước và sau](reports/FINAL_SCORECARD.md).

```bash
npm install
npm run typecheck
npm run build
npm run test:mcp
npm start
```
