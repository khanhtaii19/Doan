# 🍽️ NghienFood / Gourmet Shop Backend API

Backend REST API cho ứng dụng web bán đồ ăn & blog ẩm thực sử dụng **Express.js**, **MongoDB**, **Mongoose**, **Joi**, và **TypeScript**.

## 📋 Tính năng

- ✅ Xác thực & phân quyền JWT (`user` / `admin`)
- ✅ Input validation với Joi (`src/middleware/validate.ts`)
- ✅ Full CRUD cho Products, Categories, Coupons, Blog Posts
- ✅ Quản lý đơn hàng: tự tính tiền phía server, kiểm tra & trừ/hoàn tồn kho atomic, áp dụng coupon thật, tự động nâng hạng thành viên khi `delivered`
- ✅ Chat 1-1 giữa khách hàng và Admin

## 🛠️ Cài đặt

```bash
npm install
cp .env.example .env   # Windows PowerShell: Copy-Item .env.example .env
```

Điền `MONGODB_URI`, `JWT_SECRET` (bắt buộc) và `CORS_ORIGIN=http://localhost:3000`.

### Chạy dữ liệu mẫu (tùy chọn)
```bash
npm run seed
```

### Chạy server
```bash
npm run dev     # development (ts-node)
npm run build   # build TypeScript ra dist/
npm start       # production
```

## 📚 API Endpoints

### Health
- `GET /health`

### Auth (`/api/auth`)
- `POST /register` — Đăng ký (validated)
- `POST /login` — Đăng nhập (validated)
- `GET /me` — Lấy thông tin user từ JWT
- `GET /users` — Danh sách user (Admin)
- `PUT /users/:id` — Cập nhật hồ sơ CRM (Admin, validated)

### Products (`/api/products`)
- `GET /`, `GET /:id` — Public
- `POST /`, `PUT /:id`, `DELETE /:id` — Admin (validated)

### Categories (`/api/categories`)
- `GET /` — Public
- `POST /`, `PUT /:id`, `DELETE /:id` — Admin (validated)

### Coupons (`/api/coupons`)
- `GET /` — Danh sách mã đang hoạt động (Public)
- `POST /validate` — Kiểm tra mã giảm giá & tính số tiền giảm (Public, validated)
- `GET /all` — Tất cả mã giảm giá (Admin)
- `POST /`, `PUT /:id`, `DELETE /:id` — Admin (validated)

### Orders (`/api/orders`)
- `GET /` — Auth required (Admin xem tất cả hoặc lọc `?userId=`, User xem đơn của mình)
- `POST /` — Optional auth (server tự tính giá, trừ tồn kho, áp dụng coupon)
- `PUT /:id/status` — Admin (hoàn kho khi `cancelled`, cập nhật `totalSpent`/`memberLevel` khi `delivered`)

### Blog (`/api/blog`)
- `GET /`, `GET /:id` — Public
- `POST /`, `PUT /:id`, `DELETE /:id` — Admin (validated)

### Chat (`/api/chat`)
- `GET /messages`, `POST /messages`, `GET /conversations` — Auth required
