from typing import List, Optional, Dict, Any
import asyncio
from datetime import datetime
import uuid

from models.datasource import DataSource, DataSourceCreate, TableInfo, ColumnInfo, TableSchema, IndexInfo
from database.connectors import DatabaseConnectorFactory

class DataSourceService:
    def __init__(self):
        # 内存存储数据源（生产环境可以使用数据库）
        self.datasources: Dict[str, DataSource] = {}
        
    async def create_datasource(self, datasource_create: DataSourceCreate) -> DataSource:
        """创建新的数据源"""
        datasource_id = str(uuid.uuid4())
        datasource = DataSource(
            id=datasource_id,
            **datasource_create.dict(),
            created_at=datetime.now(),
            updated_at=datetime.now()
        )
        self.datasources[datasource_id] = datasource
        return datasource
    
    async def get_all_datasources(self) -> List[DataSource]:
        """获取所有数据源"""
        return list(self.datasources.values())
    
    async def get_datasource(self, datasource_id: str) -> Optional[DataSource]:
        """根据ID获取数据源"""
        return self.datasources.get(datasource_id)
    
    async def delete_datasource(self, datasource_id: str) -> bool:
        """删除数据源"""
        if datasource_id in self.datasources:
            del self.datasources[datasource_id]
            return True
        return False
    
    async def test_connection(self, datasource: DataSourceCreate) -> bool:
        """测试数据源连接"""
        try:
            connector = DatabaseConnectorFactory.create_connector(datasource)
            return await connector.test_connection()
        except Exception as e:
            print(f"连接测试失败: {e}")
            return False
    
    async def get_tables(self, datasource_id: str) -> List[TableInfo]:
        """获取数据源的所有表"""
        datasource = await self.get_datasource(datasource_id)
        if not datasource:
            raise ValueError("数据源不存在")
        
        connector = DatabaseConnectorFactory.create_connector(datasource)
        return await connector.get_tables()
    
    async def get_table_columns(self, datasource_id: str, table_name: str) -> List[ColumnInfo]:
        """获取表的列信息"""
        datasource = await self.get_datasource(datasource_id)
        if not datasource:
            raise ValueError("数据源不存在")
        
        connector = DatabaseConnectorFactory.create_connector(datasource)
        return await connector.get_table_columns(table_name)
    
    async def get_table_schema(self, datasource_id: str, table_name: str) -> TableSchema:
        """获取表的完整schema信息"""
        datasource = await self.get_datasource(datasource_id)
        if not datasource:
            raise ValueError("数据源不存在")
        
        connector = DatabaseConnectorFactory.create_connector(datasource)
        
        # 并发获取表信息、列信息、索引信息
        table_info_task = connector.get_table_info(table_name)
        columns_task = connector.get_table_columns(table_name)
        indexes_task = connector.get_table_indexes(table_name)
        
        table_info, columns, indexes = await asyncio.gather(
            table_info_task, columns_task, indexes_task
        )
        
        return TableSchema(
            table_info=table_info,
            columns=columns,
            indexes=indexes
        )