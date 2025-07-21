import React, { useState, useEffect } from 'react';
import {
  Form, Input, Select, InputNumber, Button, Space, message, 
  Card, Row, Col, Divider, Switch
} from 'antd';
import { TestConnection } from '@ant-design/icons';
import { datasourceAPI, DATABASE_TYPES } from '../services/api';

const { Option } = Select;
const { TextArea } = Input;

const DataSourceForm = ({ datasource, onSuccess, onCancel }) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [testing, setTesting] = useState(false);
  const [selectedDbType, setSelectedDbType] = useState('mysql');

  useEffect(() => {
    if (datasource) {
      form.setFieldsValue(datasource);
      setSelectedDbType(datasource.database_type);
    } else {
      // 设置默认值
      form.setFieldsValue({
        port: DATABASE_TYPES[0].defaultPort,
        database_type: DATABASE_TYPES[0].value,
        is_active: true
      });
    }
  }, [datasource, form]);

  // 数据库类型改变时更新端口
  const handleDatabaseTypeChange = (value) => {
    setSelectedDbType(value);
    const dbInfo = DATABASE_TYPES.find(db => db.value === value);
    if (dbInfo && dbInfo.defaultPort) {
      form.setFieldValue('port', dbInfo.defaultPort);
    }
  };

  // 测试连接
  const testConnection = async () => {
    try {
      const values = await form.validateFields();
      setTesting(true);
      
      const response = await datasourceAPI.testConnection(values);
      if (response.data.connected) {
        message.success('连接测试成功！');
      } else {
        message.error('连接测试失败: ' + (response.data.error || '未知错误'));
      }
    } catch (error) {
      if (error.errorFields) {
        message.warning('请先填写完整的连接信息');
      } else {
        message.error('连接测试失败: ' + error.message);
      }
    } finally {
      setTesting(false);
    }
  };

  // 提交表单
  const handleSubmit = async (values) => {
    setLoading(true);
    try {
      if (datasource) {
        // TODO: 实现更新功能
        message.info('编辑功能尚未实现');
      } else {
        await datasourceAPI.create(values);
        message.success('数据源创建成功！');
        onSuccess();
      }
    } catch (error) {
      message.error('操作失败: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={handleSubmit}
      autoComplete="off"
    >
      <Card title="基本信息" size="small" style={{ marginBottom: 16 }}>
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="name"
              label="数据源名称"
              rules={[{ required: true, message: '请输入数据源名称' }]}
            >
              <Input placeholder="请输入数据源名称" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="database_type"
              label="数据库类型"
              rules={[{ required: true, message: '请选择数据库类型' }]}
            >
              <Select
                placeholder="请选择数据库类型"
                onChange={handleDatabaseTypeChange}
              >
                {DATABASE_TYPES.map(db => (
                  <Option 
                    key={db.value} 
                    value={db.value} 
                    disabled={db.disabled}
                  >
                    <Space>
                      <span>{db.icon}</span>
                      <span>{db.label}</span>
                      {db.disabled && <span style={{ color: '#ccc' }}>(暂未支持)</span>}
                    </Space>
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
        </Row>

        <Form.Item
          name="description"
          label="描述"
        >
          <TextArea rows={2} placeholder="请输入数据源描述（可选）" />
        </Form.Item>
      </Card>

      <Card title="连接配置" size="small" style={{ marginBottom: 16 }}>
        <Row gutter={16}>
          <Col span={16}>
            <Form.Item
              name="host"
              label="主机地址"
              rules={[{ required: true, message: '请输入主机地址' }]}
            >
              <Input placeholder="例如: localhost, 192.168.1.100" />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item
              name="port"
              label="端口"
              rules={[{ required: true, message: '请输入端口号' }]}
            >
              <InputNumber
                min={1}
                max={65535}
                style={{ width: '100%' }}
                placeholder="端口号"
              />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="database"
              label="数据库名称"
              rules={[{ required: true, message: '请输入数据库名称' }]}
            >
              <Input placeholder="请输入数据库名称" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="schema_name"
              label="Schema名称"
              extra={selectedDbType === 'postgresql' ? '留空则使用public' : '可选，某些数据库需要'}
            >
              <Input placeholder="请输入Schema名称（可选）" />
            </Form.Item>
          </Col>
        </Row>
      </Card>

      <Card title="认证信息" size="small" style={{ marginBottom: 24 }}>
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="username"
              label="用户名"
              rules={[{ required: true, message: '请输入用户名' }]}
            >
              <Input placeholder="请输入数据库用户名" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="password"
              label="密码"
              rules={[{ required: true, message: '请输入密码' }]}
            >
              <Input.Password placeholder="请输入数据库密码" />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item name="is_active" label="状态" valuePropName="checked">
          <Switch checkedChildren="激活" unCheckedChildren="禁用" />
        </Form.Item>
      </Card>

      <div style={{ textAlign: 'right' }}>
        <Space>
          <Button onClick={onCancel}>
            取消
          </Button>
          <Button
            icon={<TestConnection />}
            loading={testing}
            onClick={testConnection}
          >
            测试连接
          </Button>
          <Button
            type="primary"
            htmlType="submit"
            loading={loading}
          >
            {datasource ? '更新' : '创建'}
          </Button>
        </Space>
      </div>
    </Form>
  );
};

export default DataSourceForm;