import asyncio
import asyncpg
from typing import List, Optional, Dict, Any
from datetime import datetime

from database.base_connector import BaseDatabaseConnector
from models.datasource import DataSourceCreate, TableInfo, ColumnInfo, IndexInfo, DatabaseType

class PostgreSQLConnector(BaseDatabaseConnector):
    """PostgreSQL数据库连接器"""
    
    def get_connection_string(self) -> str:
        return f"postgresql://{self.datasource.username}:{self.datasource.password}@{self.datasource.host}:{self.datasource.port}/{self.datasource.database}"
    
    async def _get_connection(self):
        """获取数据库连接"""
        if not self.connection:
            self.connection = await asyncpg.connect(
                host=self.datasource.host,
                port=self.datasource.port,
                user=self.datasource.username,
                password=self.datasource.password,
                database=self.datasource.database
            )
        return self.connection
    
    async def test_connection(self) -> bool:
        """测试PostgreSQL连接"""
        try:
            conn = await self._get_connection()
            result = await conn.fetchval("SELECT 1")
            return result == 1
        except Exception as e:
            print(f"PostgreSQL连接测试失败: {e}")
            return False
    
    async def get_tables(self) -> List[TableInfo]:
        """获取所有表信息"""
        try:
            conn = await self._get_connection()
            
            schema_name = self.datasource.schema_name or 'public'
            query = """
            SELECT 
                table_name,
                table_schema,
                table_type,
                obj_description(c.oid) as table_comment
            FROM information_schema.tables t
            LEFT JOIN pg_class c ON c.relname = t.table_name
            LEFT JOIN pg_namespace n ON n.oid = c.relnamespace AND n.nspname = t.table_schema
            WHERE table_schema = $1 AND table_type = 'BASE TABLE'
            ORDER BY table_name
            """
            
            rows = await conn.fetch(query, schema_name)
            
            tables = []
            for row in rows:
                table_info = TableInfo(
                    table_name=row['table_name'],
                    table_schema=row['table_schema'],
                    table_type=row['table_type'],
                    table_comment=row['table_comment']
                )
                tables.append(table_info)
            
            return tables
        except Exception as e:
            print(f"获取PostgreSQL表列表失败: {e}")
            return []
    
    async def get_table_info(self, table_name: str) -> TableInfo:
        """获取单个表信息"""
        conn = await self._get_connection()
        schema_name = self.datasource.schema_name or 'public'
        
        # 获取表基本信息
        table_query = """
        SELECT 
            table_name,
            table_schema,
            table_type,
            obj_description(c.oid) as table_comment
        FROM information_schema.tables t
        LEFT JOIN pg_class c ON c.relname = t.table_name
        LEFT JOIN pg_namespace n ON n.oid = c.relnamespace AND n.nspname = t.table_schema
        WHERE table_schema = $1 AND table_name = $2
        """
        
        table_row = await conn.fetchrow(table_query, schema_name, table_name)
        
        # 获取行数
        try:
            count_query = f'SELECT COUNT(*) FROM "{schema_name}"."{table_name}"'
            row_count = await conn.fetchval(count_query)
        except:
            row_count = None
        
        if table_row:
            return TableInfo(
                table_name=table_row['table_name'],
                table_schema=table_row['table_schema'],
                table_type=table_row['table_type'],
                table_comment=table_row['table_comment'],
                row_count=row_count
            )
        return None
    
    async def get_table_columns(self, table_name: str) -> List[ColumnInfo]:
        """获取表的列信息"""
        conn = await self._get_connection()
        schema_name = self.datasource.schema_name or 'public'
        
        columns_query = """
        SELECT 
            c.column_name,
            c.data_type,
            c.is_nullable,
            c.column_default,
            c.character_maximum_length,
            c.numeric_precision,
            c.numeric_scale,
            pgd.description as column_comment,
            CASE WHEN pk.column_name IS NOT NULL THEN true ELSE false END as is_primary_key,
            CASE WHEN fk.column_name IS NOT NULL THEN true ELSE false END as is_foreign_key,
            fk.foreign_table_name || '.' || fk.foreign_column_name as foreign_key_reference
        FROM information_schema.columns c
        LEFT JOIN pg_description pgd ON pgd.objoid = (
            SELECT c2.oid FROM pg_class c2 
            JOIN pg_namespace n ON n.oid = c2.relnamespace 
            WHERE c2.relname = c.table_name AND n.nspname = c.table_schema
        ) AND pgd.objsubid = c.ordinal_position
        LEFT JOIN (
            SELECT ku.column_name
            FROM information_schema.table_constraints tc
            JOIN information_schema.key_column_usage ku ON tc.constraint_name = ku.constraint_name
            WHERE tc.constraint_type = 'PRIMARY KEY' 
            AND tc.table_schema = $1 AND tc.table_name = $2
        ) pk ON pk.column_name = c.column_name
        LEFT JOIN (
            SELECT 
                ku.column_name,
                ccu.table_name as foreign_table_name,
                ccu.column_name as foreign_column_name
            FROM information_schema.table_constraints tc
            JOIN information_schema.key_column_usage ku ON tc.constraint_name = ku.constraint_name
            JOIN information_schema.constraint_column_usage ccu ON tc.constraint_name = ccu.constraint_name
            WHERE tc.constraint_type = 'FOREIGN KEY'
            AND tc.table_schema = $1 AND tc.table_name = $2
        ) fk ON fk.column_name = c.column_name
        WHERE c.table_schema = $1 AND c.table_name = $2
        ORDER BY c.ordinal_position
        """
        
        rows = await conn.fetch(columns_query, schema_name, table_name)
        
        columns = []
        for row in rows:
            column_info = ColumnInfo(
                column_name=row['column_name'],
                data_type=row['data_type'],
                is_nullable=row['is_nullable'] == 'YES',
                column_default=row['column_default'],
                character_maximum_length=row['character_maximum_length'],
                numeric_precision=row['numeric_precision'],
                numeric_scale=row['numeric_scale'],
                column_comment=row['column_comment'],
                is_primary_key=row['is_primary_key'],
                is_foreign_key=row['is_foreign_key'],
                foreign_key_reference=row['foreign_key_reference']
            )
            columns.append(column_info)
        
        return columns
    
    async def get_table_indexes(self, table_name: str) -> List[IndexInfo]:
        """获取表的索引信息"""
        conn = await self._get_connection()
        schema_name = self.datasource.schema_name or 'public'
        
        indexes_query = """
        SELECT 
            i.relname as index_name,
            array_agg(a.attname ORDER BY a.attnum) as column_names,
            ix.indisunique as is_unique,
            ix.indisprimary as is_primary,
            am.amname as index_type
        FROM pg_class t
        JOIN pg_namespace n ON n.oid = t.relnamespace
        JOIN pg_index ix ON t.oid = ix.indrelid
        JOIN pg_class i ON i.oid = ix.indexrelid
        JOIN pg_am am ON i.relam = am.oid
        JOIN pg_attribute a ON a.attrelid = t.oid AND a.attnum = ANY(ix.indkey)
        WHERE n.nspname = $1 AND t.relname = $2
        GROUP BY i.relname, ix.indisunique, ix.indisprimary, am.amname
        ORDER BY i.relname
        """
        
        rows = await conn.fetch(indexes_query, schema_name, table_name)
        
        indexes = []
        for row in rows:
            index_info = IndexInfo(
                index_name=row['index_name'],
                column_names=list(row['column_names']),
                is_unique=row['is_unique'],
                is_primary=row['is_primary'],
                index_type=row['index_type']
            )
            indexes.append(index_info)
        
        return indexes