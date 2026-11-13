#!/usr/bin/env bash
# 把站点 URL 主动推送给百度（普通收录 API）。
#
# 用法：
#   BAIDU_TOKEN=xxx ./scripts/baidu-push.sh            # 推 sitemap 里的全部 URL
#   BAIDU_TOKEN=xxx ./scripts/baidu-push.sh <url> ...  # 只推指定 URL
#
# token 从 https://ziyuan.baidu.com → 数据引入 → 链接提交 → 普通收录（API提交）拿。
# 每日配额按站点质量发放，新站通常 10–100 条；超了会返回 over quota。
set -euo pipefail

SITE="https://318.yongli.wang"
SITEMAP_URL="$SITE/sitemap.xml"
TOKEN="${BAIDU_TOKEN:-}"

if [ -z "$TOKEN" ]; then
  echo "缺少 BAIDU_TOKEN 环境变量" >&2
  exit 1
fi

tmp="$(mktemp)"
trap 'rm -f "$tmp"' EXIT

if [ "$#" -gt 0 ]; then
  printf '%s\n' "$@" >"$tmp"
else
  # 从线上 sitemap 取 URL（只取 <loc>，去掉锚点）
  curl -sS --max-time 20 "$SITEMAP_URL" \
    | grep -o '<loc>[^<]*</loc>' \
    | sed 's|<loc>||; s|</loc>||' \
    | grep -v '#' >"$tmp"
fi

count=$(wc -l <"$tmp" | tr -d ' ')
echo "准备推送 $count 条 URL："
sed 's/^/  /' "$tmp"

echo "--- 百度返回 ---"
# 用 -s 不用 -sS：出错时不要回显 URL，避免 token 出现在输出里
curl -s --max-time 30 -X POST \
  "http://data.zz.baidu.com/urls?site=$SITE&token=$TOKEN" \
  -H "Content-Type: text/plain" \
  --data-binary @"$tmp"
echo
