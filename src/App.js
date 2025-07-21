import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { Layout, Menu, Typography } from 'antd';
import { DatabaseOutlined, TableOutlined, SettingOutlined } from '@ant-design/icons';
import DataSourceList from './pages/DataSourceList';
import DataSourceDetail from './pages/DataSourceDetail';
import TableDetail from './pages/TableDetail';
import './App.css';

const { Header, Content, Sider } = Layout;
const { Title } = Typography;

function App() {
  return (
    <div className="app-container">
      <Layout style={{ minHeight: '100vh' }}>
        <Header style={{ padding: '0 24px', background: '#fff', borderBottom: '1px solid #f0f0f0' }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <DatabaseOutlined style={{ fontSize: '24px', color: '#1890ff', marginRight: '12px' }} />
            <Title level={3} style={{ margin: 0, color: '#1890ff' }}>
              数据源管理工具
            </Title>
          </div>
        </Header>
        
        <Layout>
          <Sider width={250} style={{ background: '#fff', borderRight: '1px solid #f0f0f0' }}>
            <Menu
              mode="inline"
              defaultSelectedKeys={['datasources']}
              style={{ height: '100%', borderRight: 0 }}
              items={[
                {
                  key: 'datasources',
                  icon: <DatabaseOutlined />,
                  label: '数据源列表',
                },
                {
                  key: 'tables',
                  icon: <TableOutlined />,
                  label: '表管理',
                },
                {
                  key: 'settings',
                  icon: <SettingOutlined />,
                  label: '设置',
                }
              ]}
            />
          </Sider>
          
          <Content className="main-content">
            <Routes>
              <Route path="/" element={<DataSourceList />} />
              <Route path="/datasources" element={<DataSourceList />} />
              <Route path="/datasources/:id" element={<DataSourceDetail />} />
              <Route path="/datasources/:id/tables/:tableName" element={<TableDetail />} />
            </Routes>
          </Content>
        </Layout>
      </Layout>
    </div>
  );
}

export default App;