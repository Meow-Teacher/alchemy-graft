# 数据源管理工具

一个支持多种关系型数据库的数据源管理工具，用于获取和管理数据库的schema信息。

## 功能特性

- 🗄️ 支持多种数据库：MySQL、PostgreSQL、Oracle、SQL Server、SQLite
- 📊 获取数据库表结构信息
- 🔍 查看表字段详情、索引、约束等
- 🌐 现代化Web界面
- 🔒 安全的连接管理

## 支持的数据库

- MySQL
- PostgreSQL  
- Oracle
- SQL Server
- SQLite

## 快速开始

### 后端启动

```bash
# 安装Python依赖
pip install -r requirements.txt

# 启动后端服务
cd backend
python main.py
```

### 前端启动

```bash
# 安装前端依赖
npm install

# 启动前端开发服务器
npm start
```

访问 http://localhost:3000 即可使用。

## 项目结构

```
├── backend/           # 后端API服务
│   ├── main.py       # FastAPI主程序
│   ├── models/       # 数据模型
│   ├── services/     # 业务逻辑
│   └── database/     # 数据库连接器
├── src/              # 前端React应用
│   ├── components/   # React组件
│   ├── pages/        # 页面组件
│   └── services/     # API服务
└── public/           # 静态资源
```

## API 接口

- `POST /api/datasources` - 添加数据源
- `GET /api/datasources` - 获取数据源列表
- `GET /api/datasources/{id}/tables` - 获取数据源的表列表
- `GET /api/datasources/{id}/tables/{table}/schema` - 获取表结构信息