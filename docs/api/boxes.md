# Tài liệu API: Hộp Sản Phẩm & Combo Quà Tặng (boxes)

> **Mô tả chung:** Bao gồm các endpoint quản lý định nghĩa hộp sản phẩm, combo ưu đãi, gift boxes và điều chỉnh tồn kho hộp.

**Tổng số endpoint:** 9 route

## Mục lục Endpoints

| Phương thức | Đường dẫn | Quyền truy cập | Mô tả ngắn |
| :--- | :--- | :--- | :--- |
| `POST` | [`/api/boxes/create-box`](#post-apiboxescreate-box) | `authenticate / admin` | src/routes/boxRouter.js:11 |
| `GET` | [`/api/boxes/get-all-box`](#get-apiboxesget-all-box) | `none / none` | src/routes/boxRouter.js:20 |
| `GET` | [`/api/boxes/public/:_id`](#get-apiboxespublic_id) | `none / none` | src/routes/boxRouter.js:21 |
| `GET` | [`/api/boxes/get-box-by-id/:_id`](#get-apiboxesget-box-by-id_id) | `authenticate / admin` | src/routes/boxRouter.js:27 |
| `PUT` | [`/api/boxes/update-box/:_id`](#put-apiboxesupdate-box_id) | `authenticate / admin` | src/routes/boxRouter.js:34 |
| `PATCH` | [`/api/boxes/adjust-stock/:_id`](#patch-apiboxesadjust-stock_id) | `authenticate / admin` | src/routes/boxRouter.js:43 |
| `DELETE` | [`/api/boxes/delete-box/:_id`](#delete-apiboxesdelete-box_id) | `authenticate / admin` | src/routes/boxRouter.js:52 |
| `GET` | [`/api/boxes/get-products-in-box/:_id`](#get-apiboxesget-products-in-box_id) | `none / none` | src/routes/boxRouter.js:59 |
| `GET` | [`/api/boxes/get-box-offer-discount-coupons`](#get-apiboxesget-box-offer-discount-coupons) | `none / none` | src/routes/boxRouter.js:61 |

## Chi tiết Endpoints

---

### `POST` /api/boxes/create-box

**Mô tả:** Endpoint `POST /api/boxes/create-box` thuộc router `src/routes/boxRouter.js` (dòng 11).

- **Phương thức:** `POST`
- **Đường dẫn đầy đủ:** `/api/boxes/create-box`
- **Xác thực (Auth):** `authenticate`
- **Phân quyền (Role):** `admin`
- **Rate Limit:** Không áp dụng limiter chuyên biệt (chỉ chịu giới hạn global Express)

#### Headers yêu cầu

| Header | Kiểu | Bắt buộc | Mô tả & Ràng buộc |
| :--- | :--- | :---: | :--- |
| `Authorization` | `string` | Không | Bearer JWT token (bắt buộc nếu không dùng cookie auth) (Regex: `^Bearer [A-Za-z0-9-_=]+\.[A-Za-z0-9-_=]+\.?[A-Za-z0-9-_.+/=]*$`) |
| `X-TotMart-Request` | `string` | Không | CSRF token protection: Giá trị "1" bắt buộc khi ghi dữ liệu bằng Cookie mà không kèm Authorization header (Regex: `^1$`) |

#### Dữ liệu gửi lên (Request Body) *(Nguồn: joi, Content-Type: `multipart/form-data`)*

| Trường | Kiểu dữ liệu | Bắt buộc | Mặc định | Ràng buộc kiểm thực |
| :--- | :--- | :---: | :--- | :--- |
| `ownerId` | `string` | **Có** | `none` | hex: true, length: 24 |
| `name` | `string` | **Có** | `none` | min: 3, max: 100 |
| `descriptions` | `string` | **Có** | `none` | max: 5000 |
| `products` | `array<object>` | **Có** | `none` | min: 1 |
| ↳ `products.productId` | `string` | **Có** | `none` | hex: true, length: 24 |
| ↳ `products.quantity` | `number` | **Có** | `none` | integer: true, min: 1 |
| `stock` | `number` | **Có** | `none` | integer: true, min: 0 |
| `isGift` | `boolean` | Không | `false` | Không có ràng buộc phụ |
| `discountPercent` | `number` | Không | `0` | min: 0, max: 100 |
| `validFrom` | `date` | Không | `none` | Không có ràng buộc phụ |
| `validTo` | `date` | **Có** | `none` | greater: undefined |

#### Ví dụ Request

```bash
curl -X POST "https://api.totmart.vn/api/boxes/create-box" \
  -H "Authorization: Bearer <dummy_jwt_token>" \
  -H "X-TotMart-Request: 1" \
  -H "Content-Type: multipart/form-data" \
  -d '{"ownerId":"66f1234567890abcdef12345","name":"Nguyễn Văn A","descriptions":"Mô tả chi tiết sản phẩm / gói hàng","products":[{"productId":"66f1234567890abcdef12345","quantity":2}],"stock":50,"isGift":false,"discountPercent":5,"validFrom":"2026-11-01T00:00:00.000Z","validTo":"2026-12-31T23:59:59.000Z"}'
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

### `GET` /api/boxes/get-all-box

**Mô tả:** Endpoint `GET /api/boxes/get-all-box` thuộc router `src/routes/boxRouter.js` (dòng 20).

- **Phương thức:** `GET`
- **Đường dẫn đầy đủ:** `/api/boxes/get-all-box`
- **Xác thực (Auth):** `none`
- **Phân quyền (Role):** `none`
- **Rate Limit:** Không áp dụng limiter chuyên biệt (chỉ chịu giới hạn global Express)

#### Headers yêu cầu

*Không yêu cầu headers đặc thù ngoài headers tiêu chuẩn.*

#### Tham số truy vấn (Query Parameters) *(Nguồn: suy ra từ controller)*

| Tham số | Kiểu dữ liệu | Bắt buộc | Mặc định | Ràng buộc & Mô tả |
| :--- | :--- | :---: | :--- | :--- |
| `page` | `integer` | Không | `1` | Trang (min: 1) |
| `limit` | `integer` | Không | `10` | Số phần tử (min: 1, max: 100) |
| `available` | `string` | Không | `none` | Chỉ lấy hộp đang còn hạn và còn tồn kho (enum: ['true', 'false']) |
| `kind` | `string` | Không | `none` | Lọc hộp combo hoặc quà (enum: ['combo', 'gift']) |
| `type` | `string` | Không | `none` | Alias của kind (enum: ['combo', 'gift']) |

#### Ví dụ Request

```bash
curl -X GET "https://api.totmart.vn/api/boxes/get-all-box"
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
| `404` | none | Không tìm thấy tài nguyên (Resource not found) | Khi vi phạm điều kiện tương ứng của endpoint |
| `500` | none | Lỗi hệ thống. Vui lòng thử lại. | Khi vi phạm điều kiện tương ứng của endpoint |
| `503` | `SERVER_STARTING` | Database/Redis tạm thời không khả dụng hoặc server đang khởi động | Khi vi phạm điều kiện tương ứng của endpoint |


---

### `GET` /api/boxes/public/:_id

**Mô tả:** Endpoint `GET /api/boxes/public/:_id` thuộc router `src/routes/boxRouter.js` (dòng 21).

- **Phương thức:** `GET`
- **Đường dẫn đầy đủ:** `/api/boxes/public/:_id`
- **Xác thực (Auth):** `none`
- **Phân quyền (Role):** `none`
- **Rate Limit:** Không áp dụng limiter chuyên biệt (chỉ chịu giới hạn global Express)

#### Headers yêu cầu

*Không yêu cầu headers đặc thù ngoài headers tiêu chuẩn.*

#### Tham số đường dẫn (Path Parameters) *(Nguồn: joi)*

| Tham số | Kiểu dữ liệu | Bắt buộc | Ràng buộc & Mô tả |
| :--- | :--- | :---: | :--- |
| `_id` | `string` | **Có** |  (hex: true, length: 24) |

#### Ví dụ Request

```bash
curl -X GET "https://api.totmart.vn/api/boxes/public/66f1234567890abcdef12345"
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
| `404` | none | Không tìm thấy tài nguyên (Resource not found) | Khi vi phạm điều kiện tương ứng của endpoint |
| `500` | none | Lỗi hệ thống. Vui lòng thử lại. | Khi vi phạm điều kiện tương ứng của endpoint |
| `503` | `SERVER_STARTING` | Database/Redis tạm thời không khả dụng hoặc server đang khởi động | Khi vi phạm điều kiện tương ứng của endpoint |


---

### `GET` /api/boxes/get-box-by-id/:_id

**Mô tả:** Endpoint `GET /api/boxes/get-box-by-id/:_id` thuộc router `src/routes/boxRouter.js` (dòng 27).

- **Phương thức:** `GET`
- **Đường dẫn đầy đủ:** `/api/boxes/get-box-by-id/:_id`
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
| `_id` | `string (ObjectId)` | **Có** | MongoDB ObjectId của _id (length: 24, hex: true) |

#### Ví dụ Request

```bash
curl -X GET "https://api.totmart.vn/api/boxes/get-box-by-id/66f1234567890abcdef12345" \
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

### `PUT` /api/boxes/update-box/:_id

**Mô tả:** Endpoint `PUT /api/boxes/update-box/:_id` thuộc router `src/routes/boxRouter.js` (dòng 34).

- **Phương thức:** `PUT`
- **Đường dẫn đầy đủ:** `/api/boxes/update-box/:_id`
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
| `_id` | `string (ObjectId)` | **Có** | MongoDB ObjectId của _id (length: 24, hex: true) |

#### Dữ liệu gửi lên (Request Body) *(Nguồn: joi, Content-Type: `multipart/form-data`)*

| Trường | Kiểu dữ liệu | Bắt buộc | Mặc định | Ràng buộc kiểm thực |
| :--- | :--- | :---: | :--- | :--- |
| `existingImages` | `string` | Không | `none` | custom validation |
| `name` | `string` | Không | `none` | min: 3, max: 100 |
| `descriptions` | `string` | Không | `none` | max: 5000 |
| `products` | `array<object>` | Không | `none` | min: 1 |
| ↳ `products.productId` | `string` | **Có** | `none` | hex: true, length: 24 |
| ↳ `products.quantity` | `number` | **Có** | `none` | integer: true, min: 1 |
| `stock` | `number` | Không | `none` | integer: true, min: 0 |
| `isGift` | `boolean` | Không | `none` | Không có ràng buộc phụ |
| `discountPercent` | `number` | Không | `none` | min: 0, max: 100 |
| `validFrom` | `date` | Không | `none` | Không có ràng buộc phụ |
| `validTo` | `date` | Không | `none` | greater: undefined |

#### Ví dụ Request

```bash
curl -X PUT "https://api.totmart.vn/api/boxes/update-box/66f1234567890abcdef12345" \
  -H "Authorization: Bearer <dummy_jwt_token>" \
  -H "X-TotMart-Request: 1" \
  -H "Content-Type: multipart/form-data" \
  -d '{"name":"Nguyễn Văn A","descriptions":"Mô tả chi tiết sản phẩm / gói hàng","products":[{"productId":"66f1234567890abcdef12345","quantity":2}],"stock":50,"isGift":false,"discountPercent":5,"validFrom":"2026-11-01T00:00:00.000Z","validTo":"2026-12-31T23:59:59.000Z"}'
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

### `PATCH` /api/boxes/adjust-stock/:_id

**Mô tả:** Endpoint `PATCH /api/boxes/adjust-stock/:_id` thuộc router `src/routes/boxRouter.js` (dòng 43).

- **Phương thức:** `PATCH`
- **Đường dẫn đầy đủ:** `/api/boxes/adjust-stock/:_id`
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
| `delta` | `number` | **Có** | `none` | integer: true, min: -1000000, max: 1000000 |
| `reason` | `string` | Không | `none` | trim: true, max: 200, allow: '' |

#### Ví dụ Request

```bash
curl -X PATCH "https://api.totmart.vn/api/boxes/adjust-stock/66f1234567890abcdef12345" \
  -H "Authorization: Bearer <dummy_jwt_token>" \
  -H "X-TotMart-Request: 1" \
  -H "Content-Type: application/json" \
  -d '{"delta":5,"reason":"Khách yêu cầu hủy đơn trước khi giao"}'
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

### `DELETE` /api/boxes/delete-box/:_id

**Mô tả:** Endpoint `DELETE /api/boxes/delete-box/:_id` thuộc router `src/routes/boxRouter.js` (dòng 52).

- **Phương thức:** `DELETE`
- **Đường dẫn đầy đủ:** `/api/boxes/delete-box/:_id`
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
| `_id` | `string (ObjectId)` | **Có** | MongoDB ObjectId của _id (length: 24, hex: true) |

#### Ví dụ Request

```bash
curl -X DELETE "https://api.totmart.vn/api/boxes/delete-box/66f1234567890abcdef12345" \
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

### `GET` /api/boxes/get-products-in-box/:_id

**Mô tả:** Endpoint `GET /api/boxes/get-products-in-box/:_id` thuộc router `src/routes/boxRouter.js` (dòng 59).

- **Phương thức:** `GET`
- **Đường dẫn đầy đủ:** `/api/boxes/get-products-in-box/:_id`
- **Xác thực (Auth):** `none`
- **Phân quyền (Role):** `none`
- **Rate Limit:** Không áp dụng limiter chuyên biệt (chỉ chịu giới hạn global Express)

#### Headers yêu cầu

*Không yêu cầu headers đặc thù ngoài headers tiêu chuẩn.*

#### Tham số đường dẫn (Path Parameters) *(Nguồn: suy ra từ controller)*

| Tham số | Kiểu dữ liệu | Bắt buộc | Ràng buộc & Mô tả |
| :--- | :--- | :---: | :--- |
| `_id` | `string (ObjectId)` | **Có** | MongoDB ObjectId của _id (length: 24, hex: true) |

#### Ví dụ Request

```bash
curl -X GET "https://api.totmart.vn/api/boxes/get-products-in-box/66f1234567890abcdef12345"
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

### `GET` /api/boxes/get-box-offer-discount-coupons

**Mô tả:** Endpoint `GET /api/boxes/get-box-offer-discount-coupons` thuộc router `src/routes/boxRouter.js` (dòng 61).

- **Phương thức:** `GET`
- **Đường dẫn đầy đủ:** `/api/boxes/get-box-offer-discount-coupons`
- **Xác thực (Auth):** `none`
- **Phân quyền (Role):** `none`
- **Rate Limit:** Không áp dụng limiter chuyên biệt (chỉ chịu giới hạn global Express)

#### Headers yêu cầu

*Không yêu cầu headers đặc thù ngoài headers tiêu chuẩn.*

#### Ví dụ Request

```bash
curl -X GET "https://api.totmart.vn/api/boxes/get-box-offer-discount-coupons"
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

