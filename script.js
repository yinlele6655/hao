// 全局变量存储DOM元素
let mainContainer, contentContainer, contentIframe, backToAuthBtn;

// 存储用户的浏览历史
let browseHistory = [];

// 最大历史记录数量
const MAX_HISTORY = 10;

// 全局函数 - 网页嵌入功能 - 切换到内容页面
function navigateToContent(type) {
    console.log('navigateToContent called with type:', type);
    
    // 确保DOM元素已加载
    if (!mainContainer) {
        mainContainer = document.querySelector('.container');
        if (!mainContainer) {
            console.error('mainContainer not found!');
            return;
        }
    }
    
    if (!contentContainer) {
        contentContainer = document.getElementById('contentContainer');
        if (!contentContainer) {
            console.error('contentContainer not found!');
            return;
        }
    }
    
    if (!contentIframe) {
        contentIframe = document.getElementById('contentIframe');
        if (!contentIframe) {
            console.error('contentIframe not found!');
            return;
        }
    }
    
    // 对于视频网站和小红书，在新标签页中打开，避免X-Frame-Options限制
    if (type === 'bilibili') {
        window.open('https://www.bilibili.com/', '_blank');
        // 不改变当前页面的显示状态
        return;
    } else if (type === 'tencentvideo') {
        window.open('https://v.qq.com/', '_blank');
        // 不改变当前页面的显示状态
        return;
    } else if (type === 'mgtv') {
        window.open('https://www.mgtv.com/', '_blank');
        // 不改变当前页面的显示状态
        return;
    } else if (type === 'xiaohongshu') {
        window.open('https://www.xiaohongshu.com/', '_blank');
        // 不改变当前页面的显示状态
        return;
    } else if (type === 'dashboard') {
        // 登录成功后的默认仪表盘页面
        contentIframe.src = 'about:blank';
        document.title = 'AI学习平台 - 仪表盘';
        
        // 在iframe中创建一个简单的欢迎页面，并使用window.postMessage进行跨窗口通信
        setTimeout(() => {
            try {
                if (contentIframe.contentDocument) {
                    contentIframe.contentDocument.body.innerHTML = `
                        <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh; background-color: #f5f5f5; font-family: 'Poppins', sans-serif;">
                            <i class="fas fa-robot" style="font-size: 80px; color: #4a90e2; margin-bottom: 20px;"></i>
                            <h1 style="color: #333; margin-bottom: 10px;">欢迎来到AI学习平台！</h1>
                            <p style="color: #666; font-size: 18px; text-align: center; max-width: 600px;">您已成功登录，现在可以开始您的AI学习之旅。</p>
                            <div style="margin-top: 30px; display: flex; flex-wrap: wrap; gap: 15px; justify-content: center;">
                                <button onclick="window.open('https://www.bilibili.com/', '_blank')" style="padding: 10px 20px; background-color: #4a90e2; color: white; border: none; border-radius: 5px; cursor: pointer;">
                                    <i class="fas fa-play-circle"></i> 访问哔哩哔哩
                                </button>
                                <button onclick="window.open('https://v.qq.com/', '_blank')" style="padding: 10px 20px; background-color: #4a90e2; color: white; border: none; border-radius: 5px; cursor: pointer;">
                                    <i class="fas fa-play"></i> 访问腾讯视频
                                </button>
                                <button onclick="window.open('https://www.mgtv.com/', '_blank')" style="padding: 10px 20px; background-color: #4a90e2; color: white; border: none; border-radius: 5px; cursor: pointer;">
                                    <i class="fas fa-tv"></i> 访问芒果TV
                                </button>
                                <button onclick="window.open('https://www.xiaohongshu.com/', '_blank')" style="padding: 10px 20px; background-color: #4a90e2; color: white; border: none; border-radius: 5px; cursor: pointer;">
                                    <i class="fas fa-book"></i> 访问小红书
                                </button>
                            </div>
                        </div>
                    `;
                } else {
                    console.warn('contentIframe contentDocument not available');
                }
            } catch (error) {
                console.error('Error setting iframe content:', error);
            }
        }, 100);
    }
    
    // 添加到浏览历史，但避免重复的连续访问
    if (browseHistory.length === 0 || browseHistory[browseHistory.length - 1] !== type) {
        browseHistory.push(type);
        // 限制历史记录数量
        if (browseHistory.length > MAX_HISTORY) {
            browseHistory.shift();
        }
    }
    
    // 显示内容容器，隐藏主容器
    try {
        mainContainer.style.display = 'none';
        contentContainer.style.display = 'flex';
        console.log('Container display styles updated successfully');
    } catch (error) {
        console.error('Error updating container display styles:', error);
    }
    
    // 滚动到顶部
    window.scrollTo(0, 0);
}

// 设置用户登录状态
function setUserLoggedIn(loggedIn) {
    localStorage.setItem('userLoggedIn', loggedIn ? 'true' : 'false');
    // 确保用户信息也存在
    if (loggedIn && !localStorage.getItem('userInfo')) {
        // 如果没有用户信息但设置了登录状态，这可能是一个问题状态
        console.warn('登录状态设置了但用户信息不存在');
    }
}

// 检查用户登录状态 - 增强版
function isUserLoggedIn() {
    // 检查登录状态标记和用户信息是否同时存在
    const loggedInFlag = localStorage.getItem('userLoggedIn') === 'true';
    const userInfoExists = !!localStorage.getItem('userInfo');
    
    // 确保两种状态一致
    if (loggedInFlag && !userInfoExists) {
        // 如果登录标记存在但用户信息不存在，修复这个不一致
        setUserLoggedIn(false);
        return false;
    }
    
    return loggedInFlag && userInfoExists;
}

// 全局函数 - 返回上一页或登录注册页面
function backToAuth() {
    // 确保DOM元素已加载
    if (!mainContainer) {
        mainContainer = document.querySelector('.container');
        if (!mainContainer) {
            console.error('mainContainer not found in backToAuth!');
            return;
        }
    }
    
    if (!contentContainer) {
        contentContainer = document.getElementById('contentContainer');
        if (!contentContainer) {
            console.error('contentContainer not found in backToAuth!');
            return;
        }
    }
    
    // 如果有浏览历史且不是当前页面，返回上一页
    if (browseHistory.length > 1) {
        // 移除当前页面
        browseHistory.pop();
        // 导航到上一页
        navigateToContent(browseHistory[browseHistory.length - 1]);
    } else {
        // 如果没有历史记录或只有一个页面，回到登录页面
        try {
            mainContainer.style.display = 'flex';
            contentContainer.style.display = 'none';
            
            // 重置标题
            document.title = 'AI学习平台 - 登录/注册';
            
            // 滚动到顶部
            window.scrollTo(0, 0);
        } catch (error) {
            console.error('Error returning to auth page:', error);
        }
    }
}

// 引入部署配置
let AppConfig = null;
// 尝试动态加载配置文件
if (typeof window !== 'undefined') {
  // 创建一个script元素来加载配置
  const script = document.createElement('script');
  script.src = 'deploy-config.js';
  script.async = false; // 同步加载以确保配置可用
  document.head.appendChild(script);
  
  // 等待配置加载完成
  script.onload = function() {
    AppConfig = window.AppConfig;
  };
}

// DOM加载完成后执行
document.addEventListener('DOMContentLoaded', () => {
    // 获取DOM元素
    try {
        mainContainer = document.querySelector('.container');
        contentContainer = document.getElementById('contentContainer');
        contentIframe = document.getElementById('contentIframe');
        backToAuthBtn = document.getElementById('backToAuth');
        
        console.log('DOM elements loaded:', {mainContainer, contentContainer, contentIframe, backToAuthBtn});
    } catch (error) {
        console.error('Error loading DOM elements:', error);
    }
    
    // 表单切换功能
    const formContainer = document.querySelector('.form-container');
    const toggleRegisterBtn = document.querySelector('.toggle-register');
    const toggleLoginBtn = document.querySelector('.toggle-login');
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    
    // 移动端菜单交互
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const menuItems = document.querySelector('.menu-items');
    
    mobileMenuBtn.addEventListener('click', () => {
        menuItems.classList.toggle('active');
        
        // 切换图标
        const icon = mobileMenuBtn.querySelector('i');
        if (icon.classList.contains('fa-bars')) {
            icon.classList.remove('fa-bars');
            icon.classList.add('fa-times');
        } else {
            icon.classList.remove('fa-times');
            icon.classList.add('fa-bars');
        }
    });
    
    // 点击菜单项后关闭菜单并导航到相应内容
    const menuLinks = document.querySelectorAll('.menu-item a');
    menuLinks.forEach((link, index) => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            
            // 关闭菜单
            menuItems.classList.remove('active');
            const icon = mobileMenuBtn.querySelector('i');
            icon.classList.remove('fa-times');
            icon.classList.add('fa-bars');
            
            // 检查用户是否已登录
            if (!isUserLoggedIn()) {
                // 未登录用户，提示登录
                showPopup('error', '请先登录后再访问平台功能');
                return;
            }
            
            // 已登录用户，根据菜单项索引导航到不同的内容
            let contentToNavigate = 'dashboard'; // 默认导航到仪表盘
            
            if (index === 0) { // 首页
                contentToNavigate = 'dashboard';
            } else if (index === 1) { // 课程
                contentToNavigate = 'bilibili';
            } else if (index === 2) { // 社区
                contentToNavigate = 'dashboard';
            } else if (index === 3) { // 资源
                contentToNavigate = 'dashboard';
            } else if (index === 4) { // 论坛
                contentToNavigate = 'dashboard';
            } else if (index === 5) { // 关于我们
                contentToNavigate = 'dashboard';
            }
            
            console.log('Navigating to content:', contentToNavigate);
            // 直接调用导航函数，导航函数内部会处理容器显示状态
            navigateToContent(contentToNavigate);
        });
    });
    
    // 监听页面刷新和关闭事件，确保登录状态持久化
    window.addEventListener('beforeunload', () => {
        // 这里不需要额外操作，因为localStorage会自动持久化
        // 但我们可以在这里添加调试信息
        const isLoggedIn = isUserLoggedIn();
        console.log(`页面即将${isLoggedIn ? '刷新/关闭，用户已登录' : '刷新/关闭，用户未登录'}`);
    });

    // 切换到注册表单
    toggleRegisterBtn.addEventListener('click', () => {
        formContainer.classList.add('register-mode');
    });

    // 切换到登录表单
    toggleLoginBtn.addEventListener('click', () => {
        formContainer.classList.remove('register-mode');
    });

    // 密码显示/隐藏功能
    const togglePasswordBtns = document.querySelectorAll('.toggle-password');

    togglePasswordBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const passwordField = btn.parentElement.querySelector('input');
            const icon = btn.querySelector('i');
            
            if (passwordField.type === 'password') {
                passwordField.type = 'text';
                icon.classList.remove('fa-eye');
                icon.classList.add('fa-eye-slash');
            } else {
                passwordField.type = 'password';
                icon.classList.remove('fa-eye-slash');
                icon.classList.add('fa-eye');
            }
        });
    });

    // 显示弹窗函数
    function showPopup(type, message, showOfflineOption = false) {
        const popup = document.getElementById(type === 'success' ? 'successPopup' : type === 'info' ? 'infoPopup' : 'errorPopup');
        const messageElement = document.getElementById(type === 'success' ? 'successMessage' : type === 'info' ? 'infoMessage' : 'errorMessage');
        
        messageElement.textContent = message;
        popup.classList.add('active');
        
        // 如果是信息弹窗且需要显示离线选项
        if (type === 'info' && showOfflineOption) {
            // 修改弹窗按钮为"确定"和"取消"
            const popupBtn = popup.querySelector('.popup-btn');
            popupBtn.textContent = '确定';
            
            // 移除之前的事件监听器
            const newBtn = popupBtn.cloneNode(true);
            popupBtn.parentNode.replaceChild(newBtn, popupBtn);
            
            // 添加新的事件监听器
            newBtn.addEventListener('click', function() {
                closePopup();
                
                // 执行离线模式登录
                const emailInput = loginForm.querySelector('input[type="email"]');
                const passwordInput = loginForm.querySelector('input[type="password"]');
                
                // 简单的离线验证逻辑
                if (emailInput.value && passwordInput.value) {
                    // 设置模拟的用户信息
                    const mockUser = {
                        id: 1,
                        username: emailInput.value.split('@')[0] || 'user',
                        email: emailInput.value
                    };
                    
                    // 设置登录状态
                    setUserLoggedIn(true);
                    localStorage.setItem('userInfo', JSON.stringify(mockUser));
                    
                    showPopup('success', '已使用离线模式登录');
                    
                    // 登录成功后跳转到仪表盘页面
                    setTimeout(() => {
                        navigateToContent('dashboard');
                    }, 1500);
                } else {
                    showPopup('error', '请输入邮箱和密码');
                }
            });
        }
    }

    // 关闭弹窗函数
    function closePopup() {
        const popups = document.querySelectorAll('.popup');
        const activePopup = document.querySelector('.popup.active');
        
        popups.forEach(popup => {
            popup.classList.remove('active');
        });
        
        // 如果关闭的是登录成功弹窗，并且用户已登录，则跳转到内容页面
        if (activePopup && activePopup.id === 'successPopup' && isUserLoggedIn()) {
            setTimeout(() => {
                navigateToContent('dashboard');
            }, 300);
        }
    }
    
    // 为弹窗按钮添加事件监听器
    document.querySelectorAll('.popup-btn').forEach(btn => {
        btn.addEventListener('click', closePopup);
    });

    // 登录表单提交
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const emailInput = loginForm.querySelector('input[type="email"]');
        const passwordInput = loginForm.querySelector('input[type="password"]');
        
        // 简单的表单验证
        if (emailInput.value === '' || passwordInput.value === '') {
            showPopup('error', '请填写所有必填字段');
            return;
        }
        
        // 发送登录请求到后端API
        loginForm.querySelector('button[type="submit"]').innerHTML = '登录中... <span class="loading"></span>';
        
        // 连接后端服务器进行登录
        // 使用配置的API地址
        const apiUrl = window.AppConfig ? window.AppConfig.getApiUrl('login') : 'http://localhost:3000/api/login';
        fetch(apiUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                email: emailInput.value,
                password: passwordInput.value
            })
        })
        .then(response => {
            if (!response.ok) {
                throw new Error('网络响应错误');
            }
            return response.json();
        })
        .then(data => {
            loginForm.querySelector('button[type="submit"]').innerHTML = '登录';
            
            if (data.success) {
                // 登录成功
                setUserLoggedIn(true);
                localStorage.setItem('userInfo', JSON.stringify({
                    id: data.user.id,
                    username: data.user.username,
                    email: data.user.email
                }));
                
                showPopup('success', '登录成功！欢迎回来');
                
                // 登录成功后直接跳转到仪表盘页面
                setTimeout(() => {
                    navigateToContent('dashboard');
                }, 1500);
            } else {
                showPopup('error', data.message || '邮箱或密码错误');
            }
        })
        .catch(error => {
            console.error('登录错误:', error);
            loginForm.querySelector('button[type="submit"]').innerHTML = '登录';
            showPopup('error', '登录失败，请检查网络连接后重试');
        });
    });

    // 注册表单提交
    registerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const usernameInput = registerForm.querySelector('input[type="text"]');
        const emailInput = registerForm.querySelector('input[type="email"]');
        const passwordInput = registerForm.querySelectorAll('input[type="password"]')[0];
        const confirmPasswordInput = registerForm.querySelectorAll('input[type="password"]')[1];
        const termsCheckbox = registerForm.querySelector('input[type="checkbox"]');
        
        // 简单的表单验证
        if (usernameInput.value === '' || emailInput.value === '' || 
            passwordInput.value === '' || confirmPasswordInput.value === '') {
            showPopup('error', '请填写所有必填字段');
            return;
        }
        
        if (passwordInput.value !== confirmPasswordInput.value) {
            showPopup('error', '两次输入的密码不一致');
            return;
        }
        
        if (!termsCheckbox.checked) {
            showPopup('error', '请阅读并同意服务条款和隐私政策');
            return;
        }
        
        // 发送注册请求到后端API
        registerForm.querySelector('button[type="submit"]').innerHTML = '注册中... <span class="loading"></span>';
        
        // 连接后端服务器进行注册
        // 使用配置的API地址
        const apiUrl = window.AppConfig ? window.AppConfig.getApiUrl('register') : 'http://localhost:3000/api/register';
        fetch(apiUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                username: usernameInput.value,
                email: emailInput.value,
                password: passwordInput.value
            })
        })
        .then(response => {
            if (!response.ok) {
                throw new Error('网络响应错误');
            }
            return response.json();
        })
        .then(data => {
            registerForm.querySelector('button[type="submit"]').innerHTML = '注册';
            
            if (data.success) {
                showPopup('success', '注册成功！\n您可以使用填写的邮箱和密码登录');
                
                // 注册成功后切换到登录表单
                formContainer.classList.remove('register-mode');
            } else {
                showPopup('error', data.message || '注册失败，请重试');
            }
        })
        .catch(error => {
            console.error('注册错误:', error);
            registerForm.querySelector('button[type="submit"]').innerHTML = '注册';
            showPopup('error', '注册失败，请检查网络连接后重试');
        });
    });

    // 已经在文件顶部定义了全局函数navigateToContent
    
    // 监听iframe的postMessage通信
    window.addEventListener('message', function(event) {
        // 验证消息来源（可选，为了安全）
        // if (event.origin !== 'about:blank') return;
        
        // 处理导航消息
        if (event.data && event.data.type === 'navigate' && event.data.content) {
            navigateToContent(event.data.content);
        }
    }, false);

    // 已经在文件顶部定义了全局函数backToAuth
    
    // 页面加载时检查登录状态和URL参数
    window.addEventListener('load', () => {
        const urlParams = new URLSearchParams(window.location.search);
        const content = urlParams.get('content');
        
        // 检查是否有用户信息但登录状态未设置，修复这种不一致
        const userInfoExists = !!localStorage.getItem('userInfo');
        if (userInfoExists && localStorage.getItem('userLoggedIn') !== 'true') {
            setUserLoggedIn(true);
        }
        
        // 如果有内容参数，并且用户已登录，则直接跳转到对应内容
        if (content && isUserLoggedIn()) {
            navigateToContent(content);
        } else if (isUserLoggedIn()) {
            // 如果用户已登录但没有指定内容，默认跳转到仪表盘
            navigateToContent('dashboard');
        }
    });

    // 已经在window.load事件监听器中处理了URL参数检查逻辑
    
    // 为返回按钮添加显式的事件监听器
    if (backToAuthBtn) {
        backToAuthBtn.addEventListener('click', backToAuth);
    }
});