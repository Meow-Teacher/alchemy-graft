import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Card, Table, Button, Space, Typography, message, Tag, 
  Descriptions, Breadcrumb, Input, Tooltip, Spin
} from 'antd';
import {
  ArrowLeftOutlined, DatabaseOutlined, TableOutlined, 
  SearchOutlined, EyeOutlined, ReloadOutlined
} from '@ant-design/icons';
import { datasourceAPI, DATABASE_TYPES } from '../services/api';

const { Title } = Typography;
const { Search } = Input;

const DataSourceDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [datasource, setDatasource] = useState(null);
  const [tables, setTables] = useState([]);
  const [filteredTables, setFilteredTables] = useState([]);
  const [loading, setLoading] = useState(false);
  const [tablesLoading, setTablesLoading] = useState(false);
  const [searchText, setSearchText] = useState('');

  // 获取数据源详情
  const fetchDatasource = async () => {
    setLoading(true);
    try {
      const response = await datasourceAPI.getById(id);
      setDatasource(response.data);
    } catch (error) {
      message.error('获取数据源详情失败: ' + error.message);
      navigate('/datasources');
    } finally {
      setLoading(false);
    }
  };

  // 获取表列表
  const fetchTables = async () => {
    setTablesLoading(true);
    try {
      const response = await datasourceAPI.getTables(id);
      setTables(response.data);
      setFilteredTables(response.data);
    } catch (error) {
      message.error('获取表列表失败: ' + error.message);
    } finally {
      setTablesLoading(false);
    }
  };

  useEffect(() => {
    fetchDatasource();
    fetchTables();
  }, [id]);

  // 搜索表
  const handleSearch = (value) => {
    setSearchText(value);
    if (!value) {
      setFilteredTables(tables);
    } else {
      const filtered = tables.filter(table =>
        table.table_name.toLowerCase().includes(value.toLowerCase()) ||
        (table.table_comment && table.table_comment.toLowerCase().includes(value.toLowerCase()))
      );
      setFilteredTables(filtered);
    }
  };

  // 获取数据库类型信息
  const getDatabaseTypeInfo = (type) => {
    return DATABASE_TYPES.find(db => db.value === type) || { label: type, icon: '📄' };
  };

  // 表格列定义
  const columns = [
    {
      title: '表名',
      dataIndex: 'table_name',
      key: 'table_name',
      render: (text, record) => (
        <Button
          type="link"
          icon={<TableOutlined />}
          onClick={() => navigate(`/datasources/${id}/tables/${text}`)}
          style={{ padding: 0, fontWeight: 500 }}
        >
          {text}
        </Button>
      ),
    },
    {
      title: 'Schema',
      dataIndex: 'table_schema',
      key: 'table_schema',
      render: (text) => text ? <Tag>{text}</Tag> : '-',
    },
    {
      title: '表类型',
      dataIndex: 'table_type',
      key: 'table_type',
      render: (type) => (
        <Tag color={type === 'BASE TABLE' ? 'blue' : 'default'}>
          {type}
        </Tag>
      ),
    },
    {
      title: '注释',
      dataIndex: 'table_comment',
      key: 'table_comment',
      render: (comment) => comment || '-',
    },
    {
      title: '行数',
      dataIndex: 'row_count',
      key: 'row_count',
      render: (count) => count !== null ? count.toLocaleString() : '-',
      sorter: (a, b) => (a.row_count || 0) - (b.row_count || 0),
    },
    {
      title: '创建时间',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (date) => date ? new Date(date).toLocaleString() : '-',
    },
    {
      title: '操作',
      key: 'actions',
      render: (_, record) => (
        <Tooltip title="查看表结构">
          <Button
            type="text"
            icon={<EyeOutlined />}
            onClick={() => navigate(`/datasources/${id}/tables/${record.table_name}`)}
          />
        </Tooltip>
      ),
    },
  ];

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!datasource) {
    return null;
  }

  const dbInfo = getDatabaseTypeInfo(datasource.database_type);

  return (
    <div>
      <div className="page-header">
        <Breadcrumb style={{ marginBottom: 16 }}>
          <Breadcrumb.Item>
            <Button
              type="link"
              icon={<ArrowLeftOutlined />}
              onClick={() => navigate('/datasources')}
              style={{ padding: 0 }}
            >
              数据源列表
            </Button>
          </Breadcrumb.Item>
          <Breadcrumb.Item>{datasource.name}</Breadcrumb.Item>
        </Breadcrumb>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <Title level={2} style={{ margin: 0 }}>
              <span style={{ fontSize: '24px', marginRight: '12px' }}>
                {dbInfo.icon}
              </span>
              {datasource.name}
            </Title>
            <p style={{ margin: '8px 0 0 0', color: '#666' }}>
              {datasource.description || '暂无描述'}
            </p>
          </div>
          <Button
            icon={<ReloadOutlined />}
            onClick={fetchTables}
            loading={tablesLoading}
          >
            刷新表列表
          </Button>
        </div>
      </div>

      <Card className="content-card" style={{ marginBottom: 24 }}>
        <Descriptions title="连接信息" column={3}>
          <Descriptions.Item label="数据库类型">
            <Tag color="blue">{dbInfo.label}</Tag>
          </Descriptions.Item>
          <Descriptions.Item label="主机地址">
            {datasource.host}:{datasource.port}
          </Descriptions.Item>
          <Descriptions.Item label="数据库名称">
            {datasource.database}
          </Descriptions.Item>
          <Descriptions.Item label="Schema">
            {datasource.schema_name || '默认'}
          </Descriptions.Item>
          <Descriptions.Item label="用户名">
            {datasource.username}
          </Descriptions.Item>
          <Descriptions.Item label="状态">
            <Tag color={datasource.is_active ? 'success' : 'default'}>
              {datasource.is_active ? '激活' : '禁用'}
            </Tag>
          </Descriptions.Item>
          <Descriptions.Item label="创建时间" span={3}>
            {new Date(datasource.created_at).toLocaleString()}
          </Descriptions.Item>
        </Descriptions>
      </Card>

      <Card
        className="content-card"
        title={
          <Space>
            <TableOutlined />
            <span>数据表列表</span>
            <Tag>{filteredTables.length}</Tag>
          </Space>
        }
        extra={
          <Search
            placeholder="搜索表名或注释"
            allowClear
            style={{ width: 300 }}
            onSearch={handleSearch}
            onChange={(e) => handleSearch(e.target.value)}
          />
        }
      >
        <Table
          columns={columns}
          dataSource={filteredTables}
          rowKey="table_name"
          loading={tablesLoading}
          pagination={{
            pageSize: 15,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 个表`,
          }}
          size="middle"
        />
      </Card>
    </div>
  );
};

export default DataSourceDetail;