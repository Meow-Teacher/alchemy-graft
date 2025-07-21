import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

// 创建axios实例
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 请求拦截器
api.interceptors.request.use(
  (config) => {
    console.log('API Request:', config.method?.toUpperCase(), config.url);
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 响应拦截器
api.interceptors.response.use(
  (response) => {
    console.log('API Response:', response.status, response.config.url);
    return response;
  },
  (error) => {
    console.error('API Error:', error.response?.status, error.config?.url, error.message);
    return Promise.reject(error);
  }
);

// 数据源相关API
export const datasourceAPI = {
  // 获取所有数据源
  getAll: () => api.get('/api/datasources'),
  
  // 获取单个数据源
  getById: (id) => api.get(`/api/datasources/${id}`),
  
  // 创建数据源
  create: (data) => api.post('/api/datasources', data),
  
  // 删除数据源
  delete: (id) => api.delete(`/api/datasources/${id}`),
  
  // 测试连接
  testConnection: (data) => api.post('/api/datasources/test', data),
  
  // 获取数据源的表列表
  getTables: (id) => api.get(`/api/datasources/${id}/tables`),
  
  // 获取表的列信息
  getTableColumns: (datasourceId, tableName) => 
    api.get(`/api/datasources/${datasourceId}/tables/${tableName}/columns`),
  
  // 获取表的完整schema
  getTableSchema: (datasourceId, tableName) => 
    api.get(`/api/datasources/${datasourceId}/tables/${tableName}/schema`),
};

// 数据库类型配置
export const DATABASE_TYPES = [
  {
    value: 'mysql',
    label: 'MySQL',
    icon: '🐬',
    defaultPort: 3306,
  },
  {
    value: 'postgresql',
    label: 'PostgreSQL',
    icon: '🐘',
    defaultPort: 5432,
  },
  {
    value: 'oracle',
    label: 'Oracle',
    icon: '🔶',
    defaultPort: 1521,
    disabled: true,
  },
  {
    value: 'sqlserver',
    label: 'SQL Server',
    icon: '🟦',
    defaultPort: 1433,
    disabled: true,
  },
  {
    value: 'sqlite',
    label: 'SQLite',
    icon: '📋',
    defaultPort: null,
    disabled: true,
  },
];

export default api;