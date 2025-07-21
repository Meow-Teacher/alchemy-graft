from models.datasource import DataSourceCreate, DatabaseType
from database.base_connector import BaseDatabaseConnector
from database.mysql_connector import MySQLConnector
from database.postgresql_connector import PostgreSQLConnector

class DatabaseConnectorFactory:
    """数据库连接器工厂"""
    
    @staticmethod
    def create_connector(datasource: DataSourceCreate) -> BaseDatabaseConnector:
        """根据数据库类型创建相应的连接器"""
        
        if datasource.database_type == DatabaseType.MYSQL:
            return MySQLConnector(datasource)
        elif datasource.database_type == DatabaseType.POSTGRESQL:
            return PostgreSQLConnector(datasource)
        elif datasource.database_type == DatabaseType.ORACLE:
            # TODO: 实现Oracle连接器
            raise NotImplementedError("Oracle连接器尚未实现")
        elif datasource.database_type == DatabaseType.SQLSERVER:
            # TODO: 实现SQL Server连接器
            raise NotImplementedError("SQL Server连接器尚未实现")
        elif datasource.database_type == DatabaseType.SQLITE:
            # TODO: 实现SQLite连接器
            raise NotImplementedError("SQLite连接器尚未实现")
        else:
            raise ValueError(f"不支持的数据库类型: {datasource.database_type}")
    
    @staticmethod
    def get_supported_databases():
        """获取支持的数据库类型列表"""
        return [
            {"value": DatabaseType.MYSQL, "label": "MySQL", "icon": "mysql"},
            {"value": DatabaseType.POSTGRESQL, "label": "PostgreSQL", "icon": "postgresql"},
            {"value": DatabaseType.ORACLE, "label": "Oracle", "icon": "oracle", "disabled": True},
            {"value": DatabaseType.SQLSERVER, "label": "SQL Server", "icon": "sqlserver", "disabled": True},
            {"value": DatabaseType.SQLITE, "label": "SQLite", "icon": "sqlite", "disabled": True},
        ]