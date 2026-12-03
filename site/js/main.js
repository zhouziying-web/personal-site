/* ==========================================================================
   页面交互
   只做两件事：① 项目列表的渲染与分类筛选 ② 浅色 / 深色主题切换并记住选择。
   数据来自 data.js（window.PROJECTS），这里不写项目内容。
   ========================================================================== */

(function () {
  "use strict";

  var STORAGE_KEY = "zhouhao-theme";
  var CATEGORY_LABELS = {
    mechanical: "机械结构",
    code: "程序与算法",
    media: "内容创作"
  };

  /* ---------- 浏览器存储：读写都包 try，被禁用时也不让页面停下来 ---------- */

  function readSavedTheme() {
    try {
      return window.localStorage.getItem(STORAGE_KEY);
    } catch (error) {
      return null;
    }
  }

  function saveTheme(theme) {
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch (error) {
      /* 存不进去就算了，页面照样能切换，只是刷新后回到浅色 */
    }
  }

  /* ---------- 主题切换 ---------- */

  var themeToggle = document.getElementById("theme-toggle");
  var themeText = themeToggle ? themeToggle.querySelector(".theme-toggle-text") : null;

  function getTheme() {
    return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);

    if (themeToggle) {
      var isDark = theme === "dark";
      themeToggle.setAttribute("aria-pressed", isDark ? "true" : "false");
    }

    if (themeText) {
      themeText.textContent = theme === "dark" ? "浅色" : "深色";
    }
  }

  if (themeToggle) {
    var saved = readSavedTheme();

    if (saved === "light" || saved === "dark") {
      applyTheme(saved);
    } else {
      applyTheme(getTheme());
    }

    themeToggle.addEventListener("click", function () {
      var next = getTheme() === "dark" ? "light" : "dark";
      applyTheme(next);
      saveTheme(next);
    });
  }

  /* ---------- 项目列表 ---------- */

  var projectList = document.getElementById("project-list");
  var filterStatus = document.getElementById("filter-status");
  var filterButtons = Array.prototype.slice.call(document.querySelectorAll(".filter-btn"));
  var projects = Array.isArray(window.PROJECTS) ? window.PROJECTS : [];

  function createCard(project) {
    var item = document.createElement("li");
    item.className = "project-card";

    var top = document.createElement("div");
    top.className = "project-top";

    var tag = document.createElement("span");
    tag.className = "project-tag";
    tag.textContent = CATEGORY_LABELS[project.category] || "未分类";

    var status = document.createElement("span");
    status.className = "project-status";
    status.textContent = project.status || "未标注";

    top.appendChild(tag);
    top.appendChild(status);

    var name = document.createElement("h3");
    name.className = "project-name";
    name.textContent = project.name;

    var desc = document.createElement("p");
    desc.className = "project-desc";
    desc.textContent = project.summary;

    var foot = document.createElement("div");
    foot.className = "project-foot";

    if (project.link) {
      var link = document.createElement("a");
      link.className = "project-link";
      link.href = project.link;
      link.target = "_blank";
      link.rel = "noopener";
      link.textContent = "查看项目 →";
      foot.appendChild(link);
    } else {
      var empty = document.createElement("span");
      empty.className = "project-link is-empty";
      empty.textContent = "暂无链接";
      foot.appendChild(empty);
    }

    item.appendChild(top);
    item.appendChild(name);
    item.appendChild(desc);
    item.appendChild(foot);

    return item;
  }

  function render(category) {
    var shown = category === "all"
      ? projects
      : projects.filter(function (project) {
          return project.category === category;
        });

    projectList.textContent = "";

    shown.forEach(function (project) {
      projectList.appendChild(createCard(project));
    });

    var label = category === "all" ? "全部" : (CATEGORY_LABELS[category] || "该分类");
    filterStatus.textContent = "正在显示" + label + " " + shown.length + " 个项目";
  }

  if (projectList && filterStatus) {
    filterButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        filterButtons.forEach(function (other) {
          other.setAttribute("aria-pressed", other === button ? "true" : "false");
        });
        render(button.getAttribute("data-category"));
      });
    });

    render("all");
  }
})();
