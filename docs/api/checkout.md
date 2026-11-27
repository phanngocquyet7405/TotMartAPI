# Tài liệu API: Quy Trình Đặt Hàng & Thanh Toán (checkout)

> **Mô tả chung:** Bao gồm báo giá (quote), phiên thanh toán trực tuyến SePay QR (sessions), đặt hàng COD/online (check-out), cơ chế fencing attempt (attempts), thăm dò trạng thái và hủy đơn.

**Tổng số endpoint:** 18 route

## Mục lục Endpoints

| Phương thức | Đường dẫn | Quyền truy cập | Mô tả ngắn |
| :--- | :--- | :--- | :--- |
| `POST` | [`/api/checkout/quote`](#post-apicheckoutquote) | `authenticate / none` | src/routes/checkOutRouter.js:22 |
| `POST` | [`/api/checkout/resolve-inventory/:_id`](#post-apicheckoutresolve-inventory_id) | `authenticate / admin` | src/routes/checkOutRouter.js:28 |
| `GET` | [`/api/checkout/payment-events`](#get-apicheckoutpayment-events) | `authenticate / admin` | src/routes/checkOutRouter.js:35 |
| `POST` | [`/api/checkout/sessions`](#post-apicheckoutsessions) | `authenticate / customer` | src/routes/checkOutRouter.js:43 |
| `GET` | [`/api/checkout/sessions/:id`](#get-apicheckoutsessionsid) | `authenticate / none` | src/routes/checkOutRouter.js:52 |
| `POST` | [`/api/checkout/sessions/:id/cancel`](#post-apicheckoutsessionsidcancel) | `authenticate / none` | src/routes/checkOutRouter.js:59 |
| `POST` | [`/api/checkout/check-out`](#post-apicheckoutcheck-out) | `authenticate / customer` | src/routes/checkOutRouter.js:68 |
| `GET` | [`/api/checkout/order-status/:paymentCode`](#get-apicheckoutorder-statuspaymentcode) | `authenticate / none` | src/routes/checkOutRouter.js:78 |
| `POST` | [`/api/checkout/cancel-session/:paymentCode`](#post-apicheckoutcancel-sessionpaymentcode) | `authenticate / none` | src/routes/checkOutRouter.js:95 |
| `POST` | [`/api/checkout/cancel/:_id`](#post-apicheckoutcancel_id) | `authenticate / none` | src/routes/checkOutRouter.js:104 |
| `POST` | [`/api/checkout/confirm-cod/:_id`](#post-apicheckoutconfirm-cod_id) | `authenticate / admin` | src/routes/checkOutRouter.js:113 |
| `POST` | [`/api/checkout/mark-cod-delivered/:_id`](#post-apicheckoutmark-cod-delivered_id) | `authenticate / admin` | src/routes/checkOutRouter.js:122 |
| `GET` | [`/api/checkout/attempts/:kind/:key`](#get-apicheckoutattemptskindkey) | `authenticate / none` | src/routes/checkOutRouter.js:174 |
| `POST` | [`/api/checkout/attempts/:kind/:key/terminate`](#post-apicheckoutattemptskindkeyterminate) | `authenticate / none` | src/routes/checkOutRouter.js:175 |
| `POST` | [`/api/checkout/attempts/products/:key/terminate-with-body`](#post-apicheckoutattemptsproductskeyterminate-with-body) | `authenticate / none` | src/routes/checkOutRouter.js:184 |
| `POST` | [`/api/checkout/attempts/subscription/:key/terminate-with-body`](#post-apicheckoutattemptssubscriptionkeyterminate-with-body) | `authenticate / none` | src/routes/checkOutRouter.js:184 |
| `POST` | [`/api/checkout/attempts/products/prepare`](#post-apicheckoutattemptsproductsprepare) | `authenticate / customer` | src/routes/checkOutRouter.js:206 |
| `POST` | [`/api/checkout/attempts/subscription/prepare`](#post-apicheckoutattemptssubscriptionprepare) | `authenticate / customer` | src/routes/checkOutRouter.js:206 |

## Chi tiết Endpoints

---

### `POST` /api/checkout/quote

**Mô tả:** Endpoint `POST /api/checkout/quote` thuộc router `src/routes/checkOutRouter.js` (dòng 22).

- **Phương thức:** `POST`
- **Đường dẫn đầy đủ:** `/api/checkout/quote`
- **Xác thực (Auth):** `authenticate`
- **Phân quyền (Role):** `none`
- **Rate Limit:** Không áp dụng limiter chuyên biệt (chỉ chịu giới hạn global Express)

#### Headers yêu cầu

| Header | Kiểu | Bắt buộc | Mô tả & Ràng buộc |
| :--- | :--- | :---: | :--- |
| `Authorization` | `string` | Không | Bearer JWT token (bắt buộc nếu không dùng cookie auth) (Regex: `^Bearer [A-Za-z0-9-_=]+\.[A-Za-z0-9-_=]+\.?[A-Za-z0-9-_.+/=]*$`) |
| `X-TotMart-Request` | `string` | Không | CSRF token protection: Giá trị "1" bắt buộc khi ghi dữ liệu bằng Cookie mà không kèm Authorization header (Regex: `^1$`) |

#### Dữ liệu gửi lên (Request Body) *(Nguồn: joi, Content-Type: `application/json`)*

| Trường | Kiểu dữ liệu | Bắt buộc | Mặc định | Ràng buộc kiểm thực |
| :--- | :--- | :---: | :--- | :--- |
| `items` | `array<object>` | **Có** | `none` | max: 100 |
| ↳ `items.productId` | `string` | Không | `none` | hex: true, length: 24 |
| ↳ `items.boxId` | `string` | Không | `none` | hex: true, length: 24 |
| ↳ `items.gift` | `object` | Không | `none` |  |
| ↳ `items.lineId` | `string` | Không | `none` | hex: true, length: 64 |
| ↳ `items.quantity` | `number` | **Có** | `none` | integer: true, min: 1, max: 999 |
| `couponCode` | `string` | Không | `none` | trim: true, min: 3, max: 30 |

#### Ví dụ Request

```bash
curl -X POST "https://api.totmart.vn/api/checkout/quote" \
  -H "Authorization: Bearer <dummy_jwt_token>" \
  -H "X-TotMart-Request: 1" \
  -H "Content-Type: application/json" \
  -d '{"items":[{"productId":"66f1234567890abcdef12345","boxId":"66f1234567890abcdef12345","gift":{"wrap":"giá trị mẫu","message":"giá trị mẫu"},"lineId":"66f1234567890abcdef12345","quantity":2}],"couponCode":"giá trị mẫu"}'
```

#### Ví dụ Response Thành Công (`HTTP 200`)

```json
{
  "success": true,
  "message": "Thao tác thành công",
  "data": {
    "_id": "66f1234567890abcdef12345",
    "name": "Đối tượng kết quả",
    "createdAt": "2026-11-23T08:00:00.000Z"
  }
}
```

#### Bảng mã lỗi có thể gặp

| HTTP Status | Mã lỗi (code) | Thông điệp (message) | Điều kiện kích hoạt |
| :---: | :--- | :--- | :--- |
| `400` | none | Validation failed | Khi vi phạm điều kiện tương ứng của endpoint |
| `401` | none | No token provided / Invalid or expired token | Khi vi phạm điều kiện tương ứng của endpoint |
| `403` | none | Missing request verification header (nếu gửi cookie mà thiếu X-TotMart-Request: 1) | Khi vi phạm điều kiện tương ứng của endpoint |
| `409` | none | Xung đột dữ liệu / VersionError / Trùng lặp duy nhất | Khi vi phạm điều kiện tương ứng của endpoint |
| `500` | none | Lỗi hệ thống. Vui lòng thử lại. | Khi vi phạm điều kiện tương ứng của endpoint |
| `503` | `SERVER_STARTING` | Database/Redis tạm thời không khả dụng hoặc server đang khởi động | Khi vi phạm điều kiện tương ứng của endpoint |

> [!IMPORTANT]
> **Bảo toàn tính Idempotency & Retry:** Endpoint này áp dụng khóa revision và kiểm tra idempotency nghiêm ngặt gắn liền với `userId`, `kind`, `key` và mã băm payload gốc. Khi gặp lỗi kết nối hoặc timeout (unknown-commit), client phải thực hiện retry với **chính xác key và payload ban đầu** để nhận lại kết quả an toàn mà không sợ trùng lặp giao dịch.


---

### `POST` /api/checkout/resolve-inventory/:_id

**Mô tả:** Endpoint `POST /api/checkout/resolve-inventory/:_id` thuộc router `src/routes/checkOutRouter.js` (dòng 28).

- **Phương thức:** `POST`
- **Đường dẫn đầy đủ:** `/api/checkout/resolve-inventory/:_id`
- **Xác thực (Auth):** `authenticate`
- **Phân quyền (Role):** `admin`
- **Rate Limit:** Không áp dụng limiter chuyên biệt (chỉ chịu giới hạn global Express)

#### Headers yêu cầu

| Header | Kiểu | Bắt buộc | Mô tả & Ràng buộc |
| :--- | :--- | :---: | :--- |
| `Authorization` | `string` | Không | Bearer JWT token (bắt buộc nếu không dùng cookie auth) (Regex: `^Bearer [A-Za-z0-9-_=]+\.[A-Za-z0-9-_=]+\.?[A-Za-z0-9-_.+/=]*$`) |
| `X-TotMart-Request` | `string` | Không | CSRF token protection: Giá trị "1" bắt buộc khi ghi dữ liệu bằng Cookie mà không kèm Authorization header (Regex: `^1$`) |

#### Tham số đường dẫn (Path Parameters) *(Nguồn: joi)*

| Tham số | Kiểu dữ liệu | Bắt buộc | Ràng buộc & Mô tả |
| :--- | :--- | :---: | :--- |
| `_id` | `string` | **Có** |  (hex: true, length: 24) |

#### Ví dụ Request

```bash
curl -X POST "https://api.totmart.vn/api/checkout/resolve-inventory/66f1234567890abcdef12345" \
  -H "Authorization: Bearer <dummy_jwt_token>" \
  -H "X-TotMart-Request: 1"
```

#### Ví dụ Response Thành Công (`HTTP 200`)

```json
{
  "success": true,
  "message": "Thao tác thành công",
  "data": {
    "_id": "66f1234567890abcdef12345",
    "name": "Đối tượng kết quả",
    "createdAt": "2026-11-23T08:00:00.000Z"
  }
}
```

#### Bảng mã lỗi có thể gặp

| HTTP Status | Mã lỗi (code) | Thông điệp (message) | Điều kiện kích hoạt |
| :---: | :--- | :--- | :--- |
| `400` | none | Validation failed | Khi vi phạm điều kiện tương ứng của endpoint |
| `401` | none | No token provided / Invalid or expired token | Khi vi phạm điều kiện tương ứng của endpoint |
| `403` | none | Access denied! Admins only | Khi vi phạm điều kiện tương ứng của endpoint |
| `403` | none | Missing request verification header (nếu gửi cookie mà thiếu X-TotMart-Request: 1) | Khi vi phạm điều kiện tương ứng của endpoint |
| `404` | none | Không tìm thấy tài nguyên (Resource not found) | Khi vi phạm điều kiện tương ứng của endpoint |
| `409` | none | Xung đột dữ liệu / VersionError / Trùng lặp duy nhất | Khi vi phạm điều kiện tương ứng của endpoint |
| `500` | none | Lỗi hệ thống. Vui lòng thử lại. | Khi vi phạm điều kiện tương ứng của endpoint |
| `503` | `SERVER_STARTING` | Database/Redis tạm thời không khả dụng hoặc server đang khởi động | Khi vi phạm điều kiện tương ứng của endpoint |

> [!IMPORTANT]
> **Bảo toàn tính Idempotency & Retry:** Endpoint này áp dụng khóa revision và kiểm tra idempotency nghiêm ngặt gắn liền với `userId`, `kind`, `key` và mã băm payload gốc. Khi gặp lỗi kết nối hoặc timeout (unknown-commit), client phải thực hiện retry với **chính xác key và payload ban đầu** để nhận lại kết quả an toàn mà không sợ trùng lặp giao dịch.


---

### `GET` /api/checkout/payment-events

**Mô tả:** Endpoint `GET /api/checkout/payment-events` thuộc router `src/routes/checkOutRouter.js` (dòng 35).

- **Phương thức:** `GET`
- **Đường dẫn đầy đủ:** `/api/checkout/payment-events`
- **Xác thực (Auth):** `authenticate`
- **Phân quyền (Role):** `admin`
- **Rate Limit:** Không áp dụng limiter chuyên biệt (chỉ chịu giới hạn global Express)

#### Headers yêu cầu

| Header | Kiểu | Bắt buộc | Mô tả & Ràng buộc |
| :--- | :--- | :---: | :--- |
| `Authorization` | `string` | Không | Bearer JWT token (bắt buộc nếu không dùng cookie auth) (Regex: `^Bearer [A-Za-z0-9-_=]+\.[A-Za-z0-9-_=]+\.?[A-Za-z0-9-_.+/=]*$`) |

#### Tham số truy vấn (Query Parameters) *(Nguồn: suy ra từ controller)*

| Tham số | Kiểu dữ liệu | Bắt buộc | Mặc định | Ràng buộc & Mô tả |
| :--- | :--- | :---: | :--- | :--- |
| `page` | `integer` | Không | `1` | Trang (min: 1) |
| `limit` | `integer` | Không | `50` | Số bản ghi (min: 1, max: 100) |
| `state` | `string` | Không | `none` | Lọc theo trạng thái PaymentEvent (enum: [pending, processed, legacy_processed, legacy_review, ...]) |

#### Ví dụ Request

```bash
curl -X GET "https://api.totmart.vn/api/checkout/payment-events" \
  -H "Authorization: Bearer <dummy_jwt_token>"
```

#### Ví dụ Response Thành Công (`HTTP 200`)

```json
{
  "success": true,
  "data": [
    {
      "_id": "66f1234567890abcdef12345",
      "name": "Mẫu bản ghi dữ liệu",
      "createdAt": "2026-11-23T08:00:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 1,
    "totalPages": 1
  }
}
```

#### Bảng mã lỗi có thể gặp

| HTTP Status | Mã lỗi (code) | Thông điệp (message) | Điều kiện kích hoạt |
| :---: | :--- | :--- | :--- |
| `401` | none | No token provided / Invalid or expired token | Khi vi phạm điều kiện tương ứng của endpoint |
| `403` | none | Access denied! Admins only | Khi vi phạm điều kiện tương ứng của endpoint |
| `404` | none | Không tìm thấy tài nguyên (Resource not found) | Khi vi phạm điều kiện tương ứng của endpoint |
| `500` | none | Lỗi hệ thống. Vui lòng thử lại. | Khi vi phạm điều kiện tương ứng của endpoint |
| `503` | `SERVER_STARTING` | Database/Redis tạm thời không khả dụng hoặc server đang khởi động | Khi vi phạm điều kiện tương ứng của endpoint |

> [!IMPORTANT]
> **Bảo toàn tính Idempotency & Retry:** Endpoint này áp dụng khóa revision và kiểm tra idempotency nghiêm ngặt gắn liền với `userId`, `kind`, `key` và mã băm payload gốc. Khi gặp lỗi kết nối hoặc timeout (unknown-commit), client phải thực hiện retry với **chính xác key và payload ban đầu** để nhận lại kết quả an toàn mà không sợ trùng lặp giao dịch.


---

### `POST` /api/checkout/sessions

**Mô tả:** Endpoint `POST /api/checkout/sessions` thuộc router `src/routes/checkOutRouter.js` (dòng 43).

- **Phương thức:** `POST`
- **Đường dẫn đầy đủ:** `/api/checkout/sessions`
- **Xác thực (Auth):** `authenticate`
- **Phân quyền (Role):** `customer`
- **Rate Limit:** `checkoutLimiter`

#### Headers yêu cầu

| Header | Kiểu | Bắt buộc | Mô tả & Ràng buộc |
| :--- | :--- | :---: | :--- |
| `Authorization` | `string` | Không | Bearer JWT token (bắt buộc nếu không dùng cookie auth) (Regex: `^Bearer [A-Za-z0-9-_=]+\.[A-Za-z0-9-_=]+\.?[A-Za-z0-9-_.+/=]*$`) |
| `X-TotMart-Request` | `string` | Không | CSRF token protection: Giá trị "1" bắt buộc khi ghi dữ liệu bằng Cookie mà không kèm Authorization header (Regex: `^1$`) |
| `Idempotency-Key` | `string` | **Có** | Khóa chống lặp giao dịch 16–128 ký tự (chữ, số, gạch dưới, gạch ngang) (Regex: `^[A-Za-z0-9_-]{16,128}$`) |

#### Dữ liệu gửi lên (Request Body) *(Nguồn: joi, Content-Type: `application/json`)*

| Trường | Kiểu dữ liệu | Bắt buộc | Mặc định | Ràng buộc kiểm thực |
| :--- | :--- | :---: | :--- | :--- |
| `addressHash` | `string` | Không | `none` | hex: true, length: 64 |
| `addressId` | `string` | **Có** | `none` | hex: true, length: 24 |
| `paymentMethod` | `string` | Không | `online` | enum: ['online'] |
| `note` | `string` | Không | `none` | max: 500, allow: '' |
| `quoteFingerprint` | `string` | Không | `none` | hex: true, length: 64 |
| `couponCode` | `string` | Không | `none` | trim: true, min: 3, max: 30 |

#### Ví dụ Request

```bash
curl -X POST "https://api.totmart.vn/api/checkout/sessions" \
  -H "Authorization: Bearer <dummy_jwt_token>" \
  -H "X-TotMart-Request: 1" \
  -H "Idempotency-Key: idempotency_key_sample12345678" \
  -H "Content-Type: application/json" \
  -d '{"addressHash":"giá trị mẫu","addressId":"66f1234567890abcdef12345","paymentMethod":"online","note":"Giao giờ hành chính","quoteFingerprint":"giá trị mẫu","couponCode":"giá trị mẫu"}'
```

#### Ví dụ Response Thành Công (`HTTP 201`)

```json
{
  "success": true,
  "message": "Thao tác thành công",
  "data": {
    "_id": "66f1234567890abcdef12345",
    "name": "Đối tượng kết quả",
    "createdAt": "2026-11-23T08:00:00.000Z"
  }
}
```

#### Bảng mã lỗi có thể gặp

| HTTP Status | Mã lỗi (code) | Thông điệp (message) | Điều kiện kích hoạt |
| :---: | :--- | :--- | :--- |
| `400` | none | Validation failed | Khi vi phạm điều kiện tương ứng của endpoint |
| `401` | none | No token provided / Invalid or expired token | Khi vi phạm điều kiện tương ứng của endpoint |
| `403` | none | Tài khoản merchant chỉ vận hành cửa hàng; dùng tài khoản khách hàng để mua hàng | Khi vi phạm điều kiện tương ứng của endpoint |
| `403` | none | Missing request verification header (nếu gửi cookie mà thiếu X-TotMart-Request: 1) | Khi vi phạm điều kiện tương ứng của endpoint |
| `409` | none | Xung đột dữ liệu / VersionError / Trùng lặp duy nhất | Khi vi phạm điều kiện tương ứng của endpoint |
| `429` | none | Too Many Requests (vượt ngưỡng rate limit) | Khi vi phạm điều kiện tương ứng của endpoint |
| `500` | none | Lỗi hệ thống. Vui lòng thử lại. | Khi vi phạm điều kiện tương ứng của endpoint |
| `503` | `SERVER_STARTING` | Database/Redis tạm thời không khả dụng hoặc server đang khởi động | Khi vi phạm điều kiện tương ứng của endpoint |

> [!IMPORTANT]
> **Bảo toàn tính Idempotency & Retry:** Endpoint này áp dụng khóa revision và kiểm tra idempotency nghiêm ngặt gắn liền với `userId`, `kind`, `key` và mã băm payload gốc. Khi gặp lỗi kết nối hoặc timeout (unknown-commit), client phải thực hiện retry với **chính xác key và payload ban đầu** để nhận lại kết quả an toàn mà không sợ trùng lặp giao dịch.


---

### `GET` /api/checkout/sessions/:id

**Mô tả:** Endpoint `GET /api/checkout/sessions/:id` thuộc router `src/routes/checkOutRouter.js` (dòng 52).

- **Phương thức:** `GET`
- **Đường dẫn đầy đủ:** `/api/checkout/sessions/:id`
- **Xác thực (Auth):** `authenticate`
- **Phân quyền (Role):** `none`
- **Rate Limit:** Không áp dụng limiter chuyên biệt (chỉ chịu giới hạn global Express)

#### Headers yêu cầu

| Header | Kiểu | Bắt buộc | Mô tả & Ràng buộc |
| :--- | :--- | :---: | :--- |
| `Authorization` | `string` | Không | Bearer JWT token (bắt buộc nếu không dùng cookie auth) (Regex: `^Bearer [A-Za-z0-9-_=]+\.[A-Za-z0-9-_=]+\.?[A-Za-z0-9-_.+/=]*$`) |

#### Tham số đường dẫn (Path Parameters) *(Nguồn: joi)*

| Tham số | Kiểu dữ liệu | Bắt buộc | Ràng buộc & Mô tả |
| :--- | :--- | :---: | :--- |
| `id` | `string` | **Có** |  (trim: true, min: 1, max: 100) |

#### Ví dụ Request

```bash
curl -X GET "https://api.totmart.vn/api/checkout/sessions/66f1234567890abcdef12345" \
  -H "Authorization: Bearer <dummy_jwt_token>"
```

#### Ví dụ Response Thành Công (`HTTP 200`)

```json
{
  "success": true,
  "message": "Thao tác thành công",
  "data": {
    "_id": "66f1234567890abcdef12345",
    "name": "Đối tượng kết quả",
    "createdAt": "2026-11-23T08:00:00.000Z"
  }
}
```

#### Bảng mã lỗi có thể gặp

| HTTP Status | Mã lỗi (code) | Thông điệp (message) | Điều kiện kích hoạt |
| :---: | :--- | :--- | :--- |
| `400` | none | Validation failed | Khi vi phạm điều kiện tương ứng của endpoint |
| `401` | none | No token provided / Invalid or expired token | Khi vi phạm điều kiện tương ứng của endpoint |
| `404` | none | Không tìm thấy tài nguyên (Resource not found) | Khi vi phạm điều kiện tương ứng của endpoint |
| `500` | none | Lỗi hệ thống. Vui lòng thử lại. | Khi vi phạm điều kiện tương ứng của endpoint |
| `503` | `SERVER_STARTING` | Database/Redis tạm thời không khả dụng hoặc server đang khởi động | Khi vi phạm điều kiện tương ứng của endpoint |

> [!IMPORTANT]
> **Bảo toàn tính Idempotency & Retry:** Endpoint này áp dụng khóa revision và kiểm tra idempotency nghiêm ngặt gắn liền với `userId`, `kind`, `key` và mã băm payload gốc. Khi gặp lỗi kết nối hoặc timeout (unknown-commit), client phải thực hiện retry với **chính xác key và payload ban đầu** để nhận lại kết quả an toàn mà không sợ trùng lặp giao dịch.


---

### `POST` /api/checkout/sessions/:id/cancel

**Mô tả:** Endpoint `POST /api/checkout/sessions/:id/cancel` thuộc router `src/routes/checkOutRouter.js` (dòng 59).

- **Phương thức:** `POST`
- **Đường dẫn đầy đủ:** `/api/checkout/sessions/:id/cancel`
- **Xác thực (Auth):** `authenticate`
- **Phân quyền (Role):** `none`
- **Rate Limit:** Không áp dụng limiter chuyên biệt (chỉ chịu giới hạn global Express)

#### Headers yêu cầu

| Header | Kiểu | Bắt buộc | Mô tả & Ràng buộc |
| :--- | :--- | :---: | :--- |
| `Authorization` | `string` | Không | Bearer JWT token (bắt buộc nếu không dùng cookie auth) (Regex: `^Bearer [A-Za-z0-9-_=]+\.[A-Za-z0-9-_=]+\.?[A-Za-z0-9-_.+/=]*$`) |
| `X-TotMart-Request` | `string` | Không | CSRF token protection: Giá trị "1" bắt buộc khi ghi dữ liệu bằng Cookie mà không kèm Authorization header (Regex: `^1$`) |

#### Tham số đường dẫn (Path Parameters) *(Nguồn: joi)*

| Tham số | Kiểu dữ liệu | Bắt buộc | Ràng buộc & Mô tả |
| :--- | :--- | :---: | :--- |
| `id` | `string` | **Có** |  (trim: true, min: 1, max: 100) |

#### Dữ liệu gửi lên (Request Body) *(Nguồn: joi, Content-Type: `application/json`)*

| Trường | Kiểu dữ liệu | Bắt buộc | Mặc định | Ràng buộc kiểm thực |
| :--- | :--- | :---: | :--- | :--- |
| `reason` | `string` | Không | `none` | trim: true, max: 500, allow: '' |

#### Ví dụ Request

```bash
curl -X POST "https://api.totmart.vn/api/checkout/sessions/66f1234567890abcdef12345/cancel" \
  -H "Authorization: Bearer <dummy_jwt_token>" \
  -H "X-TotMart-Request: 1" \
  -H "Content-Type: application/json" \
  -d '{"reason":"Khách yêu cầu hủy đơn trước khi giao"}'
```

#### Ví dụ Response Thành Công (`HTTP 200`)

```json
{
  "success": true,
  "message": "Thao tác thành công",
  "data": {
    "_id": "66f1234567890abcdef12345",
    "name": "Đối tượng kết quả",
    "createdAt": "2026-11-23T08:00:00.000Z"
  }
}
```

#### Bảng mã lỗi có thể gặp

| HTTP Status | Mã lỗi (code) | Thông điệp (message) | Điều kiện kích hoạt |
| :---: | :--- | :--- | :--- |
| `400` | none | Validation failed | Khi vi phạm điều kiện tương ứng của endpoint |
| `401` | none | No token provided / Invalid or expired token | Khi vi phạm điều kiện tương ứng của endpoint |
| `403` | none | Missing request verification header (nếu gửi cookie mà thiếu X-TotMart-Request: 1) | Khi vi phạm điều kiện tương ứng của endpoint |
| `404` | none | Không tìm thấy tài nguyên (Resource not found) | Khi vi phạm điều kiện tương ứng của endpoint |
| `409` | none | Xung đột dữ liệu / VersionError / Trùng lặp duy nhất | Khi vi phạm điều kiện tương ứng của endpoint |
| `500` | none | Lỗi hệ thống. Vui lòng thử lại. | Khi vi phạm điều kiện tương ứng của endpoint |
| `503` | `SERVER_STARTING` | Database/Redis tạm thời không khả dụng hoặc server đang khởi động | Khi vi phạm điều kiện tương ứng của endpoint |

> [!IMPORTANT]
> **Bảo toàn tính Idempotency & Retry:** Endpoint này áp dụng khóa revision và kiểm tra idempotency nghiêm ngặt gắn liền với `userId`, `kind`, `key` và mã băm payload gốc. Khi gặp lỗi kết nối hoặc timeout (unknown-commit), client phải thực hiện retry với **chính xác key và payload ban đầu** để nhận lại kết quả an toàn mà không sợ trùng lặp giao dịch.


---

### `POST` /api/checkout/check-out

**Mô tả:** Endpoint `POST /api/checkout/check-out` thuộc router `src/routes/checkOutRouter.js` (dòng 68).

- **Phương thức:** `POST`
- **Đường dẫn đầy đủ:** `/api/checkout/check-out`
- **Xác thực (Auth):** `authenticate`
- **Phân quyền (Role):** `customer`
- **Rate Limit:** `checkoutLimiter`

#### Headers yêu cầu

| Header | Kiểu | Bắt buộc | Mô tả & Ràng buộc |
| :--- | :--- | :---: | :--- |
| `Authorization` | `string` | Không | Bearer JWT token (bắt buộc nếu không dùng cookie auth) (Regex: `^Bearer [A-Za-z0-9-_=]+\.[A-Za-z0-9-_=]+\.?[A-Za-z0-9-_.+/=]*$`) |
| `X-TotMart-Request` | `string` | Không | CSRF token protection: Giá trị "1" bắt buộc khi ghi dữ liệu bằng Cookie mà không kèm Authorization header (Regex: `^1$`) |
| `Idempotency-Key` | `string` | **Có** | Khóa chống lặp giao dịch 16–128 ký tự (chữ, số, gạch dưới, gạch ngang) (Regex: `^[A-Za-z0-9_-]{16,128}$`) |

#### Dữ liệu gửi lên (Request Body) *(Nguồn: joi, Content-Type: `application/json`)*

| Trường | Kiểu dữ liệu | Bắt buộc | Mặc định | Ràng buộc kiểm thực |
| :--- | :--- | :---: | :--- | :--- |
| `addressHash` | `string` | Không | `none` | hex: true, length: 64 |
| `addressId` | `string` | **Có** | `none` | hex: true, length: 24 |
| `paymentMethod` | `string` | **Có** | `none` | enum: ['cod', 'online'] |
| `note` | `string` | Không | `none` | max: 500, allow: '' |
| `quoteFingerprint` | `string` | Không | `none` | hex: true, length: 64 |
| `couponCode` | `string` | Không | `none` | trim: true, min: 3, max: 30 |

#### Ví dụ Request

```bash
curl -X POST "https://api.totmart.vn/api/checkout/check-out" \
  -H "Authorization: Bearer <dummy_jwt_token>" \
  -H "X-TotMart-Request: 1" \
  -H "Idempotency-Key: idempotency_key_sample12345678" \
  -H "Content-Type: application/json" \
  -d '{"addressHash":"giá trị mẫu","addressId":"66f1234567890abcdef12345","paymentMethod":"online","note":"Giao giờ hành chính","quoteFingerprint":"giá trị mẫu","couponCode":"giá trị mẫu"}'
```

#### Ví dụ Response Thành Công (`HTTP 200`)

```json
{
  "success": true,
  "message": "Thao tác thành công",
  "data": {
    "_id": "66f1234567890abcdef12345",
    "name": "Đối tượng kết quả",
    "createdAt": "2026-11-23T08:00:00.000Z"
  }
}
```

#### Bảng mã lỗi có thể gặp

| HTTP Status | Mã lỗi (code) | Thông điệp (message) | Điều kiện kích hoạt |
| :---: | :--- | :--- | :--- |
| `400` | none | Validation failed | Khi vi phạm điều kiện tương ứng của endpoint |
| `401` | none | No token provided / Invalid or expired token | Khi vi phạm điều kiện tương ứng của endpoint |
| `403` | none | Tài khoản merchant chỉ vận hành cửa hàng; dùng tài khoản khách hàng để mua hàng | Khi vi phạm điều kiện tương ứng của endpoint |
| `403` | none | Missing request verification header (nếu gửi cookie mà thiếu X-TotMart-Request: 1) | Khi vi phạm điều kiện tương ứng của endpoint |
| `409` | none | Xung đột dữ liệu / VersionError / Trùng lặp duy nhất | Khi vi phạm điều kiện tương ứng của endpoint |
| `429` | none | Too Many Requests (vượt ngưỡng rate limit) | Khi vi phạm điều kiện tương ứng của endpoint |
| `500` | none | Lỗi hệ thống. Vui lòng thử lại. | Khi vi phạm điều kiện tương ứng của endpoint |
| `503` | `SERVER_STARTING` | Database/Redis tạm thời không khả dụng hoặc server đang khởi động | Khi vi phạm điều kiện tương ứng của endpoint |

> [!IMPORTANT]
> **Bảo toàn tính Idempotency & Retry:** Endpoint này áp dụng khóa revision và kiểm tra idempotency nghiêm ngặt gắn liền với `userId`, `kind`, `key` và mã băm payload gốc. Khi gặp lỗi kết nối hoặc timeout (unknown-commit), client phải thực hiện retry với **chính xác key và payload ban đầu** để nhận lại kết quả an toàn mà không sợ trùng lặp giao dịch.


---

### `GET` /api/checkout/order-status/:paymentCode

**Mô tả:** Endpoint `GET /api/checkout/order-status/:paymentCode` thuộc router `src/routes/checkOutRouter.js` (dòng 78).

- **Phương thức:** `GET`
- **Đường dẫn đầy đủ:** `/api/checkout/order-status/:paymentCode`
- **Xác thực (Auth):** `authenticate`
- **Phân quyền (Role):** `none`
- **Rate Limit:** Không áp dụng limiter chuyên biệt (chỉ chịu giới hạn global Express)

#### Headers yêu cầu

| Header | Kiểu | Bắt buộc | Mô tả & Ràng buộc |
| :--- | :--- | :---: | :--- |
| `Authorization` | `string` | Không | Bearer JWT token (bắt buộc nếu không dùng cookie auth) (Regex: `^Bearer [A-Za-z0-9-_=]+\.[A-Za-z0-9-_=]+\.?[A-Za-z0-9-_.+/=]*$`) |

#### Tham số đường dẫn (Path Parameters) *(Nguồn: joi)*

| Tham số | Kiểu dữ liệu | Bắt buộc | Ràng buộc & Mô tả |
| :--- | :--- | :---: | :--- |
| `paymentCode` | `string` | **Có** |  (trim: true, regex: /^TMART[A-Z0-9]+$/, max: 50) |

#### Ví dụ Request

```bash
curl -X GET "https://api.totmart.vn/api/checkout/order-status/66f1234567890abcdef12345" \
  -H "Authorization: Bearer <dummy_jwt_token>"
```

#### Ví dụ Response Thành Công (`HTTP 200`)

```json
{
  "success": true,
  "message": "Thao tác thành công",
  "data": {
    "_id": "66f1234567890abcdef12345",
    "name": "Đối tượng kết quả",
    "createdAt": "2026-11-23T08:00:00.000Z"
  }
}
```

#### Bảng mã lỗi có thể gặp

| HTTP Status | Mã lỗi (code) | Thông điệp (message) | Điều kiện kích hoạt |
| :---: | :--- | :--- | :--- |
| `400` | none | Validation failed | Khi vi phạm điều kiện tương ứng của endpoint |
| `401` | none | No token provided / Invalid or expired token | Khi vi phạm điều kiện tương ứng của endpoint |
| `404` | none | Không tìm thấy tài nguyên (Resource not found) | Khi vi phạm điều kiện tương ứng của endpoint |
| `500` | none | Lỗi hệ thống. Vui lòng thử lại. | Khi vi phạm điều kiện tương ứng của endpoint |
| `503` | `SERVER_STARTING` | Database/Redis tạm thời không khả dụng hoặc server đang khởi động | Khi vi phạm điều kiện tương ứng của endpoint |

> [!IMPORTANT]
> **Bảo toàn tính Idempotency & Retry:** Endpoint này áp dụng khóa revision và kiểm tra idempotency nghiêm ngặt gắn liền với `userId`, `kind`, `key` và mã băm payload gốc. Khi gặp lỗi kết nối hoặc timeout (unknown-commit), client phải thực hiện retry với **chính xác key và payload ban đầu** để nhận lại kết quả an toàn mà không sợ trùng lặp giao dịch.


---

### `POST` /api/checkout/cancel-session/:paymentCode

**Mô tả:** Endpoint `POST /api/checkout/cancel-session/:paymentCode` thuộc router `src/routes/checkOutRouter.js` (dòng 95).

- **Phương thức:** `POST`
- **Đường dẫn đầy đủ:** `/api/checkout/cancel-session/:paymentCode`
- **Xác thực (Auth):** `authenticate`
- **Phân quyền (Role):** `none`
- **Rate Limit:** Không áp dụng limiter chuyên biệt (chỉ chịu giới hạn global Express)

#### Headers yêu cầu

| Header | Kiểu | Bắt buộc | Mô tả & Ràng buộc |
| :--- | :--- | :---: | :--- |
| `Authorization` | `string` | Không | Bearer JWT token (bắt buộc nếu không dùng cookie auth) (Regex: `^Bearer [A-Za-z0-9-_=]+\.[A-Za-z0-9-_=]+\.?[A-Za-z0-9-_.+/=]*$`) |
| `X-TotMart-Request` | `string` | Không | CSRF token protection: Giá trị "1" bắt buộc khi ghi dữ liệu bằng Cookie mà không kèm Authorization header (Regex: `^1$`) |

#### Tham số đường dẫn (Path Parameters) *(Nguồn: joi)*

| Tham số | Kiểu dữ liệu | Bắt buộc | Ràng buộc & Mô tả |
| :--- | :--- | :---: | :--- |
| `paymentCode` | `string` | **Có** |  (trim: true, regex: /^TMART[A-Z0-9]+$/, max: 50) |

#### Dữ liệu gửi lên (Request Body) *(Nguồn: joi, Content-Type: `application/json`)*

| Trường | Kiểu dữ liệu | Bắt buộc | Mặc định | Ràng buộc kiểm thực |
| :--- | :--- | :---: | :--- | :--- |
| `reason` | `string` | Không | `none` | trim: true, max: 500, allow: '' |

#### Ví dụ Request

```bash
curl -X POST "https://api.totmart.vn/api/checkout/cancel-session/66f1234567890abcdef12345" \
  -H "Authorization: Bearer <dummy_jwt_token>" \
  -H "X-TotMart-Request: 1" \
  -H "Content-Type: application/json" \
  -d '{"reason":"Khách yêu cầu hủy đơn trước khi giao"}'
```

#### Ví dụ Response Thành Công (`HTTP 200`)

```json
{
  "success": true,
  "message": "Thao tác thành công",
  "data": {
    "_id": "66f1234567890abcdef12345",
    "name": "Đối tượng kết quả",
    "createdAt": "2026-11-23T08:00:00.000Z"
  }
}
```

#### Bảng mã lỗi có thể gặp

| HTTP Status | Mã lỗi (code) | Thông điệp (message) | Điều kiện kích hoạt |
| :---: | :--- | :--- | :--- |
| `400` | none | Validation failed | Khi vi phạm điều kiện tương ứng của endpoint |
| `401` | none | No token provided / Invalid or expired token | Khi vi phạm điều kiện tương ứng của endpoint |
| `403` | none | Missing request verification header (nếu gửi cookie mà thiếu X-TotMart-Request: 1) | Khi vi phạm điều kiện tương ứng của endpoint |
| `404` | none | Không tìm thấy tài nguyên (Resource not found) | Khi vi phạm điều kiện tương ứng của endpoint |
| `409` | none | Xung đột dữ liệu / VersionError / Trùng lặp duy nhất | Khi vi phạm điều kiện tương ứng của endpoint |
| `500` | none | Lỗi hệ thống. Vui lòng thử lại. | Khi vi phạm điều kiện tương ứng của endpoint |
| `503` | `SERVER_STARTING` | Database/Redis tạm thời không khả dụng hoặc server đang khởi động | Khi vi phạm điều kiện tương ứng của endpoint |

> [!IMPORTANT]
> **Bảo toàn tính Idempotency & Retry:** Endpoint này áp dụng khóa revision và kiểm tra idempotency nghiêm ngặt gắn liền với `userId`, `kind`, `key` và mã băm payload gốc. Khi gặp lỗi kết nối hoặc timeout (unknown-commit), client phải thực hiện retry với **chính xác key và payload ban đầu** để nhận lại kết quả an toàn mà không sợ trùng lặp giao dịch.


---

### `POST` /api/checkout/cancel/:_id

**Mô tả:** Endpoint `POST /api/checkout/cancel/:_id` thuộc router `src/routes/checkOutRouter.js` (dòng 104).

- **Phương thức:** `POST`
- **Đường dẫn đầy đủ:** `/api/checkout/cancel/:_id`
- **Xác thực (Auth):** `authenticate`
- **Phân quyền (Role):** `none`
- **Rate Limit:** Không áp dụng limiter chuyên biệt (chỉ chịu giới hạn global Express)

#### Headers yêu cầu

| Header | Kiểu | Bắt buộc | Mô tả & Ràng buộc |
| :--- | :--- | :---: | :--- |
| `Authorization` | `string` | Không | Bearer JWT token (bắt buộc nếu không dùng cookie auth) (Regex: `^Bearer [A-Za-z0-9-_=]+\.[A-Za-z0-9-_=]+\.?[A-Za-z0-9-_.+/=]*$`) |
| `X-TotMart-Request` | `string` | Không | CSRF token protection: Giá trị "1" bắt buộc khi ghi dữ liệu bằng Cookie mà không kèm Authorization header (Regex: `^1$`) |

#### Tham số đường dẫn (Path Parameters) *(Nguồn: joi)*

| Tham số | Kiểu dữ liệu | Bắt buộc | Ràng buộc & Mô tả |
| :--- | :--- | :---: | :--- |
| `_id` | `string` | **Có** |  (hex: true, length: 24) |

#### Dữ liệu gửi lên (Request Body) *(Nguồn: joi, Content-Type: `application/json`)*

| Trường | Kiểu dữ liệu | Bắt buộc | Mặc định | Ràng buộc kiểm thực |
| :--- | :--- | :---: | :--- | :--- |
| `reason` | `string` | Không | `none` | trim: true, max: 500, allow: '' |

#### Ví dụ Request

```bash
curl -X POST "https://api.totmart.vn/api/checkout/cancel/66f1234567890abcdef12345" \
  -H "Authorization: Bearer <dummy_jwt_token>" \
  -H "X-TotMart-Request: 1" \
  -H "Content-Type: application/json" \
  -d '{"reason":"Khách yêu cầu hủy đơn trước khi giao"}'
```

#### Ví dụ Response Thành Công (`HTTP 200`)

```json
{
  "success": true,
  "message": "Thao tác thành công",
  "data": {
    "_id": "66f1234567890abcdef12345",
    "name": "Đối tượng kết quả",
    "createdAt": "2026-11-23T08:00:00.000Z"
  }
}
```

#### Bảng mã lỗi có thể gặp

| HTTP Status | Mã lỗi (code) | Thông điệp (message) | Điều kiện kích hoạt |
| :---: | :--- | :--- | :--- |
| `400` | none | Validation failed | Khi vi phạm điều kiện tương ứng của endpoint |
| `401` | none | No token provided / Invalid or expired token | Khi vi phạm điều kiện tương ứng của endpoint |
| `403` | none | Missing request verification header (nếu gửi cookie mà thiếu X-TotMart-Request: 1) | Khi vi phạm điều kiện tương ứng của endpoint |
| `404` | none | Không tìm thấy tài nguyên (Resource not found) | Khi vi phạm điều kiện tương ứng của endpoint |
| `409` | none | Xung đột dữ liệu / VersionError / Trùng lặp duy nhất | Khi vi phạm điều kiện tương ứng của endpoint |
| `500` | none | Lỗi hệ thống. Vui lòng thử lại. | Khi vi phạm điều kiện tương ứng của endpoint |
| `503` | `SERVER_STARTING` | Database/Redis tạm thời không khả dụng hoặc server đang khởi động | Khi vi phạm điều kiện tương ứng của endpoint |

> [!IMPORTANT]
> **Bảo toàn tính Idempotency & Retry:** Endpoint này áp dụng khóa revision và kiểm tra idempotency nghiêm ngặt gắn liền với `userId`, `kind`, `key` và mã băm payload gốc. Khi gặp lỗi kết nối hoặc timeout (unknown-commit), client phải thực hiện retry với **chính xác key và payload ban đầu** để nhận lại kết quả an toàn mà không sợ trùng lặp giao dịch.


---

### `POST` /api/checkout/confirm-cod/:_id

**Mô tả:** Endpoint `POST /api/checkout/confirm-cod/:_id` thuộc router `src/routes/checkOutRouter.js` (dòng 113).

- **Phương thức:** `POST`
- **Đường dẫn đầy đủ:** `/api/checkout/confirm-cod/:_id`
- **Xác thực (Auth):** `authenticate`
- **Phân quyền (Role):** `admin`
- **Rate Limit:** Không áp dụng limiter chuyên biệt (chỉ chịu giới hạn global Express)

#### Headers yêu cầu

| Header | Kiểu | Bắt buộc | Mô tả & Ràng buộc |
| :--- | :--- | :---: | :--- |
| `Authorization` | `string` | Không | Bearer JWT token (bắt buộc nếu không dùng cookie auth) (Regex: `^Bearer [A-Za-z0-9-_=]+\.[A-Za-z0-9-_=]+\.?[A-Za-z0-9-_.+/=]*$`) |
| `X-TotMart-Request` | `string` | Không | CSRF token protection: Giá trị "1" bắt buộc khi ghi dữ liệu bằng Cookie mà không kèm Authorization header (Regex: `^1$`) |

#### Tham số đường dẫn (Path Parameters) *(Nguồn: joi)*

| Tham số | Kiểu dữ liệu | Bắt buộc | Ràng buộc & Mô tả |
| :--- | :--- | :---: | :--- |
| `_id` | `string` | **Có** |  (hex: true, length: 24) |

#### Ví dụ Request

```bash
curl -X POST "https://api.totmart.vn/api/checkout/confirm-cod/66f1234567890abcdef12345" \
  -H "Authorization: Bearer <dummy_jwt_token>" \
  -H "X-TotMart-Request: 1"
```

#### Ví dụ Response Thành Công (`HTTP 200`)

```json
{
  "success": true,
  "message": "Thao tác thành công",
  "data": {
    "_id": "66f1234567890abcdef12345",
    "name": "Đối tượng kết quả",
    "createdAt": "2026-11-23T08:00:00.000Z"
  }
}
```

#### Bảng mã lỗi có thể gặp

| HTTP Status | Mã lỗi (code) | Thông điệp (message) | Điều kiện kích hoạt |
| :---: | :--- | :--- | :--- |
| `400` | none | Validation failed | Khi vi phạm điều kiện tương ứng của endpoint |
| `401` | none | No token provided / Invalid or expired token | Khi vi phạm điều kiện tương ứng của endpoint |
| `403` | none | Access denied! Admins only | Khi vi phạm điều kiện tương ứng của endpoint |
| `403` | none | Missing request verification header (nếu gửi cookie mà thiếu X-TotMart-Request: 1) | Khi vi phạm điều kiện tương ứng của endpoint |
| `404` | none | Không tìm thấy tài nguyên (Resource not found) | Khi vi phạm điều kiện tương ứng của endpoint |
| `409` | none | Xung đột dữ liệu / VersionError / Trùng lặp duy nhất | Khi vi phạm điều kiện tương ứng của endpoint |
| `500` | none | Lỗi hệ thống. Vui lòng thử lại. | Khi vi phạm điều kiện tương ứng của endpoint |
| `503` | `SERVER_STARTING` | Database/Redis tạm thời không khả dụng hoặc server đang khởi động | Khi vi phạm điều kiện tương ứng của endpoint |

> [!IMPORTANT]
> **Bảo toàn tính Idempotency & Retry:** Endpoint này áp dụng khóa revision và kiểm tra idempotency nghiêm ngặt gắn liền với `userId`, `kind`, `key` và mã băm payload gốc. Khi gặp lỗi kết nối hoặc timeout (unknown-commit), client phải thực hiện retry với **chính xác key và payload ban đầu** để nhận lại kết quả an toàn mà không sợ trùng lặp giao dịch.


---

### `POST` /api/checkout/mark-cod-delivered/:_id

**Mô tả:** Endpoint `POST /api/checkout/mark-cod-delivered/:_id` thuộc router `src/routes/checkOutRouter.js` (dòng 122).

- **Phương thức:** `POST`
- **Đường dẫn đầy đủ:** `/api/checkout/mark-cod-delivered/:_id`
- **Xác thực (Auth):** `authenticate`
- **Phân quyền (Role):** `admin`
- **Rate Limit:** Không áp dụng limiter chuyên biệt (chỉ chịu giới hạn global Express)

#### Headers yêu cầu

| Header | Kiểu | Bắt buộc | Mô tả & Ràng buộc |
| :--- | :--- | :---: | :--- |
| `Authorization` | `string` | Không | Bearer JWT token (bắt buộc nếu không dùng cookie auth) (Regex: `^Bearer [A-Za-z0-9-_=]+\.[A-Za-z0-9-_=]+\.?[A-Za-z0-9-_.+/=]*$`) |
| `X-TotMart-Request` | `string` | Không | CSRF token protection: Giá trị "1" bắt buộc khi ghi dữ liệu bằng Cookie mà không kèm Authorization header (Regex: `^1$`) |

#### Tham số đường dẫn (Path Parameters) *(Nguồn: joi)*

| Tham số | Kiểu dữ liệu | Bắt buộc | Ràng buộc & Mô tả |
| :--- | :--- | :---: | :--- |
| `_id` | `string` | **Có** |  (hex: true, length: 24) |

#### Ví dụ Request

```bash
curl -X POST "https://api.totmart.vn/api/checkout/mark-cod-delivered/66f1234567890abcdef12345" \
  -H "Authorization: Bearer <dummy_jwt_token>" \
  -H "X-TotMart-Request: 1"
```

#### Ví dụ Response Thành Công (`HTTP 200`)

```json
{
  "success": true,
  "message": "Thao tác thành công",
  "data": {
    "_id": "66f1234567890abcdef12345",
    "name": "Đối tượng kết quả",
    "createdAt": "2026-11-23T08:00:00.000Z"
  }
}
```

#### Bảng mã lỗi có thể gặp

| HTTP Status | Mã lỗi (code) | Thông điệp (message) | Điều kiện kích hoạt |
| :---: | :--- | :--- | :--- |
| `400` | none | Validation failed | Khi vi phạm điều kiện tương ứng của endpoint |
| `401` | none | No token provided / Invalid or expired token | Khi vi phạm điều kiện tương ứng của endpoint |
| `403` | none | Access denied! Admins only | Khi vi phạm điều kiện tương ứng của endpoint |
| `403` | none | Missing request verification header (nếu gửi cookie mà thiếu X-TotMart-Request: 1) | Khi vi phạm điều kiện tương ứng của endpoint |
| `404` | none | Không tìm thấy tài nguyên (Resource not found) | Khi vi phạm điều kiện tương ứng của endpoint |
| `409` | none | Xung đột dữ liệu / VersionError / Trùng lặp duy nhất | Khi vi phạm điều kiện tương ứng của endpoint |
| `500` | none | Lỗi hệ thống. Vui lòng thử lại. | Khi vi phạm điều kiện tương ứng của endpoint |
| `503` | `SERVER_STARTING` | Database/Redis tạm thời không khả dụng hoặc server đang khởi động | Khi vi phạm điều kiện tương ứng của endpoint |

> [!IMPORTANT]
> **Bảo toàn tính Idempotency & Retry:** Endpoint này áp dụng khóa revision và kiểm tra idempotency nghiêm ngặt gắn liền với `userId`, `kind`, `key` và mã băm payload gốc. Khi gặp lỗi kết nối hoặc timeout (unknown-commit), client phải thực hiện retry với **chính xác key và payload ban đầu** để nhận lại kết quả an toàn mà không sợ trùng lặp giao dịch.


---

### `GET` /api/checkout/attempts/:kind/:key

**Mô tả:** Endpoint `GET /api/checkout/attempts/:kind/:key` thuộc router `src/routes/checkOutRouter.js` (dòng 174).

- **Phương thức:** `GET`
- **Đường dẫn đầy đủ:** `/api/checkout/attempts/:kind/:key`
- **Xác thực (Auth):** `authenticate`
- **Phân quyền (Role):** `none`
- **Rate Limit:** `attemptIpLimiter, attemptUserLimiter`

#### Headers yêu cầu

| Header | Kiểu | Bắt buộc | Mô tả & Ràng buộc |
| :--- | :--- | :---: | :--- |
| `Authorization` | `string` | Không | Bearer JWT token (bắt buộc nếu không dùng cookie auth) (Regex: `^Bearer [A-Za-z0-9-_=]+\.[A-Za-z0-9-_=]+\.?[A-Za-z0-9-_.+/=]*$`) |
| `Attempt-Payload-Hash` | `string` | **Có** | Mã băm SHA-256 (64 hex) của payload gốc để đối chiếu fencing phiên checkout (Regex: `^[a-f0-9]{64}$`) |

#### Tham số đường dẫn (Path Parameters) *(Nguồn: suy ra từ controller)*

| Tham số | Kiểu dữ liệu | Bắt buộc | Ràng buộc & Mô tả |
| :--- | :--- | :---: | :--- |
| `kind` | `string` | **Có** | Loại giỏ hàng/phiên attempt (enum: ['products', 'subscription']) |
| `key` | `string` | **Có** | Idempotency key của attempt (regex: ^[A-Za-z0-9_-]{16,128}$) |

#### Ví dụ Request

```bash
curl -X GET "https://api.totmart.vn/api/checkout/attempts/66f1234567890abcdef12345/66f1234567890abcdef12345" \
  -H "Authorization: Bearer <dummy_jwt_token>" \
  -H "Attempt-Payload-Hash: e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
```

#### Ví dụ Response Thành Công (`HTTP 200`)

```json
{
  "success": true,
  "data": {
    "key": "attempt_order_key_sample123456",
    "hash": "b5d4045c3f466fa91fe2cc6abe79232a1a57cdf104f7a26e716e0a1e2789df78",
    "state": "prepared",
    "address": {
      "fullName": "Nguyễn Văn A",
      "phone": "0912345678",
      "address": "123 Đường Lê Lợi",
      "city": "Hồ Chí Minh",
      "district": "Quận 1"
    },
    "addressHash": "9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08",
    "result": null
  }
}
```

#### Bảng mã lỗi có thể gặp

| HTTP Status | Mã lỗi (code) | Thông điệp (message) | Điều kiện kích hoạt |
| :---: | :--- | :--- | :--- |
| `401` | none | No token provided / Invalid or expired token | Khi vi phạm điều kiện tương ứng của endpoint |
| `404` | none | Không tìm thấy tài nguyên (Resource not found) | Khi vi phạm điều kiện tương ứng của endpoint |
| `429` | none | Too Many Requests (vượt ngưỡng rate limit) | Khi vi phạm điều kiện tương ứng của endpoint |
| `500` | none | Lỗi hệ thống. Vui lòng thử lại. | Khi vi phạm điều kiện tương ứng của endpoint |
| `503` | `SERVER_STARTING` | Database/Redis tạm thời không khả dụng hoặc server đang khởi động | Khi vi phạm điều kiện tương ứng của endpoint |

> [!IMPORTANT]
> **Bảo toàn tính Idempotency & Retry:** Endpoint này áp dụng khóa revision và kiểm tra idempotency nghiêm ngặt gắn liền với `userId`, `kind`, `key` và mã băm payload gốc. Khi gặp lỗi kết nối hoặc timeout (unknown-commit), client phải thực hiện retry với **chính xác key và payload ban đầu** để nhận lại kết quả an toàn mà không sợ trùng lặp giao dịch.


---

### `POST` /api/checkout/attempts/:kind/:key/terminate

**Mô tả:** Endpoint `POST /api/checkout/attempts/:kind/:key/terminate` thuộc router `src/routes/checkOutRouter.js` (dòng 175).

- **Phương thức:** `POST`
- **Đường dẫn đầy đủ:** `/api/checkout/attempts/:kind/:key/terminate`
- **Xác thực (Auth):** `authenticate`
- **Phân quyền (Role):** `none`
- **Rate Limit:** `attemptIpLimiter, attemptUserLimiter`

#### Headers yêu cầu

| Header | Kiểu | Bắt buộc | Mô tả & Ràng buộc |
| :--- | :--- | :---: | :--- |
| `Authorization` | `string` | Không | Bearer JWT token (bắt buộc nếu không dùng cookie auth) (Regex: `^Bearer [A-Za-z0-9-_=]+\.[A-Za-z0-9-_=]+\.?[A-Za-z0-9-_.+/=]*$`) |
| `X-TotMart-Request` | `string` | Không | CSRF token protection: Giá trị "1" bắt buộc khi ghi dữ liệu bằng Cookie mà không kèm Authorization header (Regex: `^1$`) |
| `Attempt-Payload-Hash` | `string` | **Có** | Mã băm SHA-256 (64 hex) của payload gốc để đối chiếu fencing phiên checkout (Regex: `^[a-f0-9]{64}$`) |

#### Tham số đường dẫn (Path Parameters) *(Nguồn: suy ra từ controller)*

| Tham số | Kiểu dữ liệu | Bắt buộc | Ràng buộc & Mô tả |
| :--- | :--- | :---: | :--- |
| `kind` | `string` | **Có** | Loại giỏ hàng/phiên attempt (enum: ['products', 'subscription']) |
| `key` | `string` | **Có** | Idempotency key của attempt (regex: ^[A-Za-z0-9_-]{16,128}$) |

#### Ví dụ Request

```bash
curl -X POST "https://api.totmart.vn/api/checkout/attempts/66f1234567890abcdef12345/66f1234567890abcdef12345/terminate" \
  -H "Authorization: Bearer <dummy_jwt_token>" \
  -H "X-TotMart-Request: 1" \
  -H "Attempt-Payload-Hash: e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
```

#### Ví dụ Response Thành Công (`HTTP 200`)

```json
{
  "success": true,
  "data": {
    "key": "attempt_order_key_sample123456",
    "hash": "b5d4045c3f466fa91fe2cc6abe79232a1a57cdf104f7a26e716e0a1e2789df78",
    "state": "invalidated",
    "address": {
      "fullName": "Nguyễn Văn A",
      "phone": "0912345678",
      "address": "123 Đường Lê Lợi",
      "city": "Hồ Chí Minh",
      "district": "Quận 1"
    },
    "addressHash": "9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08",
    "result": null
  }
}
```

#### Bảng mã lỗi có thể gặp

| HTTP Status | Mã lỗi (code) | Thông điệp (message) | Điều kiện kích hoạt |
| :---: | :--- | :--- | :--- |
| `401` | none | No token provided / Invalid or expired token | Khi vi phạm điều kiện tương ứng của endpoint |
| `403` | none | Missing request verification header (nếu gửi cookie mà thiếu X-TotMart-Request: 1) | Khi vi phạm điều kiện tương ứng của endpoint |
| `404` | none | Không tìm thấy tài nguyên (Resource not found) | Khi vi phạm điều kiện tương ứng của endpoint |
| `409` | `ATTEMPT_PAYLOAD_MISMATCH` | Xung đột dữ liệu / VersionError / Trùng lặp duy nhất | Khi vi phạm điều kiện tương ứng của endpoint |
| `429` | none | Too Many Requests (vượt ngưỡng rate limit) | Khi vi phạm điều kiện tương ứng của endpoint |
| `500` | none | Lỗi hệ thống. Vui lòng thử lại. | Khi vi phạm điều kiện tương ứng của endpoint |
| `503` | `SERVER_STARTING` | Database/Redis tạm thời không khả dụng hoặc server đang khởi động | Khi vi phạm điều kiện tương ứng của endpoint |

> [!IMPORTANT]
> **Bảo toàn tính Idempotency & Retry:** Endpoint này áp dụng khóa revision và kiểm tra idempotency nghiêm ngặt gắn liền với `userId`, `kind`, `key` và mã băm payload gốc. Khi gặp lỗi kết nối hoặc timeout (unknown-commit), client phải thực hiện retry với **chính xác key và payload ban đầu** để nhận lại kết quả an toàn mà không sợ trùng lặp giao dịch.


---

### `POST` /api/checkout/attempts/products/:key/terminate-with-body

**Mô tả:** Endpoint `POST /api/checkout/attempts/products/:key/terminate-with-body` thuộc router `src/routes/checkOutRouter.js` (dòng 184).

- **Phương thức:** `POST`
- **Đường dẫn đầy đủ:** `/api/checkout/attempts/products/:key/terminate-with-body`
- **Xác thực (Auth):** `authenticate`
- **Phân quyền (Role):** `none`
- **Rate Limit:** `attemptIpLimiter, attemptUserLimiter`

#### Headers yêu cầu

| Header | Kiểu | Bắt buộc | Mô tả & Ràng buộc |
| :--- | :--- | :---: | :--- |
| `Authorization` | `string` | Không | Bearer JWT token (bắt buộc nếu không dùng cookie auth) (Regex: `^Bearer [A-Za-z0-9-_=]+\.[A-Za-z0-9-_=]+\.?[A-Za-z0-9-_.+/=]*$`) |
| `X-TotMart-Request` | `string` | Không | CSRF token protection: Giá trị "1" bắt buộc khi ghi dữ liệu bằng Cookie mà không kèm Authorization header (Regex: `^1$`) |

#### Tham số đường dẫn (Path Parameters) *(Nguồn: suy ra từ controller)*

| Tham số | Kiểu dữ liệu | Bắt buộc | Ràng buộc & Mô tả |
| :--- | :--- | :---: | :--- |
| `key` | `string` | **Có** | Idempotency key của attempt (regex: ^[A-Za-z0-9_-]{16,128}$) |

#### Ví dụ Request

```bash
curl -X POST "https://api.totmart.vn/api/checkout/attempts/products/66f1234567890abcdef12345/terminate-with-body" \
  -H "Authorization: Bearer <dummy_jwt_token>" \
  -H "X-TotMart-Request: 1"
```

#### Ví dụ Response Thành Công (`HTTP 200`)

```json
{
  "success": true,
  "data": {
    "key": "attempt_order_key_sample123456",
    "hash": "b5d4045c3f466fa91fe2cc6abe79232a1a57cdf104f7a26e716e0a1e2789df78",
    "state": "invalidated",
    "address": {
      "fullName": "Nguyễn Văn A",
      "phone": "0912345678",
      "address": "123 Đường Lê Lợi",
      "city": "Hồ Chí Minh",
      "district": "Quận 1"
    },
    "addressHash": "9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08",
    "result": null
  }
}
```

#### Bảng mã lỗi có thể gặp

| HTTP Status | Mã lỗi (code) | Thông điệp (message) | Điều kiện kích hoạt |
| :---: | :--- | :--- | :--- |
| `400` | `INVALID_ATTEMPT_REFERENCE` | Validation failed | Khi vi phạm điều kiện tương ứng của endpoint |
| `401` | none | No token provided / Invalid or expired token | Khi vi phạm điều kiện tương ứng của endpoint |
| `403` | none | Missing request verification header (nếu gửi cookie mà thiếu X-TotMart-Request: 1) | Khi vi phạm điều kiện tương ứng của endpoint |
| `404` | none | Không tìm thấy tài nguyên (Resource not found) | Khi vi phạm điều kiện tương ứng của endpoint |
| `409` | `ATTEMPT_PAYLOAD_MISMATCH` | Xung đột dữ liệu / VersionError / Trùng lặp duy nhất | Khi vi phạm điều kiện tương ứng của endpoint |
| `429` | none | Too Many Requests (vượt ngưỡng rate limit) | Khi vi phạm điều kiện tương ứng của endpoint |
| `500` | none | Lỗi hệ thống. Vui lòng thử lại. | Khi vi phạm điều kiện tương ứng của endpoint |
| `503` | `SERVER_STARTING` | Database/Redis tạm thời không khả dụng hoặc server đang khởi động | Khi vi phạm điều kiện tương ứng của endpoint |

> [!IMPORTANT]
> **Bảo toàn tính Idempotency & Retry:** Endpoint này áp dụng khóa revision và kiểm tra idempotency nghiêm ngặt gắn liền với `userId`, `kind`, `key` và mã băm payload gốc. Khi gặp lỗi kết nối hoặc timeout (unknown-commit), client phải thực hiện retry với **chính xác key và payload ban đầu** để nhận lại kết quả an toàn mà không sợ trùng lặp giao dịch.


---

### `POST` /api/checkout/attempts/subscription/:key/terminate-with-body

**Mô tả:** Endpoint `POST /api/checkout/attempts/subscription/:key/terminate-with-body` thuộc router `src/routes/checkOutRouter.js` (dòng 184).

- **Phương thức:** `POST`
- **Đường dẫn đầy đủ:** `/api/checkout/attempts/subscription/:key/terminate-with-body`
- **Xác thực (Auth):** `authenticate`
- **Phân quyền (Role):** `none`
- **Rate Limit:** `attemptIpLimiter, attemptUserLimiter`

#### Headers yêu cầu

| Header | Kiểu | Bắt buộc | Mô tả & Ràng buộc |
| :--- | :--- | :---: | :--- |
| `Authorization` | `string` | Không | Bearer JWT token (bắt buộc nếu không dùng cookie auth) (Regex: `^Bearer [A-Za-z0-9-_=]+\.[A-Za-z0-9-_=]+\.?[A-Za-z0-9-_.+/=]*$`) |
| `X-TotMart-Request` | `string` | Không | CSRF token protection: Giá trị "1" bắt buộc khi ghi dữ liệu bằng Cookie mà không kèm Authorization header (Regex: `^1$`) |

#### Tham số đường dẫn (Path Parameters) *(Nguồn: suy ra từ controller)*

| Tham số | Kiểu dữ liệu | Bắt buộc | Ràng buộc & Mô tả |
| :--- | :--- | :---: | :--- |
| `key` | `string` | **Có** | Idempotency key của attempt (regex: ^[A-Za-z0-9_-]{16,128}$) |

#### Ví dụ Request

```bash
curl -X POST "https://api.totmart.vn/api/checkout/attempts/subscription/66f1234567890abcdef12345/terminate-with-body" \
  -H "Authorization: Bearer <dummy_jwt_token>" \
  -H "X-TotMart-Request: 1"
```

#### Ví dụ Response Thành Công (`HTTP 200`)

```json
{
  "success": true,
  "data": {
    "key": "attempt_order_key_sample123456",
    "hash": "b5d4045c3f466fa91fe2cc6abe79232a1a57cdf104f7a26e716e0a1e2789df78",
    "state": "invalidated",
    "address": {
      "fullName": "Nguyễn Văn A",
      "phone": "0912345678",
      "address": "123 Đường Lê Lợi",
      "city": "Hồ Chí Minh",
      "district": "Quận 1"
    },
    "addressHash": "9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08",
    "result": null
  }
}
```

#### Bảng mã lỗi có thể gặp

| HTTP Status | Mã lỗi (code) | Thông điệp (message) | Điều kiện kích hoạt |
| :---: | :--- | :--- | :--- |
| `400` | `INVALID_ATTEMPT_REFERENCE` | Validation failed | Khi vi phạm điều kiện tương ứng của endpoint |
| `401` | none | No token provided / Invalid or expired token | Khi vi phạm điều kiện tương ứng của endpoint |
| `403` | none | Missing request verification header (nếu gửi cookie mà thiếu X-TotMart-Request: 1) | Khi vi phạm điều kiện tương ứng của endpoint |
| `404` | none | Không tìm thấy tài nguyên (Resource not found) | Khi vi phạm điều kiện tương ứng của endpoint |
| `409` | `ATTEMPT_PAYLOAD_MISMATCH` | Xung đột dữ liệu / VersionError / Trùng lặp duy nhất | Khi vi phạm điều kiện tương ứng của endpoint |
| `429` | none | Too Many Requests (vượt ngưỡng rate limit) | Khi vi phạm điều kiện tương ứng của endpoint |
| `500` | none | Lỗi hệ thống. Vui lòng thử lại. | Khi vi phạm điều kiện tương ứng của endpoint |
| `503` | `SERVER_STARTING` | Database/Redis tạm thời không khả dụng hoặc server đang khởi động | Khi vi phạm điều kiện tương ứng của endpoint |

> [!IMPORTANT]
> **Bảo toàn tính Idempotency & Retry:** Endpoint này áp dụng khóa revision và kiểm tra idempotency nghiêm ngặt gắn liền với `userId`, `kind`, `key` và mã băm payload gốc. Khi gặp lỗi kết nối hoặc timeout (unknown-commit), client phải thực hiện retry với **chính xác key và payload ban đầu** để nhận lại kết quả an toàn mà không sợ trùng lặp giao dịch.


---

### `POST` /api/checkout/attempts/products/prepare

**Mô tả:** Endpoint `POST /api/checkout/attempts/products/prepare` thuộc router `src/routes/checkOutRouter.js` (dòng 206).

- **Phương thức:** `POST`
- **Đường dẫn đầy đủ:** `/api/checkout/attempts/products/prepare`
- **Xác thực (Auth):** `authenticate`
- **Phân quyền (Role):** `customer`
- **Rate Limit:** `attemptIpLimiter, attemptUserLimiter`

#### Headers yêu cầu

| Header | Kiểu | Bắt buộc | Mô tả & Ràng buộc |
| :--- | :--- | :---: | :--- |
| `Authorization` | `string` | Không | Bearer JWT token (bắt buộc nếu không dùng cookie auth) (Regex: `^Bearer [A-Za-z0-9-_=]+\.[A-Za-z0-9-_=]+\.?[A-Za-z0-9-_.+/=]*$`) |
| `X-TotMart-Request` | `string` | Không | CSRF token protection: Giá trị "1" bắt buộc khi ghi dữ liệu bằng Cookie mà không kèm Authorization header (Regex: `^1$`) |
| `Idempotency-Key` | `string` | **Có** | Khóa chống lặp giao dịch 16–128 ký tự (chữ, số, gạch dưới, gạch ngang) (Regex: `^[A-Za-z0-9_-]{16,128}$`) |

#### Ví dụ Request

```bash
curl -X POST "https://api.totmart.vn/api/checkout/attempts/products/prepare" \
  -H "Authorization: Bearer <dummy_jwt_token>" \
  -H "X-TotMart-Request: 1" \
  -H "Idempotency-Key: idempotency_key_sample12345678"
```

#### Ví dụ Response Thành Công (`HTTP 200`)

```json
{
  "success": true,
  "data": {
    "key": "attempt_order_key_sample123456",
    "hash": "b5d4045c3f466fa91fe2cc6abe79232a1a57cdf104f7a26e716e0a1e2789df78",
    "state": "prepared",
    "address": {
      "fullName": "Nguyễn Văn A",
      "phone": "0912345678",
      "address": "123 Đường Lê Lợi",
      "city": "Hồ Chí Minh",
      "district": "Quận 1"
    },
    "addressHash": "9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08",
    "result": null
  }
}
```

#### Bảng mã lỗi có thể gặp

| HTTP Status | Mã lỗi (code) | Thông điệp (message) | Điều kiện kích hoạt |
| :---: | :--- | :--- | :--- |
| `400` | `INVALID_ATTEMPT_REFERENCE` | Validation failed | Khi vi phạm điều kiện tương ứng của endpoint |
| `401` | none | No token provided / Invalid or expired token | Khi vi phạm điều kiện tương ứng của endpoint |
| `403` | none | Tài khoản merchant chỉ vận hành cửa hàng; dùng tài khoản khách hàng để mua hàng | Khi vi phạm điều kiện tương ứng của endpoint |
| `403` | none | Missing request verification header (nếu gửi cookie mà thiếu X-TotMart-Request: 1) | Khi vi phạm điều kiện tương ứng của endpoint |
| `409` | `ATTEMPT_PAYLOAD_MISMATCH` | Xung đột dữ liệu / VersionError / Trùng lặp duy nhất | Khi vi phạm điều kiện tương ứng của endpoint |
| `429` | none | Too Many Requests (vượt ngưỡng rate limit) | Khi vi phạm điều kiện tương ứng của endpoint |
| `500` | none | Lỗi hệ thống. Vui lòng thử lại. | Khi vi phạm điều kiện tương ứng của endpoint |
| `503` | `SERVER_STARTING` | Database/Redis tạm thời không khả dụng hoặc server đang khởi động | Khi vi phạm điều kiện tương ứng của endpoint |

> [!IMPORTANT]
> **Bảo toàn tính Idempotency & Retry:** Endpoint này áp dụng khóa revision và kiểm tra idempotency nghiêm ngặt gắn liền với `userId`, `kind`, `key` và mã băm payload gốc. Khi gặp lỗi kết nối hoặc timeout (unknown-commit), client phải thực hiện retry với **chính xác key và payload ban đầu** để nhận lại kết quả an toàn mà không sợ trùng lặp giao dịch.


---

### `POST` /api/checkout/attempts/subscription/prepare

**Mô tả:** Endpoint `POST /api/checkout/attempts/subscription/prepare` thuộc router `src/routes/checkOutRouter.js` (dòng 206).

- **Phương thức:** `POST`
- **Đường dẫn đầy đủ:** `/api/checkout/attempts/subscription/prepare`
- **Xác thực (Auth):** `authenticate`
- **Phân quyền (Role):** `customer`
- **Rate Limit:** `attemptIpLimiter, attemptUserLimiter`

#### Headers yêu cầu

| Header | Kiểu | Bắt buộc | Mô tả & Ràng buộc |
| :--- | :--- | :---: | :--- |
| `Authorization` | `string` | Không | Bearer JWT token (bắt buộc nếu không dùng cookie auth) (Regex: `^Bearer [A-Za-z0-9-_=]+\.[A-Za-z0-9-_=]+\.?[A-Za-z0-9-_.+/=]*$`) |
| `X-TotMart-Request` | `string` | Không | CSRF token protection: Giá trị "1" bắt buộc khi ghi dữ liệu bằng Cookie mà không kèm Authorization header (Regex: `^1$`) |
| `Idempotency-Key` | `string` | **Có** | Khóa chống lặp giao dịch 16–128 ký tự (chữ, số, gạch dưới, gạch ngang) (Regex: `^[A-Za-z0-9_-]{16,128}$`) |

#### Ví dụ Request

```bash
curl -X POST "https://api.totmart.vn/api/checkout/attempts/subscription/prepare" \
  -H "Authorization: Bearer <dummy_jwt_token>" \
  -H "X-TotMart-Request: 1" \
  -H "Idempotency-Key: idempotency_key_sample12345678"
```

#### Ví dụ Response Thành Công (`HTTP 200`)

```json
{
  "success": true,
  "data": {
    "key": "attempt_order_key_sample123456",
    "hash": "b5d4045c3f466fa91fe2cc6abe79232a1a57cdf104f7a26e716e0a1e2789df78",
    "state": "prepared",
    "address": {
      "fullName": "Nguyễn Văn A",
      "phone": "0912345678",
      "address": "123 Đường Lê Lợi",
      "city": "Hồ Chí Minh",
      "district": "Quận 1"
    },
    "addressHash": "9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08",
    "result": null
  }
}
```

#### Bảng mã lỗi có thể gặp

| HTTP Status | Mã lỗi (code) | Thông điệp (message) | Điều kiện kích hoạt |
| :---: | :--- | :--- | :--- |
| `400` | `INVALID_ATTEMPT_REFERENCE` | Validation failed | Khi vi phạm điều kiện tương ứng của endpoint |
| `401` | none | No token provided / Invalid or expired token | Khi vi phạm điều kiện tương ứng của endpoint |
| `403` | none | Tài khoản merchant chỉ vận hành cửa hàng; dùng tài khoản khách hàng để mua hàng | Khi vi phạm điều kiện tương ứng của endpoint |
| `403` | none | Missing request verification header (nếu gửi cookie mà thiếu X-TotMart-Request: 1) | Khi vi phạm điều kiện tương ứng của endpoint |
| `409` | `ATTEMPT_PAYLOAD_MISMATCH` | Xung đột dữ liệu / VersionError / Trùng lặp duy nhất | Khi vi phạm điều kiện tương ứng của endpoint |
| `429` | none | Too Many Requests (vượt ngưỡng rate limit) | Khi vi phạm điều kiện tương ứng của endpoint |
| `500` | none | Lỗi hệ thống. Vui lòng thử lại. | Khi vi phạm điều kiện tương ứng của endpoint |
| `503` | `SERVER_STARTING` | Database/Redis tạm thời không khả dụng hoặc server đang khởi động | Khi vi phạm điều kiện tương ứng của endpoint |

> [!IMPORTANT]
> **Bảo toàn tính Idempotency & Retry:** Endpoint này áp dụng khóa revision và kiểm tra idempotency nghiêm ngặt gắn liền với `userId`, `kind`, `key` và mã băm payload gốc. Khi gặp lỗi kết nối hoặc timeout (unknown-commit), client phải thực hiện retry với **chính xác key và payload ban đầu** để nhận lại kết quả an toàn mà không sợ trùng lặp giao dịch.

