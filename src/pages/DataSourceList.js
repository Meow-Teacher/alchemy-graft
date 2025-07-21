import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Card, Table, Button, Space, Typography, message, Modal, 
  Popconfirm, Tag, Tooltip, Spin
} from 'antd';
import {
  PlusOutlined, EditOutlined, DeleteOutlined, DatabaseOutlined,
  EyeOutlined, CheckCircleOutlined, CloseCircleOutlined
} from '@ant-design/icons';
import { datasourceAPI, DATABASE_TYPES } from '../services/api';
import DataSourceForm from '../components/DataSourceForm';

const { Title } = Typography;

const DataSourceList = () => {
  const navigate = useNavigate();
  const [datasources, setDatasources] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedDatasource, setSelectedDatasource] = useState(null);
  const [testingConnections, setTestingConnections] = useState({});

  // 获取数据源列表
  const fetchDatasources = async () => {
    setLoading(true);
    try {
      const response = await datasourceAPI.getAll();
      setDatasources(response.data);
    } catch (error) {
      message.error('获取数据源列表失败: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDatasources();
  }, []);

  // 删除数据源
  const handleDelete = async (id) => {
    try {
      await datasourceAPI.delete(id);
      message.success('数据源删除成功');
      fetchDatasources();
    } catch (error) {
      message.error('删除失败: ' + error.message);
    }
  };

  // 测试连接
  const testConnection = async (datasource) => {
    setTestingConnections(prev => ({ ...prev, [datasource.id]: true }));
    try {
      const response = await datasourceAPI.testConnection({
        name: datasource.name,
        database_type: datasource.database_type,
        host: datasource.host,
        port: datasource.port,
        database: datasource.database,
        username: datasource.username,
        password: datasource.password,
        schema_name: datasource.schema_name
      });
      if (response.data.connected) {
        message.success('连接测试成功');
      } else {
        message.error('连接测试失败: ' + (response.data.error || '未知错误'));
      }
    } catch (error) {
      message.error('连接测试失败: ' + error.message);
    } finally {
      setTestingConnections(prev => ({ ...prev, [datasource.id]: false }));
    }
  };

  // 打开表单模态框
  const openModal = (datasource = null) => {
    setSelectedDatasource(datasource);
    setModalVisible(true);
  };

  // 关闭表单模态框
  const closeModal = () => {
    setModalVisible(false);
    setSelectedDatasource(null);
  };

  // 表单提交成功
  const handleFormSuccess = () => {
    closeModal();
    fetchDatasources();
  };

  // 获取数据库类型信息
  const getDatabaseTypeInfo = (type) => {
    return DATABASE_TYPES.find(db => db.value === type) || { label: type, icon: '📄' };
  };

  // 表格列定义
  const columns = [
    {
      title: '数据源名称',
      dataIndex: 'name',
      key: 'name',
      render: (text, record) => (
        <Space>
          <span style={{ fontSize: '18px' }}>
            {getDatabaseTypeInfo(record.database_type).icon}
          </span>
          <span style={{ fontWeight: 500 }}>{text}</span>
        </Space>
      ),
    },
    {
      title: '数据库类型',
      dataIndex: 'database_type',
      key: 'database_type',
      render: (type) => {
        const dbInfo = getDatabaseTypeInfo(type);
        return <Tag color="blue">{dbInfo.label}</Tag>;
      },
    },
    {
      title: '连接信息',
      key: 'connection',
      render: (_, record) => (
        <div>
          <div>{record.host}:{record.port}</div>
          <div style={{ color: '#666', fontSize: '12px' }}>{record.database}</div>
        </div>
      ),
    },
    {
      title: '用户名',
      dataIndex: 'username',
      key: 'username',
    },
    {
      title: '状态',
      key: 'status',
      render: (_, record) => (
        <Space>
          <Tag color={record.is_active ? 'success' : 'default'}>
            {record.is_active ? '激活' : '禁用'}
          </Tag>
          <Button
            size="small"
            loading={testingConnections[record.id]}
            onClick={() => testConnection(record)}
          >
            测试连接
          </Button>
        </Space>
      ),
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
        <Space>
          <Tooltip title="查看详情">
            <Button
              type="text"
              icon={<EyeOutlined />}
              onClick={() => navigate(`/datasources/${record.id}`)}
            />
          </Tooltip>
          <Tooltip title="编辑">
            <Button
              type="text"
              icon={<EditOutlined />}
              onClick={() => openModal(record)}
            />
          </Tooltip>
          <Popconfirm
            title="确定要删除这个数据源吗？"
            description="删除后无法恢复，请谨慎操作。"
            onConfirm={() => handleDelete(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Tooltip title="删除">
              <Button type="text" danger icon={<DeleteOutlined />} />
            </Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div className="page-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <Title level={2} style={{ margin: 0 }}>
              <DatabaseOutlined style={{ marginRight: '12px', color: '#1890ff' }} />
              数据源管理
            </Title>
            <p style={{ margin: '8px 0 0 0', color: '#666' }}>
              管理和配置各种关系型数据库连接
            </p>
          </div>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            size="large"
            onClick={() => openModal()}
          >
            添加数据源
          </Button>
        </div>
      </div>

      <Card className="content-card">
        <Table
          columns={columns}
          dataSource={datasources}
          rowKey="id"
          loading={loading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 个数据源`,
          }}
        />
      </Card>

      <Modal
        title={selectedDatasource ? '编辑数据源' : '添加数据源'}
        open={modalVisible}
        onCancel={closeModal}
        footer={null}
        width={600}
        destroyOnClose
      >
        <DataSourceForm
          datasource={selectedDatasource}
          onSuccess={handleFormSuccess}
          onCancel={closeModal}
        />
      </Modal>
    </div>
  );
};

export default DataSourceList;