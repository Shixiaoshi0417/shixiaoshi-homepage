import { createRequire as __shironesCreateRequire } from 'node:module';
const require = __shironesCreateRequire(import.meta.url);

// src/user/user-config.ts
var userConfigOverrides = {};

// src/utils/config-overlay.ts
function isPlainObject(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function deepMerge(base, override) {
  if (!isPlainObject(base) || !isPlainObject(override)) return override;
  const merged = { ...base };
  for (const [key, value] of Object.entries(override)) {
    merged[key] = key in base ? deepMerge(base[key], value) : value;
  }
  return merged;
}
function withUserConfig(domain, defaults) {
  const override = userConfigOverrides[domain];
  if (override === void 0) return defaults;
  return deepMerge(defaults, override);
}

// src/config/aboutConfig.ts
var aboutConfig = withUserConfig("about", {
  enable: true,
  title: "$t:about",
  description: "$t:about"
});

// src/config/albumsConfig.ts
var albumsConfig = withUserConfig("albums", {
  enable: false,
  title: "$t:albums",
  description: "$t:albumsBanner"
});

// src/config/animeConfig.ts
var animeConfig = withUserConfig("anime", {
  /** 是否启用番剧页；false 时导航入口同步隐藏，访问 /anime/ 跳转 404 */
  enable: false,
  title: "$t:anime",
  description: "$t:animeBanner",
  /** 页面每页条数（正整数），默认 12；省略或无效值回退 12。 */
  pageSize: 12,
  /** 主数据源选择 */
  source: {
    kind: "local"
    // provider: "bangumi",
    // file: "bangumi.json",
    // fetchOnDev: true,
  },
  /** 异常降级策略（快照丢失或解析失败时回退本地数据） */
  fallback: {
    kind: "local"
  },
  /** 外部提供方配置 */
  providers: {
    bangumi: {
      enable: false,
      userId: "",
      // 填入你的 Bangumi 数字 UID 或公开用户名（测试可填 "sai"）
      cover: {
        mode: "remote"
        // "remote" 远程直链（默认，bgm.tv 无防盗链）| "local" 站内下载缓存 | "none"
      },
      request: {
        pageSize: 50,
        maxItems: 300,
        minDelayMs: 200
      }
    },
    bilibili: {
      enable: false,
      vmid: "",
      // 填入你的 B 站公开 UID
      sessdataEnv: "BILI_SESSDATA",
      cover: {
        mode: "local",
        // "local" 站内下载缓存（推荐）| "remote" 远程链接 | "none"
        useWebp: true
      },
      request: {
        pageSize: 30,
        maxItems: 300,
        minDelayMs: 300
      }
    }
  },
  /** 快照存储管理 */
  snapshot: {
    directory: "src/data/anime-snapshots",
    staleAfterDays: 30,
    keepLastValid: true
  }
});
var SAFE_FILENAME_PATTERN = /^[a-zA-Z0-9_-]+\.json$/;
function resolveAnimeOptions(config) {
  const enable = Boolean(config.enable);
  const fallback = config.fallback?.kind === "empty" ? "empty" : "local";
  const directory = typeof config.snapshot?.directory === "string" && config.snapshot.directory.trim() && !config.snapshot.directory.includes("..") ? config.snapshot.directory.trim().replace(/[\\/]+$/, "") : "src/data/anime-snapshots";
  const staleAfterDays = typeof config.snapshot?.staleAfterDays === "number" && Number.isFinite(config.snapshot.staleAfterDays) && config.snapshot.staleAfterDays > 0 ? Math.floor(config.snapshot.staleAfterDays) : 30;
  const keepLastValid = config.snapshot?.keepLastValid ?? true;
  const rawKind = config.source?.kind;
  let kind = "local";
  let provider;
  let file;
  if (rawKind === "snapshot") {
    const rawProvider = config.source?.provider;
    if (rawProvider === "bangumi" || rawProvider === "bilibili") {
      provider = rawProvider;
    }
    const rawFile = config.source?.file?.trim();
    if (rawFile && SAFE_FILENAME_PATTERN.test(rawFile) && // 若指定了 provider 但 file 误填了另一 provider 的 json，自动校正为对应 provider 的 json 文件
    !(provider === "bilibili" && rawFile === "bangumi.json") && !(provider === "bangumi" && rawFile === "bilibili.json")) {
      file = rawFile;
    } else if (provider) {
      file = `${provider}.json`;
    }
    const fetchOnDev = config.source?.fetchOnDev ?? true;
    if (file) {
      kind = "snapshot";
    }
    return Object.freeze({
      enable,
      source: Object.freeze({
        kind,
        ...provider ? { provider } : {},
        ...file ? { file } : {},
        fetchOnDev
      }),
      fallback,
      snapshot: Object.freeze({
        directory,
        staleAfterDays,
        keepLastValid
      })
    });
  }
  return Object.freeze({
    enable,
    source: Object.freeze({
      kind,
      ...provider ? { provider } : {},
      ...file ? { file } : {},
      fetchOnDev: config.source?.fetchOnDev ?? true
    }),
    fallback,
    snapshot: Object.freeze({
      directory,
      staleAfterDays,
      keepLastValid
    })
  });
}
var resolvedAnimeOptions = resolveAnimeOptions(animeConfig);

// src/config/compassConfig.ts
var compassConfig = withUserConfig("compass", {
  enable: false,
  title: "$t:compass",
  description: "$t:compassBanner"
});

// src/config/devicesConfig.ts
var devicesConfig = withUserConfig("devices", {
  enable: false,
  title: "$t:devices",
  description: "$t:devicesBanner",
  categories: [
    {
      key: "desk",
      label: "Desk Setup",
      icon: "material-symbols:desktop-windows-outline-rounded",
      description: "Workstation & home office hardware"
    },
    {
      key: "mobile",
      label: "Mobile & EDC",
      icon: "material-symbols:phone-iphone",
      description: "Daily portable devices & smart gadgets"
    },
    {
      key: "audio",
      label: "Audio & Visual",
      icon: "material-symbols:headphones-rounded",
      description: "Headphones, speakers & monitoring gears"
    },
    {
      key: "peripheral",
      label: "Peripherals",
      icon: "material-symbols:keyboard-outline-rounded",
      description: "Keyboards, mice & desk accessories"
    }
  ]
  // disabledIds: [],
});

// src/config/friendsConfig.ts
var friendsConfig = withUserConfig("friends", {
  enable: false,
  title: "$t:friends",
  description: "$t:friendsBanner",
  /** 页面每页条数（正整数），默认 12；省略或无效值回退 12。 */
  pageSize: 12
});

// src/config/gamesConfig.ts
var gamesConfig = withUserConfig("games", {
  enable: false,
  title: "$t:games",
  description: "$t:gamesBanner",
  categories: [
    {
      key: "open-world",
      label: "Open World",
      icon: "material-symbols:explore-outline-rounded",
      description: "Open-world adventures"
    },
    {
      key: "sandbox",
      label: "Sandbox",
      icon: "material-symbols:widgets-rounded",
      description: "Building, crafting & creative worlds"
    },
    {
      key: "rpg",
      label: "RPG",
      icon: "material-symbols:shield-outline-rounded",
      description: "Role-playing stories & builds"
    },
    {
      key: "action",
      label: "Action",
      icon: "material-symbols:swords-outline-rounded",
      description: "Action, fighting & shooters"
    },
    {
      key: "casual",
      label: "Casual",
      icon: "material-symbols:extension-outline-rounded",
      description: "Cozy, casual & party games"
    }
  ]
  // disabledIds: [],
});

// src/config/momentsConfig.ts
var momentsConfig = withUserConfig("moments", {
  enable: false,
  title: "$t:moments",
  description: "$t:momentsBanner"
});

// src/config/projectsConfig.ts
var projectsConfig = withUserConfig("projects", {
  enable: true,
  title: "$t:projects",
  description: "\u6B63\u5728\u6298\u817E\u7684\u4E1C\u897F\u3002\u4EE3\u7801\u3001\u8BF4\u660E\u548C\u7248\u672C\u90FD\u5728 GitHub\u3002",
  categories: [
    {
      key: "cryptography",
      label: "\u5BC6\u7801\u5B66",
      icon: "material-symbols:lock-outline-rounded"
    },
    {
      key: "android",
      label: "Android",
      icon: "material-symbols:android-rounded"
    }
  ]
});

// src/config/seriesConfig.ts
var seriesConfig = withUserConfig("series", {
  enable: false,
  title: "$t:series",
  // 空 = 使用动态汇总（「x 个系列 · y 篇文章」）
  description: "",
  cardPosition: "bottom"
});

// src/config/siteConfig.ts
var siteConfig = withUserConfig("site", {
  site: "https://www.shixiaoshi0417.com/",
  base: "/",
  title: "\u77F3\u5C0F\u77F3",
  subtitle: "\u4EE3\u7801\u3001\u65E5\u5E38\uFF0C\u8FD8\u6709\u4E00\u4E9B\u65B0\u60F3\u6CD5\u3002",
  // 电脑端顶栏标题与导航内容区域："left" 左对齐，"center" 居中。
  topAppBar: {
    contentAlign: "center"
  },
  // 显示设置面板控制：配置各项前端切换项的可见性（默认全部开启）。
  displaySettings: {
    colorStyle: true,
    // 是否展示配色风格 9 宫格
    colorSpec: true,
    // 是否展示 Color Spec 调色规范切换
    wallpaperMode: true,
    // 是否展示页面背景（纯色/横幅）切换
    layoutMode: true,
    // 是否展示文章列表布局（列表/网格）切换
    reduceMotion: true,
    // 是否展示减少动效切换
    texture: true
    // 是否展示背景纹理选择
  },
  lang: "zh_CN",
  // Language code, e.g. 'en', 'zh_CN', 'ja', etc.
  // IANA time zone for precise post and moment timestamps. It is independent of lang.
  timeZone: "Asia/Shanghai",
  themeColor: {
    hue: 190,
    // Default hue 0-360. 站点设计默认粉紫（偏二次元）；262 紫 / 345 粉 也可选
    fixed: false,
    // Hide the theme color picker for visitors
    // Dynamic Material 3 palette style (TonalSpot/Vibrant/Content/Expressive/Rainbow/FruitSalad/Monochrome/Neutral/Fidelity)
    style: "neutral",
    // Design spec version: "2021" (MD3) or "2025" (M3 Expressive)。角色集一致，
    // 差异仅在调色板派生（库的 colorSpec 静态为 2025 委托）
    spec: "2025"
  },
  // 默认页面背景模式："banner" 使用壁纸横幅，"none" 使用主题纯色。
  // 访客在“显示设置”中的选择会保存在浏览器中，并覆盖这里的默认值。
  wallpaperMode: {
    defaultMode: "banner"
  },
  // 页面背景纹理系统配置（5 大精美预设 + 零开销 HCT 动态取色）
  texture: {
    enable: true,
    // 是否启用背景纹理系统
    defaultPreset: "none",
    // 默认纹理预设："none" | "starlight" | "cyber-dots" | "topography" | "geometric" | "sakura"
    defaultOpacity: 0.12,
    // 默认纹理浓度 (0.05 ~ 0.25)
    allowMotion: true
    // 是否允许背景微动效（开启 reduced-motion 时自动静止）
  },
  banner: {
    // 推荐将图片放入 src/assets，并填写相对 src 的路径，以启用构建期 AVIF/WebP 响应式优化。
    // 以 "/" 开头的 public 路径与远程 URL 仍可用，但会保留原图、不生成候选。
    // desktop 用于 >= 1024px；mobile 仅用于 < 1024px 的首页，手机非首页不显示壁纸。
    // 数组顺序就是轮播顺序；只需要静态 Banner 时，每组保留一张图片即可。
    src: {
      desktop: ["assets/personal/zhuang-fangyi-rain.png"],
      mobile: ["assets/personal/zhuang-fangyi-rain.png"]
    },
    // 图片裁切焦点："top"、"center" 或 "bottom"。
    position: "center",
    dim: {
      // 在图片上覆盖黑色遮罩以提高标题和顶部栏的对比度；opacity 范围为 0-1。
      enable: true,
      opacity: 0.24
    },
    homeText: {
      // 仅在首页 Banner 中显示，标题与副标题会上下居中排列。
      enable: true,
      title: "\u77F3\u5C0F\u77F3",
      subtitle: ["\u4EE3\u7801\u3001\u65E5\u5E38\uFF0C\u8FD8\u6709\u4E00\u4E9B\u65B0\u60F3\u6CD5\u3002"],
      typewriter: {
        // 保留静态副标题，避免循环打字影响阅读。
        enable: false,
        // 打字速度（每个字符间隔，毫秒）。
        speed: 100,
        // 回退反向删除速度（每个字符间隔，毫秒）。
        deleteSpeed: 50,
        // 打字完成后停顿时间，单位为毫秒。
        pauseTime: 2e3,
        // 完成后是否循环播放；关闭表示只播放一次。
        loop: true
      }
    },
    carousel: {
      // 是否开启多张图片自动轮播；多张图片时生效，单张图片时自动降级为静态展示。
      enable: true,
      // 轮播切换间隔时间（毫秒），运行时最小值限制为 3000ms。
      interval: 6e3,
      // 交叉淡入淡出（Crossfade）过渡时长（毫秒，默认 1200ms）。
      fadeDuration: 1200,
      // 运镜呼吸动画模式："ken-burns"（默认，循环运镜）| "zoom-in"（推进）| "zoom-out"（拉远）| "pan-left"（左移）| "pan-right"（右移）| "none"（无运镜）。
      animation: "none"
    },
    waves: {
      // 在 Banner 底部渲染页面背景色水波纹；关闭后不输出波浪 DOM。
      enable: true
    }
  },
  // Markdown 正文图片处理；仅匹配远程图片，不会产生额外网络请求或客户端代码。
  imageOptimization: {
    // 为需要防盗链兼容的图片 CDN 添加 referrerpolicy="no-referrer"，支持通配符。
    noReferrerDomains: ["*.hdslb.com"]
  },
  toc: {
    enable: true,
    // Display the table of contents on the right side of the post
    depth: 2
    // Maximum heading depth to show in the table, from 1 to 3
  },
  progressIndicator: {
    // 进度条预设样式：dual 双向扫描（官方默认双线）/ single 单向扫描（单线）
    style: "dual"
  },
  favicon: [
    // 浏览器标签页图标，路径相对于 public 目录。
    { src: "/favicon/avatar-16.png", sizes: "16x16" },
    { src: "/favicon/avatar-32.png", sizes: "32x32" },
    { src: "/favicon/avatar-192.png", sizes: "192x192" }
  ]
});

// src/config/skillsConfig.ts
var skillsConfig = withUserConfig("skills", {
  enable: false,
  title: "$t:skills",
  description: "$t:skillsBanner",
  categories: [
    {
      key: "frontend",
      label: "Frontend",
      icon: "material-symbols:web-rounded"
    },
    {
      key: "backend",
      label: "Backend",
      icon: "material-symbols:dns-rounded"
    },
    {
      key: "tooling",
      label: "Tooling",
      icon: "material-symbols:construction-rounded"
    }
  ]
  // disabledNames: [],
});

// src/config/timelineConfig.ts
var timelineConfig = withUserConfig("timeline", {
  enable: false,
  title: "$t:timeline",
  description: "$t:timelineBanner",
  categories: [
    {
      key: "milestone",
      label: "Milestones",
      icon: "material-symbols:flag-rounded"
    },
    {
      key: "project",
      label: "Projects",
      icon: "material-symbols:code-rounded"
    },
    {
      key: "career",
      label: "Career",
      icon: "material-symbols:work-rounded"
    },
    {
      key: "education",
      label: "Education",
      icon: "material-symbols:school-rounded"
    },
    {
      key: "life",
      label: "Life",
      icon: "material-symbols:favorite-rounded"
    }
  ],
  order: "desc"
  // disabledTitles: [],
});

// src/config/sitemapFilter.ts
function getDisabledPages() {
  const disabled = [];
  if (skillsConfig.enable === false) disabled.push("skills");
  if (projectsConfig.enable === false) disabled.push("projects");
  if (timelineConfig.enable === false) disabled.push("timeline");
  if (devicesConfig.enable === false) disabled.push("devices");
  if (gamesConfig.enable === false) disabled.push("games");
  if (animeConfig.enable === false) disabled.push("anime");
  if (aboutConfig.enable === false) disabled.push("about");
  if (friendsConfig.enable === false) disabled.push("friends");
  if (momentsConfig.enable === false) disabled.push("moments");
  if (albumsConfig.enable === false) disabled.push("albums");
  if (compassConfig.enable === false) disabled.push("compass");
  if (seriesConfig.enable === false) disabled.push("series");
  return disabled;
}
function isSitemapPageAllowed(pageUrl, basePath = siteConfig.base ?? "/") {
  const pathname = new URL(pageUrl, "https://sitemap.invalid").pathname;
  const base = new URL(
    `/${basePath.split("/").filter(Boolean).join("/")}`,
    "https://sitemap.invalid"
  ).pathname;
  const relative = base !== "/" && pathname.startsWith(`${base}/`) ? pathname.slice(base.length) : pathname === base ? "" : pathname;
  const [page] = relative.split("/").filter(Boolean);
  return !getDisabledPages().includes(page ?? "");
}
export {
  getDisabledPages,
  isSitemapPageAllowed
};
