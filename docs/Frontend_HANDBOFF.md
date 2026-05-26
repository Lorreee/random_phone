# 前端交接文档 - 后端 API 集成

> **来源**: 张大侠（后端开发）
> **日期**: 2026-05-26
> **PRD**: docs/prd/random-chinese-phone-generator.md
> **后端 PR**: `task/backend-api-20260526-095200`（待合并）

---

## 概述

后端手机号生成 API 已开发完成，前端需要将原来的纯前端随机生成逻辑替换为调用后端 API。

## 后端 API 信息

**服务地址**: `http://localhost:3000`（开发环境）

**启动方式**:
```bash
cd backend
npm install
npm start
```

---

## API 接口

### POST /api/phones/generate

生成随机中国手机号。

#### 请求

```http
POST /api/phones/generate
Content-Type: application/json

{
  "count": 5
}
```

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| count | number | 是 | 生成数量，范围 1-10 |

#### 成功响应 (200)

```json
{
  "phones": ["13812345678", "19987654321", "15600001234", "17012345678", "18800009999"],
  "count": 5,
  "timestamp": "2026-05-26T01:57:28.967Z"
}
```

| 字段 | 类型 | 说明 |
|------|------|------|
| phones | string[] | 手机号数组，每个都是 11 位数字 |
| count | number | 实际生成数量 |
| timestamp | string | ISO 8601 时间戳 |

#### 错误响应 (400)

```json
{
  "error": "BAD_REQUEST",
  "message": "count must be between 1 and 10"
}
```

#### 错误响应 (500)

```json
{
  "error": "INTERNAL_ERROR",
  "message": "An unexpected error occurred"
}
```

---

## 前端集成示例

### 替换原来的生成函数

**原来的纯前端逻辑**（需要删除）:
```javascript
function randomPhone() {
  const prefixes = [130, 131, /* ... */];
  const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
  // ... 本地生成逻辑
}
```

**替换为调用后端 API**:
```javascript
/**
 * 调用后端 API 生成手机号
 * @param {number} count - 生成数量 (1-10)
 * @returns {Promise<string[]>} 手机号数组
 */
async function fetchPhones(count = 1) {
  const response = await fetch('http://localhost:3000/api/phones/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ count })
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || '生成失败');
  }

  const data = await response.json();
  return data.phones;
}
```

### 完整集成示例

```javascript
// 按钮点击事件处理
document.getElementById('generate-btn').addEventListener('click', async () => {
  const count = parseInt(document.getElementById('count').value, 10);
  const resultsList = document.getElementById('results-list');
  const resultsEmpty = document.getElementById('results-empty');

  try {
    // 显示加载状态
    resultsList.innerHTML = '<div class="loading">生成中...</div>';
    resultsEmpty.style.display = 'none';

    // 调用后端 API
    const phones = await fetchPhones(count);

    // 渲染结果
    resultsList.innerHTML = '';
    phones.forEach(phone => {
      const div = document.createElement('div');
      div.className = 'phone-item';
      div.innerHTML = `
        <span class="phone-number">${phone}</span>
        <button class="btn btn-copy" onclick="copyPhone('${phone}', this)">复制</button>
      `;
      resultsList.appendChild(div);
    });
    resultsList.style.display = 'block';

  } catch (err) {
    resultsList.style.display = 'none';
    resultsEmpty.style.display = 'block';
    resultsEmpty.textContent = `生成失败：${err.message}`;
  }
});

// 复制函数保持不变
function copyPhone(phone, btn) {
  navigator.clipboard.writeText(phone).then(() => {
    btn.textContent = '已复制';
    btn.classList.add('copied');
    setTimeout(() => {
      btn.textContent = '复制';
      btn.classList.remove('copied');
    }, 1000);
  });
}
```

### 错误处理增强

```javascript
// 网络错误处理
async function fetchPhones(count = 1) {
  try {
    const response = await fetch('http://localhost:3000/api/phones/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ count })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message);
    }

    const data = await response.json();
    return data.phones;
  } catch (err) {
    if (err instanceof TypeError && err.message === 'Failed to fetch') {
      throw new Error('无法连接到后端服务，请确认服务已启动');
    }
    throw err;
  }
}
```

---

## CORS 说明

后端已配置 CORS 支持，允许跨域请求。前端可以部署在任何域名，直接调用后端 API。

```javascript
// CORS 已启用，以下代码可以正常工作
fetch('http://different-domain.com:3000/api/phones/generate', { ... })
```

---

## 需要修改的文件

根据之前的前端代码（`index.html`），需要修改的部分：

| 原逻辑 | 新逻辑 |
|--------|--------|
| `randomPhone()` 函数 | 删除，替换为 `fetchPhones()` |
| `generateBatch()` 调用 | 改为调用 `fetchPhones(count)` |
| 前端号段常量 `PREFIXES` | 删除（后端负责） |
| 前端生成逻辑 | 删除，改为 API 调用 |
| 复制功能 | 保持不变 |
| 历史记录 | 保持不变（前端会话内存储） |

---

## 验证清单

- [ ] 后端服务已启动（`npm start`）
- [ ] 前端可以成功调用 API 并显示手机号
- [ ] 批量生成（1-10个）功能正常
- [ ] 复制功能正常工作
- [ ] 错误状态处理正确（服务不可达、参数错误等）
- [ ] 移动端和桌面端布局正常
- [ ] 控制台无错误

---

## 联系方式

如有问题，联系后端开发（张大侠）。

**后端代码位置**:
- Worktree: `/Users/apple/.qoderwake/data/workers/eb0804fff79a/project/proj_f627278d/random_phone-backend-20260526-095200`
- 分支: `task/backend-api-20260526-095200`
