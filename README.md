# AI学习平台登录系统

这是一个基于Node.js和Express的登录系统，支持用户注册、登录功能，并提供MySQL和文件存储双重支持。

## 部署说明

### 1. GitHub Pages部署

1. **创建GitHub仓库**
   - 在GitHub上创建一个新的仓库
   - 将本地代码推送到该仓库

2. **启用GitHub Pages**
   - 进入仓库设置 → Pages
   - 选择`main`或`master`分支作为发布源
   - 保存设置，等待自动部署完成

3. **配置API连接**
   - GitHub Pages上的前端需要通过ngrok连接到本地后端
   - 按照下方ngrok配置说明操作

### 2. Ngrok配置（映射本地后端）

1. **安装ngrok**
   - 访问 [ngrok官方网站](https://ngrok.com/) 下载并安装ngrok
   - 注册账号并获取认证令牌

2. **连接ngrok账户**
   ```bash
   ngrok authtoken 你的认证令牌
   ```

3. **启动本地服务器**
   ```bash
   npm install
   npm start
   ```

4. **使用ngrok映射本地端口**
   ```bash
   ngrok http 3000
   ```

5. **配置前端API地址**
   - 复制ngrok生成的HTTPS URL（例如：`https://xxxx-xx-xx-xx-xx.ngrok-free.app`）
   - 修改`deploy-config.js`文件中的`apiBaseUrl`为该URL

## 开发说明

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm start
```

### 数据库配置

系统支持MySQL和文件存储两种方式：

1. **MySQL配置**
   - 创建`.env`文件并配置数据库连接参数
   - 示例配置：
     ```
     DB_HOST=localhost
     DB_USER=root
     DB_PASSWORD=your_password
     DB_NAME=ai_login_system
     DB_PORT=3306
     ```

2. **文件存储（默认回退方案）**
   - 如果MySQL连接失败，系统会自动回退到文件存储
   - 用户数据存储在`users.json`文件中

## 功能特性

- 用户注册和登录
- 密码加密存储（使用bcrypt）
- MySQL数据库支持
- 文件存储回退机制
- CORS跨域支持
- GitHub Pages部署配置
- Ngrok支持（用于本地开发环境的公网访问）

## 注意事项

- GitHub Pages只支持静态文件托管，后端API需要单独部署或使用ngrok映射
- 生产环境中请确保数据库连接安全，避免使用弱密码
- 定期备份用户数据，尤其是使用文件存储模式时