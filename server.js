// 引入必要的模块
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs'); // 使用纯JavaScript实现的bcrypt
const path = require('path');
const mysql = require('mysql2/promise'); // MySQL数据库连接
const { v4: uuidv4 } = require('uuid'); // 用于生成唯一ID
const fs = require('fs');

// 尝试加载.env文件，忽略不存在的错误
try {
  require('dotenv').config();
} catch (error) {
  console.log('未找到.env文件或dotenv模块，使用默认配置');
}

// 创建Express应用
const app = express();
const PORT = 3000;

// 配置中间件
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '.')));

// 配置MySQL数据库连接
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'ai_login_system',
  port: process.env.DB_PORT || 3306
};

// 初始化基于文件的存储系统（作为MySQL的回退方案）
let users = [];
const usersFilePath = './users.json';
let useFileStorage = false; // 默认使用MySQL

// 保存用户数据到文件
function saveUsers() {
  fs.writeFileSync(usersFilePath, JSON.stringify(users, null, 2));
}

// 创建数据库连接池
let pool;

// 初始化数据库连接
async function initDatabase() {
  try {
    // 尝试使用MySQL
    try {
      // 创建连接池
      pool = mysql.createPool(dbConfig);
      
      // 测试连接
      const connection = await pool.getConnection();
      console.log('MySQL连接成功');
      
      // 创建users表（如果不存在）
      await connection.query(`
        CREATE TABLE IF NOT EXISTS users (
          id VARCHAR(36) PRIMARY KEY,
          username VARCHAR(50) UNIQUE NOT NULL,
          email VARCHAR(100) UNIQUE NOT NULL,
          password VARCHAR(255) NOT NULL,
          created_at DATETIME NOT NULL
        )
      `);
      console.log('用户表已准备就绪');
      
      connection.release();
      useFileStorage = false;
      return true;
    } catch (mysqlError) {
      console.error('MySQL连接失败，回退到文件存储:', mysqlError.message);
      // 回退到文件存储
      useFileStorage = true;
      
      // 初始化文件存储
      if (fs.existsSync(usersFilePath)) {
        // 读取现有用户数据
        const data = fs.readFileSync(usersFilePath, 'utf8');
        users = JSON.parse(data);
        console.log('用户数据已从文件加载');
      } else {
        // 创建新的用户数据文件
        fs.writeFileSync(usersFilePath, JSON.stringify(users, null, 2));
        console.log('用户数据文件已创建');
      }
      return true;
    }
  } catch (error) {
    console.error('数据库初始化失败:', error);
    throw error;
  }
}

// 注册API端点
app.post('/api/register', async (req, res) => {
  const { username, email, password } = req.body;
  
  try {
    if (useFileStorage) {
      // 使用文件存储
      // 检查用户名和邮箱是否已存在
      const existingUser = users.find(user => user.username === username || user.email === email);
      
      if (existingUser) {
        return res.status(400).json({ success: false, message: '用户名或邮箱已被注册' });
      }
      
      // 加密密码
      const hashedPassword = await bcrypt.hash(password, 10);
      
      // 创建新用户
      const newUser = {
        id: uuidv4(),
        username: username,
        email: email,
        password: hashedPassword,
        created_at: new Date().toISOString()
      };
      
      // 添加到用户数组
      users.push(newUser);
      
      // 保存到文件
      saveUsers();
      
      res.json({ success: true, message: '注册成功 (文件存储)' });
    } else {
      // 使用MySQL
      const connection = await pool.getConnection();
      
      try {
        // 检查用户名和邮箱是否已存在
        const [existingUsers] = await connection.query(
          'SELECT * FROM users WHERE username = ? OR email = ?',
          [username, email]
        );
        
        if (existingUsers.length > 0) {
          return res.status(400).json({ success: false, message: '用户名或邮箱已被注册' });
        }
        
        // 加密密码
        const hashedPassword = await bcrypt.hash(password, 10);
        
        // 创建新用户
        const newUser = {
          id: uuidv4(),
          username: username,
          email: email,
          password: hashedPassword,
          created_at: new Date()
        };
        
        // 插入数据库
        await connection.query(
          'INSERT INTO users (id, username, email, password, created_at) VALUES (?, ?, ?, ?, ?)',
          [newUser.id, newUser.username, newUser.email, newUser.password, newUser.created_at]
        );
        
        res.json({ success: true, message: '注册成功 (MySQL)' });
      } finally {
        connection.release();
      }
    }
  } catch (error) {
    console.error('注册失败:', error);
    res.status(500).json({ success: false, message: '注册失败，请稍后再试' });
  }
});

// 登录API端点
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;
  
  try {
    if (useFileStorage) {
      // 使用文件存储
      // 查找用户
      const user = users.find(user => user.email === email);
      
      if (!user) {
        return res.status(401).json({ success: false, message: '邮箱或密码错误' });
      }
      
      // 验证密码
      const passwordMatch = await bcrypt.compare(password, user.password);
      
      if (!passwordMatch) {
        return res.status(401).json({ success: false, message: '邮箱或密码错误' });
      }
      
      // 简单的会话模拟
      res.json({
        success: true,
        message: '登录成功 (文件存储)',
        user: {
          id: user.id,
          username: user.username,
          email: user.email
        }
      });
    } else {
      // 使用MySQL
      const connection = await pool.getConnection();
      
      try {
        // 查找用户
        const [result] = await connection.query(
          'SELECT * FROM users WHERE email = ?',
          [email]
        );
        
        if (result.length === 0) {
          return res.status(401).json({ success: false, message: '邮箱或密码错误' });
        }
        
        const user = result[0];
        
        // 验证密码
        const passwordMatch = await bcrypt.compare(password, user.password);
        
        if (!passwordMatch) {
          return res.status(401).json({ success: false, message: '邮箱或密码错误' });
        }
        
        // 简单的会话模拟
        res.json({
          success: true,
          message: '登录成功 (MySQL)',
          user: {
            id: user.id,
            username: user.username,
            email: user.email
          }
        });
      } finally {
        connection.release();
      }
    }
  } catch (error) {
    console.error('登录失败:', error);
    res.status(500).json({ success: false, message: '登录失败，请稍后再试' });
  }
});

// 获取用户信息API端点
app.get('/api/user/:id', async (req, res) => {
  const { id } = req.params;
  
  try {
    if (useFileStorage) {
      // 使用文件存储
      // 查找用户
      const user = users.find(user => user.id === id);
      
      if (!user) {
        return res.status(404).json({ success: false, message: '用户不存在' });
      }
      
      // 返回不包含密码的用户信息
      const userInfo = {
        id: user.id,
        username: user.username,
        email: user.email,
        created_at: user.created_at
      };
      
      res.json({ success: true, user: userInfo, storage: 'file' });
    } else {
      // 使用MySQL
      const connection = await pool.getConnection();
      
      try {
        // 查找用户
        const [result] = await connection.query(
          'SELECT * FROM users WHERE id = ?',
          [id]
        );
        
        if (result.length === 0) {
          return res.status(404).json({ success: false, message: '用户不存在' });
        }
        
        const user = result[0];
        
        // 返回不包含密码的用户信息
        const userInfo = {
          id: user.id,
          username: user.username,
          email: user.email,
          created_at: user.created_at
        };
        
        res.json({ success: true, user: userInfo, storage: 'mysql' });
      } finally {
        connection.release();
      }
    }
  } catch (error) {
    console.error('获取用户信息失败:', error);
    res.status(500).json({ success: false, message: '获取用户信息失败，请稍后再试' });
  }
});

// 启动服务器
async function startServer() {
  try {
    await initDatabase();
    app.listen(PORT, () => {
      console.log(`服务器运行在 http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('服务器启动失败:', error);
  }
}

// 启动服务器
startServer();