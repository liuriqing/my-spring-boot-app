// ai-chat-widget.js

// 使用立即执行函数表达式 (IIFE) 来避免污染全局命名空间
(function(window, document) {
    'use strict';

    // --- 1. 定义AI聊天组件的CSS样式 ---
    const widgetCSS = `
        /* ==================== AI聊天组件样式 ==================== */
        .floating-button {
            position: fixed;
            bottom: 30px;
            right: 30px;
            width: 60px;
            height: 60px;
            background-color: #3498db; /* var(--primary) */
            color: white;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 24px;
            box-shadow: 0 4px 15px rgba(52, 152, 219, 0.4);
            cursor: pointer;
            z-index: 1000;
            transition: transform 0.3s ease, box-shadow 0.3s ease;
            touch-action: none;
        }
        .floating-button:hover {
            transform: scale(1.1);
            box-shadow: 0 6px 20px rgba(52, 152, 219, 0.5);
        }
        .floating-button.dragging {
            cursor: grabbing;
        }
        .modal {
            display: none;
            position: fixed;
            z-index: 2000;
            left: 0;
            top: 0;
            width: 100%;
            height: 100%;
            background-color: rgba(0, 0, 0, 0.5);
            backdrop-filter: blur(5px);
            align-items: center;
            justify-content: center;
        }
        .modal-content {
            position: relative;
            background-color: #fefefe;
            width: 90%;
            max-width: 600px;
            height: 80vh;
            max-height: 600px;
            border-radius: 12px;
            box-shadow: 0 5px 15px rgba(0, 0, 0, 0.3);
            display: flex;
            flex-direction: column;
            overflow: hidden;
        }
        .modal-close {
            position: absolute;
            top: 15px;
            right: 15px;
            color: #aaa;
            font-size: 28px;
            font-weight: bold;
            cursor: pointer;
            z-index: 2001;
        }
        .modal-close:hover,
        .modal-close:focus {
            color: black;
            text-decoration: none;
        }
        #chat-container {
            width: 100%;
            height: 100%;
            background-color: #fff;
            display: flex;
            flex-direction: column;
            overflow: hidden;
        }
        #chat-history {
            flex-grow: 1;
            padding: 20px;
            padding-top: 50px;
            overflow-y: auto;
        }
        .message-wrapper {
            display: flex;
            margin-bottom: 15px;
        }
        .message {
            padding: 10px 15px;
            border-radius: 18px;
            line-height: 1.5;
            max-width: 80%;
            word-wrap: break-word;
        }
        .user-message {
            background-color: #3498db; /* var(--primary) */
            color: white;
            margin-left: auto;
            border-bottom-right-radius: 4px;
        }
        .ai-message {
            background-color: #e5e5ea;
            color: black;
            margin-right: auto;
            border-bottom-left-radius: 4px;
        }
        #input-area {
            display: flex;
            padding: 15px;
            border-top: 1px solid #eee;
        }
        #user-input-ai {
            flex-grow: 1;
            border: 1px solid #ccc;
            border-radius: 20px;
            padding: 10px 15px;
            font-size: 16px;
            outline: none;
        }
        #send-button-ai {
            margin-left: 10px;
            padding: 10px 20px;
            border: none;
            background-color: #3498db; /* var(--primary) */
            color: white;
            border-radius: 20px;
            cursor: pointer;
            font-size: 16px;
            transition: background-color 0.2s;
        }
        #send-button-ai:hover {
            background-color: #2980b9; /* var(--primary-dark) */
        }
        #send-button-ai:disabled {
            background-color: #cccccc;
            cursor: not-allowed;
        }
        /* 响应式调整 */
        @media (max-width: 600px) {
            #ai-chat-modal .modal-content {
                width: 95% !important;
                height: 85vh !important;
                max-height: 500px !important;
            }
        }
    `;

    // --- 2. 定义AI聊天组件的HTML结构 ---
    const widgetHTML = `
        <!-- AI聊天悬浮球按钮 -->
        <div class="floating-button" id="floating-button">
            <i class="fas fa-robot"></i>
        </div>

        <!-- AI对话模态框 -->
        <div id="ai-chat-modal" class="modal">
            <div class="modal-content">
                <span class="modal-close" id="modal-close">&times;</span>
                <div id="chat-container">
                    <div id="chat-history"></div>
                    <div id="input-area">
                        <input type="text" id="user-input-ai" placeholder="输入你的问题..." autocomplete="off">
                        <button id="send-button-ai">发送</button>
                    </div>
                </div>
            </div>
        </div>
    `;

    // --- 3. 封装初始化函数 ---
    function initAIChatWidget() {
        // 检查是否已加载Font Awesome图标库，如果没有则动态加载
        if (!document.querySelector('link[href*="font-awesome"]')) {
            const faLink = document.createElement('link');
            faLink.rel = 'stylesheet';
            faLink.href = 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css';
            document.head.appendChild(faLink);
        }

        // 动态注入CSS样式
        const styleElement = document.createElement('style');
        styleElement.textContent = widgetCSS;
        document.head.appendChild(styleElement);

        // 动态创建HTML结构
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = widgetHTML;
        const floatingButton = tempDiv.querySelector('#floating-button');
        const modal = tempDiv.querySelector('#ai-chat-modal');
        document.body.appendChild(floatingButton);
        document.body.appendChild(modal);

        // --- 4. AI对话的JavaScript逻辑 ---

        // 1. 在这里替换成你自己的硅基流动API密钥
        const API_KEY = "sk-gfldszdskyvfrrjadvwybyadkxbvwceybwofupkoslnpxsik";
        const API_URL = "https://api.siliconflow.cn/v1/chat/completions";

        // DOM元素获取 (现在是在函数内部获取，因为元素是动态创建的)
        const chatHistory = document.getElementById('chat-history');
        const userInputAI = document.getElementById('user-input-ai');
        const sendButtonAI = document.getElementById('send-button-ai');
        const modalCloseBtn = document.getElementById('modal-close');

        function addMessageToHistory(text, sender) {
            const messageWrapper = document.createElement('div');
            messageWrapper.className = `message-wrapper`;
            const messageDiv = document.createElement('div');
            messageDiv.className = `message ${sender}-message`;
            messageDiv.textContent = text;
            messageWrapper.appendChild(messageDiv);
            chatHistory.appendChild(messageWrapper);
            chatHistory.scrollTop = chatHistory.scrollHeight;
        }

        function typeWriter(element, text, speed = 20) {
            return new Promise((resolve) => {
                let i = 0;
                element.textContent = '';
                function type() {
                    if (i < text.length) {
                        element.textContent += text.charAt(i);
                        i++;
                        setTimeout(type, speed);
                    } else {
                        resolve();
                    }
                }
                type();
            });
        }

        async function sendMessageToAI(userMessage) {
            if (!userMessage.trim()) return;
            addMessageToHistory(userMessage, 'user');
            userInputAI.value = '';
            const aiMessageWrapper = document.createElement('div');
            aiMessageWrapper.className = `message-wrapper`;
            const aiMessageDiv = document.createElement('div');
            aiMessageDiv.className = `message ai-message`;
            aiMessageDiv.textContent = '...';
            aiMessageWrapper.appendChild(aiMessageDiv);
            chatHistory.appendChild(aiMessageWrapper);
            chatHistory.scrollTop = chatHistory.scrollHeight;
            userInputAI.disabled = true;
            sendButtonAI.disabled = true;
            try {
                const requestBody = {
                    model: "Qwen/Qwen2-7B-Instruct",
                    messages: [{ "role": "user", "content": userMessage }],
                    stream: false
                };
                const response = await fetch(API_URL, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${API_KEY}`
                    },
                    body: JSON.stringify(requestBody)
                });
                if (!response.ok) {
                    const errorData = await response.json().catch(() => ({ error: '无法解析错误响应' }));
                    throw new Error(`API请求失败: ${response.status} ${response.statusText} - ${JSON.stringify(errorData)}`);
                }
                const data = await response.json();
                const aiResponse = data.choices[0].message.content.trim();
                await typeWriter(aiMessageDiv, aiResponse);
            } catch (error) {
                console.error('请求AI服务时出错:', error);
                aiMessageDiv.textContent = `请求出错了: ${error.message}`;
            } finally {
                userInputAI.disabled = false;
                sendButtonAI.disabled = false;
                userInputAI.focus();
            }
        }

        // --- 5. 事件监听 ---

        // 悬浮球拖动和点击逻辑
        let isDragging = false;
        let offsetX, offsetY;
        let initialX, initialY;

        floatingButton.addEventListener('mousedown', (e) => {
            isDragging = true;
            floatingButton.classList.add('dragging');
            const rect = floatingButton.getBoundingClientRect();
            offsetX = e.clientX - rect.left;
            offsetY = e.clientY - rect.top;
            initialX = rect.left;
            initialY = rect.top;
            e.preventDefault();
        });

        document.addEventListener('mousemove', (e) => {
            if (!isDragging) return;
            let newLeft = e.clientX - offsetX;
            let newTop = e.clientY - offsetY;
            const viewportWidth = window.innerWidth;
            const viewportHeight = window.innerHeight;
            const buttonWidth = floatingButton.offsetWidth;
            const buttonHeight = floatingButton.offsetHeight;
            newLeft = Math.max(0, Math.min(newLeft, viewportWidth - buttonWidth));
            newTop = Math.max(0, Math.min(newTop, viewportHeight - buttonHeight));
            floatingButton.style.left = `${newLeft}px`;
            floatingButton.style.top = `${newTop}px`;
            floatingButton.style.bottom = 'auto';
            floatingButton.style.right = 'auto';
        });

        document.addEventListener('mouseup', (e) => {
            if (!isDragging) return;
            isDragging = false;
            floatingButton.classList.remove('dragging');
            const finalRect = floatingButton.getBoundingClientRect();
            const finalX = finalRect.left;
            const finalY = finalRect.top;
            const moved = Math.abs(finalX - initialX) > 5 || Math.abs(finalY - initialY) > 5;
            if (!moved) {
                modal.style.display = 'flex';
                userInputAI.focus();
            }
        });

        // 模态框控制逻辑
        modalCloseBtn.addEventListener('click', () => {
            modal.style.display = 'none';
        });

        window.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.style.display = 'none';
            }
        });

        // 发送消息事件
        sendButtonAI.addEventListener('click', () => {
            sendMessageToAI(userInputAI.value);
        });

        userInputAI.addEventListener('keypress', (event) => {
            if (event.key === 'Enter') {
                sendMessageToAI(userInputAI.value);
            }
        });
    }

    // --- 6. 暴露全局接口并实现自动初始化 ---

    // 将初始化函数挂载到window对象上，以便在外部调用
    window.initAIChatWidget = initAIChatWidget;

    // 当脚本加载完成后，检查是否需要自动初始化
    document.addEventListener('DOMContentLoaded', () => {
        // 查找当前脚本标签
        const scripts = document.querySelectorAll('script');
        const currentScript = scripts[scripts.length - 1];

        // 如果脚本标签包含 data-auto-init="true" 属性，则自动初始化
        if (currentScript.hasAttribute('data-auto-init') && currentScript.getAttribute('data-auto-init') === 'true') {
            initAIChatWidget();
        }
    });

})(window, document);