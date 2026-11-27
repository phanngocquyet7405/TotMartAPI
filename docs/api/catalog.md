# Tài liệu API: Danh mục & Sản phẩm (catalog)

> **Mô tả chung:** Bao gồm các endpoint quản lý sản phẩm, thương hiệu (brands), danh mục phân cấp (categories) và mã giảm giá (coupons).

**Tổng số endpoint:** 24 route

## Mục lục Endpoints

| Phương thức | Đường dẫn | Quyền truy cập | Mô tả ngắn |
| :--- | :--- | :--- | :--- |
| `POST` | [`/api/products/create-product/`](#post-apiproductscreate-product) | `authenticate / admin` | src/routes/productRouter.js:11 |
| `GET` | [`/api/products/get-all-products/`](#get-apiproductsget-all-products) | `none / none` | src/routes/productRouter.js:20 |
| `PUT` | [`/api/products/update-product/:_id`](#put-apiproductsupdate-product_id) | `authenticate / admin` | src/routes/productRouter.js:22 |
| `PATCH` | [`/api/products/adjust-stock/:_id`](#patch-apiproductsadjust-stock_id) | `authenticate / admin` | src/routes/productRouter.js:37 |
| `DELETE` | [`/api/products/delete-product/:_id`](#delete-apiproductsdelete-product_id) | `authenticate / admin` | src/routes/productRouter.js:46 |
| `GET` | [`/api/products/get-products-by-id/:_id`](#get-apiproductsget-products-by-id_id) | `none / none` | src/routes/productRouter.js:54 |
| `POST` | [`/api/brands/create-brand`](#post-apibrandscreate-brand) | `authenticate / admin` | src/routes/brandRouter.js:9 |
| `PUT` | [`/api/brands/update-brand/:_id`](#put-apibrandsupdate-brand_id) | `authenticate / admin` | src/routes/brandRouter.js:17 |
| `DELETE` | [`/api/brands/delete-brand/:_id`](#delete-apibrandsdelete-brand_id) | `authenticate / admin` | src/routes/brandRouter.js:30 |
| `GET` | [`/api/brands/merchant-options`](#get-apibrandsmerchant-options) | `authenticate / admin` | src/routes/brandRouter.js:38 |
| `GET` | [`/api/brands/manage/:_id`](#get-apibrandsmanage_id) | `authenticate / admin` | src/routes/brandRouter.js:53 |
| `GET` | [`/api/brands/get-all-brands`](#get-apibrandsget-all-brands) | `none / none` | src/routes/brandRouter.js:60 |
| `POST` | [`/api/categories/create-category`](#post-apicategoriescreate-category) | `authenticate / admin` | src/routes/categoryRouter.js:9 |
| `PUT` | [`/api/categories/update-category/:_id`](#put-apicategoriesupdate-category_id) | `authenticate / admin` | src/routes/categoryRouter.js:16 |
| `DELETE` | [`/api/categories/delete-category/:_id`](#delete-apicategoriesdelete-category_id) | `authenticate / admin` | src/routes/categoryRouter.js:24 |
| `GET` | [`/api/categories/get-all-categories`](#get-apicategoriesget-all-categories) | `none / none` | src/routes/categoryRouter.js:31 |
| `GET` | [`/api/categories/get-root-categories`](#get-apicategoriesget-root-categories) | `none / none` | src/routes/categoryRouter.js:32 |
| `GET` | [`/api/categories/get-category-by-id/:_id`](#get-apicategoriesget-category-by-id_id) | `none / none` | src/routes/categoryRouter.js:33 |
| `GET` | [`/api/categories/get-products-by-category/:_id`](#get-apicategoriesget-products-by-category_id) | `none / none` | src/routes/categoryRouter.js:39 |
| `GET` | [`/api/categories/get-root-category`](#get-apicategoriesget-root-category) | `none / none` | src/routes/categoryRouter.js:45 |
| `POST` | [`/api/coupons/create-coupon`](#post-apicouponscreate-coupon) | `authenticate / admin` | src/routes/couponRouter.js:12 |
| `GET` | [`/api/coupons/get-all-coupons`](#get-apicouponsget-all-coupons) | `authenticate / admin` | src/routes/couponRouter.js:20 |
| `PUT` | [`/api/coupons/update-coupon/:_id`](#put-apicouponsupdate-coupon_id) | `authenticate / admin` | src/routes/couponRouter.js:27 |
| `DELETE` | [`/api/coupons/delete-coupon/:_id`](#delete-apicouponsdelete-coupon_id) | `authenticate / admin` | src/routes/couponRouter.js:36 |

## Chi tiết Endpoints

---

### `POST` /api/products/create-product/

**Mô tả:** Endpoint `POST /api/products/create-product/` thuộc router `src/routes/productRouter.js` (dòng 11).

- **Phương thức:** `POST`
- **Đường dẫn đầy đủ:** `/api/products/create-product/`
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
| `name` | `string` | **Có** | `none` | min: 3, max: 100 |
| `description` | `string` | **Có** | `none` | max: 500 |
| `price` | `number` | **Có** | `none` | integer: true |
| `category` | `string` | **Có** | `none` | max: 100 |
| `stock` | `number` | **Có** | `none` | integer: true, min: 0 |
| `details` | `string` | Không | `none` | max: 1000 |
| `sku` | `string` | Không | `none` | max: 100, allow: '' |
| `salePercent` | `number` | Không | `none` | min: 0, max: 100 |
| `brand` | `string` | **Có** | `none` | max: 100 |

#### Ví dụ Request

```bash
curl -X POST "https://api.totmart.vn/api/products/create-product/" \
  -H "Authorization: Bearer <dummy_jwt_token>" \
  -H "X-TotMart-Request: 1" \
  -H "Content-Type: multipart/form-data" \
  -d '{"name":"Nguyễn Văn A","description":"Mô tả chi tiết sản phẩm / gói hàng","price":150000,"category":"66f1234567890abcdef12345","stock":50,"details":"Quy cách đóng gói và xuất xứ","sku":"SKU-TOTMART-001","salePercent":10,"brand":"66f1234567890abcdef12345"}'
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

### `GET` /api/products/get-all-products/

**Mô tả:** Endpoint `GET /api/products/get-all-products/` thuộc router `src/routes/productRouter.js` (dòng 20).

- **Phương thức:** `GET`
- **Đường dẫn đầy đủ:** `/api/products/get-all-products/`
- **Xác thực (Auth):** `none`
- **Phân quyền (Role):** `none`
- **Rate Limit:** Không áp dụng limiter chuyên biệt (chỉ chịu giới hạn global Express)

#### Headers yêu cầu

*Không yêu cầu headers đặc thù ngoài headers tiêu chuẩn.*

#### Tham số truy vấn (Query Parameters) *(Nguồn: suy ra từ controller)*

| Tham số | Kiểu dữ liệu | Bắt buộc | Mặc định | Ràng buộc & Mô tả |
| :--- | :--- | :---: | :--- | :--- |
| `page` | `integer` | Không | `1` | Trang (min: 1) |
| `limit` | `integer` | Không | `10` | Số sản phẩm mỗi trang (min: 1, max: 100) |
| `keyword` | `string` | Không | `none` | Từ khóa tìm kiếm theo tên (max: 100) |
| `search` | `string` | Không | `none` | Alias của keyword (max: 100) |
| `category` | `string` | Không | `none` | Lọc theo ID danh mục (ObjectId 24 hex) |
| `brand` | `string` | Không | `none` | Lọc theo ID thương hiệu (ObjectId 24 hex) |
| `brandSlug` | `string` | Không | `none` | Lọc theo slug thương hiệu  |
| `minPrice` | `number` | Không | `none` | Giá tối thiểu (min: 0) |
| `maxPrice` | `number` | Không | `none` | Giá tối đa (min: 0) |
| `sort` | `string` | Không | `createdAt_desc` | Sắp xếp nhanh (enum: ['price_asc', 'price_desc']) |
| `sortBy` | `string` | Không | `createdAt` | Cột sắp xếp (enum: ['name', 'price', 'stock', 'createdAt']) |
| `sortDirection` | `string` | Không | `desc` | Hướng sắp xếp (enum: ['asc', 'desc']) |

#### Ví dụ Request

```bash
curl -X GET "https://api.totmart.vn/api/products/get-all-products/"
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

### `PUT` /api/products/update-product/:_id

**Mô tả:** Endpoint `PUT /api/products/update-product/:_id` thuộc router `src/routes/productRouter.js` (dòng 22).

- **Phương thức:** `PUT`
- **Đường dẫn đầy đủ:** `/api/products/update-product/:_id`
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

#### Dữ liệu gửi lên (Request Body) *(Nguồn: joi, Content-Type: `multipart/form-data`)*

| Trường | Kiểu dữ liệu | Bắt buộc | Mặc định | Ràng buộc kiểm thực |
| :--- | :--- | :---: | :--- | :--- |
| `existingImages` | `string` | Không | `none` | custom validation |
| `name` | `string` | Không | `none` | min: 3, max: 100 |
| `description` | `string` | Không | `none` | max: 500 |
| `price` | `number` | Không | `none` | integer: true |
| `category` | `string` | Không | `none` | max: 100 |
| `stock` | `number` | Không | `none` | integer: true, min: 0 |
| `details` | `string` | Không | `none` | max: 1000 |
| `brand` | `string` | Không | `none` | max: 100 |

#### Ví dụ Request

```bash
curl -X PUT "https://api.totmart.vn/api/products/update-product/66f1234567890abcdef12345" \
  -H "Authorization: Bearer <dummy_jwt_token>" \
  -H "X-TotMart-Request: 1" \
  -H "Content-Type: multipart/form-data" \
  -d '{"name":"Nguyễn Văn A","description":"Mô tả chi tiết sản phẩm / gói hàng","price":150000,"category":"66f1234567890abcdef12345","stock":50,"details":"Quy cách đóng gói và xuất xứ","brand":"66f1234567890abcdef12345"}'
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

### `PATCH` /api/products/adjust-stock/:_id

**Mô tả:** Endpoint `PATCH /api/products/adjust-stock/:_id` thuộc router `src/routes/productRouter.js` (dòng 37).

- **Phương thức:** `PATCH`
- **Đường dẫn đầy đủ:** `/api/products/adjust-stock/:_id`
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
curl -X PATCH "https://api.totmart.vn/api/products/adjust-stock/66f1234567890abcdef12345" \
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

### `DELETE` /api/products/delete-product/:_id

**Mô tả:** Endpoint `DELETE /api/products/delete-product/:_id` thuộc router `src/routes/productRouter.js` (dòng 46).

- **Phương thức:** `DELETE`
- **Đường dẫn đầy đủ:** `/api/products/delete-product/:_id`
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
curl -X DELETE "https://api.totmart.vn/api/products/delete-product/66f1234567890abcdef12345" \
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
| `500` | none | Lỗi hệ thống. Vui lòng thử lại. | Khi vi phạm điều kiện tương ứng của endpoint |
| `503` | `SERVER_STARTING` | Database/Redis tạm thời không khả dụng hoặc server đang khởi động | Khi vi phạm điều kiện tương ứng của endpoint |


---

### `GET` /api/products/get-products-by-id/:_id

**Mô tả:** Endpoint `GET /api/products/get-products-by-id/:_id` thuộc router `src/routes/productRouter.js` (dòng 54).

- **Phương thức:** `GET`
- **Đường dẫn đầy đủ:** `/api/products/get-products-by-id/:_id`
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
curl -X GET "https://api.totmart.vn/api/products/get-products-by-id/66f1234567890abcdef12345"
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

### `POST` /api/brands/create-brand

**Mô tả:** Endpoint `POST /api/brands/create-brand` thuộc router `src/routes/brandRouter.js` (dòng 9).

- **Phương thức:** `POST`
- **Đường dẫn đầy đủ:** `/api/brands/create-brand`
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
| `ownerId` | `string` | Không | `none` | hex: true, length: 24 |
| `name` | `string` | **Có** | `none` | min: 3, max: 100 |
| `description` | `string` | Không | `none` | max: 500 |
| `cityAddress` | `string` | Không | `none` | max: 255 |
| `logo` | `any` | Không | `none` | Không có ràng buộc phụ |

#### Ví dụ Request

```bash
curl -X POST "https://api.totmart.vn/api/brands/create-brand" \
  -H "Authorization: Bearer <dummy_jwt_token>" \
  -H "X-TotMart-Request: 1" \
  -H "Content-Type: multipart/form-data" \
  -d '{"ownerId":"66f1234567890abcdef12345","name":"Nguyễn Văn A","description":"Mô tả chi tiết sản phẩm / gói hàng","cityAddress":"TP. Hồ Chí Minh","logo":"giá trị mẫu"}'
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

### `PUT` /api/brands/update-brand/:_id

**Mô tả:** Endpoint `PUT /api/brands/update-brand/:_id` thuộc router `src/routes/brandRouter.js` (dòng 17).

- **Phương thức:** `PUT`
- **Đường dẫn đầy đủ:** `/api/brands/update-brand/:_id`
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

#### Dữ liệu gửi lên (Request Body) *(Nguồn: joi, Content-Type: `multipart/form-data`)*

| Trường | Kiểu dữ liệu | Bắt buộc | Mặc định | Ràng buộc kiểm thực |
| :--- | :--- | :---: | :--- | :--- |
| `ownerId` | `string` | Không | `none` | hex: true, length: 24 |
| `name` | `string` | Không | `none` | min: 3, max: 100 |
| `description` | `string` | Không | `none` | max: 500 |
| `cityAddress` | `string` | Không | `none` | max: 255 |
| `logo` | `any` | Không | `none` | Không có ràng buộc phụ |

#### Ví dụ Request

```bash
curl -X PUT "https://api.totmart.vn/api/brands/update-brand/66f1234567890abcdef12345" \
  -H "Authorization: Bearer <dummy_jwt_token>" \
  -H "X-TotMart-Request: 1" \
  -H "Content-Type: multipart/form-data" \
  -d '{"ownerId":"66f1234567890abcdef12345","name":"Nguyễn Văn A","description":"Mô tả chi tiết sản phẩm / gói hàng","cityAddress":"TP. Hồ Chí Minh","logo":"giá trị mẫu"}'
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

### `DELETE` /api/brands/delete-brand/:_id

**Mô tả:** Endpoint `DELETE /api/brands/delete-brand/:_id` thuộc router `src/routes/brandRouter.js` (dòng 30).

- **Phương thức:** `DELETE`
- **Đường dẫn đầy đủ:** `/api/brands/delete-brand/:_id`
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
curl -X DELETE "https://api.totmart.vn/api/brands/delete-brand/66f1234567890abcdef12345" \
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
| `500` | none | Lỗi hệ thống. Vui lòng thử lại. | Khi vi phạm điều kiện tương ứng của endpoint |
| `503` | `SERVER_STARTING` | Database/Redis tạm thời không khả dụng hoặc server đang khởi động | Khi vi phạm điều kiện tương ứng của endpoint |


---

### `GET` /api/brands/merchant-options

**Mô tả:** Endpoint `GET /api/brands/merchant-options` thuộc router `src/routes/brandRouter.js` (dòng 38).

- **Phương thức:** `GET`
- **Đường dẫn đầy đủ:** `/api/brands/merchant-options`
- **Xác thực (Auth):** `authenticate`
- **Phân quyền (Role):** `admin`
- **Rate Limit:** Không áp dụng limiter chuyên biệt (chỉ chịu giới hạn global Express)

#### Headers yêu cầu

| Header | Kiểu | Bắt buộc | Mô tả & Ràng buộc |
| :--- | :--- | :---: | :--- |
| `Authorization` | `string` | Không | Bearer JWT token (bắt buộc nếu không dùng cookie auth) (Regex: `^Bearer [A-Za-z0-9-_=]+\.[A-Za-z0-9-_=]+\.?[A-Za-z0-9-_.+/=]*$`) |

#### Ví dụ Request

```bash
curl -X GET "https://api.totmart.vn/api/brands/merchant-options" \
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

### `GET` /api/brands/manage/:_id

**Mô tả:** Endpoint `GET /api/brands/manage/:_id` thuộc router `src/routes/brandRouter.js` (dòng 53).

- **Phương thức:** `GET`
- **Đường dẫn đầy đủ:** `/api/brands/manage/:_id`
- **Xác thực (Auth):** `authenticate`
- **Phân quyền (Role):** `admin`
- **Rate Limit:** Không áp dụng limiter chuyên biệt (chỉ chịu giới hạn global Express)

#### Headers yêu cầu

| Header | Kiểu | Bắt buộc | Mô tả & Ràng buộc |
| :--- | :--- | :---: | :--- |
| `Authorization` | `string` | Không | Bearer JWT token (bắt buộc nếu không dùng cookie auth) (Regex: `^Bearer [A-Za-z0-9-_=]+\.[A-Za-z0-9-_=]+\.?[A-Za-z0-9-_.+/=]*$`) |

#### Tham số đường dẫn (Path Parameters) *(Nguồn: joi)*

| Tham số | Kiểu dữ liệu | Bắt buộc | Ràng buộc & Mô tả |
| :--- | :--- | :---: | :--- |
| `_id` | `string` | **Có** |  (hex: true, length: 24) |

#### Ví dụ Request

```bash
curl -X GET "https://api.totmart.vn/api/brands/manage/66f1234567890abcdef12345" \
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
| `403` | none | Access denied! Admins only | Khi vi phạm điều kiện tương ứng của endpoint |
| `404` | none | Không tìm thấy tài nguyên (Resource not found) | Khi vi phạm điều kiện tương ứng của endpoint |
| `500` | none | Lỗi hệ thống. Vui lòng thử lại. | Khi vi phạm điều kiện tương ứng của endpoint |
| `503` | `SERVER_STARTING` | Database/Redis tạm thời không khả dụng hoặc server đang khởi động | Khi vi phạm điều kiện tương ứng của endpoint |


---

### `GET` /api/brands/get-all-brands

**Mô tả:** Endpoint `GET /api/brands/get-all-brands` thuộc router `src/routes/brandRouter.js` (dòng 60).

- **Phương thức:** `GET`
- **Đường dẫn đầy đủ:** `/api/brands/get-all-brands`
- **Xác thực (Auth):** `none`
- **Phân quyền (Role):** `none`
- **Rate Limit:** Không áp dụng limiter chuyên biệt (chỉ chịu giới hạn global Express)

#### Headers yêu cầu

*Không yêu cầu headers đặc thù ngoài headers tiêu chuẩn.*

#### Tham số truy vấn (Query Parameters) *(Nguồn: suy ra từ controller)*

| Tham số | Kiểu dữ liệu | Bắt buộc | Mặc định | Ràng buộc & Mô tả |
| :--- | :--- | :---: | :--- | :--- |
| `page` | `integer` | Không | `1` | Trang (min: 1) |
| `limit` | `integer` | Không | `20` | Số bản ghi (min: 1, max: 100) |

#### Ví dụ Request

```bash
curl -X GET "https://api.totmart.vn/api/brands/get-all-brands"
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

### `POST` /api/categories/create-category

**Mô tả:** Endpoint `POST /api/categories/create-category` thuộc router `src/routes/categoryRouter.js` (dòng 9).

- **Phương thức:** `POST`
- **Đường dẫn đầy đủ:** `/api/categories/create-category`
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
| `name` | `string` | **Có** | `none` | min: 3, max: 100 |
| `description` | `string` | Không | `none` | max: 500 |
| `childrenIds` | `array<string>` | Không | `none` | Không có ràng buộc phụ |

#### Ví dụ Request

```bash
curl -X POST "https://api.totmart.vn/api/categories/create-category" \
  -H "Authorization: Bearer <dummy_jwt_token>" \
  -H "X-TotMart-Request: 1" \
  -H "Content-Type: application/json" \
  -d '{"name":"Nguyễn Văn A","description":"Mô tả chi tiết sản phẩm / gói hàng","childrenIds":["66f1234567890abcdef12345"]}'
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

### `PUT` /api/categories/update-category/:_id

**Mô tả:** Endpoint `PUT /api/categories/update-category/:_id` thuộc router `src/routes/categoryRouter.js` (dòng 16).

- **Phương thức:** `PUT`
- **Đường dẫn đầy đủ:** `/api/categories/update-category/:_id`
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
| `name` | `string` | Không | `none` | min: 3, max: 100 |
| `description` | `string` | Không | `none` | max: 500 |
| `childrenIds` | `array<string>` | Không | `none` | Không có ràng buộc phụ |

#### Ví dụ Request

```bash
curl -X PUT "https://api.totmart.vn/api/categories/update-category/66f1234567890abcdef12345" \
  -H "Authorization: Bearer <dummy_jwt_token>" \
  -H "X-TotMart-Request: 1" \
  -H "Content-Type: application/json" \
  -d '{"name":"Nguyễn Văn A","description":"Mô tả chi tiết sản phẩm / gói hàng","childrenIds":["66f1234567890abcdef12345"]}'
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

### `DELETE` /api/categories/delete-category/:_id

**Mô tả:** Endpoint `DELETE /api/categories/delete-category/:_id` thuộc router `src/routes/categoryRouter.js` (dòng 24).

- **Phương thức:** `DELETE`
- **Đường dẫn đầy đủ:** `/api/categories/delete-category/:_id`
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
curl -X DELETE "https://api.totmart.vn/api/categories/delete-category/66f1234567890abcdef12345" \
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
| `500` | none | Lỗi hệ thống. Vui lòng thử lại. | Khi vi phạm điều kiện tương ứng của endpoint |
| `503` | `SERVER_STARTING` | Database/Redis tạm thời không khả dụng hoặc server đang khởi động | Khi vi phạm điều kiện tương ứng của endpoint |


---

### `GET` /api/categories/get-all-categories

**Mô tả:** Endpoint `GET /api/categories/get-all-categories` thuộc router `src/routes/categoryRouter.js` (dòng 31).

- **Phương thức:** `GET`
- **Đường dẫn đầy đủ:** `/api/categories/get-all-categories`
- **Xác thực (Auth):** `none`
- **Phân quyền (Role):** `none`
- **Rate Limit:** Không áp dụng limiter chuyên biệt (chỉ chịu giới hạn global Express)

#### Headers yêu cầu

*Không yêu cầu headers đặc thù ngoài headers tiêu chuẩn.*

#### Ví dụ Request

```bash
curl -X GET "https://api.totmart.vn/api/categories/get-all-categories"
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

### `GET` /api/categories/get-root-categories

**Mô tả:** Endpoint `GET /api/categories/get-root-categories` thuộc router `src/routes/categoryRouter.js` (dòng 32).

- **Phương thức:** `GET`
- **Đường dẫn đầy đủ:** `/api/categories/get-root-categories`
- **Xác thực (Auth):** `none`
- **Phân quyền (Role):** `none`
- **Rate Limit:** Không áp dụng limiter chuyên biệt (chỉ chịu giới hạn global Express)

#### Headers yêu cầu

*Không yêu cầu headers đặc thù ngoài headers tiêu chuẩn.*

#### Ví dụ Request

```bash
curl -X GET "https://api.totmart.vn/api/categories/get-root-categories"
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

### `GET` /api/categories/get-category-by-id/:_id

**Mô tả:** Endpoint `GET /api/categories/get-category-by-id/:_id` thuộc router `src/routes/categoryRouter.js` (dòng 33).

- **Phương thức:** `GET`
- **Đường dẫn đầy đủ:** `/api/categories/get-category-by-id/:_id`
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
curl -X GET "https://api.totmart.vn/api/categories/get-category-by-id/66f1234567890abcdef12345"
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

### `GET` /api/categories/get-products-by-category/:_id

**Mô tả:** Endpoint `GET /api/categories/get-products-by-category/:_id` thuộc router `src/routes/categoryRouter.js` (dòng 39).

- **Phương thức:** `GET`
- **Đường dẫn đầy đủ:** `/api/categories/get-products-by-category/:_id`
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
curl -X GET "https://api.totmart.vn/api/categories/get-products-by-category/66f1234567890abcdef12345"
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

### `GET` /api/categories/get-root-category

**Mô tả:** Endpoint `GET /api/categories/get-root-category` thuộc router `src/routes/categoryRouter.js` (dòng 45).

- **Phương thức:** `GET`
- **Đường dẫn đầy đủ:** `/api/categories/get-root-category`
- **Xác thực (Auth):** `none`
- **Phân quyền (Role):** `none`
- **Rate Limit:** Không áp dụng limiter chuyên biệt (chỉ chịu giới hạn global Express)

#### Headers yêu cầu

*Không yêu cầu headers đặc thù ngoài headers tiêu chuẩn.*

#### Ví dụ Request

```bash
curl -X GET "https://api.totmart.vn/api/categories/get-root-category"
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

### `POST` /api/coupons/create-coupon

**Mô tả:** Endpoint `POST /api/coupons/create-coupon` thuộc router `src/routes/couponRouter.js` (dòng 12).

- **Phương thức:** `POST`
- **Đường dẫn đầy đủ:** `/api/coupons/create-coupon`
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
| `code` | `string` | **Có** | `none` | trim: true, min: 3, max: 30 |
| `discountType` | `string` | Không | `percentage` | enum: ['percentage', 'fixed'] |
| `discount` | `number` | **Có** | `none` | Không có ràng buộc phụ |
| `minOrderValue` | `number` | Không | `0` | min: 0 |
| `startDate` | `date` | **Có** | `none` | Không có ràng buộc phụ |
| `expiresAt` | `date` | **Có** | `none` | greater: undefined |
| `usageLimit` | `number` | Không | `none` | integer: true, allow: null |
| `isActive` | `boolean` | Không | `true` | Không có ràng buộc phụ |

#### Ví dụ Request

```bash
curl -X POST "https://api.totmart.vn/api/coupons/create-coupon" \
  -H "Authorization: Bearer <dummy_jwt_token>" \
  -H "X-TotMart-Request: 1" \
  -H "Content-Type: application/json" \
  -d '{"code":"TOTE2026","discountType":"percentage","discount":15,"minOrderValue":100000,"startDate":"2026-11-01T00:00:00.000Z","expiresAt":"2026-12-31T23:59:59.000Z","usageLimit":100,"isActive":true}'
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

### `GET` /api/coupons/get-all-coupons

**Mô tả:** Endpoint `GET /api/coupons/get-all-coupons` thuộc router `src/routes/couponRouter.js` (dòng 20).

- **Phương thức:** `GET`
- **Đường dẫn đầy đủ:** `/api/coupons/get-all-coupons`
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
curl -X GET "https://api.totmart.vn/api/coupons/get-all-coupons" \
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

### `PUT` /api/coupons/update-coupon/:_id

**Mô tả:** Endpoint `PUT /api/coupons/update-coupon/:_id` thuộc router `src/routes/couponRouter.js` (dòng 27).

- **Phương thức:** `PUT`
- **Đường dẫn đầy đủ:** `/api/coupons/update-coupon/:_id`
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
| `discountType` | `string` | Không | `none` | enum: ['percentage', 'fixed'] |
| `discount` | `number` | Không | `none` | Không có ràng buộc phụ |
| `minOrderValue` | `number` | Không | `none` | min: 0 |
| `startDate` | `date` | Không | `none` | Không có ràng buộc phụ |
| `expiresAt` | `date` | Không | `none` | Không có ràng buộc phụ |
| `usageLimit` | `number` | Không | `none` | integer: true, allow: null |
| `isActive` | `boolean` | Không | `none` | Không có ràng buộc phụ |

#### Ví dụ Request

```bash
curl -X PUT "https://api.totmart.vn/api/coupons/update-coupon/66f1234567890abcdef12345" \
  -H "Authorization: Bearer <dummy_jwt_token>" \
  -H "X-TotMart-Request: 1" \
  -H "Content-Type: application/json" \
  -d '{"discountType":"percentage","discount":15,"minOrderValue":100000,"startDate":"2026-11-01T00:00:00.000Z","expiresAt":"2026-12-31T23:59:59.000Z","usageLimit":100,"isActive":true}'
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

### `DELETE` /api/coupons/delete-coupon/:_id

**Mô tả:** Endpoint `DELETE /api/coupons/delete-coupon/:_id` thuộc router `src/routes/couponRouter.js` (dòng 36).

- **Phương thức:** `DELETE`
- **Đường dẫn đầy đủ:** `/api/coupons/delete-coupon/:_id`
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
curl -X DELETE "https://api.totmart.vn/api/coupons/delete-coupon/66f1234567890abcdef12345" \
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
| `500` | none | Lỗi hệ thống. Vui lòng thử lại. | Khi vi phạm điều kiện tương ứng của endpoint |
| `503` | `SERVER_STARTING` | Database/Redis tạm thời không khả dụng hoặc server đang khởi động | Khi vi phạm điều kiện tương ứng của endpoint |

