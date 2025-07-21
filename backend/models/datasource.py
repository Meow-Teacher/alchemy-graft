from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from enum import Enum
import uuid
from datetime import datetime

class DatabaseType(str, Enum):
    MYSQL = "mysql"
    POSTGRESQL = "postgresql"
    ORACLE = "oracle"
    SQLSERVER = "sqlserver"
    SQLITE = "sqlite"

class DataSourceCreate(BaseModel):
    name: str = Field(..., description="数据源名称")
    database_type: DatabaseType = Field(..., description="数据库类型")
    host: str = Field(..., description="主机地址")
    port: int = Field(..., description="端口号")
    database: str = Field(..., description="数据库名称")
    username: str = Field(..., description="用户名")
    password: str = Field(..., description="密码")
    schema_name: Optional[str] = Field(None, description="Schema名称(可选)")
    description: Optional[str] = Field(None, description="描述")

class DataSource(DataSourceCreate):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()), description="数据源ID")
    created_at: datetime = Field(default_factory=datetime.now, description="创建时间")
    updated_at: datetime = Field(default_factory=datetime.now, description="更新时间")
    is_active: bool = Field(default=True, description="是否激活")
    
    class Config:
        from_attributes = True

class TableInfo(BaseModel):
    table_name: str = Field(..., description="表名")
    table_schema: Optional[str] = Field(None, description="Schema名称")
    table_type: Optional[str] = Field(None, description="表类型")
    table_comment: Optional[str] = Field(None, description="表注释")
    row_count: Optional[int] = Field(None, description="行数")
    created_at: Optional[datetime] = Field(None, description="创建时间")

class ColumnInfo(BaseModel):
    column_name: str = Field(..., description="列名")
    data_type: str = Field(..., description="数据类型")
    is_nullable: bool = Field(..., description="是否可为空")
    column_default: Optional[str] = Field(None, description="默认值")
    character_maximum_length: Optional[int] = Field(None, description="最大长度")
    numeric_precision: Optional[int] = Field(None, description="数值精度")
    numeric_scale: Optional[int] = Field(None, description="数值标度")
    column_comment: Optional[str] = Field(None, description="列注释")
    is_primary_key: bool = Field(default=False, description="是否主键")
    is_foreign_key: bool = Field(default=False, description="是否外键")
    foreign_key_reference: Optional[str] = Field(None, description="外键引用")

class IndexInfo(BaseModel):
    index_name: str = Field(..., description="索引名称")
    column_names: List[str] = Field(..., description="索引列")
    is_unique: bool = Field(..., description="是否唯一索引")
    is_primary: bool = Field(..., description="是否主键索引")
    index_type: Optional[str] = Field(None, description="索引类型")

class TableSchema(BaseModel):
    table_info: TableInfo
    columns: List[ColumnInfo]
    indexes: List[IndexInfo]
    foreign_keys: List[Dict[str, Any]] = Field(default_factory=list, description="外键信息")
    constraints: List[Dict[str, Any]] = Field(default_factory=list, description="约束信息")