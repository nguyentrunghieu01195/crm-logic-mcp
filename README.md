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

## 4. Kiểm chứng nghiệp vụ liên phân hệ

Xem [luồng xử lý](docs/architecture/BUSINESS_INTELLIGENCE_PIPELINE.md), [hợp đồng đầu ra](docs/architecture/MCP_OUTPUT_CONTRACT.md), [điểm từng vai trò](reports/AUDIENCE_SCORECARD.md), [so sánh với vòng trước](reports/ITERATION_REPORT.md) và [phần chưa xác minh](reports/UNRESOLVED_ISSUES.md).

Dùng Node 22 trở lên cho bộ đánh giá. Chạy sau khi đã cài các thư viện từ tệp khóa.

~~~sh
npm run typecheck && npm run build
npm run test:intelligence
npm run test:experiments
npm run quality:qa-uat
npm run test:knowledge
npm run quality:footprint
npm run quality:budget
~~~

Để so sánh toàn bộ với bản gốc, chạy `npm run benchmark:universal`. Lệnh tạo bản gốc tạm bằng Git, giữ nguyên thư mục làm việc hiện tại và ghi lại báo cáo. Chạy `npm run quality:universal -- /tmp/thu-muc-ket-qua` để tổng hợp lại kết quả đã đo. Không dùng kết quả của tập độc lập để điều chỉnh quy tắc rồi tiếp tục công bố tập đó là chưa từng sử dụng.

Kiểm tra kho với hai bản mã đã được cấp quyền đọc thông qua GETFLY_BE và GETFLY_FE. Nếu bản mã khác mốc trong manifest, giữ cảnh báo và rà từng thay đổi trước khi phát hành. Cách đối chiếu và khôi phục nằm ở [hướng dẫn cập nhật](docs/architecture/BUSINESS_INTELLIGENCE_PIPELINE.md).


### Kiểm tra QA và UAT trên 52 phân hệ

[Báo cáo QA và UAT](reports/QA_UAT_ROUND_10.md) tách kết quả theo phân hệ, cách đặt câu hỏi và nguồn nghiệp vụ. Chạy `npm run test:experiments` để kiểm tra cách sinh ca và cách chấm. Chạy `npm run quality:qa-uat` để phát lại 3.244 yêu cầu sinh kịch bản và 1.040 câu đối chứng qua MCP, đối chiếu từng tiêu chí với [kết quả đã lưu](reports/qa-uat-round-ten.json.gz). Thay đổi câu hỏi hoặc nguồn cần được rà soát trước khi cập nhật mốc so sánh.

Các ca được tạo từ dữ liệu giả lập. Trạng thái `GENERATED_NOT_EXECUTED` cho biết chưa chạy trên CRM. Người nghiệm thu cần nhập kết quả thực tế trước khi ký nhận.
