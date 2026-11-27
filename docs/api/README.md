# Tài liệu Kỹ thuật Toàn diện Backend TotMart / UNLO API

> **Phiên bản Runtime:** Node.js 24 (yêu cầu `>=24 <25`), Express 5, Mongoose 8 (MongoDB 7.0 Replica Set), Redis.  
> **Nguồn xác thực (Single Source of Truth):** 100% đối chiếu từ mã nguồn tại `src/routes/`, `src/controllers/`, `src/services/` và `src/middleware/`.  
> **Quy chuẩn an toàn:** Toàn bộ ví dụ sử dụng dữ liệu giả (dummy data). Không chứa secret, chuỗi kết nối, token thật hay nội dung `.env`.

---

## 1. Cấu trúc Thư viện Tài liệu (`docs/api/`)

Thư mục `docs/api/` được tổ chức thành hệ sinh thái tài liệu kỹ thuật hoàn chỉnh:

| Tên tệp | Định dạng | Mô tả nội dung & Quy mô |
| :--- | :---: | :--- |
| [README.md](file:///c:/Users/84862/Desktop/totmart/TotMartAPI/docs/api/README.md) | Markdown | **Tài liệu tổng quan**: Mục lục, ma trận Role x Endpoint, danh sách Sai lệch, Chưa xác minh và Nợ đặt tên route. |
| [openapi.full.yaml](file:///c:/Users/84862/Desktop/totmart/TotMartAPI/docs/api/openapi.full.yaml) | OpenAPI 3.1.0 | **Đặc tả OpenAPI 3.1**: Phủ đủ 150 route (140 paths), components envelope, securitySchemes. Đã validate 100% bằng `@apidevtools/swagger-parser`. |
| [_inventory.json](file:///c:/Users/84862/Desktop/totmart/TotMartAPI/docs/api/_inventory.json) | JSON (127.5 KB) | **Kiểm kê mã nguồn**: Danh mục máy đọc được của 150 route kèm file router, dòng code, middleware và controller handler. |
| [_schemas.json](file:///c:/Users/84862/Desktop/totmart/TotMartAPI/docs/api/_schemas.json) | JSON (266.8 KB) | **Đặc tả Schema**: Chi tiết Joi AST và schema suy ra từ controller cho params, query, body và headers bắt buộc. |
| [_responses_and_errors.json](file:///c:/Users/84862/Desktop/totmart/TotMartAPI/docs/api/_responses_and_errors.json) | JSON (155.9 KB) | **Response & Lỗi**: 6 cấu trúc envelope chuẩn, quy tắc 5xx production masking, 14 mã lỗi nghiệp vụ và ma trận lỗi HTTP. |
| [auth-users.md](file:///c:/Users/84862/Desktop/totmart/TotMartAPI/docs/api/auth-users.md) | Markdown | Nhóm **Xác thực & Người dùng** (16 endpoints: đăng ký, login, refresh, logout, password reset, profile, addresses). |
| [catalog.md](file:///c:/Users/84862/Desktop/totmart/TotMartAPI/docs/api/catalog.md) | Markdown | Nhóm **Danh mục & Sản phẩm** (24 endpoints: products, brands, categories, coupons). |
| [boxes.md](file:///c:/Users/84862/Desktop/totmart/TotMartAPI/docs/api/boxes.md) | Markdown | Nhóm **Hộp Sản Phẩm & Combo** (9 endpoints: boxes, combo ưu đãi, gift box, điều chỉnh tồn kho hộp). |
| [cart.md](file:///c:/Users/84862/Desktop/totmart/TotMartAPI/docs/api/cart.md) | Markdown | Nhóm **Giỏ Hàng** (10 endpoints: giỏ hàng lẻ, giỏ subscription, đồng bộ giỏ hàng idempotent PUT /api/carts/sync). |
| [checkout.md](file:///c:/Users/84862/Desktop/totmart/TotMartAPI/docs/api/checkout.md) | Markdown | Nhóm **Đặt Hàng & Thanh Toán** (18 endpoints: quote, sessions QR, check-out, attempt fencing, hủy đơn, COD). |
| [payments.md](file:///c:/Users/84862/Desktop/totmart/TotMartAPI/docs/api/payments.md) | Markdown | Nhóm **Thanh Toán & Đối Soát** (10 endpoints: SePay webhook, reconciliation allocate, refunds, audit ledger). |
| [subscriptions.md](file:///c:/Users/84862/Desktop/totmart/TotMartAPI/docs/api/subscriptions.md) | Markdown | Nhóm **Gói Đăng Ký Định Kỳ** (18 endpoints: templates, user subscribe, deliveries scheduler, fulfillments). |
| [orders.md](file:///c:/Users/84862/Desktop/totmart/TotMartAPI/docs/api/orders.md) | Markdown | Nhóm **Quản Lý Đơn Hàng** (6 endpoints: đơn hàng khách /api/orders, quản trị đơn hàng admin /api/admin/orders). |
| [manager.md](file:///c:/Users/84862/Desktop/totmart/TotMartAPI/docs/api/manager.md) | Markdown | Nhóm **Cổng Vận Hành Merchant** (30 endpoints: catalog, combos, gifts, subscriptions, orders thuộc merchant). |
| [notifications.md](file:///c:/Users/84862/Desktop/totmart/TotMartAPI/docs/api/notifications.md) | Markdown | Nhóm **Thông Báo & SSE Stream** (5 endpoints: vé stream một lần, dòng SSE /stream, đánh dấu đọc). |
| [analytics-operations-health.md](file:///c:/Users/84862/Desktop/totmart/TotMartAPI/docs/api/analytics-operations-health.md) | Markdown | Nhóm **Vận Hành & Sức Khỏe** (4 endpoints: health probes live/readiness, health-summary, commerce-policy). |
| [campaigns-b2b-referrals-returns-reviews.md](file:///c:/Users/84862/Desktop/totmart/TotMartAPI/docs/api/campaigns-b2b-referrals-returns-reviews.md) | Markdown | Báo cáo kiểm chứng các module **chưa tồn tại trong backend mã nguồn** (0 endpoints). |

---

## 2. Ma trận Phân quyền & Vai trò (Role x Endpoint Matrix)

Phân bổ 150 route theo cấp độ phân quyền và cơ chế xác thực:

```
[150 Routes trong Express]
   ├── Public (Không yêu cầu JWT): 20 routes
   ├── Authenticated Customer (Tài khoản người dùng): 45 routes
   ├── Owner or Admin (Chủ sở hữu tài nguyên hoặc Admin): 5 routes
   ├── Merchant (Khu vực dành riêng cho nhà bán hàng): 30 routes
   ├── Admin (Quản trị viên hệ thống): 47 routes
   ├── Webhook (Xác thực bằng API Key SePay): 1 route
   └── Stream Ticket / Refresh Token: 2 routes
```

### Bảng chi tiết Role x Endpoint cho toàn bộ 150 Route:

| Endpoint | Method | Nhóm | Yêu cầu Auth | Role Guard | Ghi chú & Phạm vi truy cập |
| :--- | :---: | :--- | :--- | :--- | :--- |
| `/api/admin/operations/health-summary` | `GET` | `analytics/operations/health` | `authenticate` | `admin` | Chỉ Quản trị viên (Admin) |
| `/api/commerce-policy` | `GET` | `analytics/operations/health` | `none` | `none` | Công khai |
| `/api/manager/catalog-options` | `GET` | `manager` | `authenticate` | `merchant` | Chỉ Nhà bán hàng (Merchant) |
| `/api/manager/brands` | `POST` | `manager` | `authenticate` | `merchant` | Chỉ Nhà bán hàng (Merchant) |
| `/api/manager/products` | `GET` | `manager` | `authenticate` | `merchant` | Chỉ Nhà bán hàng (Merchant) |
| `/api/manager/products` | `POST` | `manager` | `authenticate` | `merchant` | Chỉ Nhà bán hàng (Merchant) |
| `/api/manager/products/:id` | `PUT` | `manager` | `authenticate` | `merchant` | Chỉ Nhà bán hàng (Merchant) |
| `/api/manager/products/:id/stock` | `PATCH` | `manager` | `authenticate` | `merchant` | Chỉ Nhà bán hàng (Merchant) |
| `/api/manager/products/:id` | `DELETE` | `manager` | `authenticate` | `merchant` | Chỉ Nhà bán hàng (Merchant) |
| `/api/manager/combos` | `GET` | `manager` | `authenticate` | `merchant` | Chỉ Nhà bán hàng (Merchant) |
| `/api/manager/combos` | `POST` | `manager` | `authenticate` | `merchant` | Chỉ Nhà bán hàng (Merchant) |
| `/api/manager/combos/:id` | `PUT` | `manager` | `authenticate` | `merchant` | Chỉ Nhà bán hàng (Merchant) |
| `/api/manager/combos/:id/stock` | `PATCH` | `manager` | `authenticate` | `merchant` | Chỉ Nhà bán hàng (Merchant) |
| `/api/manager/combos/:id` | `DELETE` | `manager` | `authenticate` | `merchant` | Chỉ Nhà bán hàng (Merchant) |
| `/api/manager/gifts` | `GET` | `manager` | `authenticate` | `merchant` | Chỉ Nhà bán hàng (Merchant) |
| `/api/manager/gifts` | `POST` | `manager` | `authenticate` | `merchant` | Chỉ Nhà bán hàng (Merchant) |
| `/api/manager/gifts/:id` | `PATCH` | `manager` | `authenticate` | `merchant` | Chỉ Nhà bán hàng (Merchant) |
| `/api/manager/subscriptions` | `GET` | `manager` | `authenticate` | `merchant` | Chỉ Nhà bán hàng (Merchant) |
| `/api/manager/subscriptions` | `POST` | `manager` | `authenticate` | `merchant` | Chỉ Nhà bán hàng (Merchant) |
| `/api/manager/retail-subscriptions` | `POST` | `manager` | `authenticate` | `merchant` | Chỉ Nhà bán hàng (Merchant) |
| `/api/manager/retail-subscriptions/:id/stock` | `PATCH` | `manager` | `authenticate` | `merchant` | Chỉ Nhà bán hàng (Merchant) |
| `/api/manager/subscriptions/:id` | `PATCH` | `manager` | `authenticate` | `merchant` | Chỉ Nhà bán hàng (Merchant) |
| `/api/manager/subscriptions/:id` | `DELETE` | `manager` | `authenticate` | `merchant` | Chỉ Nhà bán hàng (Merchant) |
| `/api/manager/orders` | `GET` | `manager` | `authenticate` | `merchant` | Chỉ Nhà bán hàng (Merchant) |
| `/api/manager/orders/:id` | `GET` | `manager` | `authenticate` | `merchant` | Chỉ Nhà bán hàng (Merchant) |
| `/api/manager/orders/:id/status` | `PATCH` | `manager` | `authenticate` | `merchant` | Chỉ Nhà bán hàng (Merchant) |
| `/api/manager/orders/:id/status` | `POST` | `manager` | `authenticate` | `merchant` | Chỉ Nhà bán hàng (Merchant) |
| `/api/admin/merchants/:merchantId/brands` | `POST` | `manager` | `authenticate` | `admin` | Chỉ Quản trị viên (Admin) |
| `/api/admin/gifts` | `GET` | `manager` | `authenticate` | `admin` | Chỉ Quản trị viên (Admin) |
| `/api/admin/gifts` | `POST` | `manager` | `authenticate` | `admin` | Chỉ Quản trị viên (Admin) |
| `/api/admin/gifts/:id` | `PATCH` | `manager` | `authenticate` | `admin` | Chỉ Quản trị viên (Admin) |
| `/api/admin/gifts/:id` | `DELETE` | `manager` | `authenticate` | `admin` | Chỉ Quản trị viên (Admin) |
| `/api/admin/reconciliation/allocate` | `POST` | `payments` | `authenticate` | `admin` | Chỉ Quản trị viên (Admin) |
| `/api/admin/reconciliation/refund-receipt` | `POST` | `payments` | `authenticate` | `admin` | Chỉ Quản trị viên (Admin) |
| `/api/admin/reconciliation/refunds` | `GET` | `payments` | `authenticate` | `admin` | Chỉ Quản trị viên (Admin) |
| `/api/admin/reconciliation/refunds/:_id/complete` | `POST` | `payments` | `authenticate` | `admin` | Chỉ Quản trị viên (Admin) |
| `/api/admin/reconciliation/audit` | `GET` | `payments` | `authenticate` | `admin` | Chỉ Quản trị viên (Admin) |
| `/api/orders/:_id/confirm-receipt` | `POST` | `orders` | `authenticate` | `none` | Người dùng đã đăng nhập |
| `/api/orders` | `GET` | `orders` | `authenticate` | `none` | Người dùng đã đăng nhập |
| `/api/orders/:_id` | `GET` | `orders` | `authenticate` | `none` | Người dùng đã đăng nhập |
| `/api/users/register` | `POST` | `auth-users` | `none` | `none` | Công khai |
| `/api/users/get-all-users` | `GET` | `auth-users` | `none` | `admin` | Chỉ Quản trị viên (Admin) |
| `/api/users/get-user-by-id/:_id` | `GET` | `auth-users` | `authenticate` | `ownerOrAdmin` | Chính chủ tài nguyên hoặc Admin |
| `/api/users/update-user/:_id` | `PUT` | `auth-users` | `authenticate` | `ownerOrAdmin` | Chính chủ tài nguyên hoặc Admin |
| `/api/users/lock-user/:_id` | `DELETE` | `auth-users` | `authenticate` | `admin` | Chỉ Quản trị viên (Admin) |
| `/api/users/unlock-user/:_id` | `PATCH` | `auth-users` | `authenticate` | `admin` | Chỉ Quản trị viên (Admin) |
| `/api/users/delete-user/:_id` | `DELETE` | `auth-users` | `authenticate` | `admin` | Chỉ Quản trị viên (Admin) |
| `/api/users/update-address/:_id` | `POST` | `auth-users` | `authenticate` | `ownerOrAdmin` | Chính chủ tài nguyên hoặc Admin |
| `/api/users/edit-address/:_id/:address_id` | `PUT` | `auth-users` | `authenticate` | `ownerOrAdmin` | Chính chủ tài nguyên hoặc Admin |
| `/api/users/delete-address/:_id/:address_id` | `DELETE` | `auth-users` | `authenticate` | `ownerOrAdmin` | Chính chủ tài nguyên hoặc Admin |
| `/api/users/me` | `GET` | `auth-users` | `authenticate` | `none` | Người dùng đã đăng nhập |
| `/api/products/create-product/` | `POST` | `catalog` | `authenticate` | `admin` | Chỉ Quản trị viên (Admin) |
| `/api/products/get-all-products/` | `GET` | `catalog` | `none` | `none` | Công khai |
| `/api/products/update-product/:_id` | `PUT` | `catalog` | `authenticate` | `admin` | Chỉ Quản trị viên (Admin) |
| `/api/products/adjust-stock/:_id` | `PATCH` | `catalog` | `authenticate` | `admin` | Chỉ Quản trị viên (Admin) |
| `/api/products/delete-product/:_id` | `DELETE` | `catalog` | `authenticate` | `admin` | Chỉ Quản trị viên (Admin) |
| `/api/products/get-products-by-id/:_id` | `GET` | `catalog` | `none` | `none` | Công khai |
| `/api/brands/create-brand` | `POST` | `catalog` | `authenticate` | `admin` | Chỉ Quản trị viên (Admin) |
| `/api/brands/update-brand/:_id` | `PUT` | `catalog` | `authenticate` | `admin` | Chỉ Quản trị viên (Admin) |
| `/api/brands/delete-brand/:_id` | `DELETE` | `catalog` | `authenticate` | `admin` | Chỉ Quản trị viên (Admin) |
| `/api/brands/merchant-options` | `GET` | `catalog` | `authenticate` | `admin` | Chỉ Quản trị viên (Admin) |
| `/api/brands/manage/:_id` | `GET` | `catalog` | `authenticate` | `admin` | Chỉ Quản trị viên (Admin) |
| `/api/brands/get-all-brands` | `GET` | `catalog` | `none` | `none` | Công khai |
| `/api/categories/create-category` | `POST` | `catalog` | `authenticate` | `admin` | Chỉ Quản trị viên (Admin) |
| `/api/categories/update-category/:_id` | `PUT` | `catalog` | `authenticate` | `admin` | Chỉ Quản trị viên (Admin) |
| `/api/categories/delete-category/:_id` | `DELETE` | `catalog` | `authenticate` | `admin` | Chỉ Quản trị viên (Admin) |
| `/api/categories/get-all-categories` | `GET` | `catalog` | `none` | `none` | Công khai |
| `/api/categories/get-root-categories` | `GET` | `catalog` | `none` | `none` | Công khai |
| `/api/categories/get-category-by-id/:_id` | `GET` | `catalog` | `none` | `none` | Công khai |
| `/api/categories/get-products-by-category/:_id` | `GET` | `catalog` | `none` | `none` | Công khai |
| `/api/categories/get-root-category` | `GET` | `catalog` | `none` | `none` | Công khai |
| `/api/subcribe-plans/create-subscription-template` | `POST` | `subscriptions` | `authenticate` | `admin` | Chỉ Quản trị viên (Admin) |
| `/api/subcribe-plans/all-subscription-templates` | `GET` | `subscriptions` | `authenticate` | `admin` | Chỉ Quản trị viên (Admin) |
| `/api/subcribe-plans/get-subscription-template/:id` | `GET` | `subscriptions` | `authenticate` | `admin` | Chỉ Quản trị viên (Admin) |
| `/api/subcribe-plans/update-subscription-template/:id` | `PATCH` | `subscriptions` | `authenticate` | `admin` | Chỉ Quản trị viên (Admin) |
| `/api/subcribe-plans/delete-subscription-template/:id` | `DELETE` | `subscriptions` | `authenticate` | `admin` | Chỉ Quản trị viên (Admin) |
| `/api/subcribe-plans/get-active-subscribe` | `GET` | `subscriptions` | `none` | `none` | Công khai |
| `/api/subcribe-plans/user-subscribe` | `POST` | `subscriptions` | `authenticate` | `customer` | Khách hàng (Chặn Merchant mua hàng) |
| `/api/subcribe-plans/my-subscriptions` | `GET` | `subscriptions` | `authenticate` | `none` | Người dùng đã đăng nhập |
| `/api/subcribe-plans/my-subscriptions/:id` | `GET` | `subscriptions` | `authenticate` | `none` | Người dùng đã đăng nhập |
| `/api/subcribe-plans/my-subscriptions/:id/cancel-at-end` | `PATCH` | `subscriptions` | `authenticate` | `none` | Người dùng đã đăng nhập |
| `/api/subcribe-plans/my-subscriptions/:id/cancel-immediately` | `PATCH` | `subscriptions` | `authenticate` | `none` | Người dùng đã đăng nhập |
| `/api/subcribe-plans/admin-all-subscriptions` | `GET` | `subscriptions` | `authenticate` | `admin` | Chỉ Quản trị viên (Admin) |
| `/api/subcribe-plans/admin-subscriptions/user/:userId` | `GET` | `subscriptions` | `authenticate` | `admin` | Chỉ Quản trị viên (Admin) |
| `/api/subcribe-plans/process-deliveries` | `POST` | `subscriptions` | `authenticate` | `admin` | Chỉ Quản trị viên (Admin) |
| `/api/subcribe-plans/today-deliveries` | `GET` | `subscriptions` | `authenticate` | `admin` | Chỉ Quản trị viên (Admin) |
| `/api/subcribe-plans/my-today-deliveries` | `GET` | `subscriptions` | `authenticate` | `none` | Người dùng đã đăng nhập |
| `/api/subcribe-plans/fulfillments/:_id/dispatch` | `POST` | `subscriptions` | `authenticate` | `admin` | Chỉ Quản trị viên (Admin) |
| `/api/subcribe-plans/fulfillments/:_id/deliver` | `POST` | `subscriptions` | `authenticate` | `admin` | Chỉ Quản trị viên (Admin) |
| `/api/subcribe-plans/pending-refunds` | `GET` | `payments` | `authenticate` | `admin` | Chỉ Quản trị viên (Admin) |
| `/api/subcribe-plans/refunds/:_id/complete` | `POST` | `payments` | `authenticate` | `admin` | Chỉ Quản trị viên (Admin) |
| `/api/carts/get-cart/:_id` | `GET` | `cart` | `authenticate` | `none` | Người dùng đã đăng nhập |
| `/api/carts/get-all-cart` | `GET` | `cart` | `authenticate` | `admin` | Chỉ Quản trị viên (Admin) |
| `/api/carts/add-to-cart` | `POST` | `cart` | `authenticate` | `none` | Người dùng đã đăng nhập |
| `/api/carts/sync` | `PUT` | `cart` | `authenticate` | `none` | Người dùng đã đăng nhập |
| `/api/carts/update-cart/:_id` | `PUT` | `cart` | `authenticate` | `none` | Người dùng đã đăng nhập |
| `/api/carts/delete-from-cart/:_id` | `DELETE` | `cart` | `authenticate` | `none` | Người dùng đã đăng nhập |
| `/api/carts/add-subscribe-plan-to-cart` | `POST` | `cart` | `authenticate` | `none` | Người dùng đã đăng nhập |
| `/api/carts/update-subscribe-cart` | `PUT` | `cart` | `authenticate` | `none` | Người dùng đã đăng nhập |
| `/api/carts/delete-from-subscribe-cart/:_id` | `DELETE` | `cart` | `authenticate` | `none` | Người dùng đã đăng nhập |
| `/api/carts/get-subscribe-cart/:_id` | `GET` | `cart` | `authenticate` | `none` | Người dùng đã đăng nhập |
| `/api/checkout/quote` | `POST` | `checkout` | `authenticate` | `none` | Người dùng đã đăng nhập |
| `/api/checkout/resolve-inventory/:_id` | `POST` | `checkout` | `authenticate` | `admin` | Chỉ Quản trị viên (Admin) |
| `/api/checkout/payment-events` | `GET` | `checkout` | `authenticate` | `admin` | Chỉ Quản trị viên (Admin) |
| `/api/checkout/sessions` | `POST` | `checkout` | `authenticate` | `customer` | Khách hàng (Chặn Merchant mua hàng) |
| `/api/checkout/sessions/:id` | `GET` | `checkout` | `authenticate` | `none` | Người dùng đã đăng nhập |
| `/api/checkout/sessions/:id/cancel` | `POST` | `checkout` | `authenticate` | `none` | Người dùng đã đăng nhập |
| `/api/checkout/check-out` | `POST` | `checkout` | `authenticate` | `customer` | Khách hàng (Chặn Merchant mua hàng) |
| `/api/checkout/order-status/:paymentCode` | `GET` | `checkout` | `authenticate` | `none` | Người dùng đã đăng nhập |
| `/api/checkout/sepay-webhook` | `POST` | `payments` | `verifyApiKey` | `none` | Hệ thống đối tác (SePay API Key) |
| `/api/checkout/cancel-session/:paymentCode` | `POST` | `checkout` | `authenticate` | `none` | Người dùng đã đăng nhập |
| `/api/checkout/cancel/:_id` | `POST` | `checkout` | `authenticate` | `none` | Người dùng đã đăng nhập |
| `/api/checkout/confirm-cod/:_id` | `POST` | `checkout` | `authenticate` | `admin` | Chỉ Quản trị viên (Admin) |
| `/api/checkout/mark-cod-delivered/:_id` | `POST` | `checkout` | `authenticate` | `admin` | Chỉ Quản trị viên (Admin) |
| `/api/checkout/pending-refunds` | `GET` | `payments` | `authenticate` | `admin` | Chỉ Quản trị viên (Admin) |
| `/api/checkout/complete-refund/:_id` | `POST` | `payments` | `authenticate` | `admin` | Chỉ Quản trị viên (Admin) |
| `/api/checkout/attempts/:kind/:key` | `GET` | `checkout` | `authenticate` | `none` | Người dùng đã đăng nhập |
| `/api/checkout/attempts/:kind/:key/terminate` | `POST` | `checkout` | `authenticate` | `none` | Người dùng đã đăng nhập |
| `/api/checkout/attempts/products/:key/terminate-with-body` | `POST` | `checkout` | `authenticate` | `none` | Người dùng đã đăng nhập |
| `/api/checkout/attempts/subscription/:key/terminate-with-body` | `POST` | `checkout` | `authenticate` | `none` | Người dùng đã đăng nhập |
| `/api/checkout/attempts/products/prepare` | `POST` | `checkout` | `authenticate` | `customer` | Khách hàng (Chặn Merchant mua hàng) |
| `/api/checkout/attempts/subscription/prepare` | `POST` | `checkout` | `authenticate` | `customer` | Khách hàng (Chặn Merchant mua hàng) |
| `/api/boxes/create-box` | `POST` | `boxes` | `authenticate` | `admin` | Chỉ Quản trị viên (Admin) |
| `/api/boxes/get-all-box` | `GET` | `boxes` | `none` | `none` | Công khai |
| `/api/boxes/public/:_id` | `GET` | `boxes` | `none` | `none` | Công khai |
| `/api/boxes/get-box-by-id/:_id` | `GET` | `boxes` | `authenticate` | `admin` | Chỉ Quản trị viên (Admin) |
| `/api/boxes/update-box/:_id` | `PUT` | `boxes` | `authenticate` | `admin` | Chỉ Quản trị viên (Admin) |
| `/api/boxes/adjust-stock/:_id` | `PATCH` | `boxes` | `authenticate` | `admin` | Chỉ Quản trị viên (Admin) |
| `/api/boxes/delete-box/:_id` | `DELETE` | `boxes` | `authenticate` | `admin` | Chỉ Quản trị viên (Admin) |
| `/api/boxes/get-products-in-box/:_id` | `GET` | `boxes` | `none` | `none` | Công khai |
| `/api/boxes/get-box-offer-discount-coupons` | `GET` | `boxes` | `none` | `none` | Công khai |
| `/api/home/health` | `GET` | `analytics/operations/health` | `none` | `none` | Công khai |
| `/api/home/live` | `GET` | `analytics/operations/health` | `none` | `none` | Công khai |
| `/api/home/login` | `POST` | `auth-users` | `none` | `none` | Công khai |
| `/api/home/refresh` | `POST` | `auth-users` | `refreshToken (cookie/body)` | `none` | Phiên làm việc qua Refresh Token |
| `/api/home/logout` | `POST` | `auth-users` | `authenticate` | `none` | Người dùng đã đăng nhập |
| `/api/home/forgot-password` | `POST` | `auth-users` | `none` | `none` | Công khai |
| `/api/home/reset-password` | `POST` | `auth-users` | `none` | `none` | Công khai |
| `/api/admin/notifications/stream-ticket` | `GET` | `notifications` | `authenticate` | `admin` | Chỉ Quản trị viên (Admin) |
| `/api/admin/notifications/stream` | `GET` | `notifications` | `stream-ticket (query)` | `none` | Vé truy cập một lần (Stream Ticket) |
| `/api/admin/notifications` | `GET` | `notifications` | `authenticate` | `admin` | Chỉ Quản trị viên (Admin) |
| `/api/admin/notifications/mark-all-read` | `PATCH` | `notifications` | `authenticate` | `admin` | Chỉ Quản trị viên (Admin) |
| `/api/admin/notifications/:_id/mark-read` | `PATCH` | `notifications` | `authenticate` | `admin` | Chỉ Quản trị viên (Admin) |
| `/api/admin/orders` | `GET` | `orders` | `authenticate` | `admin` | Chỉ Quản trị viên (Admin) |
| `/api/admin/orders/:_id` | `GET` | `orders` | `authenticate` | `admin` | Chỉ Quản trị viên (Admin) |
| `/api/admin/orders/:_id/status` | `POST` | `orders` | `authenticate` | `admin` | Chỉ Quản trị viên (Admin) |
| `/api/coupons/create-coupon` | `POST` | `catalog` | `authenticate` | `admin` | Chỉ Quản trị viên (Admin) |
| `/api/coupons/get-all-coupons` | `GET` | `catalog` | `authenticate` | `admin` | Chỉ Quản trị viên (Admin) |
| `/api/coupons/update-coupon/:_id` | `PUT` | `catalog` | `authenticate` | `admin` | Chỉ Quản trị viên (Admin) |
| `/api/coupons/delete-coupon/:_id` | `DELETE` | `catalog` | `authenticate` | `admin` | Chỉ Quản trị viên (Admin) |

---

## 3. Danh sách Sai lệch (Discrepancies) giữa Source và Tài liệu lịch sử / OpenAPI cũ

Theo **Quy tắc 1**: Mã nguồn là nguồn sự thật tối thượng (*Single Source of Truth*). Các tài liệu lịch sử (`docs/*.md`) và tệp `docs/api.openapi.json` chỉ dùng để đối chiếu. Dưới đây là bảng ghi nhận toàn bộ các điểm sai lệch thực tế:

| Hạng mục đối chiếu | Thực tế từ SOURCE | Tài liệu lịch sử / Yêu cầu ban đầu | Phân tích kỹ thuật & Bản chất sai lệch |
| :--- | :--- | :--- | :--- |
| **Số lượng file router** | **16 file `*Router.js` + 1 `index.js`** | 22 file `*Router.js` | **Lệch -6 file**: Trong thư mục `src/routes/` chỉ có đúng 16 router nghiệp vụ. Lịch sử git từ commit khởi tạo đến nay không tồn tại 22 file router. |
| **Tổng số route đăng ký** | **150 routes** | 177 routes (giả thiết) / 146 routes (`B02`) | **Lệch -27 routes so với 177, tăng +4 routes so với B02**: Express runtime và AST ghi nhận đúng 150 endpoint. Con số 177 không có căn cứ từ source. So với tài liệu `docs/B02-route-inventory.md` (146 routes), mã nguồn sau đợt B02 đã bổ sung 4 route cho luồng thanh toán SePay QR Checkout Sessions. |
| **4 Route Checkout Sessions** | Đã triển khai hoàn tất trong `checkOutRouter.js` (dòng 42-101) | Không có trong `docs/B02-route-inventory.md` | B02 lập inventory trước khi hoàn tất Phase 3 Refactoring. 4 route gồm: <br>• `POST /api/checkout/sessions`<br>• `GET /api/checkout/sessions/:id`<br>• `POST /api/checkout/sessions/:id/cancel`<br>• `POST /api/checkout/cancel-session/:paymentCode` |
| **Độ phủ OpenAPI cũ (`api.openapi.json`)** | Phủ toàn bộ 150 routes | Chỉ có **28 paths** (OpenAPI 3.0.3) | File `docs/api.openapi.json` chỉ là bản đặc tả rút gọn (sensitive subset) tại đợt B05, bỏ qua hầu hết catalog, boxes, cart, manager, subscriptions. File mới [docs/api/openapi.full.yaml](file:///c:/Users/84862/Desktop/totmart/TotMartAPI/docs/api/openapi.full.yaml) (OpenAPI 3.1) đã phủ đủ 100% (150 operations / 140 paths). |
| **Module không tồn tại** | **0 route** trong backend | Yêu cầu nhắc đến `campaigns`, `b2b`, `referrals`, `returns`, `reviews` | Hoàn toàn không có router, controller hay model nào cho các module này trong mã nguồn. Riêng trả hàng chỉ ghi nhận giá trị enum `status: returned` trên đơn hàng. |
| **Alias `/api/factory`, `/api/factories`** | Không có route nào | Nêu trong ví dụ yêu cầu ban đầu | Trong source, "factory" chỉ là module backend `src/services/orderFactory.js` và helper kiểm thử `tests/helpers/factories.js`, không phải route HTTP. |

---

## 4. Danh sách Chưa xác minh (Unverified / Technical Limitations)

Các điểm không thể xác nhận tuyệt đối chỉ bằng đọc mã nguồn tĩnh:

1. **Schema tham số không có Joi validation (56 routes)**:
   - 17 path parameters (ví dụ: `/:_id`, `/:id`, `/:userId`, `/:kind/:key`) và 24 query parameters (như `page`, `limit`, `keyword`, `search`, `status`, `brand`, `category`, `minPrice`, `maxPrice`, `isRead`, `available`) được parse thủ công trong controller. Mặc dù controller có kiểm tra logic, các ràng buộc này không được ép kiểu tự động bằng Joi ở route level. Đã đánh dấu rõ ràng *"suy ra từ controller"*.
2. **Các trường JSON dạng String tự do**:
   - Các trường như `giftPolicy`, `amenities`, `existingImages` trong multipart form được parse thủ công bằng `JSON.parse()` tại `parseMultipart` middleware. Ràng buộc sâu của các đối tượng này phụ thuộc vào dữ liệu runtime gửi lên.
3. **Phản hồi lỗi tầng sâu (Deep infrastructure crashes)**:
   - Khi socket database bị ngắt kết nối đột ngột hoặc lỗi phân giải DNS driver mà không phát ra mã lỗi chuẩn, hệ thống rơi vào fallback HTTP 500 với thông điệp che giấu an toàn trên staging/production: `"Lỗi hệ thống. Vui lòng thử lại."`.

---

## 5. Danh mục Nợ định danh Route (Route Naming Debt & Modernization Roadmap)

Hệ thống giữ nguyên 100% các route legacy theo **Quy tắc 2 (Không đổi tên route, không sửa Frontend)**. Dưới đây là bảng phân loại toàn diện các khoản nợ định danh và định danh RESTful chuẩn đề xuất cho các đợt phát hành tương lai:

### A. Lỗi chính tả tiếng Anh (Spelling Errors)

| Route hiện tại (Source) | Lỗi cụ thể | Định danh chuẩn đề xuất (RESTful) |
| :--- | :--- | :--- |
| `/api/subcribe-plans` | Sai chính tả `subcribe` (thiếu `s`) | `/api/subscribe-plans` hoặc `/api/subscriptions` |
| `/api/subcribe-plans/create-subscription-template` | Tiền tố sai chính tả `subcribe` | `POST /api/subscription-templates` |
| `/api/subcribe-plans/all-subscription-templates` | Tiền tố sai chính tả `subcribe` | `GET /api/subscription-templates` |
| `/api/subcribe-plans/get-subscription-template/:id` | Tiền tố sai chính tả `subcribe` | `GET /api/subscription-templates/:id` |
| `/api/subcribe-plans/update-subscription-template/:id` | Tiền tố sai chính tả `subcribe` | `PATCH /api/subscription-templates/:id` |
| `/api/subcribe-plans/delete-subscription-template/:id` | Tiền tố sai chính tả `subcribe` | `DELETE /api/subscription-templates/:id` |
| `/api/subcribe-plans/user-subscribe` | Động từ và tiền tố sai | `POST /api/subscriptions` |
| `/api/subcribe-plans/my-subscriptions` | Tiền tố sai chính tả | `GET /api/subscriptions/me` |
| `/api/carts/add-subscribe-plan-to-cart` | Định danh dài dòng | `POST /api/carts/subscriptions` |
| `/api/carts/get-subscribe-cart/:_id` | Động từ và param thừa | `GET /api/carts/subscription` |
| `/api/carts/update-subscribe-cart` | Chứa động từ | `PUT /api/carts/subscription` |
| `/api/carts/delete-from-subscribe-cart/:_id` | Chứa động từ | `DELETE /api/carts/subscription/:id` |

### B. Sử dụng động từ hành động trong URL (RPC-Style Verbs in Path)

| Nhóm Router | Route hiện tại | Method | Định danh chuẩn đề xuất |
| :--- | :--- | :---: | :--- |
| **Category** | `/api/categories/create-category` | POST | `POST /api/categories` |
| | `/api/categories/get-all-categories` | GET | `GET /api/categories` |
| | `/api/categories/get-root-categories` | GET | `GET /api/categories?root=true` |
| | `/api/categories/get-root-category` | GET | `GET /api/categories?root=true` *(Hợp nhất alias)* |
| | `/api/categories/get-category-by-id/:_id` | GET | `GET /api/categories/:_id` |
| | `/api/categories/get-products-by-category/:_id` | GET | `GET /api/categories/:_id/products` |
| | `/api/categories/update-category/:_id` | PUT | `PUT /api/categories/:_id` |
| | `/api/categories/delete-category/:_id` | DELETE | `DELETE /api/categories/:_id` |
| **Box** | `/api/boxes/create-box` | POST | `POST /api/boxes` |
| | `/api/boxes/get-all-box` | GET | `GET /api/boxes` |
| | `/api/boxes/get-box-by-id/:_id` | GET | `GET /api/boxes/:_id` |
| | `/api/boxes/update-box/:_id` | PUT | `PUT /api/boxes/:_id` |
| | `/api/boxes/delete-box/:_id` | DELETE | `DELETE /api/boxes/:_id` |
| | `/api/boxes/get-products-in-box/:_id` | GET | `GET /api/boxes/:_id/products` |
| | `/api/boxes/get-box-offer-discount-coupons` | GET | `GET /api/boxes/offers` |
| **Brand** | `/api/brands/create-brand` | POST | `POST /api/brands` |
| | `/api/brands/get-all-brands` | GET | `GET /api/brands` |
| | `/api/brands/update-brand/:_id` | PUT | `PUT /api/brands/:_id` |
| | `/api/brands/delete-brand/:_id` | DELETE | `DELETE /api/brands/:_id` |
| **Product** | `/api/products/create-product/` | POST | `POST /api/products` *(Bỏ trailing slash)* |
| | `/api/products/get-all-products/` | GET | `GET /api/products` *(Bỏ trailing slash)* |
| | `/api/products/get-products-by-id/:_id` | GET | `GET /api/products/:_id` |
| | `/api/products/update-product/:_id` | PUT | `PUT /api/products/:_id` |
| | `/api/products/delete-product/:_id` | DELETE | `DELETE /api/products/:_id` |
| **Coupon** | `/api/coupons/create-coupon` | POST | `POST /api/coupons` |
| | `/api/coupons/get-all-coupons` | GET | `GET /api/coupons` |
| | `/api/coupons/update-coupon/:_id` | PUT | `PUT /api/coupons/:_id` |
| | `/api/coupons/delete-coupon/:_id` | DELETE | `DELETE /api/coupons/:_id` |
| **User** | `/api/users/get-all-users` | GET | `GET /api/users` |
| | `/api/users/get-user-by-id/:_id` | GET | `GET /api/users/:_id` |
| | `/api/users/update-user/:_id` | PUT | `PUT /api/users/:_id` |
| | `/api/users/delete-user/:_id` | DELETE | `DELETE /api/users/:_id` |
| | `/api/users/lock-user/:_id` | DELETE | `POST /api/users/:_id/lock` |
| | `/api/users/unlock-user/:_id` | PATCH | `POST /api/users/:_id/unlock` |
| | `/api/users/update-address/:_id` | POST | `POST /api/users/:_id/addresses` |
| | `/api/users/edit-address/:_id/:address_id` | PUT | `PUT /api/users/:_id/addresses/:address_id` |
| | `/api/users/delete-address/:_id/:address_id` | DELETE | `DELETE /api/users/:_id/addresses/:address_id` |
| **Cart** | `/api/carts/get-cart/:_id` | GET | `GET /api/carts/me` |
| | `/api/carts/get-all-cart` | GET | `GET /api/carts` (Admin) |
| | `/api/carts/add-to-cart` | POST | `POST /api/carts/items` |
| | `/api/carts/update-cart/:_id` | PUT | `PUT /api/carts/items/:_id` |
| | `/api/carts/delete-from-cart/:_id` | DELETE | `DELETE /api/carts/items/:_id` |
| **Checkout** | `/api/checkout/check-out` | POST | `POST /api/checkout/orders` |

### C. Lộ trình Chuyển đổi Khuyến nghị (Migration Roadmap)

Nhằm đảm bảo không làm gián đoạn Companion Frontend Next.js đang chạy:
1. **Giai đoạn 1 (Hiện tại)**: Giữ nguyên 100% đường dẫn và hành vi legacy.
2. **Giai đoạn 2 (Dual Routing & Deprecation Notice)**: Đăng ký song song các route RESTful chuẩn mới, đồng thời gửi response header `Deprecation: true` và `Link: <new_path>; rel="successor-version"` trên các route cũ.
3. **Giai đoạn 3 (Đồng bộ Frontend)**: Cập nhật mã nguồn Next.js chuyển sang gọi route chuẩn mới.
4. **Giai đoạn 4 (Thu hồi / Sunset)**: Đóng và dọn dẹp legacy route sau thời hạn chuyển đổi (grace period tối thiểu 6 tháng).
