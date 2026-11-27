# Tài liệu API: Gói Đăng Ký Định Kỳ (subscriptions)

> **Mô tả chung:** Bao gồm quản lý mẫu gói thuê bao (templates), người dùng đăng ký nhận hàng định kỳ (user subscriptions), theo dõi đợt giao hàng (deliveries) và điều phối hoàn thành (fulfillments).

**Tổng số endpoint:** 18 route

## Mục lục Endpoints

| Phương thức | Đường dẫn | Quyền truy cập | Mô tả ngắn |
| :--- | :--- | :--- | :--- |
| `POST` | [`/api/subcribe-plans/create-subscription-template`](#post-apisubcribe-planscreate-subscription-template) | `authenticate / admin` | src/routes/subcribePlanRouter.js:16 |
| `GET` | [`/api/subcribe-plans/all-subscription-templates`](#get-apisubcribe-plansall-subscription-templates) | `authenticate / admin` | src/routes/subcribePlanRouter.js:25 |
| `GET` | [`/api/subcribe-plans/get-subscription-template/:id`](#get-apisubcribe-plansget-subscription-templateid) | `authenticate / admin` | src/routes/subcribePlanRouter.js:33 |
| `PATCH` | [`/api/subcribe-plans/update-subscription-template/:id`](#patch-apisubcribe-plansupdate-subscription-templateid) | `authenticate / admin` | src/routes/subcribePlanRouter.js:41 |
| `DELETE` | [`/api/subcribe-plans/delete-subscription-template/:id`](#delete-apisubcribe-plansdelete-subscription-templateid) | `authenticate / admin` | src/routes/subcribePlanRouter.js:50 |
| `GET` | [`/api/subcribe-plans/get-active-subscribe`](#get-apisubcribe-plansget-active-subscribe) | `none / none` | src/routes/subcribePlanRouter.js:60 |
| `POST` | [`/api/subcribe-plans/user-subscribe`](#post-apisubcribe-plansuser-subscribe) | `authenticate / customer` | src/routes/subcribePlanRouter.js:63 |
| `GET` | [`/api/subcribe-plans/my-subscriptions`](#get-apisubcribe-plansmy-subscriptions) | `authenticate / none` | src/routes/subcribePlanRouter.js:72 |
| `GET` | [`/api/subcribe-plans/my-subscriptions/:id`](#get-apisubcribe-plansmy-subscriptionsid) | `authenticate / none` | src/routes/subcribePlanRouter.js:79 |
| `PATCH` | [`/api/subcribe-plans/my-subscriptions/:id/cancel-at-end`](#patch-apisubcribe-plansmy-subscriptionsidcancel-at-end) | `authenticate / none` | src/routes/subcribePlanRouter.js:86 |
| `PATCH` | [`/api/subcribe-plans/my-subscriptions/:id/cancel-immediately`](#patch-apisubcribe-plansmy-subscriptionsidcancel-immediately) | `authenticate / none` | src/routes/subcribePlanRouter.js:93 |
| `GET` | [`/api/subcribe-plans/admin-all-subscriptions`](#get-apisubcribe-plansadmin-all-subscriptions) | `authenticate / admin` | src/routes/subcribePlanRouter.js:102 |
| `GET` | [`/api/subcribe-plans/admin-subscriptions/user/:userId`](#get-apisubcribe-plansadmin-subscriptionsuseruserid) | `authenticate / admin` | src/routes/subcribePlanRouter.js:110 |
| `POST` | [`/api/subcribe-plans/process-deliveries`](#post-apisubcribe-plansprocess-deliveries) | `authenticate / admin` | src/routes/subcribePlanRouter.js:120 |
| `GET` | [`/api/subcribe-plans/today-deliveries`](#get-apisubcribe-planstoday-deliveries) | `authenticate / admin` | src/routes/subcribePlanRouter.js:130 |
| `GET` | [`/api/subcribe-plans/my-today-deliveries`](#get-apisubcribe-plansmy-today-deliveries) | `authenticate / none` | src/routes/subcribePlanRouter.js:138 |
| `POST` | [`/api/subcribe-plans/fulfillments/:_id/dispatch`](#post-apisubcribe-plansfulfillments_iddispatch) | `authenticate / admin` | src/routes/subcribePlanRouter.js:147 |
| `POST` | [`/api/subcribe-plans/fulfillments/:_id/deliver`](#post-apisubcribe-plansfulfillments_iddeliver) | `authenticate / admin` | src/routes/subcribePlanRouter.js:157 |

## Chi tiết Endpoints

---

### `POST` /api/subcribe-plans/create-subscription-template

**Mô tả:** Endpoint `POST /api/subcribe-plans/create-subscription-template` thuộc router `src/routes/subcribePlanRouter.js` (dòng 16).

- **Phương thức:** `POST`
- **Đường dẫn đầy đủ:** `/api/subcribe-plans/create-subscription-template`
- **Xác thực (Auth):** `authenticate`
- **Phân quyền (Role):** `admin`
- **Rate Limit:** Không áp dụng limiter chuyên biệt (chỉ chịu giới hạn global Express)

#### Headers yêu cầu

| Header | Kiểu | Bắt buộc | Mô tả & Ràng buộc |
| :--- | :--- | :---: | :--- |
| `Authorization` | `string` | Không | Bearer JWT token (bắt buộc nếu không dùng cookie auth) (Regex: `^Bearer [A-Za-z0-9-_=]+\.[A-Za-z0-9-_=]+\.?[A-Za-z0-9-_.+/=]*$`) |
| `X-TotMart-Request` | `string` | Không | CSRF token protection: Giá trị "1" bắt buộc khi ghi dữ liệu bằng Cookie mà không kèm Authorization header (Regex: `^1$`) |

#### Dữ liệu gửi lên (Request Body) *(Nguồn: joi, Content-Type: `application/json`)*

| Trường | Kiểu dữ liệu | Bắt buộc | Mặc định | Ràng buộc kiểm thực |
| :--- | :--- | :---: | :--- | :--- |
| `isActive` | `boolean` | Không | `true` | Không có ràng buộc phụ |
| `name` | `string` | **Có** | `none` | min: 2, max: 100 |
| `description` | `string` | Không | `none` | max: 500, allow: '' |
| `boxId` | `string` | **Có** | `none` | hex: true, length: 24 |
| `planType` | `string` | **Có** | `none` | enum: ['1_month', '3_month', '6_month', '12_month'] |
| `discountPercent` | `number` | Không | `none` | min: 0, less: 100 |
| `gift` | `array<object>` | Không | `` | Không có ràng buộc phụ |
| ↳ `gift.boxId` | `string` | **Có** | `none` | hex: true, length: 24 |
| ↳ `gift.quantity` | `number` | **Có** | `1` | integer: true, min: 1 |

#### Ví dụ Request

```bash
curl -X POST "https://api.totmart.vn/api/subcribe-plans/create-subscription-template" \
  -H "Authorization: Bearer <dummy_jwt_token>" \
  -H "X-TotMart-Request: 1" \
  -H "Content-Type: application/json" \
  -d '{"isActive":true,"name":"Nguyễn Văn A","description":"Mô tả chi tiết sản phẩm / gói hàng","boxId":"66f1234567890abcdef12345","planType":"3_month","discountPercent":5,"gift":[{"boxId":"66f1234567890abcdef12345","quantity":2}]}'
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
| `403` | none | Access denied! Admins only | Khi vi phạm điều kiện tương ứng của endpoint |
| `403` | none | Missing request verification header (nếu gửi cookie mà thiếu X-TotMart-Request: 1) | Khi vi phạm điều kiện tương ứng của endpoint |
| `409` | none | Xung đột dữ liệu / VersionError / Trùng lặp duy nhất | Khi vi phạm điều kiện tương ứng của endpoint |
| `500` | none | Lỗi hệ thống. Vui lòng thử lại. | Khi vi phạm điều kiện tương ứng của endpoint |
| `503` | `SERVER_STARTING` | Database/Redis tạm thời không khả dụng hoặc server đang khởi động | Khi vi phạm điều kiện tương ứng của endpoint |


---

### `GET` /api/subcribe-plans/all-subscription-templates

**Mô tả:** Endpoint `GET /api/subcribe-plans/all-subscription-templates` thuộc router `src/routes/subcribePlanRouter.js` (dòng 25).

- **Phương thức:** `GET`
- **Đường dẫn đầy đủ:** `/api/subcribe-plans/all-subscription-templates`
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
curl -X GET "https://api.totmart.vn/api/subcribe-plans/all-subscription-templates" \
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

### `GET` /api/subcribe-plans/get-subscription-template/:id

**Mô tả:** Endpoint `GET /api/subcribe-plans/get-subscription-template/:id` thuộc router `src/routes/subcribePlanRouter.js` (dòng 33).

- **Phương thức:** `GET`
- **Đường dẫn đầy đủ:** `/api/subcribe-plans/get-subscription-template/:id`
- **Xác thực (Auth):** `authenticate`
- **Phân quyền (Role):** `admin`
- **Rate Limit:** Không áp dụng limiter chuyên biệt (chỉ chịu giới hạn global Express)

#### Headers yêu cầu

| Header | Kiểu | Bắt buộc | Mô tả & Ràng buộc |
| :--- | :--- | :---: | :--- |
| `Authorization` | `string` | Không | Bearer JWT token (bắt buộc nếu không dùng cookie auth) (Regex: `^Bearer [A-Za-z0-9-_=]+\.[A-Za-z0-9-_=]+\.?[A-Za-z0-9-_.+/=]*$`) |

#### Tham số đường dẫn (Path Parameters) *(Nguồn: suy ra từ controller)*

| Tham số | Kiểu dữ liệu | Bắt buộc | Ràng buộc & Mô tả |
| :--- | :--- | :---: | :--- |
| `id` | `string (ObjectId)` | **Có** | MongoDB ObjectId của id (length: 24, hex: true) |

#### Ví dụ Request

```bash
curl -X GET "https://api.totmart.vn/api/subcribe-plans/get-subscription-template/66f1234567890abcdef12345" \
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

### `PATCH` /api/subcribe-plans/update-subscription-template/:id

**Mô tả:** Endpoint `PATCH /api/subcribe-plans/update-subscription-template/:id` thuộc router `src/routes/subcribePlanRouter.js` (dòng 41).

- **Phương thức:** `PATCH`
- **Đường dẫn đầy đủ:** `/api/subcribe-plans/update-subscription-template/:id`
- **Xác thực (Auth):** `authenticate`
- **Phân quyền (Role):** `admin`
- **Rate Limit:** Không áp dụng limiter chuyên biệt (chỉ chịu giới hạn global Express)

#### Headers yêu cầu

| Header | Kiểu | Bắt buộc | Mô tả & Ràng buộc |
| :--- | :--- | :---: | :--- |
| `Authorization` | `string` | Không | Bearer JWT token (bắt buộc nếu không dùng cookie auth) (Regex: `^Bearer [A-Za-z0-9-_=]+\.[A-Za-z0-9-_=]+\.?[A-Za-z0-9-_.+/=]*$`) |
| `X-TotMart-Request` | `string` | Không | CSRF token protection: Giá trị "1" bắt buộc khi ghi dữ liệu bằng Cookie mà không kèm Authorization header (Regex: `^1$`) |

#### Tham số đường dẫn (Path Parameters) *(Nguồn: suy ra từ controller)*

| Tham số | Kiểu dữ liệu | Bắt buộc | Ràng buộc & Mô tả |
| :--- | :--- | :---: | :--- |
| `id` | `string (ObjectId)` | **Có** | MongoDB ObjectId của id (length: 24, hex: true) |

#### Dữ liệu gửi lên (Request Body) *(Nguồn: joi, Content-Type: `application/json`)*

| Trường | Kiểu dữ liệu | Bắt buộc | Mặc định | Ràng buộc kiểm thực |
| :--- | :--- | :---: | :--- | :--- |
| `name` | `string` | Không | `none` | min: 2, max: 100 |
| `description` | `string` | Không | `none` | max: 500, allow: '' |
| `boxId` | `string` | Không | `none` | hex: true, length: 24 |
| `planType` | `string` | Không | `none` | enum: ['1_month', '3_month', '6_month', '12_month'] |
| `discountPercent` | `number` | Không | `none` | min: 0, less: 100 |
| `isActive` | `boolean` | Không | `none` | Không có ràng buộc phụ |
| `gift` | `array<object>` | Không | `none` | Không có ràng buộc phụ |
| ↳ `gift.boxId` | `string` | **Có** | `none` | hex: true, length: 24 |
| ↳ `gift.quantity` | `number` | **Có** | `1` | integer: true, min: 1 |

#### Ví dụ Request

```bash
curl -X PATCH "https://api.totmart.vn/api/subcribe-plans/update-subscription-template/66f1234567890abcdef12345" \
  -H "Authorization: Bearer <dummy_jwt_token>" \
  -H "X-TotMart-Request: 1" \
  -H "Content-Type: application/json" \
  -d '{"name":"Nguyễn Văn A","description":"Mô tả chi tiết sản phẩm / gói hàng","boxId":"66f1234567890abcdef12345","planType":"3_month","discountPercent":5,"isActive":true,"gift":[{"boxId":"66f1234567890abcdef12345","quantity":2}]}'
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

### `DELETE` /api/subcribe-plans/delete-subscription-template/:id

**Mô tả:** Endpoint `DELETE /api/subcribe-plans/delete-subscription-template/:id` thuộc router `src/routes/subcribePlanRouter.js` (dòng 50).

- **Phương thức:** `DELETE`
- **Đường dẫn đầy đủ:** `/api/subcribe-plans/delete-subscription-template/:id`
- **Xác thực (Auth):** `authenticate`
- **Phân quyền (Role):** `admin`
- **Rate Limit:** Không áp dụng limiter chuyên biệt (chỉ chịu giới hạn global Express)

#### Headers yêu cầu

| Header | Kiểu | Bắt buộc | Mô tả & Ràng buộc |
| :--- | :--- | :---: | :--- |
| `Authorization` | `string` | Không | Bearer JWT token (bắt buộc nếu không dùng cookie auth) (Regex: `^Bearer [A-Za-z0-9-_=]+\.[A-Za-z0-9-_=]+\.?[A-Za-z0-9-_.+/=]*$`) |
| `X-TotMart-Request` | `string` | Không | CSRF token protection: Giá trị "1" bắt buộc khi ghi dữ liệu bằng Cookie mà không kèm Authorization header (Regex: `^1$`) |

#### Tham số đường dẫn (Path Parameters) *(Nguồn: suy ra từ controller)*

| Tham số | Kiểu dữ liệu | Bắt buộc | Ràng buộc & Mô tả |
| :--- | :--- | :---: | :--- |
| `id` | `string (ObjectId)` | **Có** | MongoDB ObjectId của id (length: 24, hex: true) |

#### Ví dụ Request

```bash
curl -X DELETE "https://api.totmart.vn/api/subcribe-plans/delete-subscription-template/66f1234567890abcdef12345" \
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
| `404` | none | Không tìm thấy tài nguyên (Resource not found) | Khi vi phạm điều kiện tương ứng của endpoint |
| `500` | none | Lỗi hệ thống. Vui lòng thử lại. | Khi vi phạm điều kiện tương ứng của endpoint |
| `503` | `SERVER_STARTING` | Database/Redis tạm thời không khả dụng hoặc server đang khởi động | Khi vi phạm điều kiện tương ứng của endpoint |


---

### `GET` /api/subcribe-plans/get-active-subscribe

**Mô tả:** Endpoint `GET /api/subcribe-plans/get-active-subscribe` thuộc router `src/routes/subcribePlanRouter.js` (dòng 60).

- **Phương thức:** `GET`
- **Đường dẫn đầy đủ:** `/api/subcribe-plans/get-active-subscribe`
- **Xác thực (Auth):** `none`
- **Phân quyền (Role):** `none`
- **Rate Limit:** Không áp dụng limiter chuyên biệt (chỉ chịu giới hạn global Express)

#### Headers yêu cầu

*Không yêu cầu headers đặc thù ngoài headers tiêu chuẩn.*

#### Ví dụ Request

```bash
curl -X GET "https://api.totmart.vn/api/subcribe-plans/get-active-subscribe"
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
| `404` | none | Không tìm thấy tài nguyên (Resource not found) | Khi vi phạm điều kiện tương ứng của endpoint |
| `500` | none | Lỗi hệ thống. Vui lòng thử lại. | Khi vi phạm điều kiện tương ứng của endpoint |
| `503` | `SERVER_STARTING` | Database/Redis tạm thời không khả dụng hoặc server đang khởi động | Khi vi phạm điều kiện tương ứng của endpoint |


---

### `POST` /api/subcribe-plans/user-subscribe

**Mô tả:** Endpoint `POST /api/subcribe-plans/user-subscribe` thuộc router `src/routes/subcribePlanRouter.js` (dòng 63).

- **Phương thức:** `POST`
- **Đường dẫn đầy đủ:** `/api/subcribe-plans/user-subscribe`
- **Xác thực (Auth):** `authenticate`
- **Phân quyền (Role):** `customer`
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
| `templateId` | `string` | **Có** | `none` | hex: true, length: 24 |
| `expectedTotalAmount` | `number` | Không | `none` | integer: true |
| `shippingAddress` | `object` | **Có** | `none` | Không có ràng buộc phụ |
| ↳ `shippingAddress.address` | `string` | **Có** | `none` | max: 255 |
| ↳ `shippingAddress.district` | `string` | **Có** | `none` | max: 100 |
| ↳ `shippingAddress.city` | `string` | **Có** | `none` | max: 100 |
| ↳ `shippingAddress.country` | `string` | **Có** | `none` | max: 100 |
| ↳ `shippingAddress.zipCode` | `string` | Không | `` | max: 10, allow: '' |
| ↳ `shippingAddress.phone` | `string` | **Có** | `none` | regex: /^[0-9()+\s-]{7,20}$/ |

#### Ví dụ Request

```bash
curl -X POST "https://api.totmart.vn/api/subcribe-plans/user-subscribe" \
  -H "Authorization: Bearer <dummy_jwt_token>" \
  -H "X-TotMart-Request: 1" \
  -H "Idempotency-Key: idempotency_key_sample12345678" \
  -H "Content-Type: application/json" \
  -d '{"templateId":"66f1234567890abcdef12345","expectedTotalAmount":1,"shippingAddress":{"address":"Số 123 Đường Lê Lợi","district":"Quận 1","city":"Hồ Chí Minh","country":"Việt Nam","zipCode":"700000","phone":"0912345678"}}'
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
| `500` | none | Lỗi hệ thống. Vui lòng thử lại. | Khi vi phạm điều kiện tương ứng của endpoint |
| `503` | `SERVER_STARTING` | Database/Redis tạm thời không khả dụng hoặc server đang khởi động | Khi vi phạm điều kiện tương ứng của endpoint |

> [!IMPORTANT]
> **Bảo toàn tính Idempotency & Retry:** Endpoint này áp dụng khóa revision và kiểm tra idempotency nghiêm ngặt gắn liền với `userId`, `kind`, `key` và mã băm payload gốc. Khi gặp lỗi kết nối hoặc timeout (unknown-commit), client phải thực hiện retry với **chính xác key và payload ban đầu** để nhận lại kết quả an toàn mà không sợ trùng lặp giao dịch.


---

### `GET` /api/subcribe-plans/my-subscriptions

**Mô tả:** Endpoint `GET /api/subcribe-plans/my-subscriptions` thuộc router `src/routes/subcribePlanRouter.js` (dòng 72).

- **Phương thức:** `GET`
- **Đường dẫn đầy đủ:** `/api/subcribe-plans/my-subscriptions`
- **Xác thực (Auth):** `authenticate`
- **Phân quyền (Role):** `none`
- **Rate Limit:** Không áp dụng limiter chuyên biệt (chỉ chịu giới hạn global Express)

#### Headers yêu cầu

| Header | Kiểu | Bắt buộc | Mô tả & Ràng buộc |
| :--- | :--- | :---: | :--- |
| `Authorization` | `string` | Không | Bearer JWT token (bắt buộc nếu không dùng cookie auth) (Regex: `^Bearer [A-Za-z0-9-_=]+\.[A-Za-z0-9-_=]+\.?[A-Za-z0-9-_.+/=]*$`) |

#### Ví dụ Request

```bash
curl -X GET "https://api.totmart.vn/api/subcribe-plans/my-subscriptions" \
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
| `404` | none | Không tìm thấy tài nguyên (Resource not found) | Khi vi phạm điều kiện tương ứng của endpoint |
| `500` | none | Lỗi hệ thống. Vui lòng thử lại. | Khi vi phạm điều kiện tương ứng của endpoint |
| `503` | `SERVER_STARTING` | Database/Redis tạm thời không khả dụng hoặc server đang khởi động | Khi vi phạm điều kiện tương ứng của endpoint |


---

### `GET` /api/subcribe-plans/my-subscriptions/:id

**Mô tả:** Endpoint `GET /api/subcribe-plans/my-subscriptions/:id` thuộc router `src/routes/subcribePlanRouter.js` (dòng 79).

- **Phương thức:** `GET`
- **Đường dẫn đầy đủ:** `/api/subcribe-plans/my-subscriptions/:id`
- **Xác thực (Auth):** `authenticate`
- **Phân quyền (Role):** `none`
- **Rate Limit:** Không áp dụng limiter chuyên biệt (chỉ chịu giới hạn global Express)

#### Headers yêu cầu

| Header | Kiểu | Bắt buộc | Mô tả & Ràng buộc |
| :--- | :--- | :---: | :--- |
| `Authorization` | `string` | Không | Bearer JWT token (bắt buộc nếu không dùng cookie auth) (Regex: `^Bearer [A-Za-z0-9-_=]+\.[A-Za-z0-9-_=]+\.?[A-Za-z0-9-_.+/=]*$`) |

#### Tham số đường dẫn (Path Parameters) *(Nguồn: suy ra từ controller)*

| Tham số | Kiểu dữ liệu | Bắt buộc | Ràng buộc & Mô tả |
| :--- | :--- | :---: | :--- |
| `id` | `string (ObjectId)` | **Có** | MongoDB ObjectId của id (length: 24, hex: true) |

#### Ví dụ Request

```bash
curl -X GET "https://api.totmart.vn/api/subcribe-plans/my-subscriptions/66f1234567890abcdef12345" \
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
| `404` | none | Không tìm thấy tài nguyên (Resource not found) | Khi vi phạm điều kiện tương ứng của endpoint |
| `500` | none | Lỗi hệ thống. Vui lòng thử lại. | Khi vi phạm điều kiện tương ứng của endpoint |
| `503` | `SERVER_STARTING` | Database/Redis tạm thời không khả dụng hoặc server đang khởi động | Khi vi phạm điều kiện tương ứng của endpoint |


---

### `PATCH` /api/subcribe-plans/my-subscriptions/:id/cancel-at-end

**Mô tả:** Endpoint `PATCH /api/subcribe-plans/my-subscriptions/:id/cancel-at-end` thuộc router `src/routes/subcribePlanRouter.js` (dòng 86).

- **Phương thức:** `PATCH`
- **Đường dẫn đầy đủ:** `/api/subcribe-plans/my-subscriptions/:id/cancel-at-end`
- **Xác thực (Auth):** `authenticate`
- **Phân quyền (Role):** `none`
- **Rate Limit:** Không áp dụng limiter chuyên biệt (chỉ chịu giới hạn global Express)

#### Headers yêu cầu

| Header | Kiểu | Bắt buộc | Mô tả & Ràng buộc |
| :--- | :--- | :---: | :--- |
| `Authorization` | `string` | Không | Bearer JWT token (bắt buộc nếu không dùng cookie auth) (Regex: `^Bearer [A-Za-z0-9-_=]+\.[A-Za-z0-9-_=]+\.?[A-Za-z0-9-_.+/=]*$`) |
| `X-TotMart-Request` | `string` | Không | CSRF token protection: Giá trị "1" bắt buộc khi ghi dữ liệu bằng Cookie mà không kèm Authorization header (Regex: `^1$`) |

#### Tham số đường dẫn (Path Parameters) *(Nguồn: suy ra từ controller)*

| Tham số | Kiểu dữ liệu | Bắt buộc | Ràng buộc & Mô tả |
| :--- | :--- | :---: | :--- |
| `id` | `string (ObjectId)` | **Có** | MongoDB ObjectId của id (length: 24, hex: true) |

#### Ví dụ Request

```bash
curl -X PATCH "https://api.totmart.vn/api/subcribe-plans/my-subscriptions/66f1234567890abcdef12345/cancel-at-end" \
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
| `403` | none | Missing request verification header (nếu gửi cookie mà thiếu X-TotMart-Request: 1) | Khi vi phạm điều kiện tương ứng của endpoint |
| `404` | none | Không tìm thấy tài nguyên (Resource not found) | Khi vi phạm điều kiện tương ứng của endpoint |
| `409` | none | Xung đột dữ liệu / VersionError / Trùng lặp duy nhất | Khi vi phạm điều kiện tương ứng của endpoint |
| `500` | none | Lỗi hệ thống. Vui lòng thử lại. | Khi vi phạm điều kiện tương ứng của endpoint |
| `503` | `SERVER_STARTING` | Database/Redis tạm thời không khả dụng hoặc server đang khởi động | Khi vi phạm điều kiện tương ứng của endpoint |


---

### `PATCH` /api/subcribe-plans/my-subscriptions/:id/cancel-immediately

**Mô tả:** Endpoint `PATCH /api/subcribe-plans/my-subscriptions/:id/cancel-immediately` thuộc router `src/routes/subcribePlanRouter.js` (dòng 93).

- **Phương thức:** `PATCH`
- **Đường dẫn đầy đủ:** `/api/subcribe-plans/my-subscriptions/:id/cancel-immediately`
- **Xác thực (Auth):** `authenticate`
- **Phân quyền (Role):** `none`
- **Rate Limit:** Không áp dụng limiter chuyên biệt (chỉ chịu giới hạn global Express)

#### Headers yêu cầu

| Header | Kiểu | Bắt buộc | Mô tả & Ràng buộc |
| :--- | :--- | :---: | :--- |
| `Authorization` | `string` | Không | Bearer JWT token (bắt buộc nếu không dùng cookie auth) (Regex: `^Bearer [A-Za-z0-9-_=]+\.[A-Za-z0-9-_=]+\.?[A-Za-z0-9-_.+/=]*$`) |
| `X-TotMart-Request` | `string` | Không | CSRF token protection: Giá trị "1" bắt buộc khi ghi dữ liệu bằng Cookie mà không kèm Authorization header (Regex: `^1$`) |

#### Tham số đường dẫn (Path Parameters) *(Nguồn: suy ra từ controller)*

| Tham số | Kiểu dữ liệu | Bắt buộc | Ràng buộc & Mô tả |
| :--- | :--- | :---: | :--- |
| `id` | `string (ObjectId)` | **Có** | MongoDB ObjectId của id (length: 24, hex: true) |

#### Ví dụ Request

```bash
curl -X PATCH "https://api.totmart.vn/api/subcribe-plans/my-subscriptions/66f1234567890abcdef12345/cancel-immediately" \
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
| `403` | none | Missing request verification header (nếu gửi cookie mà thiếu X-TotMart-Request: 1) | Khi vi phạm điều kiện tương ứng của endpoint |
| `404` | none | Không tìm thấy tài nguyên (Resource not found) | Khi vi phạm điều kiện tương ứng của endpoint |
| `409` | none | Xung đột dữ liệu / VersionError / Trùng lặp duy nhất | Khi vi phạm điều kiện tương ứng của endpoint |
| `500` | none | Lỗi hệ thống. Vui lòng thử lại. | Khi vi phạm điều kiện tương ứng của endpoint |
| `503` | `SERVER_STARTING` | Database/Redis tạm thời không khả dụng hoặc server đang khởi động | Khi vi phạm điều kiện tương ứng của endpoint |


---

### `GET` /api/subcribe-plans/admin-all-subscriptions

**Mô tả:** Endpoint `GET /api/subcribe-plans/admin-all-subscriptions` thuộc router `src/routes/subcribePlanRouter.js` (dòng 102).

- **Phương thức:** `GET`
- **Đường dẫn đầy đủ:** `/api/subcribe-plans/admin-all-subscriptions`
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
curl -X GET "https://api.totmart.vn/api/subcribe-plans/admin-all-subscriptions" \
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

### `GET` /api/subcribe-plans/admin-subscriptions/user/:userId

**Mô tả:** Endpoint `GET /api/subcribe-plans/admin-subscriptions/user/:userId` thuộc router `src/routes/subcribePlanRouter.js` (dòng 110).

- **Phương thức:** `GET`
- **Đường dẫn đầy đủ:** `/api/subcribe-plans/admin-subscriptions/user/:userId`
- **Xác thực (Auth):** `authenticate`
- **Phân quyền (Role):** `admin`
- **Rate Limit:** Không áp dụng limiter chuyên biệt (chỉ chịu giới hạn global Express)

#### Headers yêu cầu

| Header | Kiểu | Bắt buộc | Mô tả & Ràng buộc |
| :--- | :--- | :---: | :--- |
| `Authorization` | `string` | Không | Bearer JWT token (bắt buộc nếu không dùng cookie auth) (Regex: `^Bearer [A-Za-z0-9-_=]+\.[A-Za-z0-9-_=]+\.?[A-Za-z0-9-_.+/=]*$`) |

#### Tham số đường dẫn (Path Parameters) *(Nguồn: suy ra từ controller)*

| Tham số | Kiểu dữ liệu | Bắt buộc | Ràng buộc & Mô tả |
| :--- | :--- | :---: | :--- |
| `userId` | `string (ObjectId)` | **Có** | MongoDB ObjectId của userId (length: 24, hex: true) |

#### Ví dụ Request

```bash
curl -X GET "https://api.totmart.vn/api/subcribe-plans/admin-subscriptions/user/66f1234567890abcdef12345" \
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

### `POST` /api/subcribe-plans/process-deliveries

**Mô tả:** Endpoint `POST /api/subcribe-plans/process-deliveries` thuộc router `src/routes/subcribePlanRouter.js` (dòng 120).

- **Phương thức:** `POST`
- **Đường dẫn đầy đủ:** `/api/subcribe-plans/process-deliveries`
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
curl -X POST "https://api.totmart.vn/api/subcribe-plans/process-deliveries" \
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

### `GET` /api/subcribe-plans/today-deliveries

**Mô tả:** Endpoint `GET /api/subcribe-plans/today-deliveries` thuộc router `src/routes/subcribePlanRouter.js` (dòng 130).

- **Phương thức:** `GET`
- **Đường dẫn đầy đủ:** `/api/subcribe-plans/today-deliveries`
- **Xác thực (Auth):** `authenticate`
- **Phân quyền (Role):** `admin`
- **Rate Limit:** Không áp dụng limiter chuyên biệt (chỉ chịu giới hạn global Express)

#### Headers yêu cầu

| Header | Kiểu | Bắt buộc | Mô tả & Ràng buộc |
| :--- | :--- | :---: | :--- |
| `Authorization` | `string` | Không | Bearer JWT token (bắt buộc nếu không dùng cookie auth) (Regex: `^Bearer [A-Za-z0-9-_=]+\.[A-Za-z0-9-_=]+\.?[A-Za-z0-9-_.+/=]*$`) |

#### Ví dụ Request

```bash
curl -X GET "https://api.totmart.vn/api/subcribe-plans/today-deliveries" \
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

### `GET` /api/subcribe-plans/my-today-deliveries

**Mô tả:** Endpoint `GET /api/subcribe-plans/my-today-deliveries` thuộc router `src/routes/subcribePlanRouter.js` (dòng 138).

- **Phương thức:** `GET`
- **Đường dẫn đầy đủ:** `/api/subcribe-plans/my-today-deliveries`
- **Xác thực (Auth):** `authenticate`
- **Phân quyền (Role):** `none`
- **Rate Limit:** Không áp dụng limiter chuyên biệt (chỉ chịu giới hạn global Express)

#### Headers yêu cầu

| Header | Kiểu | Bắt buộc | Mô tả & Ràng buộc |
| :--- | :--- | :---: | :--- |
| `Authorization` | `string` | Không | Bearer JWT token (bắt buộc nếu không dùng cookie auth) (Regex: `^Bearer [A-Za-z0-9-_=]+\.[A-Za-z0-9-_=]+\.?[A-Za-z0-9-_.+/=]*$`) |

#### Ví dụ Request

```bash
curl -X GET "https://api.totmart.vn/api/subcribe-plans/my-today-deliveries" \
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
| `404` | none | Không tìm thấy tài nguyên (Resource not found) | Khi vi phạm điều kiện tương ứng của endpoint |
| `500` | none | Lỗi hệ thống. Vui lòng thử lại. | Khi vi phạm điều kiện tương ứng của endpoint |
| `503` | `SERVER_STARTING` | Database/Redis tạm thời không khả dụng hoặc server đang khởi động | Khi vi phạm điều kiện tương ứng của endpoint |


---

### `POST` /api/subcribe-plans/fulfillments/:_id/dispatch

**Mô tả:** Endpoint `POST /api/subcribe-plans/fulfillments/:_id/dispatch` thuộc router `src/routes/subcribePlanRouter.js` (dòng 147).

- **Phương thức:** `POST`
- **Đường dẫn đầy đủ:** `/api/subcribe-plans/fulfillments/:_id/dispatch`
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
curl -X POST "https://api.totmart.vn/api/subcribe-plans/fulfillments/66f1234567890abcdef12345/dispatch" \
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


---

### `POST` /api/subcribe-plans/fulfillments/:_id/deliver

**Mô tả:** Endpoint `POST /api/subcribe-plans/fulfillments/:_id/deliver` thuộc router `src/routes/subcribePlanRouter.js` (dòng 157).

- **Phương thức:** `POST`
- **Đường dẫn đầy đủ:** `/api/subcribe-plans/fulfillments/:_id/deliver`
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
curl -X POST "https://api.totmart.vn/api/subcribe-plans/fulfillments/66f1234567890abcdef12345/deliver" \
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

