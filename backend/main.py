from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import uvicorn
from typing import List, Optional, Dict, Any
import asyncio
import uuid

from models.datasource import DataSource, DataSourceCreate, TableInfo, ColumnInfo
from services.datasource_service import DataSourceService

app = FastAPI(
    title="数据源管理工具",
    description="支持多种关系型数据库的数据源管理API",
    version="1.0.0"
)

# 配置CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # 开发环境允许所有源
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 全局数据源服务实例
datasource_service = DataSourceService()

@app.get("/")
async def root():
    return {"message": "数据源管理工具 API"}

@app.post("/api/datasources", response_model=DataSource)
async def create_datasource(datasource: DataSourceCreate):
    """创建新的数据源"""
    try:
        # 测试连接
        is_connected = await datasource_service.test_connection(datasource)
        if not is_connected:
            raise HTTPException(status_code=400, detail="无法连接到数据源")
        
        # 创建数据源
        created_datasource = await datasource_service.create_datasource(datasource)
        return created_datasource
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/api/datasources", response_model=List[DataSource])
async def get_datasources():
    """获取所有数据源列表"""
    return await datasource_service.get_all_datasources()

@app.get("/api/datasources/{datasource_id}")
async def get_datasource(datasource_id: str):
    """获取指定数据源详情"""
    datasource = await datasource_service.get_datasource(datasource_id)
    if not datasource:
        raise HTTPException(status_code=404, detail="数据源不存在")
    return datasource

@app.delete("/api/datasources/{datasource_id}")
async def delete_datasource(datasource_id: str):
    """删除数据源"""
    success = await datasource_service.delete_datasource(datasource_id)
    if not success:
        raise HTTPException(status_code=404, detail="数据源不存在")
    return {"message": "数据源已删除"}

@app.post("/api/datasources/test")
async def test_connection(datasource: DataSourceCreate):
    """测试数据源连接"""
    try:
        is_connected = await datasource_service.test_connection(datasource)
        return {"connected": is_connected}
    except Exception as e:
        return {"connected": False, "error": str(e)}

@app.get("/api/datasources/{datasource_id}/tables", response_model=List[TableInfo])
async def get_tables(datasource_id: str):
    """获取数据源下的所有表"""
    try:
        tables = await datasource_service.get_tables(datasource_id)
        return tables
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/api/datasources/{datasource_id}/tables/{table_name}/schema")
async def get_table_schema(datasource_id: str, table_name: str):
    """获取表的详细schema信息"""
    try:
        schema = await datasource_service.get_table_schema(datasource_id, table_name)
        return schema
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/api/datasources/{datasource_id}/tables/{table_name}/columns", response_model=List[ColumnInfo])
async def get_table_columns(datasource_id: str, table_name: str):
    """获取表的列信息"""
    try:
        columns = await datasource_service.get_table_columns(datasource_id, table_name)
        return columns
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000, reload=True)