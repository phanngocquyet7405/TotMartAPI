# Tài liệu API: Vận Hành, Sức Khỏe & Chính Sách (analytics-operations-health)

> **Mô tả chung:** Bao gồm các probe kiểm tra trạng thái hoạt động (health readiness/liveness), tổng hợp vận hành dành cho Admin (health-summary) và cung cấp chính sách thương mại hệ thống (commerce-policy).

**Tổng số endpoint:** 4 route

## Mục lục Endpoints

| Phương thức | Đường dẫn | Quyền truy cập | Mô tả ngắn |
| :--- | :--- | :--- | :--- |
| `GET` | [`/api/admin/operations/health-summary`](#get-apiadminoperationshealth-summary) | `authenticate / admin` | src/routes/index.js:15 |
| `GET` | [`/api/commerce-policy`](#get-apicommerce-policy) | `none / none` | src/routes/index.js:30 |
| `GET` | [`/api/home/health`](#get-apihomehealth) | `none / none` | src/routes/homeRouter.js:10 |
| `GET` | [`/api/home/live`](#get-apihomelive) | `none / none` | src/routes/homeRouter.js:11 |

## Chi tiết Endpoints

---

### `GET` /api/admin/operations/health-summary

**Mô tả:** Endpoint `GET /api/admin/operations/health-summary` thuộc router `src/routes/index.js` (dòng 15).

- **Phương thức:** `GET`
- **Đường dẫn đầy đủ:** `/api/admin/operations/health-summary`
- **Xác thực (Auth):** `authenticate`
- **Phân quyền (Role):** `admin`
- **Rate Limit:** Không áp dụng limiter chuyên biệt (chỉ chịu giới hạn global Express)

#### Headers yêu cầu

| Header | Kiểu | Bắt buộc | Mô tả & Ràng buộc |
| :--- | :--- | :---: | :--- |
| `Authorization` | `string` | Không | Bearer JWT token (bắt buộc nếu không dùng cookie auth) (Regex: `^Bearer [A-Za-z0-9-_=]+\.[A-Za-z0-9-_=]+\.?[A-Za-z0-9-_.+/=]*$`) |

#### Ví dụ Request

```bash
curl -X GET "https://api.totmart.vn/api/admin/operations/health-summary" \
  -H "Authorization: Bearer <dummy_jwt_token>"
```

#### Ví dụ Response Thành Công (`HTTP 200`)

```json
{
  "success": true,
  "data": {
    "observedAt": "2026-11-23T08:00:00.000Z",
    "databaseConnected": true,
    "redisReady": true,
    "attempts": {
      "total": 1250,
      "last24h": 340,
      "highWaterUsers": [],
      "perUserLimit": 8000
    }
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

### `GET` /api/commerce-policy

**Mô tả:** Endpoint `GET /api/commerce-policy` thuộc router `src/routes/index.js` (dòng 30).

- **Phương thức:** `GET`
- **Đường dẫn đầy đủ:** `/api/commerce-policy`
- **Xác thực (Auth):** `none`
- **Phân quyền (Role):** `none`
- **Rate Limit:** Không áp dụng limiter chuyên biệt (chỉ chịu giới hạn global Express)

#### Headers yêu cầu

*Không yêu cầu headers đặc thù ngoài headers tiêu chuẩn.*

#### Ví dụ Request

```bash
curl -X GET "https://api.totmart.vn/api/commerce-policy"
```

#### Ví dụ Response Thành Công (`HTTP 200`)

```json
{
  "success": true,
  "data": {
    "maxCartLines": 100,
    "allowedShippingModes": [
      "standard",
      "express"
    ],
    "currency": "VND"
  }
}
```

#### Bảng mã lỗi có thể gặp

| HTTP Status | Mã lỗi (code) | Thông điệp (message) | Điều kiện kích hoạt |
| :---: | :--- | :--- | :--- |
| `404` | none | Không tìm thấy tài nguyên (Resource not found) | Khi vi phạm điều kiện tương ứng của endpoint |
| `500` | none | Lỗi hệ thống. Vui lòng thử lại. | Khi vi phạm điều kiện tương ứng của endpoint |
| `503` | `SERVER_STARTING` | Database/Redis tạm thời không khả dụng hoặc server đang khởi động | Khi vi phạm điều kiện tương ứng của endpoint |


---

### `GET` /api/home/health

**Mô tả:** Endpoint `GET /api/home/health` thuộc router `src/routes/homeRouter.js` (dòng 10).

- **Phương thức:** `GET`
- **Đường dẫn đầy đủ:** `/api/home/health`
- **Xác thực (Auth):** `none`
- **Phân quyền (Role):** `none`
- **Rate Limit:** Không áp dụng limiter chuyên biệt (chỉ chịu giới hạn global Express)

#### Headers yêu cầu

*Không yêu cầu headers đặc thù ngoài headers tiêu chuẩn.*

#### Ví dụ Request

```bash
curl -X GET "https://api.totmart.vn/api/home/health"
```

#### Ví dụ Response Thành Công (`HTTP 200`)

```json
{
  "success": true,
  "status": "ready"
}
```

#### Bảng mã lỗi có thể gặp

| HTTP Status | Mã lỗi (code) | Thông điệp (message) | Điều kiện kích hoạt |
| :---: | :--- | :--- | :--- |
| `404` | none | Không tìm thấy tài nguyên (Resource not found) | Khi vi phạm điều kiện tương ứng của endpoint |
| `500` | none | Lỗi hệ thống. Vui lòng thử lại. | Khi vi phạm điều kiện tương ứng của endpoint |
| `503` | `SERVER_STARTING` | Database/Redis tạm thời không khả dụng hoặc server đang khởi động | Khi vi phạm điều kiện tương ứng của endpoint |


---

### `GET` /api/home/live

**Mô tả:** Endpoint `GET /api/home/live` thuộc router `src/routes/homeRouter.js` (dòng 11).

- **Phương thức:** `GET`
- **Đường dẫn đầy đủ:** `/api/home/live`
- **Xác thực (Auth):** `none`
- **Phân quyền (Role):** `none`
- **Rate Limit:** Không áp dụng limiter chuyên biệt (chỉ chịu giới hạn global Express)

#### Headers yêu cầu

*Không yêu cầu headers đặc thù ngoài headers tiêu chuẩn.*

#### Ví dụ Request

```bash
curl -X GET "https://api.totmart.vn/api/home/live"
```

#### Ví dụ Response Thành Công (`HTTP 200`)

```json
{
  "success": true,
  "status": "alive"
}
```

#### Bảng mã lỗi có thể gặp

| HTTP Status | Mã lỗi (code) | Thông điệp (message) | Điều kiện kích hoạt |
| :---: | :--- | :--- | :--- |
| `404` | none | Không tìm thấy tài nguyên (Resource not found) | Khi vi phạm điều kiện tương ứng của endpoint |
| `500` | none | Lỗi hệ thống. Vui lòng thử lại. | Khi vi phạm điều kiện tương ứng của endpoint |
| `503` | `SERVER_STARTING` | Database/Redis tạm thời không khả dụng hoặc server đang khởi động | Khi vi phạm điều kiện tương ứng của endpoint |

