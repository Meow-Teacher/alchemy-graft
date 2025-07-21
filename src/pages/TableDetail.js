import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Card, Table, Button, Space, Typography, message, Tag, 
  Descriptions, Breadcrumb, Tabs, Tooltip, Spin, Row, Col
} from 'antd';
import {
  ArrowLeftOutlined, TableOutlined, DatabaseOutlined,
  KeyOutlined, IndexOutlined, InfoCircleOutlined
} from '@ant-design/icons';
import { datasourceAPI } from '../services/api';

const { Title, Text } = Typography;
const { TabPane } = Tabs;

const TableDetail = () => {
  const { id, tableName } = useParams();
  const navigate = useNavigate();
  const [datasource, setDatasource] = useState(null);
  const [tableSchema, setTableSchema] = useState(null);
  const [loading, setLoading] = useState(false);

  // 获取数据源信息
  const fetchDatasource = async () => {
    try {
      const response = await datasourceAPI.getById(id);
      setDatasource(response.data);
    } catch (error) {
      message.error('获取数据源信息失败: ' + error.message);
    }
  };

  // 获取表结构信息
  const fetchTableSchema = async () => {
    setLoading(true);
    try {
      const response = await datasourceAPI.getTableSchema(id, tableName);
      setTableSchema(response.data);
    } catch (error) {
      message.error('获取表结构失败: ' + error.message);
      navigate(`/datasources/${id}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDatasource();
    fetchTableSchema();
  }, [id, tableName]);

  // 列信息表格配置
  const columnColumns = [
    {
      title: '列名',
      dataIndex: 'column_name',
      key: 'column_name',
      render: (text, record) => (
        <Space>
          <Text strong>{text}</Text>
          {record.is_primary_key && (
            <Tooltip title="主键">
              <KeyOutlined style={{ color: '#fa8c16' }} />
            </Tooltip>
          )}
          {record.is_foreign_key && (
            <Tooltip title="外键">
              <DatabaseOutlined style={{ color: '#52c41a' }} />
            </Tooltip>
          )}
        </Space>
      ),
    },
    {
      title: '数据类型',
      dataIndex: 'data_type',
      key: 'data_type',
      render: (type, record) => {
        let typeStr = type.toUpperCase();
        if (record.character_maximum_length) {
          typeStr += `(${record.character_maximum_length})`;
        } else if (record.numeric_precision && record.numeric_scale !== null) {
          typeStr += `(${record.numeric_precision},${record.numeric_scale})`;
        } else if (record.numeric_precision) {
          typeStr += `(${record.numeric_precision})`;
        }
        return <span className="column-type">{typeStr}</span>;
      },
    },
    {
      title: '可空',
      dataIndex: 'is_nullable',
      key: 'is_nullable',
      render: (nullable) => (
        <Tag color={nullable ? 'default' : 'error'}>
          {nullable ? 'YES' : 'NO'}
        </Tag>
      ),
    },
    {
      title: '默认值',
      dataIndex: 'column_default',
      key: 'column_default',
      render: (value) => value || '-',
    },
    {
      title: '注释',
      dataIndex: 'column_comment',
      key: 'column_comment',
      render: (comment) => comment || '-',
    },
    {
      title: '外键引用',
      dataIndex: 'foreign_key_reference',
      key: 'foreign_key_reference',
      render: (ref) => ref ? <Text code>{ref}</Text> : '-',
    },
  ];

  // 索引信息表格配置
  const indexColumns = [
    {
      title: '索引名称',
      dataIndex: 'index_name',
      key: 'index_name',
      render: (text, record) => (
        <Space>
          <Text strong>{text}</Text>
          {record.is_primary && (
            <Tag color="gold">主键</Tag>
          )}
          {record.is_unique && !record.is_primary && (
            <Tag color="green">唯一</Tag>
          )}
        </Space>
      ),
    },
    {
      title: '索引列',
      dataIndex: 'column_names',
      key: 'column_names',
      render: (columns) => (
        <Space wrap>
          {columns.map(col => (
            <Tag key={col}>{col}</Tag>
          ))}
        </Space>
      ),
    },
    {
      title: '索引类型',
      dataIndex: 'index_type',
      key: 'index_type',
      render: (type) => type || '-',
    },
  ];

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!datasource || !tableSchema) {
    return null;
  }

  const { table_info, columns, indexes } = tableSchema;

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
          <Breadcrumb.Item>
            <Button
              type="link"
              onClick={() => navigate(`/datasources/${id}`)}
              style={{ padding: 0 }}
            >
              {datasource.name}
            </Button>
          </Breadcrumb.Item>
          <Breadcrumb.Item>{tableName}</Breadcrumb.Item>
        </Breadcrumb>

        <Title level={2} style={{ margin: 0 }}>
          <TableOutlined style={{ marginRight: '12px', color: '#1890ff' }} />
          {tableName}
        </Title>
        <p style={{ margin: '8px 0 0 0', color: '#666' }}>
          {table_info.table_comment || '暂无表注释'}
        </p>
      </div>

      <Row gutter={[24, 24]}>
        <Col span={24}>
          <Card className="content-card">
            <Descriptions title="表信息" column={4}>
              <Descriptions.Item label="表名">
                {table_info.table_name}
              </Descriptions.Item>
              <Descriptions.Item label="Schema">
                {table_info.table_schema || '-'}
              </Descriptions.Item>
              <Descriptions.Item label="表类型">
                <Tag color="blue">{table_info.table_type}</Tag>
              </Descriptions.Item>
              <Descriptions.Item label="行数">
                {table_info.row_count !== null ? table_info.row_count.toLocaleString() : '-'}
              </Descriptions.Item>
              <Descriptions.Item label="创建时间" span={2}>
                {table_info.created_at ? new Date(table_info.created_at).toLocaleString() : '-'}
              </Descriptions.Item>
              <Descriptions.Item label="列数" span={2}>
                {columns.length} 列
              </Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>

        <Col span={24}>
          <Card className="content-card">
            <Tabs defaultActiveKey="columns">
              <TabPane
                tab={
                  <Space>
                    <DatabaseOutlined />
                    <span>列信息</span>
                    <Tag>{columns.length}</Tag>
                  </Space>
                }
                key="columns"
              >
                <Table
                  columns={columnColumns}
                  dataSource={columns}
                  rowKey="column_name"
                  pagination={false}
                  size="middle"
                  scroll={{ x: 1000 }}
                />
              </TabPane>

              <TabPane
                tab={
                  <Space>
                    <IndexOutlined />
                    <span>索引信息</span>
                    <Tag>{indexes.length}</Tag>
                  </Space>
                }
                key="indexes"
              >
                <Table
                  columns={indexColumns}
                  dataSource={indexes}
                  rowKey="index_name"
                  pagination={false}
                  size="middle"
                />
              </TabPane>

              <TabPane
                tab={
                  <Space>
                    <InfoCircleOutlined />
                    <span>约束信息</span>
                  </Space>
                }
                key="constraints"
              >
                <div style={{ padding: '20px', textAlign: 'center', color: '#666' }}>
                  约束信息功能开发中...
                </div>
              </TabPane>
            </Tabs>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default TableDetail;