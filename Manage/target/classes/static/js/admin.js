// API基础URL
const API_BASE_URL = 'http://localhost:8081/api';

// 全局状态
let currentUser = {
    id: 1,
    username: 'admin',
    avatar: 'https://ui-avatars.com/api/?name=管理员&background=4361ee&color=fff'
};

// DOM元素
const expressTableBody = document.querySelector('#expressTable tbody');
const userTableBody = document.querySelector('#userTable tbody');
const refreshExpressBtn = document.getElementById('refreshExpressBtn');
const refreshUserBtn = document.getElementById('refreshUserBtn');
const logoutBtn = document.getElementById('logoutBtn');
// 在文件顶部添加模态框相关变量
const editExpressModal = document.getElementById('editExpressModal');
const closeModalBtn = document.querySelector('.close-modal');
const cancelEditBtn = document.getElementById('cancelEditBtn');

// 用户模态框相关元素
const editUserModal = document.getElementById('editUserModal');
const closeUserModalBtn = document.querySelector('#editUserModal .close-modal');
const cancelEditUserBtn = document.getElementById('cancelEditUserBtn');
const editUserAvatarInput = document.getElementById('editUserAvatarInput');
const editUserAvatarPreview = document.getElementById('editUserAvatarPreview');

// 添加用户模态框关闭事件
closeUserModalBtn.addEventListener('click', () => {
    editUserModal.style.display = 'none';
});

cancelEditUserBtn.addEventListener('click', () => {
    editUserModal.style.display = 'none';
});

// 添加用户模态框的外部点击关闭
window.addEventListener('click', (e) => {
    if (e.target === editUserModal) {
        editUserModal.style.display = 'none';
    }
});

// 添加模态框关闭事件
closeModalBtn.addEventListener('click', () => {
    editExpressModal.style.display = 'none';
});

cancelEditBtn.addEventListener('click', () => {
    editExpressModal.style.display = 'none';
});

// 点击模态框外部关闭
window.addEventListener('click', (e) => {
    if (e.target === editExpressModal) {
        editExpressModal.style.display = 'none';
    }
});

// 切换标签页
document.querySelectorAll('.sidebar a').forEach(link => {
    link.addEventListener('click', function(e) {
        e.preventDefault();
        const tabId = this.dataset.tab;
        if (!tabId) return;

        // 更新活动标签
        document.querySelectorAll('.sidebar a').forEach(a => a.classList.remove('active'));
        this.classList.add('active');

        // 显示对应内容
        document.querySelectorAll('.tab-content').forEach(tab => {
            tab.classList.remove('active');
        });
        document.getElementById(tabId).classList.add('active');

        // 如果切换到快递或用户标签，刷新数据
        if (tabId === 'express') {
            loadExpressList();
        } else if (tabId === 'user') {
            loadUserList();
        }
    });
});

// 加载快递列表
async function loadExpressList() {
    try {
        const response = await axios.get(`${API_BASE_URL}/express`);
        const expressList = response.data;

        expressTableBody.innerHTML = '';

        expressList.forEach(express => {
            const row = document.createElement('tr');

            // 格式化日期
            const intime = new Date(express.intime).toLocaleString();
            // 处理出库时间（为空时显示"暂定"）
            const outtime = express.outtime ? new Date(express.outtime).toLocaleString() : '暂定';

            // 状态徽章
            let statusBadge;
            if (express.status === 0) {
                statusBadge = '<span class="status-badge status-0">待取</span>';
            } else if (express.status === 1) {
                statusBadge = '<span class="status-badge status-1">已取</span>';
            } else {
                statusBadge = '<span class="status-badge">已出库</span>';
            }

            row.innerHTML = `
                <td>${express.id}</td>
                <td>${express.name}</td>
                <td>${express.username}</td>
                <td>${express.userphone}</td>
                <td>${express.company}</td>
                <td>${express.code}</td>
                <td>${intime}</td>
                <td>${outtime}</td>  <!-- 新增的出库时间列 -->
                <td>${statusBadge}</td>
                <td>
                    <button class="btn btn-success btn-sm" onclick="editExpress(${express.id})">
                        <i class="fas fa-edit"></i> 编辑
                    </button>
                    <button class="btn btn-danger btn-sm" onclick="deleteExpress(${express.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            `;

            expressTableBody.appendChild(row);
        });
    } catch (error) {
        console.error('加载快递列表失败:', error);
        alert('加载快递列表失败，请稍后重试');
    }
}

// 加载用户列表
async function loadUserList() {
    try {
        const response = await axios.get(`${API_BASE_URL}/users`);
        const userList = response.data;

        userTableBody.innerHTML = '';

        userList.forEach(user => {
            const row = document.createElement('tr');

            row.innerHTML = `
        <td>
          <img src="${user.avatar || 'https://ui-avatars.com/api/?name=' + user.username + '&background=random'}"
               class="user-avatar" alt="${user.username}">
        </td>
        <td>${user.username}</td>
        <td>${user.phone || '-'}</td>
        <td>
          <!-- 使用引号包裹用户名参数 -->
          <button class="btn btn-success btn-sm" onclick="editUser('${user.username}')">
            <i class="fas fa-edit"></i> 编辑
          </button>
          <button class="btn btn-danger btn-sm" onclick="deleteUser('${user.username}')">
            <i class="fas fa-trash"></i>
          </button>
        </td>
            `;
            userTableBody.appendChild(row);
        });
    } catch (error) {
        console.error('加载用户列表失败:', error);
        alert('加载用户列表失败，请稍后重试');
    }
}

// 添加快递
document.getElementById('addExpressForm').addEventListener('submit', async function(e) {
    e.preventDefault();

    const expressData = {
        number: document.getElementById('expressName').value,
        username: document.getElementById('expressUsername').value,
        userphone: document.getElementById('expressUserphone').value,
        company: document.getElementById('expressCompany').value,
        intime: new Date(document.getElementById('expressIntime').value).toISOString(),
        status: parseInt(document.getElementById('expressStatus').value),
        sysphone: document.getElementById('expressSysphone').value
    };

    try {
        const response = await axios.post(`${API_BASE_URL}/express`, expressData);

        if (response.data === 1) {
            alert('快递添加成功！');
            this.reset();
            loadExpressList();
        } else {
            alert('快递添加失败，请稍后重试');
        }
    } catch (error) {
        console.error('添加快递失败:', error);
        alert('添加快递失败: ' + (error.response?.data || error.message));
    }
});

// 添加用户表单提交
document.getElementById('addUserForm').addEventListener('submit', async function(e) {
    e.preventDefault();

    const username = document.getElementById('userUsername').value;
    const password = document.getElementById('userPassword').value;
    const phone = document.getElementById('userPhone').value;
    const avatarFile = avatarInput.files[0];

    try {
        let avatarUrl = null;

        // 如果有头像文件，先上传
        if (avatarFile) {
            const formData = new FormData();
            formData.append('file', avatarFile);

            const uploadResponse = await axios.post(`${API_BASE_URL}/upload`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });

            if (uploadResponse.status === 200) {
                avatarUrl = uploadResponse.data;
            } else {
                throw new Error('头像上传失败');
            }
        }

        // 构建用户数据
        const userData = {
            username: username,
            password: password,
            phone: phone,
            avatar: avatarUrl  // 使用上传返回的URL
        };

        // 提交用户数据
        const response = await axios.post(`${API_BASE_URL}/users`, userData);

        if (response.data === 1) {
            alert('用户添加成功！');
            this.reset();
            document.getElementById('avatarPreview').style.backgroundImage = 'none';
            document.getElementById('avatarPreview').innerHTML = '<div class="avatar-placeholder"><i class="fas fa-user"></i></div>';
            // 清空文件输入
            avatarInput.value = '';
            loadUserList();
        } else {
            alert('用户添加失败，请稍后重试');
        }
    } catch (error) {
        console.error('添加用户失败:', error);
        alert('添加用户失败: ' + (error.response?.data || error.message));
    }
});


// 头像上传预览
editUserAvatarInput.addEventListener('change', function() {
    const file = this.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            editUserAvatarPreview.style.backgroundImage = `url(${e.target.result})`;
            editUserAvatarPreview.innerHTML = '';
        }
        reader.readAsDataURL(file);
    } else {
        editUserAvatarPreview.style.backgroundImage = 'none';
        editUserAvatarPreview.innerHTML = '<div class="avatar-placeholder"><i class="fas fa-user"></i></div>';
    }
});

// 管理员头像上传预览
const adminAvatarInput = document.getElementById('adminAvatarInput');
adminAvatarInput.addEventListener('change', function() {
    const file = this.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            document.getElementById('adminAvatarPreview').style.backgroundImage = `url(${e.target.result})`;
            document.querySelector('.avatar').style.backgroundImage = `url(${e.target.result})`;
        }
        reader.readAsDataURL(file);
    }
});

// 退出登录功能
logoutBtn.addEventListener('click', function() {
    if(confirm('确定要退出登录吗？')) {
        // 在实际应用中这里会清除登录状态并跳转到登录页
        alert('您已成功退出系统');
        window.location.href = 'login.html';
    }
});

// 刷新按钮事件
refreshExpressBtn.addEventListener('click', loadExpressList);
refreshUserBtn.addEventListener('click', loadUserList);

// 初始化加载数据
document.addEventListener('DOMContentLoaded', () => {
    loadExpressList();
    loadUserList();
});

// 编辑用户
async function editUser(username) {
    try {
        const response = await axios.get(`${API_BASE_URL}/users/${username}`);
        const user = response.data;

        // 填充模态框表单
        document.getElementById('editUserId').value = user.username;
        document.getElementById('editUserUsername').value = user.username;
        document.getElementById('editUserPassword').value = '';
        document.getElementById('editUserPhone').value = user.phone || '';

        // 重置文件输入
        editUserAvatarInput.value = '';

        if (user.avatar) {
            editUserAvatarPreview.style.backgroundImage = `url(${user.avatar})`;
            editUserAvatarPreview.innerHTML = '';
        } else {
            editUserAvatarPreview.style.backgroundImage = 'none';
            editUserAvatarPreview.innerHTML = '<div class="avatar-placeholder"><i class="fas fa-user"></i></div>';
        }

        // 显示模态框
        editUserModal.style.display = 'block';
    } catch (error) {
        console.error('获取用户信息失败:', error);
        alert('获取用户信息失败，请稍后重试');
    }
}
// 编辑用户表单提交
document.getElementById('editUserForm').addEventListener('submit', async function(e) {
    e.preventDefault();

    const username = document.getElementById('editUserId').value;
    const password = document.getElementById('editUserPassword').value;
    const phone = document.getElementById('editUserPhone').value;
    const avatarFile = editUserAvatarInput.files[0];

    try {
        let avatarUrl = null;

        // 如果有头像文件，先上传
        if (avatarFile) {
            const formData = new FormData();
            formData.append('file', avatarFile);

            const uploadResponse = await axios.post(`${API_BASE_URL}/upload`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });

            if (uploadResponse.status === 200) {
                avatarUrl = uploadResponse.data;
            } else {
                throw new Error('头像上传失败');
            }
        }

        // 构建用户数据
        const userData = {
            username: username,
            phone: phone
        };

        // 如果密码不为空，才更新密码
        if (password) {
            userData.password = password;
        }

        // 如果有新头像，使用新头像
        if (avatarUrl) {
            userData.avatar = avatarUrl;
        }

        // 提交用户数据更新
        const response = await axios.put(`${API_BASE_URL}/users/${username}`, userData);

        if (response.data === 1) {
            alert('用户信息更新成功！');
            editUserModal.style.display = 'none';
            loadUserList(); // 刷新用户列表
        } else {
            alert('用户信息更新失败，请稍后重试');
        }
    } catch (error) {
        console.error('更新用户失败:', error);
        alert('更新用户失败: ' + (error.response?.data || error.message));
    }
});

// 删除用户
async function deleteUser(username) {
    if (confirm('确定要删除该用户吗？此操作不可恢复。')) {
        try {
            const response = await axios.delete(`${API_BASE_URL}/users/${username}`);

            if (response.data === 1) {
                alert('用户删除成功！');
                loadUserList();
            } else {
                alert('用户删除失败，请稍后重试');
            }
        } catch (error) {
            console.error('删除用户失败:', error);
            alert('删除用户失败: ' + (error.response?.data || error.message));
        }
    }
}

// 编辑快递
async function editExpress(expressId) {
    try {
        const response = await axios.get(`${API_BASE_URL}/express/${expressId}`);
        const express = response.data;
        // 存储原始ISO时间字符串（用于提交）
        document.getElementById('editExpressIntimeOriginal').value = express.intime;

        // 填充模态框表单
        document.getElementById('editExpressId').value = express.id;
        document.getElementById('editExpressIdDisplay').value = express.id;
        document.getElementById('editExpressName').value = express.name;
        document.getElementById('editExpressUsername').value = express.username;
        document.getElementById('editExpressUserphone').value = express.userphone;
        document.getElementById('editExpressCompany').value = express.company;
        document.getElementById('editExpressCode').value = express.code;

        // 格式化入库时间
        const intimeDate = new Date(express.intime);
        const intimeFormatted = intimeDate.toLocaleString();
        document.getElementById('editExpressIntime').value = intimeFormatted;

        // 设置出库时间
        if (express.outtime) {
            const outtimeDate = new Date(express.outtime);
            const outtimeFormatted = outtimeDate.toISOString().slice(0, 16);
            document.getElementById('editExpressOuttime').value = outtimeFormatted;
        } else {
            document.getElementById('editExpressOuttime').value = '';
        }

        document.getElementById('editExpressStatus').value = express.status;
        document.getElementById('editExpressSysphone').value = express.sysphone;

        // 显示模态框
        editExpressModal.style.display = 'block';
    } catch (error) {
        console.error('获取快递信息失败:', error);
        alert('获取快递信息失败，请稍后重试');
    }
}
// 添加编辑表单提交事件
document.getElementById('editExpressForm').addEventListener('submit', async function(e) {
    e.preventDefault();

    const expressId = document.getElementById('editExpressId').value;

    // 创建时间对象
    const intimeDate = new Date(document.getElementById('editExpressIntimeOriginal').value);
    let outtimeDate = null;

    if (document.getElementById('editExpressOuttime').value) {
        outtimeDate = new Date(document.getElementById('editExpressOuttime').value);
    }

    const expressData = {
        id: parseInt(expressId),
        number: document.getElementById('editExpressName').value,
        username: document.getElementById('editExpressUsername').value,
        userphone: document.getElementById('editExpressUserphone').value,
        company: document.getElementById('editExpressCompany').value,
        code: document.getElementById('editExpressCode').value,
        intime: intimeDate.toISOString(), // 使用原始ISO字符串
        outtime: outtimeDate ? outtimeDate.toISOString() : null,
        status: parseInt(document.getElementById('editExpressStatus').value),
        sysphone: document.getElementById('editExpressSysphone').value
    };

    try {
        const response = await axios.put(`${API_BASE_URL}/express`, expressData);

        if (response.data === 1) {
            alert('快递信息更新成功！');
            editExpressModal.style.display = 'none';

            // 更新列表中的这条信息（不刷新整个列表）
            updateExpressRow(expressId, expressData);
        } else {
            alert('快递信息更新失败，请稍后重试');
        }
    } catch (error) {
        console.error('更新快递失败:', error);
        alert('更新快递失败: ' + (error.response?.data || error.message));
    }
});

// 更新列表中的单行数据（不刷新整个列表）
function updateExpressRow(expressId, expressData) {
    // 找到对应的行
    const rows = expressTableBody.querySelectorAll('tr');
    rows.forEach(row => {
        const rowId = row.querySelector('td:first-child').textContent;
        if (rowId === expressId) {
            // 更新行内容
            const intime = new Date(expressData.intime).toLocaleString();
            const outtime = expressData.outtime ? new Date(expressData.outtime).toLocaleString() : '暂定';

            let statusBadge;
            if (expressData.status === 0) {
                statusBadge = '<span class="status-badge status-0">待取</span>';
            } else if (expressData.status === 1) {
                statusBadge = '<span class="status-badge status-1">已取</span>';
            } else {
                statusBadge = '<span class="status-badge">已出库</span>';
            }

            row.innerHTML = `
                <td>${expressId}</td>
                <td>${expressData.name}</td>
                <td>${expressData.username}</td>
                <td>${expressData.userphone}</td>
                <td>${expressData.company}</td>
                <td>${expressData.code}</td>
                <td>${intime}</td>
                <td>${outtime}</td>
                <td>${statusBadge}</td>
                <td>
                    <button class="btn btn-success btn-sm" onclick="editExpress(${expressId})">
                        <i class="fas fa-edit"></i> 编辑
                    </button>
                    <button class="btn btn-danger btn-sm" onclick="deleteExpress(${expressId})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            `;
        }
    });

// 删除快递
async function deleteExpress(expressId) {
    if (confirm('确定要删除该快递吗？此操作不可恢复。')) {
        try {
            const response = await axios.delete(`${API_BASE_URL}/express/${expressId}`);

            if (response.data === 1) {
                alert('快递删除成功！');
                loadExpressList();
            } else {
                alert('快递删除失败，请稍后重试');
            }
        } catch (error) {
            console.error('删除快递失败:', error);
            alert('删除快递失败: ' + (error.response?.data || error.message));
        }
    }
}
}