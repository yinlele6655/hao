# 部署指南：GitHub Pages + ngrok 映射

## 前置准备

### 1. 安装ngrok

ngrok是一个用于将本地服务器暴露到公网的工具，我们需要它来映射本地的后端服务。

#### Windows安装步骤：
1. 访问 [ngrok官方网站](https://ngrok.com/download)
2. 下载Windows版本的ngrok
3. 解压下载的ZIP文件到一个方便访问的文件夹（例如：`C:\ngrok`）
4. 将ngrok所在文件夹添加到系统环境变量PATH中，或直接在命令行中使用完整路径运行
5. 注册ngrok账号并获取认证令牌
6. 运行以下命令配置认证令牌：
   ```bash
   ngrok authtoken 你的认证令牌
   ```

## GitHub Pages部署步骤

### 1. 初始化Git仓库

如果项目还没有Git仓库，请按照以下步骤初始化：

```bash
# 初始化Git仓库
git init

# 添加所有文件
git add .

# 创建初始提交
git commit -m "Initial commit"
```

### 2. 创建GitHub仓库

1. 登录GitHub并创建一个新的仓库
2. 按照GitHub提供的指南，将本地仓库推送到GitHub：

```bash
# 连接到远程仓库
git remote add origin https://github.com/你的用户名/你的仓库名.git

# 推送到远程仓库
git push -u origin main
```

### 3. 启用GitHub Pages

1. 进入GitHub仓库的Settings页面
2. 选择Pages选项
3. 在Source部分，选择`main`分支作为发布源
4. 点击Save按钮
5. GitHub会自动构建并部署你的静态网站
6. 部署完成后，你可以通过`https://你的用户名.github.io/你的仓库名/`访问你的网站

## 后端服务映射（使用ngrok）

### 1. 启动本地后端服务器

确保你的后端服务器正在运行：

```bash
npm start
```

你应该会看到类似这样的输出：
```
服务器运行在 http://localhost:3000
```

### 2. 使用ngrok映射本地端口

1. 打开一个新的命令提示符或PowerShell窗口
2. 运行以下命令（确保ngrok在你的PATH中或使用完整路径）：

```bash
# 映射本地3000端口
ngrok http 3000
```

3. ngrok会启动并显示一个公网URL，类似于：
   ```
   Forwarding                    https://xxxx-xx-xx-xx-xx.ngrok-free.app -> http://localhost:3000
   ```

### 3. 配置前端API地址

1. 复制ngrok生成的HTTPS URL
2. 修改`deploy-config.js`文件中的配置，将API基础URL设置为ngrok提供的URL：

```javascript
const config = {
  // 将此处替换为你的ngrok URL
  apiBaseUrl: 'https://xxxx-xx-xx-xx-xx.ngrok-free.app/api',
  
  // 其他配置保持不变
  isDevMode: false,  // 设置为false以使用生产环境配置
  
  getApiUrl(endpoint) {
    return `${this.apiBaseUrl}/${endpoint}`;
  }
};
```

3. 保存更改并提交到GitHub：

```bash
git add deploy-config.js
git commit -m "Update API URL for production"
git push
```

## 完成部署

1. 等待GitHub Pages完成部署
2. 访问你的GitHub Pages网站
3. 现在，前端应该能够通过ngrok映射的URL访问到你的本地后端服务了

## 注意事项

1. **ngrok会话限制**：免费版的ngrok每个会话有时间限制，会话到期后需要重新启动ngrok并更新API URL
2. **安全性**：在生产环境中，考虑使用更安全的部署方案，如将后端部署到云服务器
3. **性能**：由于通过ngrok中转，可能会有一定的延迟
4. **稳定性**：ngrok的免费版可能会有连接不稳定的情况

## 常见问题排查

1. **前端无法连接到后端**：
   - 检查ngrok是否正在运行
   - 验证deploy-config.js中的API URL是否正确
   - 确认后端服务器在localhost:3000正常运行

2. **GitHub Pages部署失败**：
   - 检查仓库设置中的Pages配置
   - 查看Actions标签页中的部署日志
   - 确保项目中有index.html文件

3. **跨域问题**：
   - 确保后端已配置CORS中间件（本项目已默认配置）

4. **登录/注册功能不工作**：
   - 检查浏览器控制台的错误信息
   - 验证API请求是否成功发送
   - 确认后端服务是否正常处理请求