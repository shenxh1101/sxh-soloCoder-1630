## 1. 架构设计

```mermaid
graph TD
    A["前端 (React + TypeScript)"] --> B["后端 (Express + TypeScript)"]
    B --> C["数据库 (SQLite)"]
    A --> D["静态资源 (图片上传本地存储)"]
    B --> E["API 路由层"]
    E --> F["服务层"]
    F --> G["数据访问层"]
    G --> C
```

## 2. 技术描述

- **前端**：React@18 + TypeScript + Vite
- **UI 样式**：TailwindCSS@3
- **状态管理**：Zustand
- **路由**：React Router DOM
- **图标**：Lucide React
- **后端**：Express@4 + TypeScript
- **数据库**：SQLite（本地文件数据库，适合小型门店，无需安装）
- **ORM**：better-sqlite3
- **初始化工具**：vite-init

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| /dashboard | 仪表盘首页 |
| /customers | 客户列表 |
| /customers/:id | 客户详情 |
| /orders | 订单列表 |
| /orders/:id | 订单详情 |
| /orders/new | 新建订单 |
| /statistics | 统计报表 |
| /settings | 基础配置 |

## 4. API 定义

### 4.1 客户相关
- `GET /api/customers` - 获取客户列表
- `GET /api/customers/:id` - 获取客户详情
- `POST /api/customers` - 创建客户
- `PUT /api/customers/:id` - 更新客户
- `DELETE /api/customers/:id` - 删除客户
- `GET /api/customers/:id/orders` - 获取客户订单
- `GET /api/customers/:id/visits` - 获取客户回访记录
- `POST /api/customers/:id/visits` - 添加回访记录

### 4.2 订单相关
- `GET /api/orders` - 获取订单列表（支持筛选）
- `GET /api/orders/:id` - 获取订单详情
- `POST /api/orders` - 创建订单
- `PUT /api/orders/:id` - 更新订单
- `DELETE /api/orders/:id` - 删除订单
- `PATCH /api/orders/:id/status` - 更新订单状态
- `POST /api/orders/:id/photos` - 上传安装照片
- `DELETE /api/orders/:id/photos/:photoId` - 删除照片

### 4.3 统计相关
- `GET /api/statistics/overview` - 获取概览统计
- `GET /api/statistics/monthly` - 月度统计数据
- `GET /api/statistics/colors` - 颜色销量统计
- `GET /api/statistics/factories` - 厂家发货统计

### 4.4 基础配置
- `GET /api/config/colors` - 获取型材颜色列表
- `POST /api/config/colors` - 新增型材颜色
- `PUT /api/config/colors/:id` - 更新型材颜色
- `DELETE /api/config/colors/:id` - 删除型材颜色
- `GET /api/config/glasses` - 获取玻璃类型列表
- `POST /api/config/glasses` - 新增玻璃类型
- `PUT /api/config/glasses/:id` - 更新玻璃类型
- `DELETE /api/config/glasses/:id` - 删除玻璃类型
- `GET /api/config/hardwares` - 获取五金品牌列表
- `POST /api/config/hardwares` - 新增五金品牌
- `PUT /api/config/hardwares/:id` - 更新五金品牌
- `DELETE /api/config/hardwares/:id` - 删除五金品牌
- `GET /api/config/factories` - 获取厂家列表
- `POST /api/config/factories` - 新增厂家
- `PUT /api/config/factories/:id` - 更新厂家
- `DELETE /api/config/factories/:id` - 删除厂家

## 5. 服务端架构图

```mermaid
graph LR
    A["路由层 (Routes)"] --> B["控制器层 (Controllers)"]
    B --> C["服务层 (Services)"]
    C --> D["数据访问层 (Repositories)"]
    D --> E["SQLite 数据库"]
```

## 6. 数据模型

### 6.1 数据模型定义

```mermaid
erDiagram
    CUSTOMERS ||--o{ ORDERS : has
    CUSTOMERS ||--o{ VISITS : has
    ORDERS ||--o{ ORDER_ITEMS : contains
    ORDERS ||--o{ ORDER_PHOTOS : has
    ORDERS ||--o{ STATUS_HISTORY : has
    FACTORIES ||--o{ ORDERS : produces
    COLORS ||--o{ ORDERS : uses
    GLASSES ||--o{ ORDERS : uses
    HARDWARES ||--o{ ORDERS : uses

    CUSTOMERS {
        int id PK
        string name
        string phone
        string address
        string remark
        datetime created_at
        datetime updated_at
    }

    ORDERS {
        int id PK
        string order_no
        int customer_id FK
        int color_id FK
        int glass_id FK
        int hardware_id FK
        int factory_id FK
        string status
        float total_price
        datetime order_date
        datetime install_date
        string remark
        datetime created_at
        datetime updated_at
    }

    ORDER_ITEMS {
        int id PK
        int order_id FK
        string name
        float width
        float height
        int quantity
        string remark
    }

    ORDER_PHOTOS {
        int id PK
        int order_id FK
        string file_path
        string file_name
        datetime created_at
    }

    STATUS_HISTORY {
        int id PK
        int order_id FK
        string status
        datetime created_at
    }

    VISITS {
        int id PK
        int customer_id FK
        string content
        datetime visit_date
        datetime created_at
    }

    COLORS {
        int id PK
        string name
        string color_code
        int sort_order
    }

    GLASSES {
        int id PK
        string name
        int sort_order
    }

    HARDWARES {
        int id PK
        string name
        int sort_order
    }

    FACTORIES {
        int id PK
        string name
        string contact
        string phone
        int sort_order
    }
```

### 6.2 数据初始化数据

- 型材颜色：灰色、白色、咖啡色、黑色、香槟色
- 玻璃类型：单层钢化、双层中空、三层中空、夹胶玻璃
- 五金品牌：坚朗、合和、国强、立兴
- 厂家：示例厂家A、示例厂家B
- 示例客户数据 3-5 条
- 示例订单数据 5-8 条，覆盖各个状态
