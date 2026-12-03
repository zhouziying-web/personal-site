# F2 · 主题切换按钮点击无反应：错误分析与修复记录

## 1. 环境与版本

| 项目 | 值 |
| --- | --- |
| 浏览器 | Microsoft Edge 158.0.4370.33（Chromium 158） |
| 操作系统 | Windows 11 |
| 页面 | `practice/theme-bug/buggy.html`（有 bug 的版本）、`practice/theme-bug/fixed.html`（修复后） |
| 打开方式 | `python -m http.server` 起本地服务，访问 `http://127.0.0.1:8123/practice/theme-bug/buggy.html` |
| 记录方式 | 开发者工具 Console 直接看报错；另用 CDP 脚本抓 `Runtime.exceptionThrown`，当时的原始输出没有随包保留，下面的报错文本是照 Console 实际显示抄下来的 |

## 2. 复现步骤

1. 打开 `buggy.html`；
2. 打开开发者工具，切到 Console 面板；
3. 刷新页面，观察 Console；
4. 用鼠标点「切换主题」按钮，观察页面背景是否变化。

## 3. 预期行为与实际行为

| | 说明 |
| --- | --- |
| 预期 | 页面加载无报错；点一次按钮背景变深（`#202020`）、文字变白，再点一次回到白底黑字 |
| 实际 | 页面加载时 Console 直接报错；按钮能点到但没有反应，连点多次背景始终是白色 |

## 4. 控制台报错（原文）

```
Uncaught TypeError: Cannot read properties of null (reading 'addEventListener')
    at http://127.0.0.1:8123/practice/theme-bug/buggy.html:26:12
```

同一个异常也被 CDP 脚本抓到了 `Runtime.exceptionThrown` 事件里，原样是：

```json
{"exceptions":["TypeError: Cannot read properties of null (reading 'addEventListener')\n    at http://127.0.0.1:8123/practice/theme-bug/buggy.html:26:12"],"consoleErrors":[],"failedRequests":[]}
```

（上面这行是从当时脚本输出里抄下来的；那份 json 文件留在我本机的工作目录里，没有打进提交包。修复后的版本同一脚本抓到的是三个空数组。）

## 5. 根本原因

页面上的按钮是 `<button id="theme-toggle">`，而脚本里查的是 `#theme`：

```js
const button = document.querySelector("#theme");   // ← 查找 id="theme" 的元素
button.addEventListener("click", () => { ... });   // ← 对 null 调用方法，抛 TypeError
```

`querySelector("#theme")` 按 id 精确匹配，页面里没有 `id="theme"` 的元素，所以返回 `null`。
对 `null` 调用 `addEventListener` 会抛 `TypeError: Cannot read properties of null`。
脚本在抛错的那一行就中断了，后面的 `addEventListener` 从来没执行成功，
所以按钮上根本没有绑定点击事件 —— 这才是「点了没反应」的原因。

样式那一侧是好的：`body.dark { background:#202020; color:white }` 规则本身没问题，
`classList.toggle("dark")` 的写法也没问题，唯一错的是选择器和 HTML 的 id 对不上。

## 6. 最小修复

只改一个选择器，其余一行不动：

```diff
-    const button = document.querySelector("#theme");
+    const button = document.querySelector("#theme-toggle");
```

修复后文件：`practice/theme-bug/fixed.html`。

## 7. 修复后的实际验证

用脚本真实点击按钮并读取计算样式，结果如下：

| 步骤 | body 的 class | 背景色 | 文字色 | Console |
| --- | --- | --- | --- | --- |
| 打开页面 | `""` | `rgb(255, 255, 255)` | `rgb(0, 0, 0)` | 无报错 |
| 点第 1 次 | `"dark"` | `rgb(32, 32, 32)` | `rgb(255, 255, 255)` | 无报错 |
| 点第 2 次 | `""` | `rgb(255, 255, 255)` | `rgb(0, 0, 0)` | 无报错 |

结论：连点两次可以在深色和浅色之间来回切换，修复版页面全程没有报错。

## 8. 怎样让主题选择在刷新后保留（在 F3 里实现）

思路是「存 + 读」两个动作，并且读写都要考虑浏览器存储被禁用的情况：

1. **读**：放在 `<head>` 里的内联脚本，在页面绘制之前执行。先从 `localStorage` 取
   `zhouhao-theme`，取到 `dark` / `light` 就写到 `<html data-theme="…">` 上，这样刷新时不会先闪一下浅色；
2. **写**：点击主题按钮时切换 `data-theme`，同时 `localStorage.setItem("zhouhao-theme", 主题)`；
3. **兜底**：`localStorage` 在隐私模式或被策略禁用时会直接抛异常，
   所以 `getItem` / `setItem` 都包在 `try … catch` 里；取不到就用浅色，存不进去就只在本次浏览有效，
   页面照常显示、按钮照常能切换，不会因为未捕获的异常整个脚本停掉。

F3 的实际实现见 `site/index.html` 的内联脚本和 `site/js/main.js` 的 `readSavedTheme` / `saveTheme`，
验证结果见 `docs/verification.md` 第 4 节。
