# Tài liệu API: Giỏ Hàng (cart)

> **Mô tả chung:** Bao gồm các endpoint thao tác giỏ hàng sản phẩm mua lẻ, giỏ hàng đăng ký subscription trả trước, và cơ chế đồng bộ giỏ hàng idempotent (PUT /api/carts/sync).

**Tổng số endpoint:** 10 route

## Mục lục Endpoints

| Phương thức | Đường dẫn | Quyền truy cập | Mô tả ngắn |
| :--- | :--- | :--- | :--- |
| `GET` | [`/api/carts/get-cart/:_id`](#get-apicartsget-cart_id) | `authenticate / none` | src/routes/cartRouter.js:14 |
| `GET` | [`/api/carts/get-all-cart`](#get-apicartsget-all-cart) | `authenticate / admin` | src/routes/cartRouter.js:15 |
| `POST` | [`/api/carts/add-to-cart`](#post-apicartsadd-to-cart) | `authenticate / none` | src/routes/cartRouter.js:21 |
| `PUT` | [`/api/carts/sync`](#put-apicartssync) | `authenticate / none` | src/routes/cartRouter.js:28 |
| `PUT` | [`/api/carts/update-cart/:_id`](#put-apicartsupdate-cart_id) | `authenticate / none` | src/routes/cartRouter.js:34 |
| `DELETE` | [`/api/carts/delete-from-cart/:_id`](#delete-apicartsdelete-from-cart_id) | `authenticate / none` | src/routes/cartRouter.js:41 |
| `POST` | [`/api/carts/add-subscribe-plan-to-cart`](#post-apicartsadd-subscribe-plan-to-cart) | `authenticate / none` | src/routes/cartRouter.js:48 |
| `PUT` | [`/api/carts/update-subscribe-cart`](#put-apicartsupdate-subscribe-cart) | `authenticate / none` | src/routes/cartRouter.js:54 |
| `DELETE` | [`/api/carts/delete-from-subscribe-cart/:_id`](#delete-apicartsdelete-from-subscribe-cart_id) | `authenticate / none` | src/routes/cartRouter.js:60 |
| `GET` | [`/api/carts/get-subscribe-cart/:_id`](#get-apicartsget-subscribe-cart_id) | `authenticate / none` | src/routes/cartRouter.js:67 |

## Chi tiết Endpoints

---

### `GET` /api/carts/get-cart/:_id

**Mô tả:** Endpoint `GET /api/carts/get-cart/:_id` thuộc router `src/routes/cartRouter.js` (dòng 14).

- **Phương thức:** `GET`
- **Đường dẫn đầy đủ:** `/api/carts/get-cart/:_id`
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
| `_id` | `string (ObjectId)` | **Có** | MongoDB ObjectId của _id (length: 24, hex: true) |

#### Ví dụ Request

```bash
curl -X GET "https://api.totmart.vn/api/carts/get-cart/66f1234567890abcdef12345" \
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

### `GET` /api/carts/get-all-cart

**Mô tả:** Endpoint `GET /api/carts/get-all-cart` thuộc router `src/routes/cartRouter.js` (dòng 15).

- **Phương thức:** `GET`
- **Đường dẫn đầy đủ:** `/api/carts/get-all-cart`
- **Xác thực (Auth):** `authenticate`
- **Phân quyền (Role):** `admin`
- **Rate Limit:** Không áp dụng limiter chuyên biệt (chỉ chịu giới hạn global Express)

#### Headers yêu cầu

| Header | Kiểu | Bắt buộc | Mô tả & Ràng buộc |
| :--- | :--- | :---: | :--- |
| `Authorization` | `string` | Không | Bearer JWT token (bắt buộc nếu không dùng cookie auth) (Regex: `^Bearer [A-Za-z0-9-_=]+\.[A-Za-z0-9-_=]+\.?[A-Za-z0-9-_.+/=]*$`) |

#### Ví dụ Request

```bash
curl -X GET "https://api.totmart.vn/api/carts/get-all-cart" \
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

### `POST` /api/carts/add-to-cart

**Mô tả:** Endpoint `POST /api/carts/add-to-cart` thuộc router `src/routes/cartRouter.js` (dòng 21).

- **Phương thức:** `POST`
- **Đường dẫn đầy đủ:** `/api/carts/add-to-cart`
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
| `productId` | `string` | **Có** | `none` | hex: true, length: 24 |
| `quantity` | `number` | Không | `1` | integer: true, min: 1, max: 999 |

#### Ví dụ Request

```bash
curl -X POST "https://api.totmart.vn/api/carts/add-to-cart" \
  -H "Authorization: Bearer <dummy_jwt_token>" \
  -H "X-TotMart-Request: 1" \
  -H "Content-Type: application/json" \
  -d '{"productId":"66f1234567890abcdef12345","quantity":2}'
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


---

### `PUT` /api/carts/sync

**Mô tả:** Endpoint `PUT /api/carts/sync` thuộc router `src/routes/cartRouter.js` (dòng 28).

- **Phương thức:** `PUT`
- **Đường dẫn đầy đủ:** `/api/carts/sync`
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
| `version` | `number` | Không | `none` | integer: true, min: 0 |
| `items` | `array<object>` | **Có** | `none` | max: 100 |
| ↳ `items.productId` | `string` | Không | `none` | hex: true, length: 24 |
| ↳ `items.boxId` | `string` | Không | `none` | hex: true, length: 24 |
| ↳ `items.gift` | `object` | Không | `none` |  |
| ↳ `items.lineId` | `string` | Không | `none` | hex: true, length: 64 |
| ↳ `items.quantity` | `number` | **Có** | `none` | integer: true, min: 1, max: 999 |

#### Ví dụ Request

```bash
curl -X PUT "https://api.totmart.vn/api/carts/sync" \
  -H "Authorization: Bearer <dummy_jwt_token>" \
  -H "X-TotMart-Request: 1" \
  -H "Content-Type: application/json" \
  -d '{"version":1,"items":[{"productId":"66f1234567890abcdef12345","boxId":"66f1234567890abcdef12345","gift":{"wrap":"giá trị mẫu","message":"giá trị mẫu"},"lineId":"66f1234567890abcdef12345","quantity":2}]}'
```

#### Ví dụ Response Thành Công (`HTTP 200`)

```json
{
  "success": true,
  "data": {
    "_id": "66f1234567890abcdef12345",
    "userId": "66f000000000000000000001",
    "items": [
      {
        "productId": "66f111111111111111111111",
        "quantity": 2,
        "lineId": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
      }
    ],
    "totalPrice": 300000,
    "isSubscribeCart": false
  },
  "skipped": [],
  "version": 1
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


---

### `PUT` /api/carts/update-cart/:_id

**Mô tả:** Endpoint `PUT /api/carts/update-cart/:_id` thuộc router `src/routes/cartRouter.js` (dòng 34).

- **Phương thức:** `PUT`
- **Đường dẫn đầy đủ:** `/api/carts/update-cart/:_id`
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
| `productId` | `string` | Không | `none` | hex: true, length: 24 |
| `quantity` | `number` | **Có** | `none` | integer: true, min: 1, max: 999 |

#### Ví dụ Request

```bash
curl -X PUT "https://api.totmart.vn/api/carts/update-cart/66f1234567890abcdef12345" \
  -H "Authorization: Bearer <dummy_jwt_token>" \
  -H "X-TotMart-Request: 1" \
  -H "Content-Type: application/json" \
  -d '{"productId":"66f1234567890abcdef12345","quantity":2}'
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


---

### `DELETE` /api/carts/delete-from-cart/:_id

**Mô tả:** Endpoint `DELETE /api/carts/delete-from-cart/:_id` thuộc router `src/routes/cartRouter.js` (dòng 41).

- **Phương thức:** `DELETE`
- **Đường dẫn đầy đủ:** `/api/carts/delete-from-cart/:_id`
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

#### Ví dụ Request

```bash
curl -X DELETE "https://api.totmart.vn/api/carts/delete-from-cart/66f1234567890abcdef12345" \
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
| `403` | none | Missing request verification header (nếu gửi cookie mà thiếu X-TotMart-Request: 1) | Khi vi phạm điều kiện tương ứng của endpoint |
| `404` | none | Không tìm thấy tài nguyên (Resource not found) | Khi vi phạm điều kiện tương ứng của endpoint |
| `500` | none | Lỗi hệ thống. Vui lòng thử lại. | Khi vi phạm điều kiện tương ứng của endpoint |
| `503` | `SERVER_STARTING` | Database/Redis tạm thời không khả dụng hoặc server đang khởi động | Khi vi phạm điều kiện tương ứng của endpoint |


---

### `POST` /api/carts/add-subscribe-plan-to-cart

**Mô tả:** Endpoint `POST /api/carts/add-subscribe-plan-to-cart` thuộc router `src/routes/cartRouter.js` (dòng 48).

- **Phương thức:** `POST`
- **Đường dẫn đầy đủ:** `/api/carts/add-subscribe-plan-to-cart`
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
| `subscriptionPlanId` | `string` | **Có** | `none` | hex: true, length: 24 |
| `quantity` | `number` | **Có** | `none` | integer: true, min: 1, max: 999 |

#### Ví dụ Request

```bash
curl -X POST "https://api.totmart.vn/api/carts/add-subscribe-plan-to-cart" \
  -H "Authorization: Bearer <dummy_jwt_token>" \
  -H "X-TotMart-Request: 1" \
  -H "Content-Type: application/json" \
  -d '{"subscriptionPlanId":"66f1234567890abcdef12345","quantity":2}'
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


---

### `PUT` /api/carts/update-subscribe-cart

**Mô tả:** Endpoint `PUT /api/carts/update-subscribe-cart` thuộc router `src/routes/cartRouter.js` (dòng 54).

- **Phương thức:** `PUT`
- **Đường dẫn đầy đủ:** `/api/carts/update-subscribe-cart`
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
| `subscriptionPlanId` | `string` | **Có** | `none` | hex: true, length: 24 |
| `quantity` | `number` | **Có** | `none` | integer: true, min: 1, max: 999 |

#### Ví dụ Request

```bash
curl -X PUT "https://api.totmart.vn/api/carts/update-subscribe-cart" \
  -H "Authorization: Bearer <dummy_jwt_token>" \
  -H "X-TotMart-Request: 1" \
  -H "Content-Type: application/json" \
  -d '{"subscriptionPlanId":"66f1234567890abcdef12345","quantity":2}'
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


---

### `DELETE` /api/carts/delete-from-subscribe-cart/:_id

**Mô tả:** Endpoint `DELETE /api/carts/delete-from-subscribe-cart/:_id` thuộc router `src/routes/cartRouter.js` (dòng 60).

- **Phương thức:** `DELETE`
- **Đường dẫn đầy đủ:** `/api/carts/delete-from-subscribe-cart/:_id`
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

#### Ví dụ Request

```bash
curl -X DELETE "https://api.totmart.vn/api/carts/delete-from-subscribe-cart/66f1234567890abcdef12345" \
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
| `403` | none | Missing request verification header (nếu gửi cookie mà thiếu X-TotMart-Request: 1) | Khi vi phạm điều kiện tương ứng của endpoint |
| `404` | none | Không tìm thấy tài nguyên (Resource not found) | Khi vi phạm điều kiện tương ứng của endpoint |
| `500` | none | Lỗi hệ thống. Vui lòng thử lại. | Khi vi phạm điều kiện tương ứng của endpoint |
| `503` | `SERVER_STARTING` | Database/Redis tạm thời không khả dụng hoặc server đang khởi động | Khi vi phạm điều kiện tương ứng của endpoint |


---

### `GET` /api/carts/get-subscribe-cart/:_id

**Mô tả:** Endpoint `GET /api/carts/get-subscribe-cart/:_id` thuộc router `src/routes/cartRouter.js` (dòng 67).

- **Phương thức:** `GET`
- **Đường dẫn đầy đủ:** `/api/carts/get-subscribe-cart/:_id`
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
| `_id` | `string (ObjectId)` | **Có** | MongoDB ObjectId của _id (length: 24, hex: true) |

#### Ví dụ Request

```bash
curl -X GET "https://api.totmart.vn/api/carts/get-subscribe-cart/66f1234567890abcdef12345" \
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

