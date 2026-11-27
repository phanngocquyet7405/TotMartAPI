# Tài liệu API: Cổng Thanh Toán, Webhook & Đối Soát (payments)

> **Mô tả chung:** Bao gồm tiếp nhận webhook SePay tự động, phân bổ chứng từ giao dịch (reconciliation allocate), hoàn tiền (refunds) và kiểm toán sổ cái thanh toán (audit ledger).

**Tổng số endpoint:** 10 route

## Mục lục Endpoints

| Phương thức | Đường dẫn | Quyền truy cập | Mô tả ngắn |
| :--- | :--- | :--- | :--- |
| `POST` | [`/api/admin/reconciliation/allocate`](#post-apiadminreconciliationallocate) | `authenticate / admin` | src/routes/reconciliationRouter.js:10 |
| `POST` | [`/api/admin/reconciliation/refund-receipt`](#post-apiadminreconciliationrefund-receipt) | `authenticate / admin` | src/routes/reconciliationRouter.js:17 |
| `GET` | [`/api/admin/reconciliation/refunds`](#get-apiadminreconciliationrefunds) | `authenticate / admin` | src/routes/reconciliationRouter.js:24 |
| `POST` | [`/api/admin/reconciliation/refunds/:_id/complete`](#post-apiadminreconciliationrefunds_idcomplete) | `authenticate / admin` | src/routes/reconciliationRouter.js:26 |
| `GET` | [`/api/admin/reconciliation/audit`](#get-apiadminreconciliationaudit) | `authenticate / admin` | src/routes/reconciliationRouter.js:34 |
| `GET` | [`/api/subcribe-plans/pending-refunds`](#get-apisubcribe-planspending-refunds) | `authenticate / admin` | src/routes/subcribePlanRouter.js:164 |
| `POST` | [`/api/subcribe-plans/refunds/:_id/complete`](#post-apisubcribe-plansrefunds_idcomplete) | `authenticate / admin` | src/routes/subcribePlanRouter.js:165 |
| `POST` | [`/api/checkout/sepay-webhook`](#post-apicheckoutsepay-webhook) | `verifyApiKey / none` | src/routes/checkOutRouter.js:85 |
| `GET` | [`/api/checkout/pending-refunds`](#get-apicheckoutpending-refunds) | `authenticate / admin` | src/routes/checkOutRouter.js:131 |
| `POST` | [`/api/checkout/complete-refund/:_id`](#post-apicheckoutcomplete-refund_id) | `authenticate / admin` | src/routes/checkOutRouter.js:139 |

## Chi tiết Endpoints

---

### `POST` /api/admin/reconciliation/allocate

**Mô tả:** Endpoint `POST /api/admin/reconciliation/allocate` thuộc router `src/routes/reconciliationRouter.js` (dòng 10).

- **Phương thức:** `POST`
- **Đường dẫn đầy đủ:** `/api/admin/reconciliation/allocate`
- **Xác thực (Auth):** `authenticate`
- **Phân quyền (Role):** `admin`
- **Rate Limit:** Không áp dụng limiter chuyên biệt (chỉ chịu giới hạn global Express)

#### Headers yêu cầu

| Header | Kiểu | Bắt buộc | Mô tả & Ràng buộc |
| :--- | :--- | :---: | :--- |
| `Authorization` | `string` | Không | Bearer JWT token (bắt buộc nếu không dùng cookie auth) (Regex: `^Bearer [A-Za-z0-9-_=]+\.[A-Za-z0-9-_=]+\.?[A-Za-z0-9-_.+/=]*$`) |
| `X-TotMart-Request` | `string` | Không | CSRF token protection: Giá trị "1" bắt buộc khi ghi dữ liệu bằng Cookie mà không kèm Authorization header (Regex: `^1$`) |
| `Idempotency-Key` | `string` | **Có** | Khóa chống lặp giao dịch 16–128 ký tự (chữ, số, gạch dưới, gạch ngang) (Regex: `^[A-Za-z0-9_-]{16,128}$`) |

#### Dữ liệu gửi lên (Request Body) *(Nguồn: joi, Content-Type: `application/json`)*

| Trường | Kiểu dữ liệu | Bắt buộc | Mặc định | Ràng buộc kiểm thực |
| :--- | :--- | :---: | :--- | :--- |
| `paymentCode` | `string` | **Có** | `none` | regex: /^TMART[A-Z0-9]{1,100}$/ |
| `eventIds` | `array<string>` | **Có** | `none` | min: 1, max: 50 |
| `reason` | `string` | **Có** | `none` | trim: true, min: 10, max: 500 |
| `allowUnmatched` | `boolean` | Không | `false` | Không có ràng buộc phụ |

#### Ví dụ Request

```bash
curl -X POST "https://api.totmart.vn/api/admin/reconciliation/allocate" \
  -H "Authorization: Bearer <dummy_jwt_token>" \
  -H "X-TotMart-Request: 1" \
  -H "Idempotency-Key: idempotency_key_sample12345678" \
  -H "Content-Type: application/json" \
  -d '{"paymentCode":"TMART173234567890ABCD","eventIds":["66f1234567890abcdef12345"],"reason":"Khách yêu cầu hủy đơn trước khi giao","allowUnmatched":false}'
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
| `409` | none | Xung đột dữ liệu / VersionError / Trùng lặp duy nhất | Khi vi phạm điều kiện tương ứng của endpoint |
| `500` | none | Lỗi hệ thống. Vui lòng thử lại. | Khi vi phạm điều kiện tương ứng của endpoint |
| `503` | `SERVER_STARTING` | Database/Redis tạm thời không khả dụng hoặc server đang khởi động | Khi vi phạm điều kiện tương ứng của endpoint |

> [!IMPORTANT]
> **Bảo toàn tính Idempotency & Retry:** Endpoint này áp dụng khóa revision và kiểm tra idempotency nghiêm ngặt gắn liền với `userId`, `kind`, `key` và mã băm payload gốc. Khi gặp lỗi kết nối hoặc timeout (unknown-commit), client phải thực hiện retry với **chính xác key và payload ban đầu** để nhận lại kết quả an toàn mà không sợ trùng lặp giao dịch.


---

### `POST` /api/admin/reconciliation/refund-receipt

**Mô tả:** Endpoint `POST /api/admin/reconciliation/refund-receipt` thuộc router `src/routes/reconciliationRouter.js` (dòng 17).

- **Phương thức:** `POST`
- **Đường dẫn đầy đủ:** `/api/admin/reconciliation/refund-receipt`
- **Xác thực (Auth):** `authenticate`
- **Phân quyền (Role):** `admin`
- **Rate Limit:** Không áp dụng limiter chuyên biệt (chỉ chịu giới hạn global Express)

#### Headers yêu cầu

| Header | Kiểu | Bắt buộc | Mô tả & Ràng buộc |
| :--- | :--- | :---: | :--- |
| `Authorization` | `string` | Không | Bearer JWT token (bắt buộc nếu không dùng cookie auth) (Regex: `^Bearer [A-Za-z0-9-_=]+\.[A-Za-z0-9-_=]+\.?[A-Za-z0-9-_.+/=]*$`) |
| `X-TotMart-Request` | `string` | Không | CSRF token protection: Giá trị "1" bắt buộc khi ghi dữ liệu bằng Cookie mà không kèm Authorization header (Regex: `^1$`) |
| `Idempotency-Key` | `string` | **Có** | Khóa chống lặp giao dịch 16–128 ký tự (chữ, số, gạch dưới, gạch ngang) (Regex: `^[A-Za-z0-9_-]{16,128}$`) |

#### Dữ liệu gửi lên (Request Body) *(Nguồn: joi, Content-Type: `application/json`)*

| Trường | Kiểu dữ liệu | Bắt buộc | Mặc định | Ràng buộc kiểm thực |
| :--- | :--- | :---: | :--- | :--- |
| `eventId` | `string` | **Có** | `none` | hex: true, length: 24 |
| `reason` | `string` | **Có** | `none` | trim: true, min: 10, max: 500 |

#### Ví dụ Request

```bash
curl -X POST "https://api.totmart.vn/api/admin/reconciliation/refund-receipt" \
  -H "Authorization: Bearer <dummy_jwt_token>" \
  -H "X-TotMart-Request: 1" \
  -H "Idempotency-Key: idempotency_key_sample12345678" \
  -H "Content-Type: application/json" \
  -d '{"eventId":"66f1234567890abcdef12345","reason":"Khách yêu cầu hủy đơn trước khi giao"}'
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
| `409` | none | Xung đột dữ liệu / VersionError / Trùng lặp duy nhất | Khi vi phạm điều kiện tương ứng của endpoint |
| `500` | none | Lỗi hệ thống. Vui lòng thử lại. | Khi vi phạm điều kiện tương ứng của endpoint |
| `503` | `SERVER_STARTING` | Database/Redis tạm thời không khả dụng hoặc server đang khởi động | Khi vi phạm điều kiện tương ứng của endpoint |

> [!IMPORTANT]
> **Bảo toàn tính Idempotency & Retry:** Endpoint này áp dụng khóa revision và kiểm tra idempotency nghiêm ngặt gắn liền với `userId`, `kind`, `key` và mã băm payload gốc. Khi gặp lỗi kết nối hoặc timeout (unknown-commit), client phải thực hiện retry với **chính xác key và payload ban đầu** để nhận lại kết quả an toàn mà không sợ trùng lặp giao dịch.


---

### `GET` /api/admin/reconciliation/refunds

**Mô tả:** Endpoint `GET /api/admin/reconciliation/refunds` thuộc router `src/routes/reconciliationRouter.js` (dòng 24).

- **Phương thức:** `GET`
- **Đường dẫn đầy đủ:** `/api/admin/reconciliation/refunds`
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

#### Ví dụ Request

```bash
curl -X GET "https://api.totmart.vn/api/admin/reconciliation/refunds" \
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

### `POST` /api/admin/reconciliation/refunds/:_id/complete

**Mô tả:** Endpoint `POST /api/admin/reconciliation/refunds/:_id/complete` thuộc router `src/routes/reconciliationRouter.js` (dòng 26).

- **Phương thức:** `POST`
- **Đường dẫn đầy đủ:** `/api/admin/reconciliation/refunds/:_id/complete`
- **Xác thực (Auth):** `authenticate`
- **Phân quyền (Role):** `admin`
- **Rate Limit:** Không áp dụng limiter chuyên biệt (chỉ chịu giới hạn global Express)

#### Headers yêu cầu

| Header | Kiểu | Bắt buộc | Mô tả & Ràng buộc |
| :--- | :--- | :---: | :--- |
| `Authorization` | `string` | Không | Bearer JWT token (bắt buộc nếu không dùng cookie auth) (Regex: `^Bearer [A-Za-z0-9-_=]+\.[A-Za-z0-9-_=]+\.?[A-Za-z0-9-_.+/=]*$`) |
| `X-TotMart-Request` | `string` | Không | CSRF token protection: Giá trị "1" bắt buộc khi ghi dữ liệu bằng Cookie mà không kèm Authorization header (Regex: `^1$`) |
| `Idempotency-Key` | `string` | **Có** | Khóa chống lặp giao dịch 16–128 ký tự (chữ, số, gạch dưới, gạch ngang) (Regex: `^[A-Za-z0-9_-]{16,128}$`) |

#### Tham số đường dẫn (Path Parameters) *(Nguồn: joi)*

| Tham số | Kiểu dữ liệu | Bắt buộc | Ràng buộc & Mô tả |
| :--- | :--- | :---: | :--- |
| `_id` | `string` | **Có** |  (hex: true, length: 24) |

#### Dữ liệu gửi lên (Request Body) *(Nguồn: joi, Content-Type: `application/json`)*

| Trường | Kiểu dữ liệu | Bắt buộc | Mặc định | Ràng buộc kiểm thực |
| :--- | :--- | :---: | :--- | :--- |
| `amount` | `number` | **Có** | `none` | integer: true, min: 1, max: 9007199254740991 |
| `reference` | `string` | **Có** | `none` | trim: true, min: 3, max: 150 |
| `evidence` | `string` | **Có** | `none` | trim: true, min: 10, max: 500 |

#### Ví dụ Request

```bash
curl -X POST "https://api.totmart.vn/api/admin/reconciliation/refunds/66f1234567890abcdef12345/complete" \
  -H "Authorization: Bearer <dummy_jwt_token>" \
  -H "X-TotMart-Request: 1" \
  -H "Idempotency-Key: idempotency_key_sample12345678" \
  -H "Content-Type: application/json" \
  -d '{"amount":250000,"reference":"VNP123456789VN","evidence":"UNC-VCB-20261123-998877"}'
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

### `GET` /api/admin/reconciliation/audit

**Mô tả:** Endpoint `GET /api/admin/reconciliation/audit` thuộc router `src/routes/reconciliationRouter.js` (dòng 34).

- **Phương thức:** `GET`
- **Đường dẫn đầy đủ:** `/api/admin/reconciliation/audit`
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

#### Ví dụ Request

```bash
curl -X GET "https://api.totmart.vn/api/admin/reconciliation/audit" \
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

### `GET` /api/subcribe-plans/pending-refunds

**Mô tả:** Endpoint `GET /api/subcribe-plans/pending-refunds` thuộc router `src/routes/subcribePlanRouter.js` (dòng 164).

- **Phương thức:** `GET`
- **Đường dẫn đầy đủ:** `/api/subcribe-plans/pending-refunds`
- **Xác thực (Auth):** `authenticate`
- **Phân quyền (Role):** `admin`
- **Rate Limit:** Không áp dụng limiter chuyên biệt (chỉ chịu giới hạn global Express)

#### Headers yêu cầu

| Header | Kiểu | Bắt buộc | Mô tả & Ràng buộc |
| :--- | :--- | :---: | :--- |
| `Authorization` | `string` | Không | Bearer JWT token (bắt buộc nếu không dùng cookie auth) (Regex: `^Bearer [A-Za-z0-9-_=]+\.[A-Za-z0-9-_=]+\.?[A-Za-z0-9-_.+/=]*$`) |

#### Ví dụ Request

```bash
curl -X GET "https://api.totmart.vn/api/subcribe-plans/pending-refunds" \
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
| `401` | none | No token provided / Invalid or expired token | Khi vi phạm điều kiện tương ứng của endpoint |
| `403` | none | Access denied! Admins only | Khi vi phạm điều kiện tương ứng của endpoint |
| `404` | none | Không tìm thấy tài nguyên (Resource not found) | Khi vi phạm điều kiện tương ứng của endpoint |
| `500` | none | Lỗi hệ thống. Vui lòng thử lại. | Khi vi phạm điều kiện tương ứng của endpoint |
| `503` | `SERVER_STARTING` | Database/Redis tạm thời không khả dụng hoặc server đang khởi động | Khi vi phạm điều kiện tương ứng của endpoint |


---

### `POST` /api/subcribe-plans/refunds/:_id/complete

**Mô tả:** Endpoint `POST /api/subcribe-plans/refunds/:_id/complete` thuộc router `src/routes/subcribePlanRouter.js` (dòng 165).

- **Phương thức:** `POST`
- **Đường dẫn đầy đủ:** `/api/subcribe-plans/refunds/:_id/complete`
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

#### Dữ liệu gửi lên (Request Body) *(Nguồn: joi, Content-Type: `application/json`)*

| Trường | Kiểu dữ liệu | Bắt buộc | Mặc định | Ràng buộc kiểm thực |
| :--- | :--- | :---: | :--- | :--- |
| `amount` | `number` | **Có** | `none` | integer: true, min: 0 |
| `reference` | `string` | **Có** | `none` | trim: true, min: 3, max: 150 |

#### Ví dụ Request

```bash
curl -X POST "https://api.totmart.vn/api/subcribe-plans/refunds/66f1234567890abcdef12345/complete" \
  -H "Authorization: Bearer <dummy_jwt_token>" \
  -H "X-TotMart-Request: 1" \
  -H "Content-Type: application/json" \
  -d '{"amount":250000,"reference":"VNP123456789VN"}'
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


---

### `POST` /api/checkout/sepay-webhook

**Mô tả:** Endpoint `POST /api/checkout/sepay-webhook` thuộc router `src/routes/checkOutRouter.js` (dòng 85).

- **Phương thức:** `POST`
- **Đường dẫn đầy đủ:** `/api/checkout/sepay-webhook`
- **Xác thực (Auth):** `verifyApiKey`
- **Phân quyền (Role):** `none`
- **Rate Limit:** `webhookFloodLimiter, webhookLimiter`

#### Headers yêu cầu

| Header | Kiểu | Bắt buộc | Mô tả & Ràng buộc |
| :--- | :--- | :---: | :--- |
| `X-API-KEY / Authorization` | `string` | **Có** | Khóa API xác thực SePay webhook (SEPAY_API_KEY)  |
| `X-TotMart-Request` | `string` | Không | CSRF token protection: Giá trị "1" bắt buộc khi ghi dữ liệu bằng Cookie mà không kèm Authorization header (Regex: `^1$`) |

#### Dữ liệu gửi lên (Request Body) *(Nguồn: joi, Content-Type: `application/json`)*

| Trường | Kiểu dữ liệu | Bắt buộc | Mặc định | Ràng buộc kiểm thực |
| :--- | :--- | :---: | :--- | :--- |
| `id` | `number` | **Có** | `none` | integer: true, min: 0, max: 9007199254740991 |
| `gateway` | `string` | **Có** | `none` | Không có ràng buộc phụ |
| `transactionDate` | `string` | **Có** | `none` | Không có ràng buộc phụ |
| `accountNumber` | `string` | **Có** | `none` | Không có ràng buộc phụ |
| `code` | `string` | Không | `none` | allow: null |
| `content` | `string` | **Có** | `none` | allow: '' |
| `transferType` | `string` | **Có** | `none` | enum: ['in', 'out'] |
| `transferAmount` | `number` | **Có** | `none` | integer: true, min: 1, max: 9007199254740991 |
| `accumulated` | `number` | Không | `none` | Không có ràng buộc phụ |
| `subAccount` | `string` | Không | `none` | allow: null |
| `referenceCode` | `string` | **Có** | `none` | trim: true, min: 1, max: 150 |
| `description` | `string` | Không | `none` | allow: '' |

#### Ví dụ Request

```bash
curl -X POST "https://api.totmart.vn/api/checkout/sepay-webhook" \
  -H "X-API-KEY: dummy_sepay_api_key" \
  -H "X-TotMart-Request: 1" \
  -H "Content-Type: application/json" \
  -d '{"id":1,"gateway":"Vietcombank","transactionDate":"2026-11-23 08:30:00","accountNumber":"9876543210","code":"TOTE2026","content":"TMART173234567890ABCD","transferType":"in","transferAmount":500000,"accumulated":1,"subAccount":"giá trị mẫu","referenceCode":"SEPAY-TXN-987654","description":"Mô tả chi tiết sản phẩm / gói hàng"}'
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
| `401` | none | Unauthorized (SEPAY_API_KEY không hợp lệ) | Khi vi phạm điều kiện tương ứng của endpoint |
| `403` | none | Missing request verification header (nếu gửi cookie mà thiếu X-TotMart-Request: 1) | Khi vi phạm điều kiện tương ứng của endpoint |
| `409` | none | Xung đột dữ liệu / VersionError / Trùng lặp duy nhất | Khi vi phạm điều kiện tương ứng của endpoint |
| `429` | none | Too Many Requests (vượt ngưỡng rate limit) | Khi vi phạm điều kiện tương ứng của endpoint |
| `500` | none | Lỗi hệ thống. Vui lòng thử lại. | Khi vi phạm điều kiện tương ứng của endpoint |
| `503` | `SERVER_STARTING` | Database/Redis tạm thời không khả dụng hoặc server đang khởi động | Khi vi phạm điều kiện tương ứng của endpoint |

> [!IMPORTANT]
> **Bảo toàn tính Idempotency & Retry:** Endpoint này áp dụng khóa revision và kiểm tra idempotency nghiêm ngặt gắn liền với `userId`, `kind`, `key` và mã băm payload gốc. Khi gặp lỗi kết nối hoặc timeout (unknown-commit), client phải thực hiện retry với **chính xác key và payload ban đầu** để nhận lại kết quả an toàn mà không sợ trùng lặp giao dịch.


---

### `GET` /api/checkout/pending-refunds

**Mô tả:** Endpoint `GET /api/checkout/pending-refunds` thuộc router `src/routes/checkOutRouter.js` (dòng 131).

- **Phương thức:** `GET`
- **Đường dẫn đầy đủ:** `/api/checkout/pending-refunds`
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
| `limit` | `integer` | Không | `20` | Số bản ghi (min: 1, max: 100) |

#### Ví dụ Request

```bash
curl -X GET "https://api.totmart.vn/api/checkout/pending-refunds" \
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

### `POST` /api/checkout/complete-refund/:_id

**Mô tả:** Endpoint `POST /api/checkout/complete-refund/:_id` thuộc router `src/routes/checkOutRouter.js` (dòng 139).

- **Phương thức:** `POST`
- **Đường dẫn đầy đủ:** `/api/checkout/complete-refund/:_id`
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

#### Dữ liệu gửi lên (Request Body) *(Nguồn: joi, Content-Type: `application/json`)*

| Trường | Kiểu dữ liệu | Bắt buộc | Mặc định | Ràng buộc kiểm thực |
| :--- | :--- | :---: | :--- | :--- |
| `amount` | `number` | **Có** | `none` | integer: true, min: 0 |
| `reference` | `string` | **Có** | `none` | trim: true, min: 3, max: 150 |

#### Ví dụ Request

```bash
curl -X POST "https://api.totmart.vn/api/checkout/complete-refund/66f1234567890abcdef12345" \
  -H "Authorization: Bearer <dummy_jwt_token>" \
  -H "X-TotMart-Request: 1" \
  -H "Content-Type: application/json" \
  -d '{"amount":250000,"reference":"VNP123456789VN"}'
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

