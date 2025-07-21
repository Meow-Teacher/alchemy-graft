# 数据源管理工具演示

## 🎯 项目概述

这是一个现代化的数据源管理工具，支持多种关系型数据库的连接和schema信息管理。该工具专门用于获取和查看数据库的元数据信息，不会修改实际数据。

## ✨ 主要功能

### 🗄️ 支持的数据库
- ✅ **MySQL** - 完全支持
- ✅ **PostgreSQL** - 完全支持
- 🚧 **Oracle** - 计划支持
- 🚧 **SQL Server** - 计划支持
- 🚧 **SQLite** - 计划支持

### 📊 核心功能
- **数据源管理**: 添加、编辑、删除数据库连接
- **连接测试**: 验证数据库连接的有效性
- **表结构查看**: 获取数据库中所有表的基本信息
- **详细Schema**: 查看表的列信息、数据类型、约束、索引等
- **搜索过滤**: 快速查找特定的表和字段
- **现代化UI**: 基于Ant Design的美观界面

## 🏗️ 技术架构

### 后端技术栈
- **框架**: FastAPI (Python)
- **数据库连接**: 
  - aiomysql (MySQL异步连接)
  - asyncpg (PostgreSQL异步连接)
- **API文档**: 自动生成的Swagger文档
- **架构模式**: 分层架构 (Models, Services, Connectors)

### 前端技术栈
- **框架**: React 18
- **UI库**: Ant Design 5
- **路由**: React Router
- **HTTP客户端**: Axios
- **状态管理**: React Hooks

### 项目结构
```
数据源管理工具/
├── backend/                 # 后端API服务
│   ├── main.py             # FastAPI主程序
│   ├── models/             # 数据模型
│   │   └── datasource.py   # 数据源相关模型
│   ├── services/           # 业务逻辑层
│   │   └── datasource_service.py
│   └── database/           # 数据库连接器
│       ├── base_connector.py      # 基础连接器
│       ├── mysql_connector.py     # MySQL连接器
│       ├── postgresql_connector.py # PostgreSQL连接器
│       └── connectors.py          # 连接器工厂
├── src/                    # 前端React应用
│   ├── components/         # React组件
│   │   └── DataSourceForm.js      # 数据源表单
│   ├── pages/             # 页面组件
│   │   ├── DataSourceList.js      # 数据源列表
│   │   ├── DataSourceDetail.js    # 数据源详情
│   │   └── TableDetail.js         # 表结构详情
│   └── services/          # API服务
│       └── api.js
├── public/                # 静态资源
├── requirements.txt       # Python依赖
├── package.json          # Node.js依赖
└── start.sh              # 一键启动脚本
```

## 🚀 快速开始

### 1. 环境要求
- Python 3.7+
- Node.js 14+
- 数据库服务器 (MySQL/PostgreSQL)

### 2. 安装依赖

**后端依赖:**
```bash
pip install --break-system-packages fastapi uvicorn aiomysql asyncpg
```

**前端依赖:**
```bash
npm install
```

### 3. 启动服务

**方法一: 使用启动脚本**
```bash
chmod +x start.sh
./start.sh
```

**方法二: 手动启动**

启动后端:
```bash
cd backend
/home/ubuntu/.local/bin/uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

启动前端:
```bash
npm start
```

### 4. 访问应用
- 🌐 前端界面: http://localhost:3000
- 📖 API文档: http://localhost:8000/docs
- 🔧 API根路径: http://localhost:8000

## 🎮 使用演示

### 添加数据源
1. 点击 "添加数据源" 按钮
2. 填写数据库连接信息:
   - 数据源名称
   - 数据库类型 (MySQL/PostgreSQL)
   - 主机地址和端口
   - 数据库名称
   - 用户名和密码
3. 点击 "测试连接" 验证连接
4. 保存数据源

### 查看表结构
1. 在数据源列表中点击数据源名称
2. 浏览该数据源下的所有表
3. 点击表名查看详细结构
4. 查看列信息、索引、约束等详细信息

### 搜索和过滤
- 在表列表页面使用搜索框查找特定表
- 支持按表名和注释进行模糊搜索
- 表格支持排序和分页

## 🔧 API接口

### 主要端点
- `GET /` - API根目录
- `GET /docs` - Swagger API文档
- `POST /api/datasources` - 创建数据源
- `GET /api/datasources` - 获取数据源列表
- `GET /api/datasources/{id}` - 获取数据源详情
- `DELETE /api/datasources/{id}` - 删除数据源
- `POST /api/datasources/test` - 测试数据源连接
- `GET /api/datasources/{id}/tables` - 获取表列表
- `GET /api/datasources/{id}/tables/{table}/schema` - 获取表结构

### 示例请求
```bash
# 获取所有数据源
curl http://localhost:8000/api/datasources

# 测试连接
curl -X POST http://localhost:8000/api/datasources/test \
  -H "Content-Type: application/json" \
  -d '{
    "name": "测试MySQL",
    "database_type": "mysql",
    "host": "localhost",
    "port": 3306,
    "database": "test",
    "username": "root",
    "password": "password"
  }'
```

## 🛠️ 开发特性

### 设计模式
- **工厂模式**: 数据库连接器工厂
- **策略模式**: 不同数据库的连接策略
- **分层架构**: 清晰的模型-服务-控制器分离

### 代码特点
- **异步处理**: 使用async/await提升性能
- **类型提示**: Pydantic模型确保数据一致性
- **错误处理**: 完善的异常处理机制
- **API文档**: 自动生成的交互式文档
- **响应式UI**: 现代化的用户界面体验

### 扩展性
- 易于添加新的数据库类型支持
- 模块化设计便于功能扩展
- 标准化的接口设计

## 🎯 当前状态

✅ **已完成功能:**
- 完整的项目架构搭建
- MySQL和PostgreSQL连接器实现
- 数据源管理API
- 现代化前端界面
- 表结构查看功能
- 连接测试功能

🚧 **计划功能:**
- Oracle、SQL Server、SQLite支持
- 数据源配置持久化
- 批量操作功能
- 导出功能 (Excel, JSON)
- 权限管理
- 操作日志

## 📝 总结

这个数据源管理工具提供了一个完整的解决方案来管理和查看多种数据库的schema信息。它采用现代化的技术栈，具有良好的扩展性和用户体验。目前已经实现了核心功能，可以满足基本的数据库元数据查看需求。

工具专注于**只读**操作，确保数据安全，非常适合用于数据库架构分析、文档生成、系统集成等场景。