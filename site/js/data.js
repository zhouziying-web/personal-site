/* ==========================================================================
   项目数据文件
   这里只放数据，不放任何显示逻辑；改项目内容只改这个文件。
   category 的取值要和 index.html 里按钮的 data-category 对应：
     mechanical -> 机械结构   code -> 程序与算法   media -> 内容创作
   ========================================================================== */

window.PROJECTS = [
  {
    name: "模块化水下探测辅助机器人",
    category: "mechanical",
    summary:
      "低成本、能拆装的框架式机身，目标先做通水下推进和姿态控制。机械结构和装配调试由我负责，计划 2027 年做出第一代样机。",
    status: "构想中",
    link: ""
  },
  {
    name: "宿舍空气质量监测仪",
    category: "code",
    summary:
      "温湿度、二氧化碳、甲醛三类传感器采集，数据在手机端查看。先把采集和显示跑稳，再考虑报警和曲线。",
    status: "在学",
    link: ""
  },
  {
    name: "个人主页（本站）",
    category: "code",
    summary:
      "手写 HTML、CSS、JavaScript，没有用框架。包含项目分类筛选、浅色 / 深色主题切换，项目数据放在独立的 data.js 里。",
    status: "已完成",
    link: ""
  },
  {
    name: "抖音 / B 站账号运营",
    category: "media",
    summary:
      "选题、拍摄、剪辑、封面排版一条线自己走，独立运营约三个月。这一段主要练的是把想法讲清楚、按时交东西。",
    status: "进行中",
    link: ""
  },
  {
    name: "小型减速箱结构练习",
    category: "mechanical",
    summary:
      "用 SolidWorks 画零件图和装配图，练习配合、公差和出图规范，目前是课程练习，还没有实物。",
    status: "已完成",
    link: ""
  }
];
