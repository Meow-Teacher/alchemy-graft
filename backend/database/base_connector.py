from abc import ABC, abstractmethod
from typing import List, Optional, Dict, Any
from models.datasource import DataSourceCreate, TableInfo, ColumnInfo, IndexInfo

class BaseDatabaseConnector(ABC):
    """数据库连接器基类"""
    
    def __init__(self, datasource: DataSourceCreate):
        self.datasource = datasource
        self.connection = None
    
    @abstractmethod
    async def test_connection(self) -> bool:
        """测试数据库连接"""
        pass
    
    @abstractmethod
    async def get_tables(self) -> List[TableInfo]:
        """获取所有表信息"""
        pass
    
    @abstractmethod
    async def get_table_info(self, table_name: str) -> TableInfo:
        """获取单个表的基本信息"""
        pass
    
    @abstractmethod
    async def get_table_columns(self, table_name: str) -> List[ColumnInfo]:
        """获取表的列信息"""
        pass
    
    @abstractmethod
    async def get_table_indexes(self, table_name: str) -> List[IndexInfo]:
        """获取表的索引信息"""
        pass
    
    @abstractmethod
    def get_connection_string(self) -> str:
        """获取数据库连接字符串"""
        pass
    
    async def close_connection(self):
        """关闭数据库连接"""
        if self.connection:
            await self.connection.close()