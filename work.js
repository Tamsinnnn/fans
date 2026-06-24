<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>个人存稿库</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
            font-family: "Microsoft Yahei", sans-serif;
        }
        body {
            background: #ffffff;
            color: #333;
            padding: 20px;
            max-width: 800px;
            margin: 0 auto;
        }
        /* 登录样式 */
        .login-box {
            max-width: 400px;
            margin: 100px auto;
            padding: 30px;
            border: 1px solid #eee;
            border-radius: 8px;
        }
        .login-box h2 {
            text-align: center;
            margin-bottom: 20px;
        }
        input, textarea {
            width: 100%;
            padding: 10px;
            margin: 10px 0;
            border: 1px solid #ddd;
            border-radius: 6px;
            outline: none;
        }
        button {
            padding: 8px 16px;
            border: none;
            border-radius: 6px;
            cursor: pointer;
            margin: 5px;
        }
        /* 顶部导航 */
        .top-bar {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 25px;
            padding-bottom: 10px;
            border-bottom: 1px solid #eee;
        }
        .btn-new {
            background: #555;
            color: #fff;
        }
        .btn-logout {
            background: #f5f5f5;
        }
        /* 稿件列表（备忘录样式） */
        .work-item {
            padding: 18px;
            border: 1px solid #eee;
            border-radius: 8px;
            margin-bottom: 12px;
        }
        .work-item h3 {
            font-size: 16px;
            margin-bottom: 8px;
        }
        .work-info {
            font-size: 12px;
            color: #999;
            margin-bottom: 10px;
        }
        .work-content {
            font-size: 14px;
            line-height: 1.6;
            margin-bottom: 12px;
            max-height: 120px;
            overflow: hidden;
        }
        /* 按钮样式 */
        .btn-edit { background: #ffd43b; color: #333; }
        .btn-preview { background: #51cf66; color: #fff; }
        .btn-export { background: #4dabf7; color: #fff; }
        .btn-delete { background: #ff6b6b; color: #fff; }
        .btn-save { background: #555; color: #fff; }
        .btn-back { background: #f5f5f5; }
        /* 编辑页面 */
        .edit-page {
            display: none;
        }
        /* 预览页面 */
        .preview-page {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: #fff;
            padding: 30px;
            overflow-y: auto;
            display: none;
        }
        .preview-header {
            display: flex;
            justify-content: space-between;
            margin-bottom: 20px;
        }
        .empty-tip {
            text-align: center;
            color: #999;
            padding: 50px 0;
        }
        .hidden {
            display: none !important;
        }
        .show {
            display: block !important;
        }
    </style>
</head>
<body>

<!-- 登录页面 -->
<div id="loginPage" class="login-box">
    <h2>存稿库登录</h2>
    <input type="password" id="pwd" placeholder="请输入登录密码">
    <button onclick="login()" style="width:100%;background:#555;color:#fff">登录</button>
    <p style="margin-top:10px;text-align:center;font-size:12px;color:#999">默认密码：writer01</p>
</div>

<!-- 主页面：稿件列表（登录后直接显示） -->
<div id="mainPage" class="hidden">
    <div class="top-bar">
        <h2>我的稿件</h2>
        <div>
            <button onclick="toEdit()" class="btn-new">新建稿件</button>
            <button onclick="logout()" class="btn-logout">退出</button>
        </div>
    </div>

    <!-- 稿件列表 -->
    <div id="workList"></div>
</div>

<!-- 编辑页面（新建/修改稿件） -->
<div id="editPage" class="edit-page">
    <div class="top-bar">
        <h2 id="editPageTitle">新建稿件</h2>
        <button onclick="backToList()" class="btn-back">返回</button>
    </div>
    <input type="hidden" id="editId">
    <input type="text" id="title" placeholder="标题">
    <input type="text" id="cp" placeholder="CP">
    <input type="text" id="warn" placeholder="预警">
    <textarea id="content" placeholder="正文内容" rows="10"></textarea>
    <button onclick="saveWork()" class="btn-save">保存稿件</button>
</div>

<!-- 预览页面 -->
<div id="previewPage" class="preview-page">
    <div class="preview-header">
        <h2 id="previewTitle"></h2>
        <button onclick="closePreview()">关闭</button>
    </div>
    <div id="previewContent"></div>
</div>

<script>
    // 配置
    const PASSWORD = "writer01";
    const STORAGE_KEY = "my_memo_works";

    // 页面元素
    const loginPage = document.getElementById("loginPage");
    const mainPage = document.getElementById("mainPage");
    const editPage = document.getElementById("editPage");
    const previewPage = document.getElementById("previewPage");

    // 登录
    function login() {
        if (document.getElementById("pwd").value === PASSWORD) {
            loginPage.classList.add("hidden");
            mainPage.classList.remove("hidden");
            renderList();
        } else {
            alert("密码错误");
        }
    }

    // 退出登录
    function logout() {
        mainPage.classList.add("hidden");
        loginPage.classList.remove("hidden");
        document.getElementById("pwd").value = "";
    }

    // 切换到编辑页（新建）
    function toEdit() {
        mainPage.classList.add("hidden");
        editPage.classList.add("show");
        document.getElementById("editPageTitle").innerText = "新建稿件";
        document.getElementById("editId").value = "";
        document.getElementById("title").value = "";
        document.getElementById("cp").value = "";
        document.getElementById("warn").value = "";
        document.getElementById("content").value = "";
    }

    // 返回稿件列表
    function backToList() {
        editPage.classList.remove("show");
        mainPage.classList.remove("hidden");
    }

    // 数据操作
    function getWorks() {
        return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    }
    function setWorks(list) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    }

    // 保存稿件（新建+编辑）
    function saveWork() {
        const title = document.getElementById("title").value.trim();
        const content = document.getElementById("content").value.trim();
        if (!title || !content) {
            alert("标题和正文不能为空");
            return;
        }

        const works = getWorks();
        const id = document.getElementById("editId").value || Date.now().toString();
        const data = {
            id: id,
            title: title,
            cp: document.getElementById("cp").value || "无",
            warn: document.getElementById("warn").value || "无",
            content: content,
            time: new Date().toLocaleString()
        };

        // 修改稿件
        if (document.getElementById("editId").value) {
            const index = works.findIndex(item => item.id === id);
            works[index] = data;
        } else {
            // 新增稿件
            works.unshift(data);
        }

        setWorks(works);
        alert("保存成功");
        backToList();
        renderList();
    }

    // 渲染稿件列表
    function renderList() {
        const list = getWorks();
        const dom = document.getElementById("workList");
        
        if (list.length === 0) {
            dom.innerHTML = '<p class="empty-tip">暂无稿件，点击右上角新建稿件</p>';
            return;
        }

        let html = "";
        list.forEach(item => {
            html += `
            <div class="work-item">
                <h3>${item.title}</h3>
                <div class="work-info">CP：${item.cp} | 预警：${item.warn} | ${item.time}</div>
                <div class="work-content">${item.content}</div>
                <div>
                    <button onclick="editWork('${item.id}')" class="btn-edit">编辑</button>
                    <button onclick="previewWork('${item.id}')" class="btn-preview">预览</button>
                    <button onclick="exportWork('${item.id}')" class="btn-export">导出</button>
                    <button onclick="deleteWork('${item.id}')" class="btn-delete">删除</button>
                </div>
            </div>
            `;
        });
        dom.innerHTML = html;
    }

    // 编辑稿件
    function editWork(id) {
        const works = getWorks();
        const data = works.find(item => item.id === id);
        
        mainPage.classList.add("hidden");
        editPage.classList.add("show");
        document.getElementById("editPageTitle").innerText = "编辑稿件";
        
        document.getElementById("editId").value = data.id;
        document.getElementById("title").value = data.title;
        document.getElementById("cp").value = data.cp;
        document.getElementById("warn").value = data.warn;
        document.getElementById("content").value = data.content;
    }

    // 预览稿件
    function previewWork(id) {
        const works = getWorks();
        const data = works.find(item => item.id === id);
        
        document.getElementById("previewTitle").innerText = data.title;
        document.getElementById("previewContent").innerHTML = `
            <p>CP：${data.cp}</p>
            <p>预警：${data.warn}</p>
            <p>创建时间：${data.time}</p>
            <hr style="margin:15px 0">
            <div style="line-height:1.8;white-space:pre-line">${data.content}</div>
        `;
        previewPage.style.display = "block";
    }

    // 关闭预览
    function closePreview() {
        previewPage.style.display = "none";
    }

    // 导出稿件
    function exportWork(id) {
        const works = getWorks();
        const data = works.find(item => item.id === id);
        const text = `标题：${data.title}\nCP：${data.cp}\n预警：${data.warn}\n时间：${data.time}\n\n${data.content}`;
        const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = data.title + ".txt";
        a.click();
    }

    // 删除稿件
    function deleteWork(id) {
        if (!confirm("确定删除此稿件？删除后无法恢复")) return;
        const works = getWorks();
        const newWorks = works.filter(item => item.id !== id);
        setWorks(newWorks);
        renderList();
        alert("删除成功");
    }
</script>
</body>
</html>
