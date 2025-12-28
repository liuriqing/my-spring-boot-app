document.getElementById('loginForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value.trim();

    // 添加客户端验证
    if (!username || !password) {
        alert('用户名和密码不能为空');
        return;
    }

    console.log('请求数据:', { username, password });

    const btn = this.querySelector('button');
    const originalText = btn.innerHTML;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> 登录中...';
    btn.disabled = true;

    // 确保发送正确的JSON格式数据
    axios.post('/api/login', {
        username: username,
        password: password
    }, {
        headers: {
            'Content-Type': 'application/json'
        }
    })
        .then(response => {
            if (response.data.success) {
                alert('登录成功！即将进入后台管理系统');
                window.location.href = 'admin.html';
            } else {
                alert('登录失败: ' + response.data.message);
                btn.innerHTML = originalText;
                btn.disabled = false;
            }
        })
        .catch(error => {
            let errorMsg = '发生未知错误';
            if (error.response) {
                if (error.response.data && error.response.data.message) {
                    errorMsg = error.response.data.message;
                } else {
                    errorMsg = `HTTP错误: ${error.response.status}`;
                }
            } else if (error.request) {
                errorMsg = "服务器无响应，请检查网络连接";
            } else {
                errorMsg = error.message;
            }
            alert(`登录失败: ${errorMsg}`);
            btn.innerHTML = originalText;
            btn.disabled = false;
        });
});