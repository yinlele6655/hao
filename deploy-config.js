// 部署配置文件
const config = {
  // API基础URL配置
  apiBaseUrl: process.env.API_BASE_URL || '/api',
  
  // 是否使用本地开发模式
  isDevMode: process.env.NODE_ENV !== 'production',
  
  // 获取完整API URL的方法
  getApiUrl(endpoint) {
    // 在生产环境中，会通过ngrok映射，使用相对路径
    // 在开发环境中，使用localhost:3000
    if (this.isDevMode) {
      return `http://localhost:3000/api/${endpoint}`;
    }
    return `${this.apiBaseUrl}/${endpoint}`;
  }
};

// 如果在浏览器环境中，暴露到window对象
if (typeof window !== 'undefined') {
  window.AppConfig = config;
}

// 如果在Node.js环境中，导出模块
if (typeof module !== 'undefined' && module.exports) {
  module.exports = config;
}