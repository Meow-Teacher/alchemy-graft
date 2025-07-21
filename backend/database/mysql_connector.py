import asyncio
import aiomysql
from typing import List, Optional, Dict, Any
from datetime import datetime

from database.base_connector import BaseDatabaseConnector
from models.datasource import DataSourceCreate, TableInfo, ColumnInfo, IndexInfo, DatabaseType

class MySQLConnector(BaseDatabaseConnector):
    """MySQL数据库连接器"""
    
    def get_connection_string(self) -> str:
        return f"mysql://{self.datasource.username}:{self.datasource.password}@{self.datasource.host}:{self.datasource.port}/{self.datasource.database}"
    
    async def _get_connection(self):
        """获取数据库连接"""
        if not self.connection:
            self.connection = await aiomysql.connect(
                host=self.datasource.host,
                port=self.datasource.port,
                user=self.datasource.username,
                password=self.datasource.password,
                db=self.datasource.database,
                charset='utf8mb4'
            )
        return self.connection
    
    async def test_connection(self) -> bool:
        """测试MySQL连接"""
        try:
            conn = await self._get_connection()
            cursor = await conn.cursor()
            await cursor.execute("SELECT 1")
            result = await cursor.fetchone()
            await cursor.close()
            return result[0] == 1
        except Exception as e:
            print(f"MySQL连接测试失败: {e}")
            return False
    
    async def get_tables(self) -> List[TableInfo]:
        """获取所有表信息"""
        try:
            conn = await self._get_connection()
            cursor = await conn.cursor()
            
            query = """
            SELECT 
                TABLE_NAME,
                TABLE_SCHEMA,
                TABLE_TYPE,
                TABLE_COMMENT,
                CREATE_TIME
            FROM INFORMATION_SCHEMA.TABLES 
            WHERE TABLE_SCHEMA = %s AND TABLE_TYPE = 'BASE TABLE'
            ORDER BY TABLE_NAME
            """
            
            await cursor.execute(query, (self.datasource.database,))
            rows = await cursor.fetchall()
            await cursor.close()
            
            tables = []
            for row in rows:
                table_info = TableInfo(
                    table_name=row[0],
                    table_schema=row[1],
                    table_type=row[2],
                    table_comment=row[3],
                    created_at=row[4] if row[4] else None
                )
                tables.append(table_info)
            
            return tables
        except Exception as e:
            print(f"获取MySQL表列表失败: {e}")
            return []
    
    async def get_table_info(self, table_name: str) -> TableInfo:
        """获取单个表信息"""
        conn = await self._get_connection()
        cursor = await conn.cursor()
        
        # 获取表基本信息
        table_query = """
        SELECT 
            TABLE_NAME,
            TABLE_SCHEMA,
            TABLE_TYPE,
            TABLE_COMMENT,
            CREATE_TIME
        FROM INFORMATION_SCHEMA.TABLES 
        WHERE TABLE_SCHEMA = %s AND TABLE_NAME = %s
        """
        
        await cursor.execute(table_query, (self.datasource.database, table_name))
        table_row = await cursor.fetchone()
        
        # 获取行数
        count_query = f"SELECT COUNT(*) FROM `{self.datasource.database}`.`{table_name}`"
        try:
            await cursor.execute(count_query)
            count_row = await cursor.fetchone()
            row_count = count_row[0] if count_row else 0
        except:
            row_count = None
        
        await cursor.close()
        
        if table_row:
            return TableInfo(
                table_name=table_row[0],
                table_schema=table_row[1],
                table_type=table_row[2],
                table_comment=table_row[3],
                row_count=row_count,
                created_at=table_row[4] if table_row[4] else None
            )
        return None
    
    async def get_table_columns(self, table_name: str) -> List[ColumnInfo]:
        """获取表的列信息"""
        conn = await self._get_connection()
        cursor = await conn.cursor()
        
        # 获取列信息
        columns_query = """
        SELECT 
            COLUMN_NAME,
            DATA_TYPE,
            IS_NULLABLE,
            COLUMN_DEFAULT,
            CHARACTER_MAXIMUM_LENGTH,
            NUMERIC_PRECISION,
            NUMERIC_SCALE,
            COLUMN_COMMENT,
            COLUMN_KEY
        FROM INFORMATION_SCHEMA.COLUMNS
        WHERE TABLE_SCHEMA = %s AND TABLE_NAME = %s
        ORDER BY ORDINAL_POSITION
        """
        
        await cursor.execute(columns_query, (self.datasource.database, table_name))
        rows = await cursor.fetchall()
        await cursor.close()
        
        columns = []
        for row in rows:
            column_info = ColumnInfo(
                column_name=row[0],
                data_type=row[1],
                is_nullable=row[2] == 'YES',
                column_default=row[3],
                character_maximum_length=row[4],
                numeric_precision=row[5],
                numeric_scale=row[6],
                column_comment=row[7],
                is_primary_key=row[8] == 'PRI',
                is_foreign_key=row[8] == 'MUL'
            )
            columns.append(column_info)
        
        return columns
    
    async def get_table_indexes(self, table_name: str) -> List[IndexInfo]:
        """获取表的索引信息"""
        conn = await self._get_connection()
        cursor = await conn.cursor()
        
        indexes_query = """
        SELECT 
            INDEX_NAME,
            COLUMN_NAME,
            NON_UNIQUE,
            INDEX_TYPE
        FROM INFORMATION_SCHEMA.STATISTICS
        WHERE TABLE_SCHEMA = %s AND TABLE_NAME = %s
        ORDER BY INDEX_NAME, SEQ_IN_INDEX
        """
        
        await cursor.execute(indexes_query, (self.datasource.database, table_name))
        rows = await cursor.fetchall()
        await cursor.close()
        
        # 组织索引数据
        indexes_dict = {}
        for row in rows:
            index_name = row[0]
            column_name = row[1]
            non_unique = row[2]
            index_type = row[3]
            
            if index_name not in indexes_dict:
                indexes_dict[index_name] = {
                    'columns': [],
                    'is_unique': non_unique == 0,
                    'is_primary': index_name == 'PRIMARY',
                    'index_type': index_type
                }
            indexes_dict[index_name]['columns'].append(column_name)
        
        indexes = []
        for index_name, index_data in indexes_dict.items():
            index_info = IndexInfo(
                index_name=index_name,
                column_names=index_data['columns'],
                is_unique=index_data['is_unique'],
                is_primary=index_data['is_primary'],
                index_type=index_data['index_type']
            )
            indexes.append(index_info)
        
        return indexes