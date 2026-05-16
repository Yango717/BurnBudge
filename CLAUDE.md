# 烧钱日记 — 项目指引

## 项目简介

一个 Windows 桌面记账软件，基于 Electron 构建。支持消费录入、分类预算管理、图表统计、搜索筛选、Excel 导出。

**用户身份**：不懂代码的小白用户，沟通时避免技术术语，使用直观的视觉方式确认需求。

---

## 文档索引

| 文档 | 路径 | 说明 |
|------|------|------|
| 需求规格 | [docs/requirements.md](docs/requirements.md) | 完整功能需求清单 |
| 设计规范 | [docs/design-spec.md](docs/design-spec.md) | UI 配色、布局、组件样式标准 |
| 技术选型 | [docs/tech-stack.md](docs/tech-stack.md) | 技术栈与版本说明 |
| 开发流程 | [docs/dev-process.md](docs/dev-process.md) | 分支策略、提交规范、验证流程 |
| 设计文档 | [docs/specs/2026-05-13-记账软件-设计文档.md](docs/specs/2026-05-13-%E8%AE%B0%E8%B4%A6%E8%BD%AF%E4%BB%B6-%E8%AE%BE%E8%AE%A1%E6%96%87%E6%A1%A3.md) | 原始设计方案存档 |
| 开发日志 | [devlogs/](devlogs/) | 每日开发记录 |

---

## 工作原则

1. **小步推进**：一次只做一个模块，完成并验证后再做下一个
2. **先确认再动手**：涉及 UI 或功能变更时，先和用户确认再改代码
3. **保持可运行**：每个 Phase 结束后软件必须能正常启动和使用
4. **配色严格遵循**：[docs/design-spec.md](docs/design-spec.md) 中的色值，不得随意改动
5. **不得主动提交 git**：只有用户明确要求时才 commit

---

## 开发阶段

当前开发遵循 Claude Code 开发计划中定义的 Phase：

- **Phase 0**：项目基础设施 ✅ 进行中
- **Phase 1**：Electron 空壳
- **Phase 2**：数据层
- **Phase 3**：四大页面
- **Phase 4**：打包发布

---

## 会话结束前

每个会话结束前，必须将今日完成事项和待办事项追加写入 `devlogs/YYYY-MM-DD.md`。
