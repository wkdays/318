// 生成静态英文站：/en/ 下复用 index/about/404，按 i18n.js 词表做一次构建期翻译
// 原因：英文只靠浏览器 JS 切换，搜索引擎抓不到英文页面，海外引流等于空转
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const BASE = "https://318.yongli.wang";

// 取出 i18n.js 里的词表（含路线名称与位置）
const src = fs.readFileSync(path.join(root, "assets/js/i18n.js"), "utf8");
function extractObject(name) {
  const marker = `const ${name} = {`;
  const start = src.indexOf(marker) + marker.length - 1;
  const end = src.indexOf("\n  };", start);
  return new Function(`return (${src.slice(start, end + 4).trim()})`)();
}
const routeTranslations = extractObject("routeTranslations");
const routeLocationTranslations = extractObject("routeLocationTranslations");
const translations = Object.assign(
  {},
  extractObject("translations"),
  routeTranslations,
  routeLocationTranslations
);

function translateText(value) {
  const trimmed = value.replace(/&emsp;/g, " ").trim().replace(/\s+/g, " ");
  const key = trimmed.replace(/&amp;/g, "&");
  if (translations[key]) return value.replace(value.trim(), translations[key]);
  if (translations[trimmed]) return value.replace(value.trim(), translations[trimmed]);
  // 在原始字符串上做替换：不能拿压平空白的 trimmed，否则会把内联脚本的换行吃掉
  const fallback = value
    .replace(/(\d+(?:\.\d+)?)小时/g, "$1 hr")
    .replace(/(\d+)分钟/g, "$1 min")
    .replace(/海拔约?(\d+(?:-\d+)?)米/g, "altitude $1 m")
    .replace(/全长(\d+)km峡谷/g, "$1 km-long valley");
  if (fallback !== value) return fallback;
  return null;
}

function translateInlineRouteScript(html) {
  let out = html.replace(
    /(\{id:\s*\d+,\s*name:\s*")([^"]+)(",\s*type:\s*")([^"]+)(",\s*location:\s*")([^"]+)(",\s*distance:\s*[\d.]+,\s*time:\s*")([^"]+)("\})/g,
    (_, p1, name, p2, type, p3, location, p4, time, p5) => {
      const enName = routeTranslations[name] || translations[name] || name;
      const enType = translations[type] || type;
      const enLoc = routeLocationTranslations[location] || translateText(location) || location;
      const enTime = translateText(time) || time;
      return `${p1}${enName}${p2}${enType}${p3}${enLoc}${p4}${enTime}${p5}`;
    }
  );
  out = out
    .replace(
      "attraction.type === '主要' ? 'type-major' : 'type-minor'",
      "attraction.type === 'Popular' ? 'type-major' : 'type-minor'"
    )
    .replace(
      "const timeText = hours > 0 ? `${hours}小时${minutes}分钟` : `${minutes}分钟`;",
      "const timeText = hours > 0 ? `${hours} hr ${minutes} min` : `${minutes} min`;"
    )
    .replace(
      "当前距离内暂无景点",
      "No sights within this distance"
    );
  return out;
}

function build(html) {
  const leftovers = [];
  const withRoute = translateInlineRouteScript(html);
  // 拆开处理，避免 <script> 里的 JSON-LD 在文本阶段被误报
  let inScript = false;
  const out = withRoute
    .split(/(<[^>]*>)/)
    .map((chunk) => {
      if (chunk.startsWith("<")) {
        if (/^<script\b/i.test(chunk)) inScript = true;
        else if (/^<\/script>/i.test(chunk)) inScript = false;
        return chunk;
      }
      if (inScript) return chunk;
      const next = translateText(chunk);
      if (next === null) {
        if (/[\u4e00-\u9fff]/.test(chunk)) leftovers.push(chunk.trim().slice(0, 60));
        return chunk;
      }
      return next;
    })
    .join("");

  // 结构化数据里的中文也换成英文，否则 /en/ 的富媒体信息会被判定中英混杂
  const withLd = out.replace(
    /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,
    (full, body) => {
      try {
        const walk = (v) =>
          typeof v === "string"
            ? translateText(v) ?? v
            : Array.isArray(v)
              ? v.map(walk)
              : v && typeof v === "object"
                ? Object.fromEntries(Object.entries(v).map(([k, val]) => [k, walk(val)]))
                : v;
        const fixed = JSON.stringify(walk(JSON.parse(body)), null, 2);
        return `<script type="application/ld+json">\n${fixed}\n    <\/script>`;
      } catch {
        return full;
      }
    }
  );

  const attrFixed = withLd.replace(
    /(aria-label|title|alt|content)="([^"]*)"/g,
    (m, name, value) => {
      const next = translateText(value);
      if (next === null) return m;
      return `${name}="${next.trim()}"`;
    }
  );
  // 检查除语言切换按钮（"中文"）和注释外的残留汉字
  const withoutComments = attrFixed
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/\/\/[^\n]*/g, "");
  if (/[\u4e00-\u9fff]/.test(withoutComments)) {
    const matches = withoutComments.match(/[\u4e00-\u9fff][^<"\n]{0,30}/g) || [];
    matches.slice(0, 8).forEach((m) => leftovers.push(`残留中文: ${m.trim()}`));
  }
  return { html: attrFixed, leftovers };
}

const pages = [
  ["index.html", "en/index.html", "/en/"],
  ["about.html", "en/about.html", "/en/about.html"],
  ["404.html", "en/404.html", "/en/404.html"],
];

fs.mkdirSync(path.join(root, "en"), { recursive: true });
let allLeftovers = 0;

for (const [from, to, url] of pages) {
  const original = fs.readFileSync(path.join(root, from), "utf8");
  const { html, leftovers } = build(original);
  allLeftovers += leftovers.length;

  let page = html
    .replace(/<html lang="zh-CN">/, '<html lang="en">')
    .replace(/lang="zh-CN"/g, 'lang="en"')
    // 语言切换在静态英文页上改成真实链接，爬虫能跟，用户也能回中文站
    .replace(/<button[^>]*id="language-toggle"[^>]*>.*?<\/button>/s, '<a class="language-toggle" href="/" hreflang="zh-CN" lang="zh-CN" aria-label="切换到中文">中文</a>');

  // /en/ 目录下的相对路径会解析成 /en/assets/...，必须改成根相对路径，否则英文页全部资源 404
  page = page
    .replace(/(href|src)="(\.\/)?assets\//g, '$1="/assets/')
    .replace(/href="index\.html"/g, 'href="/en/"')
    .replace(/href="about\.html"/g, 'href="/en/about.html"')
    // 英文页的攻略链接指向英文指南 /en/guide/
    .replace(/href="\/guide\//g, 'href="/en/guide/')
    // 英文首页页脚补上 4 篇海外高频长尾攻略内链，增强 Google 与 AI 抓取发现
    .replace(
      '<a href="/en/guide/3-day-itinerary.html">Three-day itinerary</a>',
      `<a href="/en/guide/3-day-itinerary.html">Three-day itinerary</a>
          <a href="/en/guide/tibet-permit-western-sichuan.html">Do you need a Tibet permit?</a>
          <a href="/en/guide/mount-gongga-viewpoints.html">Mount Gongga viewpoints</a>
          <a href="/en/guide/tagong-grassland-yala.html">Tagong Grassland &amp; Yala day trip</a>
          <a href="/en/guide/foreigners-travel-tips.html">Foreign visitors practical tips</a>`
    )
    // 修正 JSON-LD 中的语言字段（zh-CN → en）
    .replace(/"inLanguage":\s*"zh-CN"/g, '"inLanguage": "en"')
    // 英文页的携程按钮改为国际版 Trip.com（带英文货币参数）并同步埋点
    .replace(
      /https:\/\/hotels\.ctrip\.com\/hotels\/detail\/\?cityEnName=Kangding(&amp;|&)cityId=4130(&amp;|&)hotelId=112266802/g,
      "https://www.trip.com/hotels/detail/?hotelId=112266802&amp;locale=en-XX&amp;curr=USD"
    )
    .replace(/data-umami-event="click-ctrip"/g, 'data-umami-event="click-trip"')
    // 修正 OG / 语言元数据，避免海外社媒抓取成中文首页卡片
    .replace(/<meta property="og:url" content="[^"]*"\s*\/?>/, `<meta property="og:url" content="${BASE}${url}" />`)
    .replace(/<meta property="og:locale" content="zh_CN"\s*\/?>/, '<meta property="og:locale" content="en_US" />')
    .replace(/<meta name="language" content="zh-CN"\s*\/?>/, '<meta name="language" content="en" />');

  // 先清掉从中文页带来的 hreflang，避免重复声明
  page = page.replace(/\n\s*<link rel="alternate" hreflang="[^"]*" href="[^"]*"\s*\/?>/g, "");

  // canonical 指向英文地址，并声明双语关系
  page = page.replace(
    /<link rel="canonical" href="[^"]*"\s*\/>/,
    `<link rel="canonical" href="${BASE}${url}">
    <link rel="alternate" hreflang="en" href="${BASE}${url}">
    <link rel="alternate" hreflang="zh-CN" href="${BASE}${url === "/en/" ? "/" : url.replace("/en/", "/")}">
    <link rel="alternate" hreflang="x-default" href="${BASE}/">`
  );

  fs.writeFileSync(path.join(root, to), page);
  console.log(`${to.padEnd(16)} ${(page.length / 1024).toFixed(1)}KB  未翻译片段 ${leftovers.length}`);
  leftovers.slice(0, 8).forEach((l) => console.log(`   ✗ ${l}`));
}

// 中文页补 hreflang，让 Google 知道两个版本是一回事
for (const file of ["index.html", "about.html", "404.html"]) {
  const p = path.join(root, file);
  let html = fs.readFileSync(p, "utf8");
  if (html.includes('hreflang="x-default"')) continue;
  const url = file === "index.html" ? "/" : `/${file}`;
  const enUrl = file === "index.html" ? "/en/" : `/en/${file}`;
  html = html.replace(
    /(<link rel="canonical" href="[^"]*"\s*\/>)/,
    `$1
    <link rel="alternate" hreflang="zh-CN" href="${BASE}${url}">
    <link rel="alternate" hreflang="en" href="${BASE}${enUrl}">
    <link rel="alternate" hreflang="x-default" href="${BASE}/">`
  );
  fs.writeFileSync(p, html);
}

console.log(`\n合计未翻译片段：${allLeftovers}（为 0 才算干净）`);
