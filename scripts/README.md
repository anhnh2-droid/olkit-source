# VERIFICATION SCRIPT

## Mục đích

Tự động verify 28 components của Ôn Luyện Design System so với Figma specs.

## Cách chạy

### Option 1: Chạy đơn giản (Mock data)

```bash
node scripts/verify-design-system.js
```

### Option 2: Chạy với Figma API thật (Cần cấu hình token)

**Bước 1: Cài đặt dependencies**

```bash
npm install node-fetch
```

**Bước 2: Tạo file `.env`**

```env
FIGMA_ACCESS_TOKEN=your_figma_token_here
```

**Bước 3: Chạy script**

```bash
node scripts/verify-design-system-with-api.js
```

## Output

Report sẽ được tạo tại:

```
documents/verification/verification-report-YYYY-MM-DD.md
```

## Lưu ý

- Script hiện tại dùng **mock data** để demo cấu trúc
- Để kết nối Figma API thật, cần:
  1. Figma Access Token (Personal Access Token)
  2. Cài `node-fetch` để gọi API
  3. Parse response JSON từ Figma REST API

## Tích hợp với MCP Figma (Tương lai)

Nếu muốn dùng MCP Figma AI Bridge đã có:

1. Export MCP sang REST endpoint
2. Gọi từ Node.js script
3. Parse response và compare

## Timeline ước tính

- Full 28 components: ~10-15 phút (tùy Figma API response time)
- Không giới hạn chat session tokens
- Có thể chạy background qua đêm
