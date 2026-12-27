# 个人空间封面 16:10 · Bilibili-Evolved 组件

把哔哩哔哩个人空间（`space.bilibili.com`）里的视频封面从 16:9 恢复成 16:10，让按 16:10 设计的封面完整显示，不再被上下裁切。

| 关闭组件（16:9，上下被裁） | 开启组件（16:10，完整显示） |
| --- | --- |
| ![before](docs/before.png) | ![after](docs/after.png) |

## 安装

### 方式一：链接添加（推荐）

在 Bilibili-Evolved 设置面板 → 功能库 → **链接添加** 中粘贴下面任意一条链接并安装，然后刷新个人空间页面。

- GitHub Raw：

  ```text
  https://raw.githubusercontent.com/Smobniar/bilibili-space-cover-16-10/main/registry/dist/components/style/space-cover-16-10.js
  ```

- jsDelivr（国内访问通常更快）：

  ```text
  https://cdn.jsdelivr.net/gh/Smobniar/bilibili-space-cover-16-10@main/registry/dist/components/style/space-cover-16-10.js
  ```

### 方式二：本地浏览

下载 [`registry/dist/components/style/space-cover-16-10.js`](registry/dist/components/style/space-cover-16-10.js)，在 功能库 → **本地浏览** 中选择该文件。

安装后可在设置面板的「样式」分类中找到 **「个人空间封面 16:10」**，默认开启，支持实时开关（无需刷新页面）。

## 功能说明

- 生效页面：`https://space.bilibili.com/*`
- 生效对象：个人空间中使用标准视频卡片（`.bili-video-card__cover`）的封面，包括主页的视频列表、投稿视频（网格 / 列表模式）、收藏等
- 不处理：动态页的 `.bili-dyn-card-video__cover`（其高度由整行布局决定，不是独立的 16:9 容器）、图文 / 专栏封面、收藏夹文件夹封面

## 原理

1. **改容器比例**：空间页视频卡片的封面比例来自 CSS 变量 `--bili-cover-card-ratio`（B 站当前为 `56.25%`，即 16:9）。组件在 `.space-main .bili-video-card__cover` 上将其覆盖为 `62.5%`（16:10）。
2. **改图片请求**：仅改容器不够——B 站请求封面图时已经让 CDN 按 16:9 裁切（如 `@672w_378h_1c.webp`），上下内容在图片层面就已经丢了。组件同时把地址里的高度按 16:10 重算（`672w_378h` → `672w_420h`），让 CDN 返回 16:10 的图，原本按 16:10 上传的封面即可完整显示。
3. **动态内容**：使用 `MutationObserver` 监听新增卡片和 `src` 变化（滚动加载、切换排序、切换网格 / 列表模式等），新出现的封面也会自动处理。
4. **实时开关**：关闭组件时断开监听，并把图片地址恢复为原始地址。

## 注意事项

- 原本就是 16:9 的封面在 16:10 容器里会被左右轻微裁切，这是比例差异导致的正常现象。
- 如果以后 B 站改回 16:10，或修改了卡片类名 / 结构，本组件可能需要更新。
- 仅适用于 Bilibili-Evolved 组件系统（v2），已在 core 2.12.1 下测试。

## 目录结构

```text
registry/
├── lib/components/style/space-cover-16-10/   # 组件源码（与 Bilibili-Evolved 仓库结构一致）
│   ├── index.ts
│   ├── index.md
│   └── space-cover-16-10.scss
└── dist/components/style/space-cover-16-10.js # 构建产物（安装时使用）
docs/                                          # README 截图
```

## 开发 / 重新构建

源码按 Bilibili-Evolved 官方组件结构组织。将 `registry/lib/components/style/space-cover-16-10/` 复制到 Bilibili-Evolved 仓库的相同路径，使用其构建流程构建后，产物会输出到 `registry/dist/components/style/space-cover-16-10.js`。

## License

[MIT](LICENSE)
