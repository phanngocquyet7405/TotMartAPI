# Tài liệu API: Thông Báo & Server-Sent Events (notifications)

> **Mô tả chung:** Bao gồm cơ chế cấp vé một lần (stream-ticket), kết nối dòng sự kiện thời gian thực SSE (/stream) có xác thực và thu hồi, cùng các thao tác đọc/đánh dấu thông báo.

**Tổng số endpoint:** 5 route

## Mục lục Endpoints

| Phương thức | Đường dẫn | Quyền truy cập | Mô tả ngắn |
| :--- | :--- | :--- | :--- |
| `GET` | [`/api/admin/notifications/stream-ticket`](#get-apiadminnotificationsstream-ticket) | `authenticate / admin` | src/routes/notificationRouter.js:8 |
| `GET` | [`/api/admin/notifications/stream`](#get-apiadminnotificationsstream) | `stream-ticket (query) / none` | src/routes/notificationRouter.js:16 |
| `GET` | [`/api/admin/notifications`](#get-apiadminnotifications) | `authenticate / admin` | src/routes/notificationRouter.js:18 |
| `PATCH` | [`/api/admin/notifications/mark-all-read`](#patch-apiadminnotificationsmark-all-read) | `authenticate / admin` | src/routes/notificationRouter.js:25 |
| `PATCH` | [`/api/admin/notifications/:_id/mark-read`](#patch-apiadminnotifications_idmark-read) | `authenticate / admin` | src/routes/notificationRouter.js:32 |

## Chi tiết Endpoints

---

### `GET` /api/admin/notifications/stream-ticket

**Mô tả:** Endpoint `GET /api/admin/notifications/stream-ticket` thuộc router `src/routes/notificationRouter.js` (dòng 8).

- **Phương thức:** `GET`
- **Đường dẫn đầy đủ:** `/api/admin/notifications/stream-ticket`
- **Xác thực (Auth):** `authenticate`
- **Phân quyền (Role):** `admin`
- **Rate Limit:** `require('../middleware/rateLimiter').ticketLimiter`

#### Headers yêu cầu

| Header | Kiểu | Bắt buộc | Mô tả & Ràng buộc |
| :--- | :--- | :---: | :--- |
| `Authorization` | `string` | Không | Bearer JWT token (bắt buộc nếu không dùng cookie auth) (Regex: `^Bearer [A-Za-z0-9-_=]+\.[A-Za-z0-9-_=]+\.?[A-Za-z0-9-_.+/=]*$`) |

#### Ví dụ Request

```bash
curl -X GET "https://api.totmart.vn/api/admin/notifications/stream-ticket" \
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
| `429` | none | Too Many Requests (vượt ngưỡng rate limit) | Khi vi phạm điều kiện tương ứng của endpoint |
| `500` | none | Lỗi hệ thống. Vui lòng thử lại. | Khi vi phạm điều kiện tương ứng của endpoint |
| `503` | `SERVER_STARTING` | Database/Redis tạm thời không khả dụng hoặc server đang khởi động | Khi vi phạm điều kiện tương ứng của endpoint |


---

### `GET` /api/admin/notifications/stream

**Mô tả:** Endpoint `GET /api/admin/notifications/stream` thuộc router `src/routes/notificationRouter.js` (dòng 16).

- **Phương thức:** `GET`
- **Đường dẫn đầy đủ:** `/api/admin/notifications/stream`
- **Xác thực (Auth):** `stream-ticket (query)`
- **Phân quyền (Role):** `none`
- **Rate Limit:** Không áp dụng limiter chuyên biệt (chỉ chịu giới hạn global Express)

#### Headers yêu cầu

*Không yêu cầu headers đặc thù ngoài headers tiêu chuẩn.*

#### Tham số truy vấn (Query Parameters) *(Nguồn: suy ra từ controller)*

| Tham số | Kiểu dữ liệu | Bắt buộc | Mặc định | Ràng buộc & Mô tả |
| :--- | :--- | :---: | :--- | :--- |
| `ticket` | `string` | **Có** | `none` | Vé xác thực stream một lần (UUIDv4 (vé SSE một lần cấp từ /stream-ticket)) |

#### Ví dụ Request

```bash
curl -X GET "https://api.totmart.vn/api/admin/notifications/stream"
```

#### Ví dụ Response Thành Công (`HTTP 200`)

```json
data: {"type":"connected","clientId":"uuid-sample"}

: ping


```

#### Bảng mã lỗi có thể gặp

| HTTP Status | Mã lỗi (code) | Thông điệp (message) | Điều kiện kích hoạt |
| :---: | :--- | :--- | :--- |
| `404` | none | Không tìm thấy tài nguyên (Resource not found) | Khi vi phạm điều kiện tương ứng của endpoint |
| `500` | none | Lỗi hệ thống. Vui lòng thử lại. | Khi vi phạm điều kiện tương ứng của endpoint |
| `503` | `SERVER_STARTING` | Database/Redis tạm thời không khả dụng hoặc server đang khởi động | Khi vi phạm điều kiện tương ứng của endpoint |


---

### `GET` /api/admin/notifications

**Mô tả:** Endpoint `GET /api/admin/notifications` thuộc router `src/routes/notificationRouter.js` (dòng 18).

- **Phương thức:** `GET`
- **Đường dẫn đầy đủ:** `/api/admin/notifications`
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
| `page` | `integer` | Không | `1` | Trang hiện tại (min: 1) |
| `limit` | `integer` | Không | `20` | Số lượng phần tử mỗi trang (min: 1, max: 100) |
| `isRead` | `boolean` | Không | `none` | Lọc thông báo đã đọc / chưa đọc (enum: ['true', 'false']) |

#### Ví dụ Request

```bash
curl -X GET "https://api.totmart.vn/api/admin/notifications" \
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


---

### `PATCH` /api/admin/notifications/mark-all-read

**Mô tả:** Endpoint `PATCH /api/admin/notifications/mark-all-read` thuộc router `src/routes/notificationRouter.js` (dòng 25).

- **Phương thức:** `PATCH`
- **Đường dẫn đầy đủ:** `/api/admin/notifications/mark-all-read`
- **Xác thực (Auth):** `authenticate`
- **Phân quyền (Role):** `admin`
- **Rate Limit:** Không áp dụng limiter chuyên biệt (chỉ chịu giới hạn global Express)

#### Headers yêu cầu

| Header | Kiểu | Bắt buộc | Mô tả & Ràng buộc |
| :--- | :--- | :---: | :--- |
| `Authorization` | `string` | Không | Bearer JWT token (bắt buộc nếu không dùng cookie auth) (Regex: `^Bearer [A-Za-z0-9-_=]+\.[A-Za-z0-9-_=]+\.?[A-Za-z0-9-_.+/=]*$`) |
| `X-TotMart-Request` | `string` | Không | CSRF token protection: Giá trị "1" bắt buộc khi ghi dữ liệu bằng Cookie mà không kèm Authorization header (Regex: `^1$`) |

#### Ví dụ Request

```bash
curl -X PATCH "https://api.totmart.vn/api/admin/notifications/mark-all-read" \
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
| `401` | none | No token provided / Invalid or expired token | Khi vi phạm điều kiện tương ứng của endpoint |
| `403` | none | Access denied! Admins only | Khi vi phạm điều kiện tương ứng của endpoint |
| `403` | none | Missing request verification header (nếu gửi cookie mà thiếu X-TotMart-Request: 1) | Khi vi phạm điều kiện tương ứng của endpoint |
| `409` | none | Xung đột dữ liệu / VersionError / Trùng lặp duy nhất | Khi vi phạm điều kiện tương ứng của endpoint |
| `500` | none | Lỗi hệ thống. Vui lòng thử lại. | Khi vi phạm điều kiện tương ứng của endpoint |
| `503` | `SERVER_STARTING` | Database/Redis tạm thời không khả dụng hoặc server đang khởi động | Khi vi phạm điều kiện tương ứng của endpoint |


---

### `PATCH` /api/admin/notifications/:_id/mark-read

**Mô tả:** Endpoint `PATCH /api/admin/notifications/:_id/mark-read` thuộc router `src/routes/notificationRouter.js` (dòng 32).

- **Phương thức:** `PATCH`
- **Đường dẫn đầy đủ:** `/api/admin/notifications/:_id/mark-read`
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
curl -X PATCH "https://api.totmart.vn/api/admin/notifications/66f1234567890abcdef12345/mark-read" \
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

