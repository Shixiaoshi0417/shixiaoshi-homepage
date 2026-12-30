import { createRequire as __shironesCreateRequire } from 'node:module';
const require = __shironesCreateRequire(import.meta.url);

// src/data/music.ts
var musicTracks = [
  {
    id: "dazbee",
    title: "\u53E3\u7B1B\u3067\u611B\u306F\u6B4C\u3048\u306A\u3044",
    artist: "Dazbee",
    cover: "assets/images/music/dazbee.webp",
    coverHD: "assets/images/music/hd/dazbee.webp",
    source: "/assets/music/url/dazbee.mp3",
    duration: 241
  },
  {
    id: "hitori",
    title: "\u3072\u3068\u308A\u4E0A\u624B",
    artist: "Kaya",
    cover: "assets/images/music/hitori.webp",
    coverHD: "assets/images/music/hd/hitori.webp",
    source: "/assets/music/url/hitori.mp3",
    duration: 253
  },
  {
    id: "xryx",
    title: "\u7729\u8000\u591C\u884C",
    artist: "\u30B9\u30EA\u30FC\u30BA\u30D6\u30FC\u30B1",
    cover: "assets/images/music/xryx.webp",
    coverHD: "assets/images/music/hd/xryx.webp",
    source: "/assets/music/url/xryx.mp3",
    duration: 245
  },
  {
    id: "cl",
    title: "\u6625\u96F7\u306E\u9803",
    artist: "22/7",
    cover: "assets/images/music/cl.webp",
    coverHD: "assets/images/music/hd/cl.webp",
    source: "/assets/music/url/cl.mp3",
    duration: 242
  }
];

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

// src/utils/music/cover-shapes.ts
var MUSIC_COVER_EFFECTS = [
  "rotating-cookie",
  "swaying-square",
  "circle",
  "rounded-square",
  "disc",
  "slanted"
];
function isMusicCoverEffect(value) {
  return typeof value === "string" && MUSIC_COVER_EFFECTS.includes(value);
}
function filletedPolygon(vertices, radius) {
  const fmt = (value) => Number(value.toFixed(4));
  const tangents = vertices.map((vertex, i) => {
    const prev = vertices[(i + vertices.length - 1) % vertices.length];
    const next = vertices[(i + 1) % vertices.length];
    const d1 = [vertex[0] - prev[0], vertex[1] - prev[1]];
    const d2 = [next[0] - vertex[0], next[1] - vertex[1]];
    const l1 = Math.hypot(d1[0], d1[1]);
    const l2 = Math.hypot(d2[0], d2[1]);
    const u1 = [d1[0] / l1, d1[1] / l1];
    const u2 = [d2[0] / l2, d2[1] / l2];
    const phi = Math.acos(
      Math.max(-1, Math.min(1, -(u1[0] * u2[0] + u1[1] * u2[1])))
    );
    const t = radius / Math.tan(phi / 2);
    return {
      start: [vertex[0] - u1[0] * t, vertex[1] - u1[1] * t],
      end: [vertex[0] + u2[0] * t, vertex[1] + u2[1] * t]
    };
  });
  let d = `M${fmt(tangents[0].end[0])} ${fmt(tangents[0].end[1])}`;
  for (let i = 1; i <= tangents.length; i++) {
    const corner = tangents[i % tangents.length];
    d += `L${fmt(corner.start[0])} ${fmt(corner.start[1])}A${radius} ${radius} 0 0 1 ${fmt(corner.end[0])} ${fmt(corner.end[1])}`;
  }
  return `${d}Z`;
}
var SLANTED_COVER_PATH = filletedPolygon(
  [
    [0.203, 0.04],
    [1.018, 0.04],
    [0.797, 0.96],
    [-0.018, 0.96]
  ],
  0.14
);

// src/utils/music/track-input.ts
var ABSOLUTE_MEDIA_SOURCE = /^(?:https?:)?\/\//i;
var UNSAFE_SCHEME = /^[a-z][a-z\d+.-]*:/i;
function normalizeMediaSource(value) {
  const source = value.trim();
  if (!source) return null;
  if (ABSOLUTE_MEDIA_SOURCE.test(source) || source.startsWith("/")) {
    return source;
  }
  if (UNSAFE_SCHEME.test(source)) return null;
  return `/${source.replace(/^\.\//, "")}`;
}
function musicTrackId(track, parseMetadata = false) {
  const source = normalizeMediaSource(track.source);
  return track.id?.trim() || (parseMetadata && source && !ABSOLUTE_MEDIA_SOURCE.test(source) ? `local:${source.split(/[?#]/)[0]}` : "");
}

// src/config/musicConfig.ts
var musicConfig = withUserConfig("music", {
  enable: false,
  provider: "mixed",
  // 默认关闭。开启后仅解析 public 内已登记的音频；只填 source 即可，手填字段优先。
  parseMetadata: false,
  // 省略时关闭。有来源才显示入口；同名 .lrc 可独立使用，内嵌歌词还需开启 parseMetadata。
  showLyrics: true,
  // 完整播放器：默认开启，省略时同样开启。桌面端展开双栏面板，窄屏设备全屏显示。
  // 设为 false 时不生成展开入口、完整播放器脚本、样式和高清封面候选，侧栏控制、歌单和 showLyrics 独立生效。
  fullPlayer: true,
  // 按曲目 ID 覆盖歌词或翻译，在线曲目用歌曲 ID，示例：
  // lyricsById: { "meting-netease-12345": { lyrics: "/music/demo.lrc", translation: "/music/demo.zh.lrc" } },
  // tracks: [
  // 	{
  // 		id: "custom-1",
  // 		title: "示例曲目",
  // 		artist: "艺术家",
  // 		cover: "/assets/music/cover/example.webp",
  // 		// 可选：仅打开完整播放器显示封面时加载。省略时继续使用上面的普通封面。
  // 		coverHD: "/assets/music/cover/example-hd.webp",
  // 		source: "/assets/music/url/example.mp3",
  // 		duration: 240,
  // 		lyrics: "/music/demo.lrc",
  // 		translation: "/music/demo.zh.lrc",
  // 	},
  // ],
  meting: {
    // 网易云 netease、QQ 音乐 tencent、酷狗 kugou；id 填对应平台的资源 ID 字符串。
    server: "netease",
    type: "playlist",
    id: "14164869977",
    // 自定义接口可填 api: "https://example.org/music?server=:server&type=:type&id=:id&r=:r"。
    // 进入视口时预取歌单元数据（不预取音频和歌词正文）：
    // "metadata"（取）| "none"（默认，播放或展开歌单时请求；纯在线模式在请求前显示「尚未请求」）
    preload: "none"
  },
  // 初始封面特效（点击封面可循环切换，刷新后回到此处配置；减弱动态效果时不旋转、过渡直接到位）：
  // "rotating-cookie"（默认，十二瓣曲奇轮廓 30s/圈旋转，暂停收回正圆，图片固定）
  // "swaying-square"（圆角方形轮廓 ±10° 轻摆、8s 往返，暂停收回正圆，图片固定）
  // "circle"（静态正圆） | "rounded-square"（静态 30% 比例圆角方形） | "slanted"（静态圆润斜切轮廓）
  // "disc"（唱片：图片本体 20s/圈自转，播放时展开 3% 半径轴心孔与细暗环，暂停闭合暗纹并停在当前角度）
  coverEffect: "rotating-cookie",
  // 初始音量 0–1，浏览器已保存的音量优先。
  defaultVolume: 0.7,
  // 初始模式：sequence 顺序、repeat-one 单曲循环、shuffle 随机。
  defaultMode: "sequence"
});
function normalizeTrack(track, usedIds, parseMetadata, fullPlayer) {
  const source = normalizeMediaSource(track.source);
  if (!source) return null;
  const id = musicTrackId(track, parseMetadata);
  let title = track.title?.trim();
  if (!title && parseMetadata && !ABSOLUTE_MEDIA_SOURCE.test(source)) {
    title = source.split(/[?#]/)[0].split("/").pop()?.replace(/\.[^.]+$/, "");
    if (title) {
      try {
        title = decodeURIComponent(title);
      } catch {
      }
    }
  }
  if (!id || !title || usedIds.has(id)) return null;
  usedIds.add(id);
  const artist = track.artist?.trim() || void 0;
  const cover = track.cover ? normalizeMediaSource(track.cover) ?? void 0 : void 0;
  const coverHD = fullPlayer && track.coverHD && normalizeMediaSource(track.coverHD);
  const duration = typeof track.duration === "number" && Number.isFinite(track.duration) && track.duration > 0 ? track.duration : void 0;
  const album = track.album?.trim();
  return Object.freeze({
    id,
    title,
    source,
    artist,
    cover,
    ...coverHD && coverHD !== cover && { coverHD },
    duration,
    ...album && { album }
  });
}
function clampMusicVolume(value, fallback = 0.7) {
  if (!Number.isFinite(value)) return fallback;
  return Math.min(1, Math.max(0, value));
}
function resolveMetingConfig(meting) {
  if (!meting) return meting;
  return Object.freeze({ ...meting, preload: meting.preload ?? "none" });
}
function resolveMusicOptions(config) {
  if (!config.enable) return null;
  const provider = config.provider ?? "local";
  const defaults = {
    coverEffect: isMusicCoverEffect(config.coverEffect) ? config.coverEffect : "rotating-cookie",
    defaultVolume: clampMusicVolume(config.defaultVolume),
    defaultMode: config.defaultMode
  };
  if (provider === "meting") {
    const id = config.meting?.id?.trim();
    if (!id) return null;
    return Object.freeze({
      provider: "meting",
      playlist: Object.freeze([]),
      meting: resolveMetingConfig(config.meting),
      ...defaults
    });
  }
  let rawTracks = [];
  if (provider === "local" || provider === "mixed") {
    rawTracks = config.tracks ?? musicTracks;
  } else if (provider === "custom") {
    rawTracks = config.tracks ?? [];
  }
  const usedIds = /* @__PURE__ */ new Set();
  const playlist = rawTracks.map(
    (track) => normalizeTrack(
      track,
      usedIds,
      config.parseMetadata === true,
      config.fullPlayer !== false
    )
  ).filter((track) => track !== null);
  if (provider === "mixed") {
    const metingId = config.meting?.id?.trim();
    if (playlist.length === 0 && !metingId) return null;
    return Object.freeze({
      provider: "mixed",
      playlist: Object.freeze(playlist),
      meting: resolveMetingConfig(config.meting),
      ...defaults
    });
  }
  if (playlist.length === 0) return null;
  return Object.freeze({
    provider,
    playlist: Object.freeze(playlist),
    ...defaults
  });
}
export {
  clampMusicVolume,
  musicConfig,
  resolveMusicOptions
};
