#!/usr/bin/env python3
"""
后端API测试脚本
用于测试数据源管理工具的后端API功能
"""

import asyncio
import sys
import os

# 添加backend目录到Python路径
sys.path.append(os.path.join(os.path.dirname(__file__), 'backend'))

from models.datasource import DataSourceCreate, DatabaseType
from services.datasource_service import DataSourceService

async def test_datasource_service():
    """测试数据源服务"""
    print("🧪 开始测试数据源服务...")
    
    service = DataSourceService()
    
    # 测试创建数据源
    print("\n1. 测试创建数据源...")
    test_datasource = DataSourceCreate(
        name="测试MySQL数据源",
        database_type=DatabaseType.MYSQL,
        host="localhost",
        port=3306,
        database="test",
        username="test",
        password="test123",
        description="这是一个测试数据源"
    )
    
    try:
        created = await service.create_datasource(test_datasource)
        print(f"✅ 数据源创建成功: {created.name} (ID: {created.id})")
        
        # 测试获取所有数据源
        print("\n2. 测试获取数据源列表...")
        all_datasources = await service.get_all_datasources()
        print(f"✅ 获取到 {len(all_datasources)} 个数据源")
        
        # 测试获取单个数据源
        print("\n3. 测试获取单个数据源...")
        single_datasource = await service.get_datasource(created.id)
        if single_datasource:
            print(f"✅ 成功获取数据源: {single_datasource.name}")
        else:
            print("❌ 获取数据源失败")
        
        # 测试连接测试（注意：这个会失败，因为没有真实的数据库）
        print("\n4. 测试连接测试...")
        try:
            is_connected = await service.test_connection(test_datasource)
            if is_connected:
                print("✅ 连接测试成功")
            else:
                print("⚠️  连接测试失败（预期结果，因为没有真实数据库）")
        except Exception as e:
            print(f"⚠️  连接测试异常（预期结果）: {e}")
        
        # 测试删除数据源
        print("\n5. 测试删除数据源...")
        deleted = await service.delete_datasource(created.id)
        if deleted:
            print("✅ 数据源删除成功")
        else:
            print("❌ 数据源删除失败")
            
    except Exception as e:
        print(f"❌ 测试过程中出现错误: {e}")

def test_database_connectors():
    """测试数据库连接器工厂"""
    print("\n🔧 测试数据库连接器工厂...")
    
    from database.connectors import DatabaseConnectorFactory
    
    # 测试支持的数据库类型
    supported_dbs = DatabaseConnectorFactory.get_supported_databases()
    print(f"✅ 支持的数据库类型: {len(supported_dbs)}")
    for db in supported_dbs:
        status = "❌ 未实现" if db.get('disabled') else "✅ 已实现"
        print(f"  - {db['label']} {db['icon']} {status}")
    
    # 测试创建MySQL连接器
    test_datasource = DataSourceCreate(
        name="测试",
        database_type=DatabaseType.MYSQL,
        host="localhost",
        port=3306,
        database="test",
        username="test",
        password="test"
    )
    
    try:
        connector = DatabaseConnectorFactory.create_connector(test_datasource)
        print(f"✅ MySQL连接器创建成功: {type(connector).__name__}")
    except Exception as e:
        print(f"❌ MySQL连接器创建失败: {e}")
    
    # 测试创建PostgreSQL连接器
    test_datasource.database_type = DatabaseType.POSTGRESQL
    try:
        connector = DatabaseConnectorFactory.create_connector(test_datasource)
        print(f"✅ PostgreSQL连接器创建成功: {type(connector).__name__}")
    except Exception as e:
        print(f"❌ PostgreSQL连接器创建失败: {e}")

async def main():
    """主测试函数"""
    print("=" * 60)
    print("🚀 数据源管理工具后端测试")
    print("=" * 60)
    
    # 测试数据源服务
    await test_datasource_service()
    
    # 测试数据库连接器
    test_database_connectors()
    
    print("\n" + "=" * 60)
    print("✅ 测试完成!")
    print("=" * 60)

if __name__ == "__main__":
    asyncio.run(main())