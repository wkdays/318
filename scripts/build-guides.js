// 生成 /guide/ 下的中文答案页：一个模板 + 一份内容表，保证头尾、结构化数据一致
// 改完内容重跑：node scripts/build-guides.js
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const BASE = "https://318.yongli.wang";
const OUT = path.join(root, "guide");
const OUT_EN = path.join(root, "en", "guide");
const OG_IMAGE = `${BASE}/assets/images/richu.jpg`;

const CTX = {
  hotel: "柏曼酒店（康定新都桥摄影天堂小镇店）",
  hotelEn: "Borrman Hotel (Kangding Xinduqiao Photography Paradise Town)",
  address: "四川省甘孜州康定市新都桥镇摄影天堂小镇4号地11幢",
  addressEn: "Building 11, Plot 4, Photography Paradise Town, Xinduqiao, Kangding, Garze, Sichuan",
  ctrip: "https://hotels.ctrip.com/hotels/detail/?cityEnName=Kangding&cityId=4130&hotelId=112266802",
  trip: "https://www.trip.com/hotels/detail/?hotelId=112266802&locale=en-XX&curr=USD",
  whatsapp: "https://wa.me/8618683806636",
  zalo: "https://zalo.me/84384331417",
};

const pages = [
  {
    slug: "chengdu-to-xinduqiao",
    title: "成都到新都桥怎么走？自驾、班车、用时与路况（2026）",
    description: "成都到新都桥约330公里，自驾经雅康高速到康定、翻折多山，正常5–7小时。含自驾路线、班车方案、加油补给、冬季管制与高反提醒。",
    h1: "成都到新都桥怎么走",
    lede: "从成都到新都桥约 <strong>330 公里</strong>，自驾走雅康高速到康定、再翻折多山垭口（4298 米），正常 <strong>5–7 小时</strong>。一天能到，但建议早上 7 点前出发，天黑前落脚。",
    sections: [
      {
        h2: "自驾路线：成都 → 康定 → 折多山 → 新都桥",
        html: `<ol>
          <li><strong>成都 → 康定</strong>：走雅康高速（雅安—康定），约 4 小时。中途在雅安或泸定服务区休息。</li>
          <li><strong>康定 → 折多山垭口</strong>：约 30 公里盘山路，正常 1 小时。垭口海拔 4298 米，是全程最高点。</li>
          <li><strong>折多山垭口 → 新都桥</strong>：下坡 43 公里，约 1 小时，海拔降到 3300 米。</li>
        </ol>
        <p>全程高速加国道，路况整体好，弯道多、货车多，雨雪天要放慢。</p>`,
      },
      {
        h2: "一天能不能到",
        html: `<p>能。多数人早上 7 点从成都出发，中午在康定吃饭，下午 3–5 点到新都桥。留出堵车和垭口停留的时间，不要卡着天黑赶路——折多山夜里起雾很常见。</p>`,
      },
      {
        h2: "不开车怎么去",
        html: `<ul>
          <li><strong>班车</strong>：成都（新南门、石羊场等车站）有到康定的班车，约 7 小时；康定到新都桥也有班车，但班次少，下午基本没有车，别指望到了康定再临时买票。</li>
          <li><strong>拼车 / 包车</strong>：康定汽车站附近有跑新都桥、塔公方向的拼车，人满就走。</li>
          <li><strong>飞机</strong>：康定机场（海拔 4280 米）有成都航班，落地后仍需 1 小时车程到新都桥；直飞高原机场更容易高反，第一次上高原不推荐。</li>
        </ul>`,
      },
      {
        h2: "加油、吃饭与补给",
        html: `<p>康定市区和新都桥镇都有加油站，翻折多山之前把油加满——垭口没有加油站。康定是最后一处有正经餐馆和超市的地方，水果、水、氧气罐可以在康定买齐。</p>`,
      },
      {
        h2: "冬季与雨季的路况",
        html: `<ul>
          <li><strong>11 月 – 3 月</strong>：折多山有积雪和暗冰，可能临时交通管制，出发前查当天路况；建议带防滑链，不要夜间翻山。</li>
          <li><strong>6 – 8 月</strong>：午后雷雨多，山区易塌方，尽量上午赶路。</li>
          <li>雅康高速在极端天气也会管制，预留半天机动时间比较稳。</li>
        </ul>`,
      },
      {
        h2: "翻垭口时的海拔提醒",
        html: `<p>一天之内从 500 米升到 4298 米，最容易在这一段不舒服。垭口不要跑跳、不要久留拍照半小时以上；当晚到新都桥别洗澡、别喝酒、早点睡。房间里如果有供氧设备，它只能缓解室内缺氧感，不能治高原反应。</p>`,
      },
    ],
    faq: [
      ["成都到新都桥开车要多久？", "约 330 公里，正常 5–7 小时：成都到康定约 4 小时（雅康高速），康定翻折多山到新都桥约 2 小时。"],
      ["成都到新都桥有高铁或火车吗？", "没有直达铁路。可以先坐车到康定，再转班车或拼车；康定机场有成都航班，但落地海拔 4280 米，第一次上高原不建议直飞。"],
      ["冬天能自驾去新都桥吗？", "能，但折多山 11 月到 3 月有积雪和暗冰，可能临时管制。带防滑链、白天翻山、出发前查路况。"],
    ],
  },
  {
    slug: "altitude-sickness",
    title: "新都桥海拔多少？会高反吗？症状、应对与什么时候必须下撤",
    description: "新都桥海拔约3300米，折多山垭口4298米。多数人只有轻微头痛失眠，严重高反少见。含各点海拔、常见症状、房间供氧的实际作用、必须下撤的信号。",
    h1: "新都桥海拔多少？会不会高反",
    lede: "新都桥镇海拔约 <strong>3300 米</strong>——比拉萨（3650 米）略低，但比康定（2560 米）高不少。多数人会有轻微头痛、睡不好，<strong>严重高反并不常见</strong>，但要知道什么情况必须下撤。",
    sections: [
      {
        h2: "沿线各点海拔",
        html: `<table>
          <thead><tr><th>地点</th><th>海拔</th></tr></thead>
          <tbody>
            <tr><td>成都</td><td>约 500 m</td></tr>
            <tr><td>康定市区</td><td>约 2560 m（最近的下撤点）</td></tr>
            <tr><td>新都桥镇</td><td>约 3300 m</td></tr>
            <tr><td>塔公草原</td><td>3700 m</td></tr>
            <tr><td>贡嘎山观景台</td><td>3500 m</td></tr>
            <tr><td>鱼子西</td><td>4200 m</td></tr>
            <tr><td>折多山垭口</td><td>4298 m</td></tr>
            <tr><td>子梅垭口</td><td>4500 m</td></tr>
          </tbody>
        </table>`,
      },
      {
        h2: "常见症状与应对",
        html: `<p>头痛、头晕、睡不好、食欲差、轻微恶心，通常在到达后 6–12 小时出现，1–2 天适应后减轻。</p>
        <ul>
          <li>到了别急着活动，先休息，多喝水。</li>
          <li>当晚不洗澡、不喝酒、不熬夜——这三件事最容易把轻微不适放大。</li>
          <li>头痛影响睡觉可以用常见的止痛药，但别靠药硬撑行程。</li>
          <li>保暖比什么都重要，感冒会让高反更难恢复。</li>
        </ul>`,
      },
      {
        h2: "房间里的供氧设备能起什么作用",
        html: `<p>供氧设备能改善室内空气含氧量，缓解「睡不踏实、胸闷」的缺氧感，<strong>但它不是治疗手段</strong>。高反的根源是身体在适应低氧环境，设备只是辅助。真出现明显症状，还是要休息、下撤或就医。</p>`,
      },
      {
        h2: "这些情况必须下撤就医",
        html: `<ul>
          <li>休息和吸氧后仍然呼吸急促、静息时喘不上气</li>
          <li>意识模糊、走路不稳、说话混乱</li>
          <li>持续呕吐、剧烈头痛止不住</li>
          <li>咳嗽带粉红色泡沫痰（这是肺水肿信号）</li>
        </ul>
        <p>出现上述任何一条，立刻下撤到康定（约 2560 米，2 小时车程）并就医，不要在新都桥硬扛一晚。</p>`,
      },
      {
        h2: "谁要格外小心",
        html: `<p>正在感冒发烧、有心肺疾病史、孕妇、以及 3 岁以下的幼儿，上高原前请先问医生。刚做过手术、严重贫血、血压控制不好的情况也不适合直接上 4000 米以上。</p>`,
      },
    ],
    faq: [
      ["新都桥海拔多少？", "新都桥镇海拔约 3300 米，周边折多山垭口 4298 米、塔公草原 3700 米、鱼子西 4200 米。"],
      ["房间供氧能治高原反应吗？", "不能。供氧设备只缓解室内缺氧感，高原反应靠身体适应，出现明显症状要休息、下撤或就医。"],
      ["出现高反应该下撤到哪里？", "康定市区海拔约 2560 米，距新都桥约 2 小时车程，是最近的下撤点，有医院和药店。"],
    ],
  },
  {
    slug: "best-time-to-visit",
    title: "新都桥几月去最好？逐月季节、秋色时间与天气",
    description: "新都桥最佳时间是9月中到11月初（秋色+晴天），其次3–5月人少。7–8月雨季云厚常遮雪山，12–2月雪景但垭口易管制。逐月说明与拍照时段。",
    h1: "新都桥几月去最好",
    lede: "如果你想看「摄影天堂」那张经典画面，答案是 <strong>9 月中到 11 月初</strong>：杨树转黄、雪山清楚、晴天多。想避开人群就是 <strong>3–5 月</strong>，代价是草还没绿。",
    sections: [
      {
        h2: "逐月对照",
        html: `<table>
          <thead><tr><th>月份</th><th>看什么</th><th>要注意</th></tr></thead>
          <tbody>
            <tr><td>3–5 月</td><td>人少，雪线低，雪山轮廓清楚</td><td>草未绿、风大、昼夜温差大</td></tr>
            <tr><td>6 月</td><td>草开始绿，野花</td><td>进入雨季后云层变厚</td></tr>
            <tr><td>7–8 月</td><td>草原最绿，牧民活动多</td><td>雨季：午后雷雨、常遮雪山、路面湿滑</td></tr>
            <tr><td>9–10 月</td><td><strong>秋色峰值</strong>：黄叶 + 雪山 + 晴天</td><td>国庆人多、房价高，10 月中下旬最好</td></tr>
            <tr><td>11 月</td><td>秋色尾声，游客少</td><td>昼夜温差大，垭口开始有冰</td></tr>
            <tr><td>12–2 月</td><td>雪景、人极少</td><td>折多山易积雪管制，需防滑链</td></tr>
          </tbody>
        </table>`,
      },
      {
        h2: "一天里什么时候最好拍",
        html: `<p>日出后一小时和日落前一小时，光线斜、影子长，是十里摄影长廊最出片的时候。中午光硬，适合赶路而不是拍照。想拍贡嘎日照金山，需要早起去视野开阔的观景点，云量决定成败，多留一天更稳。</p>`,
      },
      {
        h2: "不同季节要带什么",
        html: `<ul>
          <li><strong>全年</strong>：防晒帽、墨镜、SPF50+ 防晒霜——海拔 3300 米紫外线比平原强得多。</li>
          <li><strong>秋冬</strong>：冲锋衣 + 抓绒 + 保暖内衣，早晚接近 0℃；11 月后带手套。</li>
          <li><strong>雨季</strong>：防水外套、防滑鞋，相机防水袋。</li>
          <li><strong>冬季自驾</strong>：防滑链、玻璃水防冻、备一床毯子。</li>
        </ul>`,
      },
      {
        h2: "节假日怎么避",
        html: `<p>国庆（10 月 1–7 日）和五一（5 月 1–5 日）是川西最挤的时候：折多山可能排队、房价翻倍。能调休就避开，或者把行程错开两天——10 月 8 日之后人立刻少一半，叶子还在。</p>`,
      },
    ],
    faq: [
      ["新都桥秋天什么时候最美？", "9 月中到 11 月初，峰值在 10 月中下旬。国庆期间人多价高，10 月 8 日之后是性价比最高的窗口。"],
      ["7–8 月去新都桥合适吗？", "草原最绿，但正值雨季：午后雷雨多、雪山常被云遮、路面湿滑。要拍雪山不建议这个时段。"],
      ["新都桥冬天能去吗？", "能，人少、有雪景，但折多山 12 月到 2 月易积雪管制，需要防滑链并避开夜间翻山。"],
    ],
  },
  {
    slug: "where-to-stay",
    title: "新都桥住哪里？三个区域怎么选，挑酒店看哪几点",
    description: "新都桥住宿分镇上、摄影长廊沿线、塔公方向三片。带老人小孩优先看供氧和地暖，拍日出选长廊沿线。含柏曼酒店（36间、2023开业、含早餐）信息与预订渠道。",
    h1: "新都桥住哪里",
    lede: "新都桥的住宿分三片，选错地方会多跑很多路。简单说：<strong>吃饭补给住镇上，拍日出住十里摄影长廊沿线，往塔公走可以住塔公方向</strong>。带老人小孩的，优先看有没有供氧和地暖。",
    sections: [
      {
        h2: "三个区域怎么选",
        html: `<table>
          <thead><tr><th>区域</th><th>优点</th><th>代价</th></tr></thead>
          <tbody>
            <tr><td>镇上（摄影天堂小镇一带）</td><td>吃饭、超市、加油站都在附近，去各方向都方便</td><td>景观不如沿线开阔</td></tr>
            <tr><td>十里摄影长廊沿线</td><td>出门就是经典机位，拍日出日落方便</td><td>吃饭要开车回镇上</td></tr>
            <tr><td>塔公方向</td><td>离塔公草原、雅拉雪山近</td><td>离新都桥镇上远，补给不便</td></tr>
          </tbody>
        </table>`,
      },
      {
        h2: "挑酒店看这几点",
        html: `<ul>
          <li><strong>供氧设备</strong>：第一次上 3300 米，房间有供氧会睡得踏实些（注意：设备只缓解缺氧感，不治高反）。</li>
          <li><strong>地暖 / 取暖</strong>：新都桥早晚温差大，10 月到 4 月夜里很冷，空调制热在高海拔效果一般，地暖更稳。</li>
          <li><strong>早餐</strong>：镇上早餐选择有限，含早能省一趟出门。</li>
          <li><strong>停车</strong>：自驾为主，确认能停车再订。</li>
          <li><strong>房型</strong>：带娃看家庭房，两人看双床或大床，怕吵问一下朝向和隔音。</li>
        </ul>`,
      },
      {
        h2: "柏曼酒店（康定新都桥摄影天堂小镇店）",
        html: `<ul>
          <li><strong>开业</strong>：2023 年，<strong>客房 36 间</strong>：双床 / 大床 / 家庭房 / 观景房</li>
          <li><strong>设施</strong>：全屋智能、中央地暖、自有供氧设备、空气净化、免费 Wi-Fi</li>
          <li><strong>早餐</strong>：住店含免费早餐，酒店餐厅供应</li>
          <li><strong>景观</strong>：前山景，后湖景草甸，可远眺贡嘎雪山</li>
          <li><strong>地址</strong>：${CTX.address}</li>
          <li><strong>电话</strong>：+86 836 282 5333 / +86 177 3896 4860 / +86 183 8367 1221</li>
        </ul>
        <p>房价随日期和房型变化，以预订页面当天价格为准。</p>`,
      },
      {
        h2: "怎么订",
        html: `<ul>
          <li>国内：<a href="${CTX.ctrip}" target="_blank" rel="noopener noreferrer">携程</a>（酒店 ID 112266802）</li>
          <li>海外：<a href="${CTX.trip}" target="_blank" rel="noopener noreferrer">Trip.com</a>、<a href="${CTX.whatsapp}" target="_blank" rel="noopener noreferrer">WhatsApp</a></li>
          <li>问路、问房型、问高反：右下角在线顾问，或者直接微信 <strong>un_mattina</strong></li>
        </ul>`,
      },
    ],
    faq: [
      ["新都桥住宿住哪个区域好？", "吃饭补给方便住镇上；拍日出日落住十里摄影长廊沿线；行程以塔公草原为主可以住塔公方向。"],
      ["第一次上高原选酒店要注意什么？", "优先看房间有没有供氧设备和地暖，其次是含早、停车和房型。供氧只缓解缺氧感，不能替代适应和就医。"],
      ["新都桥的酒店需要提前订吗？", "国庆、五一和 10 月秋色季建议提前订；淡季当天到店通常也有房，但景观房型会先满。"],
    ],
  },
  {
    slug: "3-day-itinerary",
    title: "新都桥 3 天怎么玩？周边路线、公里数与每天安排",
    description: "新都桥三天行程：第一天成都进来，第二天塔公草原与雅拉雪山，第三天姑弄村或鱼子西看日出后返程。含每段公里数、用时和海拔。",
    h1: "新都桥 3 天怎么玩",
    lede: "3 天刚好够：<strong>第一天进来、第二天塔公方向、第三天看了日出再返程</strong>。新都桥本身不大，值得花时间的是周边——塔公草原、雅拉雪山、甲根坝、姑弄村。",
    sections: [
      {
        h2: "第 1 天：成都 → 康定 → 折多山 → 新都桥",
        html: `<p>约 330 公里，5–7 小时。中午在康定吃饭、补给水果和水，下午翻折多山垭口（4298 米），傍晚到新都桥（3300 米）。</p>
        <p><strong>晚上不要安排活动</strong>：不洗澡、不喝酒、早睡，让身体先适应第一晚。</p>`,
      },
      {
        h2: "第 2 天：甲根坝 + 塔公草原 + 雅拉雪山",
        html: `<ul>
          <li><strong>上午</strong>：甲根坝方向，提弄村一带的田园和光影（半天）</li>
          <li><strong>中午</strong>：回新都桥吃饭，或带干粮</li>
          <li><strong>下午</strong>：塔公草原（33 公里 / 45 分钟 / 3700 米）、塔公寺（34 公里 / 50 分钟）、雅拉雪山观景（30 公里 / 45 分钟）</li>
        </ul>
        <p>塔公比新都桥高 400 米，风大，穿够再下车。</p>`,
      },
      {
        h2: "第 3 天：姑弄村 / 鱼子西看日出 → 返程",
        html: `<ul>
          <li><strong>姑弄村</strong>：45 公里 / 1 小时 / 3600 米，藏寨与山脊，安静</li>
          <li><strong>鱼子西</strong>：40 公里 / 1 小时 / 4200 米，日出、星空机位，路况一般，底盘低的车慢点开</li>
          <li><strong>贡嘎山观景台</strong>：2.4 公里 / 10 分钟 / 3500 米，时间紧就去这里</li>
        </ul>
        <p>看完日出回酒店吃早餐再退房，返程留出 6 小时，别把折多山卡在夜里。</p>`,
      },
      {
        h2: "只有 2 天怎么压缩",
        html: `<p>砍掉塔公那一整天：第一天进来，第二天早上十里摄影长廊拍日出，中午去塔公看一眼草原，下午直接返程。累但可行。</p>`,
      },
      {
        h2: "每天要留意的三件事",
        html: `<ul>
          <li><strong>加油</strong>：出发前在镇上把油加满，塔公方向和鱼子西没有像样的加油站。</li>
          <li><strong>日照</strong>：日出约 7:00–7:40、日落约 18:30–19:30（随季节变化），提前 40 分钟到机位。</li>
          <li><strong>海拔</strong>：鱼子西 4200 米、子梅垭口 4500 米，上去别跑跳，有不适就下撤。</li>
        </ul>`,
      },
    ],
    faq: [
      ["新都桥玩几天合适？", "3 天最舒服：一天进来，一天塔公方向，一天看日出后返程。2 天要砍掉塔公，4 天可以加子梅垭口或冷嘎措。"],
      ["新都桥周边最值得去的地方？", "塔公草原与雅拉雪山（33–34 公里）、甲根坝田园、姑弄村藏寨、鱼子西日出星空、贡嘎山观景台（2.4 公里）。"],
      ["鱼子西的路况怎么样？", "40 公里约 1 小时，最后一段是碎石土路，底盘低的车要慢，雨雪后不建议前往。"],
    ],
  },
];

const pagesEn = [
  {
    slug: "chengdu-to-xinduqiao",
    title: "How to Get from Chengdu to Xinduqiao (Route, Buses, Time & Altitude, 2026)",
    description: "Chengdu to Xinduqiao is about 330 km (5–7 hours by road) via Kangding and Zheduo Pass (4,298 m). Covers buses, shared rides, foreign licence rules, permits and winter road tips.",
    h1: "How to Get from Chengdu to Xinduqiao",
    lede: "Xinduqiao is about <strong>330 km</strong> west of Chengdu on National Highway 318 (G318), taking <strong>5–7 hours by road</strong> via the Yakang Expressway to Kangding and over Zheduo Pass (4,298 m). Leave Chengdu before 07:00 so you arrive before dark.",
    sections: [
      {
        h2: "Do foreign travellers need a Tibet Travel Permit?",
        html: `<p><strong>No Tibet Travel Permit is ordinarily required for Xinduqiao.</strong> Xinduqiao sits in Garze Tibetan Autonomous Prefecture, <strong>Sichuan Province</strong> — not the Tibet Autonomous Region (TAR). That said, local access rules for specific outlying valleys can change, so re-check before heading beyond the main G318 corridor.</p>`,
      },
      {
        h2: "Road route: Chengdu → Kangding → Zheduo Pass → Xinduqiao",
        html: `<ol>
          <li><strong>Chengdu → Kangding</strong>: via Yakang Expressway, about 4 hours. Stop at Ya'an or Luding service areas.</li>
          <li><strong>Kangding → Zheduo Pass</strong>: about 30 km of mountain switchbacks, roughly 1 hour. The pass reaches <strong>4,298 m</strong>, the highest point on the drive.</li>
          <li><strong>Zheduo Pass → Xinduqiao</strong>: 43 km downhill, about 1 hour, dropping to <strong>3,300 m</strong>.</li>
        </ol>
        <p>The highway is paved but winding with heavy trucks. Fog and snow on Zheduo Pass are common after dark — avoid crossing at night.</p>`,
      },
      {
        h2: "Getting there without driving (foreign visitors)",
        html: `<p>International driving permits (IDPs) are not valid in mainland China; self-driving requires a Chinese driving licence or temporary driving permit. Most foreign visitors use one of these options:</p>
        <ul>
          <li><strong>Intercity bus + local transfer</strong>: Long-distance buses run from Chengdu (such as Xinnanmen or Shiyangchang stations) to Kangding (~7 hours). Buses from Kangding to Xinduqiao are infrequent and rarely run in the afternoon — plan an overnight in Kangding or confirm schedules in advance.</li>
          <li><strong>Shared minivan or private driver</strong>: Shared vans depart from near Kangding bus station toward Xinduqiao and Tagong once full. For families or photographers stopping along the way, arranging a licensed local driver from Chengdu or Kangding is the smoothest option.</li>
          <li><strong>Flights</strong>: Kangding Airport (4,280 m) has flights from Chengdu, followed by a 1-hour drive to Xinduqiao, but landing directly above 4,200 m sharply raises altitude-sickness risk and is not recommended for first-time highland visitors.</li>
        </ul>`,
      },
      {
        h2: "Winter and monsoon road conditions",
        html: `<ul>
          <li><strong>November – March</strong>: Snow and black ice on Zheduo Pass can trigger temporary traffic controls. Check same-day road updates and travel in daylight.</li>
          <li><strong>June – August</strong>: Afternoon thunderstorms and mountain cloud cover are frequent; drive in the morning when possible and keep half a day of schedule buffer.</li>
        </ul>`,
      },
      {
        h2: "Altitude note on arrival",
        html: `<p>Climbing from 500 m (Chengdu) over 4,298 m (Zheduo Pass) in one day is where most people feel mild symptoms. Avoid running at the pass, skip alcohol and hot showers on your first night in Xinduqiao, and rest early. In-room oxygen equipment can ease indoor discomfort, but it is not a medical treatment.</p>`,
      },
    ],
    faq: [
      ["How long is the drive from Chengdu to Xinduqiao?", "About 330 km and 5–7 hours in normal conditions: roughly 4 hours to Kangding on the Yakang Expressway, then 2 hours over Zheduo Pass to Xinduqiao."],
      ["Can foreigners visit Xinduqiao without a Tibet permit?", "Yes. Xinduqiao is in Garze Prefecture, Sichuan Province (not the Tibet Autonomous Region), so a Tibet Travel Permit is not ordinarily required."],
      ["Is there a high-speed train to Xinduqiao?", "No direct railway reaches Kangding or Xinduqiao yet. Travel by road from Chengdu via Kangding."],
    ],
  },
  {
    slug: "altitude-sickness",
    title: "Xinduqiao Altitude & Altitude Sickness: Elevations, Tips & When to Descend",
    description: "Xinduqiao sits at 3,300 m, with Zheduo Pass at 4,298 m and Kangding at 2,560 m. Learn key elevations, first-night precautions, what room oxygen can and cannot do, and descent warning signs.",
    h1: "Xinduqiao Altitude & Altitude Sickness Guide",
    lede: "Xinduqiao town sits at about <strong>3,300 m</strong> — lower than Lhasa (3,650 m), but high enough that many visitors feel a mild headache or light sleep on the first night. Severe illness is uncommon, yet knowing when to descend to Kangding (2,560 m) is essential.",
    sections: [
      {
        h2: "Elevations along the route",
        html: `<table>
          <thead><tr><th>Place</th><th>Elevation</th></tr></thead>
          <tbody>
            <tr><td>Chengdu</td><td>~500 m</td></tr>
            <tr><td>Kangding city</td><td>~2,560 m (nearest lower-altitude town &amp; hospital)</td></tr>
            <tr><td>Xinduqiao town</td><td>~3,300 m</td></tr>
            <tr><td>Mount Gongga Viewpoint</td><td>3,500 m</td></tr>
            <tr><td>Gunong Village</td><td>3,600 m</td></tr>
            <tr><td>Tagong Grassland</td><td>3,700 m</td></tr>
            <tr><td>Yuzixi</td><td>4,200 m</td></tr>
            <tr><td>Zheduo Pass</td><td>4,298 m</td></tr>
            <tr><td>Zimei Pass</td><td>4,500 m</td></tr>
          </tbody>
        </table>`,
      },
      {
        h2: "Common mild symptoms & first-night habits",
        html: `<p>Mild headache, lightheadedness, disrupted sleep, reduced appetite or mild nausea typically appear 6–12 hours after arrival and ease over 1–2 days.</p>
        <ul>
          <li>Slow down on arrival, drink water and avoid heavy exertion.</li>
          <li>On night one, skip hot showers, alcohol and late nights — these commonly worsen mild symptoms.</li>
          <li>Stay warm; catching a cold slows acclimatisation significantly.</li>
          <li>If you are travelling with older relatives or children, consider staging one acclimatisation night in Kangding (2,560 m) first.</li>
        </ul>`,
      },
      {
        h2: "What in-room oxygen equipment actually does",
        html: `<p>Hotel oxygen equipment raises indoor oxygen availability and can ease nighttime breathlessness or restless sleep, <strong>but it does not prevent or cure altitude sickness</strong>. It is a comfort amenity, never a substitute for gradual ascent, rest or medical care.</p>`,
      },
      {
        h2: "Warning signs: descend immediately and seek medical care",
        html: `<ul>
          <li>Shortness of breath even while resting</li>
          <li>Confusion, loss of balance, stumbling or slurred speech</li>
          <li>Persistent vomiting or severe headache that does not ease</li>
          <li>Coughing up pink or frothy sputum</li>
        </ul>
        <p>If any of these appear, <strong>descend immediately to Kangding (~2,560 m, about 2 hours by road)</strong> and see a doctor. Do not try to wait out worsening symptoms overnight. Emergency numbers in China: 120 (ambulance), 110 (police).</p>`,
      },
      {
        h2: "Note",
        html: `<p>This guide is practical travel information, not medical advice. Travellers with heart or lung conditions, uncontrolled blood pressure, severe anaemia, pregnancy or active respiratory infections should consult a physician before travelling above 3,000 m.</p>`,
      },
    ],
    faq: [
      ["How high is Xinduqiao?", "Xinduqiao town is roughly 3,300 m. Nearby Zheduo Pass is 4,298 m, Tagong Grassland is 3,700 m and Yuzixi is 4,200 m."],
      ["Does hotel room oxygen cure altitude sickness?", "No. In-room oxygen only eases indoor oxygen discomfort. If symptoms worsen, rest, descend to lower altitude and seek medical care."],
      ["Where is the nearest lower-altitude descent point?", "Kangding city (~2,560 m), roughly 2 hours by road from Xinduqiao, has hospitals and pharmacies."],
    ],
  },
  {
    slug: "best-time-to-visit",
    title: "Best Time to Visit Xinduqiao: Month-by-Month Weather, Autumn & Snow Peaks",
    description: "The best window for Xinduqiao is mid-September to early November (golden poplars and clearer snow peaks), followed by March–May for fewer crowds. Honest month-by-month weather trade-offs.",
    h1: "Best Time to Visit Xinduqiao",
    lede: "For the classic golden poplars and clearest Mount Gongga odds, visit between <strong>mid-September and early November</strong> (peak colour is usually mid-to-late October). For quieter roads and crisp snow lines, <strong>March to May</strong> works well — though grasslands are still dry.",
    sections: [
      {
        h2: "Month-by-month overview",
        html: `<table>
          <thead><tr><th>Months</th><th>What to expect</th><th>Trade-offs</th></tr></thead>
          <tbody>
            <tr><td>March – May</td><td>Fewer visitors, low snow line, crisp mountain outlines</td><td>Grass is not green yet; windy with sharp day/night temperature swings</td></tr>
            <tr><td>June</td><td>Greening valleys and wildflowers</td><td>Cloud cover builds as the rainy season starts</td></tr>
            <tr><td>July – August</td><td>Greenest grasslands and lively summer pastures</td><td>Monsoon season: frequent afternoon storms, cloud-hidden peaks and wet roads</td></tr>
            <tr><td>September – October</td><td><strong>Peak autumn</strong>: golden foliage, clearer skies and snow peaks</td><td>Chinese National Day (Oct 1–7) is crowded and pricey; mid-to-late October is best</td></tr>
            <tr><td>November</td><td>Late autumn calm and thinner crowds</td><td>Freezing nights; early ice on Zheduo Pass</td></tr>
            <tr><td>December – February</td><td>Snowscapes and very quiet towns</td><td>Cold nights; Zheduo Pass can face snow/ice controls</td></tr>
          </tbody>
        </table>`,
      },
      {
        h2: "Best light of the day & realistic Gongga odds",
        html: `<p>The hour after sunrise and the hour before sunset bring low raking light across the Ten-Mile Photography Corridor. Midday light is harsh and better spent driving between valleys. Seeing Mount Gongga (Minya Konka) depends on cloud cover, not luck alone — allowing two nights noticeably improves your odds.</p>`,
      },
      {
        h2: "What to pack",
        html: `<ul>
          <li><strong>Year-round</strong>: SPF50+ sunscreen, sunglasses and a sun hat — UV at 3,300 m is intense.</li>
          <li><strong>Autumn &amp; spring</strong>: Windproof shell + fleece + thermal base layer; mornings and evenings drop near 0°C.</li>
          <li><strong>Summer (Jun–Aug)</strong>: Waterproof jacket, grippy shoes and rain protection for cameras.</li>
          <li><strong>Winter (Nov–Feb)</strong>: Down jacket, gloves and warm hat; verify pass road conditions daily.</li>
        </ul>`,
      },
    ],
    faq: [
      ["When is autumn peak in Xinduqiao?", "Mid-September through early November, peaking in mid-to-late October. Avoid Oct 1–7 (Chinese National Day holiday) if you can; crowds drop sharply after Oct 8."],
      ["Is July or August good for Mount Gongga views?", "Grasslands are at their greenest, but it is the rainy season with heavy afternoon clouds that frequently hide the peaks."],
      ["Can you visit Xinduqiao in winter?", "Yes, with very few tourists and stark snowy scenery, provided you dress for freezing nights and check Zheduo Pass snow controls before travelling."],
    ],
  },
  {
    slug: "where-to-stay",
    title: "Where to Stay in Xinduqiao: Areas, Hotel Checklist & Foreign Guest Info",
    description: "Compare Xinduqiao's three stay areas, what matters at 3,300 m (floor heating, oxygen equipment, breakfast, foreign passport check-in), and details for Borrman Hotel Xinduqiao.",
    h1: "Where to Stay in Xinduqiao",
    lede: "Xinduqiao is an open road-and-valley corridor rather than a single gated attraction. Choose your base by priority: <strong>stay in town for food and easy access in every direction</strong>, along the Photography Corridor for dawn shots, or toward Tagong for grassland proximity.",
    sections: [
      {
        h2: "Comparing the three areas",
        html: `<table>
          <thead><tr><th>Area</th><th>Best for</th><th>Trade-off</th></tr></thead>
          <tbody>
            <tr><td>Xinduqiao town (Photography Paradise Town)</td><td>Restaurants, Dicos, groceries, fuel and balanced drives in all directions</td><td>Less isolated than roadside countryside guesthouses</td></tr>
            <tr><td>Ten-Mile Photography Corridor</td><td>Stepping straight out for sunrise and sunset light</td><td>Need to drive back to town for most meals</td></tr>
            <tr><td>Tagong direction</td><td>Closer to Tagong Grassland and Yala Snow Mountain</td><td>Higher elevation (~3,700 m) and fewer dining options</td></tr>
          </tbody>
        </table>`,
      },
      {
        h2: "What to check before booking at 3,300 m",
        html: `<ul>
          <li><strong>Foreign passport acceptance</strong>: Confirm the property handles standard police registration for international guests.</li>
          <li><strong>Central floor heating</strong>: Nights are cold from October to April; floor heating is far more reliable than air conditioning at high altitude.</li>
          <li><strong>In-room oxygen equipment</strong>: Helpful for easing indoor discomfort on night one (note: not a medical treatment).</li>
          <li><strong>Included breakfast</strong>: Early morning dining options in town are limited, so hotel breakfast saves time before sunrise or departure.</li>
        </ul>`,
      },
      {
        h2: "Borrman Hotel (Kangding Xinduqiao Photography Paradise Town)",
        html: `<ul>
          <li><strong>Opened</strong>: 2023 · <strong>36 rooms</strong> (Twin / King / Family / View rooms)</li>
          <li><strong>Amenities</strong>: Smart-room controls, central floor heating, in-room oxygen equipment, air purification, free Wi-Fi</li>
          <li><strong>Breakfast</strong>: Free breakfast included for hotel guests (served in the hotel restaurant)</li>
          <li><strong>Views &amp; location</strong>: Beside National Highway 318 — mountain views in front, lake and meadow behind, distant Mount Gongga views; 2.4 km (10 min drive) to Mount Gongga Viewpoint; Dicos and local Tibetan restaurants nearby</li>
          <li><strong>Foreign guests</strong>: Welcome with standard passport check-in registration</li>
          <li><strong>Address</strong>: ${CTX.addressEn}</li>
          <li><strong>Phone</strong>: +86 836 282 5333 / +86 177 3896 4860 / +86 183 8367 1221</li>
        </ul>
        <p>Live rates, availability and cancellation terms vary by date and room type — always check the booking page directly.</p>`,
      },
      {
        h2: "How to book or ask in English / Vietnamese",
        html: `<ul>
          <li><strong>Book online (international cards)</strong>: <a href="${CTX.trip}" target="_blank" rel="noopener noreferrer" data-umami-event="click-trip">Trip.com (Hotel ID 112266802)</a></li>
          <li><strong>Pre-trip questions</strong>: <a href="${CTX.whatsapp}" target="_blank" rel="noopener noreferrer" data-umami-event="click-whatsapp">WhatsApp (+86 186 8380 6636)</a> · <a href="${CTX.zalo}" target="_blank" rel="noopener noreferrer" data-umami-event="click-zalo">Zalo (+84 384 331 417)</a> · WeChat: <strong>un_mattina</strong></li>
        </ul>`,
      },
    ],
    faq: [
      ["Can foreign passport holders stay in Xinduqiao?", "Yes. Hotels accepting international guests complete standard passport registration at check-in. You can message us ahead of arrival if you want to confirm your travel dates and document type."],
      ["What amenities matter most in a Xinduqiao hotel?", "Central floor heating, in-room oxygen equipment, reliable hot water, included breakfast and clear road access."],
      ["Should I book in advance?", "Advance booking is strongly recommended for mid-September to early November (especially Oct 1–7) and May holidays; view and family rooms fill first."],
    ],
  },
  {
    slug: "3-day-itinerary",
    title: "3-Day Xinduqiao Itinerary: Distances, Drive Times & Elevations",
    description: "A realistic 3-day Xinduqiao and Western Sichuan itinerary covering Chengdu to Xinduqiao, Jiagenba, Tagong Grassland, Yala Snow Mountain and sunrise viewpoints with verified distances and elevations.",
    h1: "3-Day Xinduqiao Itinerary",
    lede: "Three days is the sweet spot: <strong>Day 1 travel in and acclimatise, Day 2 explore Jiagenba and Tagong, Day 3 catch sunrise and return in daylight</strong>. Xinduqiao works best as a base for the surrounding valleys rather than a standalone sight.",
    sections: [
      {
        h2: "Day 1: Chengdu → Kangding → Zheduo Pass → Xinduqiao",
        html: `<p>About <strong>330 km / 5–7 hours</strong>. Leave Chengdu early, stop in Kangding (2,560 m) for lunch, water and snacks, cross Zheduo Pass (4,298 m) in the afternoon and check into Xinduqiao (3,300 m) before sunset.</p>
        <p><strong>Keep night one simple</strong>: eat a warm meal, skip alcohol and hot showers, and go to sleep early so your body adjusts.</p>`,
      },
      {
        h2: "Day 2: Jiagenba Valley + Tagong Grassland + Yala Snow Mountain",
        html: `<ul>
          <li><strong>Morning</strong>: Drive toward Jiagenba (41 km / ~50 min / 3,721 m) for Tibetan villages, streams and softer morning light.</li>
          <li><strong>Midday</strong>: Return to Xinduqiao town for lunch (local Tibetan food or Dicos Xinduqiao, open 08:00–22:00).</li>
          <li><strong>Afternoon</strong>: Head to Tagong Grassland (33 km / 45 min / 3,700 m), Tagong Temple (34 km / 50 min) and viewpoints for Yala Snow Mountain (30 km / 45 min; 5,820 m peak).</li>
        </ul>
        <p>Tagong is 400 m higher than Xinduqiao and noticeably windier — pack a windproof layer.</p>`,
      },
      {
        h2: "Day 3: Sunrise Viewpoint → Breakfast → Return via Kangding",
        html: `<ul>
          <li><strong>Mount Gongga Viewpoint</strong>: 2.4 km / 10 min / 3,500 m — easiest option if short on time.</li>
          <li><strong>Gunong Village</strong>: 45 km / 1 hr / 3,600 m — quiet Tibetan village and valley ridges.</li>
          <li><strong>Yuzixi</strong>: 40 km / 1 hr / 4,200 m — panoramic sunrise and stargazing ridge; rough final unpaved stretch, avoid after heavy rain or snow.</li>
        </ul>
        <p>Return to the hotel for free breakfast before checkout, and allow 6+ hours so you cross Zheduo Pass in daylight.</p>`,
      },
      {
        h2: "Three daily reminders",
        html: `<ul>
          <li><strong>Fuel &amp; supplies</strong>: Fill up in Xinduqiao town before heading toward Tagong or Yuzixi.</li>
          <li><strong>Sunrise/sunset</strong>: Arrive 30–40 minutes before sunrise (roughly 07:00–07:40 depending on season).</li>
          <li><strong>High passes</strong>: Yuzixi (4,200 m) and Zimei Pass (4,500 m) are much higher than town — walk slowly and descend if you feel unwell.</li>
        </ul>`,
      },
    ],
    faq: [
      ["How many days do I need in Xinduqiao?", "Three days (two nights) is ideal: one day in, one full day for Jiagenba and Tagong, and a sunrise before heading out. Two nights also doubles your odds of clear Mount Gongga skies."],
      ["What are the best nearby spots around Xinduqiao?", "Tagong Grassland and Tagong Temple (33–34 km), Yala Snow Mountain viewpoints (30 km), Jiagenba (41 km), Gunong Village (45 km), Yuzixi (40 km) and Mount Gongga Viewpoint (2.4 km)."],
      ["Can I extend this route toward Litang or Yunnan?", "Yes. Many independent travellers continue west on G318 from Xinduqiao toward Yajiang, Litang and Daocheng Yading, or south into Yunnan."],
    ],
  },
  {
    slug: "tibet-permit-western-sichuan",
    enOnly: true,
    title: "Do Foreigners Need a Tibet Travel Permit for Xinduqiao & Western Sichuan? (2026)",
    description: "No Tibet Travel Permit is ordinarily required for Xinduqiao, Kangding or Tagong — they are in Garze Prefecture, Sichuan Province, not the Tibet Autonomous Region. Clear rules and G318 boundary notes.",
    h1: "Do Foreigners Need a Tibet Travel Permit for Xinduqiao & Western Sichuan?",
    lede: "<strong>No Tibet Travel Permit is ordinarily required to visit Xinduqiao.</strong> Xinduqiao, Kangding and Tagong are located in Garze (Ganzi) Tibetan Autonomous Prefecture inside <strong>Sichuan Province</strong> — culturally part of the Kham Tibetan region, but administratively separate from the Tibet Autonomous Region (TAR).",
    sections: [
      {
        h2: "Western Sichuan (Garze) vs. Tibet Autonomous Region (TAR)",
        html: `<table>
          <thead><tr><th>Detail</th><th>Xinduqiao &amp; Western Sichuan (G318 east)</th><th>Tibet Autonomous Region (Lhasa / TAR)</th></tr></thead>
          <tbody>
            <tr><td>Province / Region</td><td>Garze Tibetan Autonomous Prefecture, Sichuan Province</td><td>Tibet Autonomous Region (TAR)</td></tr>
            <tr><td>Tibet Travel Permit</td><td><strong>Not ordinarily required</strong></td><td>Required (arranged via a licensed agency)</td></tr>
            <tr><td>Independent travel</td><td>Yes — independent visits to Kangding, Xinduqiao and Tagong are common</td><td>Guided itinerary required for foreign passport holders</td></tr>
            <tr><td>Entry requirement</td><td>Standard Chinese visa or eligible visa-free / transit entry</td><td>Chinese visa + Tibet Travel Permit (and additional permits for border areas)</td></tr>
          </tbody>
        </table>`,
      },
      {
        h2: "Where on Highway 318 does the Tibet permit rule start?",
        html: `<p>National Highway 318 (often called the Sichuan–Tibet Highway) runs from Chengdu all the way to Lhasa. Travelling the <strong>Sichuan section</strong> — Chengdu → Kangding → Xinduqiao → Yajiang → Litang — stays inside Sichuan Province. Once Highway 318 crosses the Jinsha River west of Batang into Mangkam (Markam), you enter the Tibet Autonomous Region, where a Tibet Travel Permit and organized tour are required for foreign visitors.</p>`,
      },
      {
        h2: "Two practical things to re-check before departure",
        html: `<ul>
          <li><strong>Outlying side valleys</strong>: While the main G318 corridor (Kangding, Xinduqiao, Tagong) is ordinarily open without special permits, local authorities occasionally restrict access to specific remote valleys or monasteries due to weather, conservation or local notices. Re-check your exact stops a few days before leaving Chengdu.</li>
          <li><strong>Passport registration</strong>: Keep your original passport with you at all times for highway checkpoints and hotel check-in registration.</li>
        </ul>`,
      },
      {
        h2: "Check official entry policy first",
        html: `<p>Visa-free eligibility and 240-hour transit policies depend on nationality, port of entry and travel date. Always confirm your entry rules via China's official government portal (<a href="https://english.www.gov.cn/services/visitchina" target="_blank" rel="noopener noreferrer">english.www.gov.cn/services/visitchina</a>) before booking flights.</p>`,
      },
    ],
    faq: [
      ["Can foreigners travel independently to Xinduqiao?", "Yes. Xinduqiao is in Sichuan Province (Garze Prefecture), not the Tibet Autonomous Region, so foreign travellers can visit independently with a valid Chinese visa or eligible visa-free entry."],
      ["Do I need a permit for Tagong Grassland or Mount Gongga viewpoints near Xinduqiao?", "A Tibet Travel Permit is not ordinarily required for Tagong or the main Xinduqiao–Kangding corridor, though local road or scenic-area access can change with weather or seasonal controls."],
      ["Can foreigners drive all the way from Chengdu to Lhasa on G318 independently?", "No. Crossing from Sichuan into the Tibet Autonomous Region requires a Tibet Travel Permit and organized arrangements, and self-driving anywhere in mainland China requires a Chinese driving licence or temporary driving permit."],
    ],
  },
  {
    slug: "mount-gongga-viewpoints",
    enOnly: true,
    title: "Mount Gongga (Minya Konka) Viewpoints Near Xinduqiao: Distances, Elevations & Cloud Odds",
    description: "Compare the best Mount Gongga (Minya Konka / Gongga Shan, 7,556 m) viewpoints from Xinduqiao: Gongga Viewpoint (2.4 km), Yuzixi (40 km), Zimei Pass (50 km) and Muya Holy Land, plus honest cloud odds.",
    h1: "Mount Gongga (Minya Konka) Viewpoints Near Xinduqiao",
    lede: "<strong>Mount Gongga</strong> — also written as <strong>Minya Konka</strong> or <strong>Gongga Shan</strong> — is Sichuan's highest peak at <strong>7,556 m</strong>. Xinduqiao sits on its western side and is the most convenient base for driving to multiple viewpoints, starting just <strong>2.4 km (10 minutes)</strong> from town.",
    sections: [
      {
        h2: "Verified viewpoints from Xinduqiao (distances & elevations)",
        html: `<table>
          <thead><tr><th>Viewpoint</th><th>Drive from Xinduqiao</th><th>Elevation</th><th>Best for &amp; road notes</th></tr></thead>
          <tbody>
            <tr><td>Mount Gongga Viewpoint (贡嘎山观景台)</td><td>2.4 km · ~10 min</td><td>3,500 m</td><td>Closest and easiest sunrise/sunset option; paved access</td></tr>
            <tr><td>Muya Holy Land (木雅圣地)</td><td>30 km · ~45 min</td><td>~4,000 m</td><td>Open highland ridge with stupas and broad eastern panorama</td></tr>
            <tr><td>Yuzixi (鱼子西)</td><td>40 km · ~1 hr</td><td>4,200 m</td><td>360° ridge facing both Mount Gongga and Yala; unpaved final stretch — avoid after rain/snow</td></tr>
            <tr><td>Zimei Pass (子梅垭口)</td><td>50 km · ~1 hr</td><td>4,500 m</td><td>Dramatic close-up face of Gongga; high altitude, check local access and road state</td></tr>
            <tr><td>Lenggacuo Lake (冷嘎措)</td><td>80 km · ~1.5 hr + hike/horse</td><td>4,530 m</td><td>Classic reflection lake; requires steep ascent from trailhead and extra acclimatisation</td></tr>
          </tbody>
        </table>`,
      },
      {
        h2: "The honest truth about seeing Mount Gongga (cloud lottery)",
        html: `<p>Many dramatic golden-peak photos online were shot after days of waiting — <strong>weather, not distance, decides whether you see Mount Gongga</strong>.</p>
        <ul>
          <li><strong>Best odds (mid-September – early November, March – May)</strong>: Crisp mornings with thinner cloud decks, especially in the first hour after sunrise.</li>
          <li><strong>Lowest odds (July – August)</strong>: Monsoon clouds build quickly after late morning and often hide the entire massif all day.</li>
          <li><strong>Practical rule</strong>: Staying <strong>two nights in Xinduqiao</strong> gives you two sunrise and two sunset windows, roughly doubling your chance of clear alpenglow.</li>
        </ul>`,
      },
      {
        h2: "Golden hour timing & altitude pacing",
        html: `<ul>
          <li><strong>Arrive 30–40 minutes early</strong>: Sunrise shifts between roughly 06:30 (summer) and 07:50 (winter); alpenglow on the 7,556 m summit lasts only 10–20 minutes.</li>
          <li><strong>Don't rush straight to 4,200–4,500 m on Day 1</strong>: Sleep one night at Xinduqiao (3,300 m) first before heading up to Yuzixi or Zimei Pass, and pack a windproof down layer plus gloves.</li>
        </ul>`,
      },
    ],
    faq: [
      ["Are Mount Gongga, Minya Konka and Gongga Shan the same mountain?", "Yes. Minya Konka is the Tibetan-derived English name, while Mount Gongga and Gongga Shan come from the Chinese name (贡嘎山). All refer to the same 7,556 m peak in Sichuan."],
      ["Can you see Mount Gongga directly from Xinduqiao town?", "Distant snow peaks are visible from open spots and view rooms on clear days, while dedicated viewpoints such as Mount Gongga Viewpoint (2.4 km) and Yuzixi (40 km) give unobstructed panoramas."],
      ["Which Mount Gongga viewpoint is best if I want to avoid extreme altitude?", "Mount Gongga Viewpoint (3,500 m, 10 minutes from Xinduqiao) is the lowest and easiest option, avoiding the 4,200–4,500 m climbs of Yuzixi or Zimei Pass."],
    ],
  },
  {
    slug: "tagong-grassland-yala",
    enOnly: true,
    title: "Tagong Grassland, Tagong Temple & Yala Snow Mountain Day Trip from Xinduqiao",
    description: "Plan an easy day trip from Xinduqiao to Tagong Grassland (33 km, 3,700 m), Tagong Temple (34 km), Yala Snow Mountain viewpoints (30 km) and Gunong Village (45 km), with Kham Tibetan etiquette.",
    h1: "Tagong Grassland & Yala Snow Mountain Day Trip from Xinduqiao",
    lede: "<strong>Tagong Grassland</strong> (33 km / 45 min), <strong>Tagong Temple</strong> (34 km / 50 min) and viewpoints for <strong>Yala Snow Mountain</strong> (30 km / 45 min; 5,820 m peak) make the single best day loop from Xinduqiao — easily paired with quieter <strong>Gunong Village</strong> (45 km).",
    sections: [
      {
        h2: "Key stops, distances and elevations",
        html: `<table>
          <thead><tr><th>Stop</th><th>Distance from Xinduqiao</th><th>Drive time</th><th>Elevation</th></tr></thead>
          <tbody>
            <tr><td>Yala Snow Mountain viewpoints</td><td>30 km</td><td>~45 min</td><td>Peak 5,820 m (roadside ~3,600–3,800 m)</td></tr>
            <tr><td>Tagong Grassland (塔公草原)</td><td>33 km</td><td>~45 min</td><td>3,700 m</td></tr>
            <tr><td>Tagong Temple (塔公寺)</td><td>34 km</td><td>~50 min</td><td>~3,700 m</td></tr>
            <tr><td>Gunong Village (姑弄村)</td><td>45 km</td><td>~1 hr</td><td>3,600 m</td></tr>
          </tbody>
        </table>`,
      },
      {
        h2: "Suggested pacing from Xinduqiao",
        html: `<ol>
          <li><strong>Morning</strong>: Leave Xinduqiao after breakfast, stop along the Ten-Mile Photography Corridor (10 km) or head straight north toward Tagong.</li>
          <li><strong>Late morning</strong>: Visit Tagong Temple (a historic Sakya monastery) and walk the grassland ridge for views framing the monastery's golden roofs against Yala Snow Mountain.</li>
          <li><strong>Afternoon</strong>: Continue 15–20 minutes past Tagong to <strong>Gunong Village</strong> (3,600 m) for quieter streams, grazing yaks and open valley views toward Yala before returning to Xinduqiao (3,300 m) to sleep at lower altitude.</li>
        </ol>`,
      },
      {
        h2: "Respectful etiquette in Kham Tibetan communities & monasteries",
        html: `<ul>
          <li><strong>Ask before photographing people</strong>: Always ask permission before taking close-up portraits of local residents or monks, and accept a polite no.</li>
          <li><strong>Monastery rules</strong>: Walk clockwise around stupas, mani stone piles and Buddhist temple halls; keep voices low, remove hats/sunglasses inside prayer halls, and never film where photography is prohibited.</li>
          <li><strong>Leave mani stones untouched</strong>: Do not move, stack or take carved prayer stones, and carry out all rubbish.</li>
        </ul>`,
      },
      {
        h2: "Why stay in Xinduqiao instead of sleeping in Tagong?",
        html: `<p>Tagong sits roughly <strong>400 m higher</strong> than Xinduqiao (~3,700 m vs. ~3,300 m) and is noticeably windier at night, with fewer heated hotels and dining choices. Sleeping in Xinduqiao keeps altitude strain lower while keeping Tagong under an hour away.</p>`,
      },
    ],
    faq: [
      ["How far is Tagong Grassland from Xinduqiao?", "About 33 km (roughly 45 minutes by road) north of Xinduqiao town."],
      ["Can I see Yala Snow Mountain from Tagong?", "Yes. On clear days, the 5,820 m summit of Yala Snow Mountain rises directly behind Tagong Temple and Tagong Grassland, and is also clearly visible from Gunong Village."],
      ["Is Tagong higher than Xinduqiao?", "Yes — Tagong Grassland is around 3,700 m compared to Xinduqiao's 3,300 m, so bring a windproof layer even in summer."],
    ],
  },
  {
    slug: "foreigners-travel-tips",
    enOnly: true,
    title: "Foreign Visitors Guide to Xinduqiao & Western Sichuan: Passports, Payments & Maps",
    description: "Practical checklist for international travellers heading to Xinduqiao on G318: foreign passport hotel check-in, Alipay & WeChat Pay, offline maps, connectivity, transport without a Chinese licence and emergency contacts.",
    h1: "Foreign Visitors Practical Guide to Xinduqiao & Western Sichuan",
    lede: "Most hesitation about Western Sichuan isn't the scenery — it's logistics. Here is a plain, up-to-date checklist covering <strong>passport registration, cashless apps, offline maps, mobile access and getting around without a Chinese driving licence</strong>.",
    sections: [
      {
        h2: "1. Foreign passport hotel check-in",
        html: `<p>Foreign travellers staying at hotels in China register with their original passport at reception (hotels file registration with local authorities under standard national rules). Not every small rural guesthouse is set up for international guests, so confirm acceptance before arriving. <strong>Borrman Hotel Xinduqiao</strong> accepts international guests with standard passport check-in; you can message us on WhatsApp or Zalo ahead of arrival to confirm.</p>`,
      },
      {
        h2: "2. Payments: set up apps before leaving home",
        html: `<ul>
          <li><strong>Alipay &amp; WeChat Pay</strong>: Nearly every restaurant, shop and driver in Western Sichuan uses QR payments. Link your international Visa/Mastercard to Alipay and WeChat Pay and verify your identity <strong>before you fly</strong>.</li>
          <li><strong>Backup RMB cash</strong>: Carry a small amount of RMB cash for rural stalls or weak-signal spots; international credit cards are rarely accepted directly outside major cities.</li>
          <li><strong>Hotel payment</strong>: Booking on <a href="${CTX.trip}" target="_blank" rel="noopener noreferrer" data-umami-event="click-trip">Trip.com</a> lets you pay with international cards in your preferred currency before arrival.</li>
        </ul>`,
      },
      {
        h2: "3. Connectivity & offline maps (Google Maps is limited in China)",
        html: `<ul>
          <li><strong>Blocked services</strong>: Google, WhatsApp, Instagram, YouTube and Reddit are blocked on mainland Chinese Wi-Fi and local SIMs. An international travel eSIM / roaming plan helps keep overseas apps accessible, and WeChat is the most reliable messaging fallback once inside China.</li>
          <li><strong>Navigation</strong>: Google Maps is useful for pre-trip planning, but download <strong>Amap (Gaode Maps)</strong> or <strong>Apple Maps</strong> for accurate routing in Sichuan.</li>
          <li><strong>Save the Chinese hotel address offline</strong>: Screenshot this for drivers or locals — <strong>四川省甘孜州康定市新都桥镇摄影天堂小镇4号地11幢</strong>（柏曼酒店 · 30.0643°N, 101.4997°E）.</li>
        </ul>`,
      },
      {
        h2: "4. Transport without a Chinese driving licence",
        html: `<p>Foreign home licences and International Driving Permits (IDPs) are <strong>not valid</strong> for driving in mainland China. Unless you obtain a Chinese Provisional Driving Permit in advance, plan on buses via Kangding, shared minivans from Kangding station, or hiring a licensed local driver. See our full <a href="/en/guide/chengdu-to-xinduqiao.html">Chengdu to Xinduqiao transport guide</a>.</p>`,
      },
      {
        h2: "5. Food, comfort & emergency numbers",
        html: `<ul>
          <li><strong>Familiar food &amp; local meals</strong>: Town has Tibetan restaurants (yak hotpot, butter tea, noodle soups) plus <strong>Dicos Xinduqiao</strong> (open 08:00–22:00, crispy chicken &amp; burgers) right in town.</li>
          <li><strong>Emergency numbers in China</strong>: <strong>120</strong> (ambulance) · <strong>110</strong> (police) · <strong>119</strong> (fire). Nearest lower-altitude city with hospitals is <strong>Kangding (~2,560 m, ~2 hr drive)</strong>.</li>
        </ul>`,
      },
    ],
    faq: [
      ["Can I use Google Maps and WhatsApp in Xinduqiao?", "Mainland Chinese Wi-Fi and local SIMs block Google and WhatsApp. Use an international roaming eSIM if you need access, keep WeChat as an in-China fallback, and save Amap or Apple Maps plus the Chinese hotel address offline."],
      ["Can foreign travellers rent a car in Chengdu and drive to Xinduqiao?", "Only with a valid Chinese driving licence or a Chinese Provisional Driving Permit. International Driving Permits (IDPs) are not recognised in mainland China."],
      ["Can I pay with Visa or Mastercard in Xinduqiao?", "Direct foreign card swiping is uncommon in small plateau towns. Bind your card to Alipay and WeChat Pay before travel, carry a little RMB cash, and book accommodation online via Trip.com."],
    ],
  },
];

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function ldArticle(p, url, isEn) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: p.h1,
    description: p.description,
    inLanguage: isEn ? "en" : "zh-CN",
    image: OG_IMAGE,
    mainEntityOfPage: url,
    author: { "@type": "Organization", "@id": BASE + "/#organization", name: isEn ? "Xinduqiao Travel" : "新都桥旅行", url: isEn ? BASE + "/en/" : BASE + "/" },
    publisher: { "@type": "Organization", "@id": BASE + "/#organization", name: isEn ? "Xinduqiao Travel" : "新都桥旅行", url: isEn ? BASE + "/en/" : BASE + "/" },
    about: {
      "@type": "Place",
      name: isEn ? "Xinduqiao" : "新都桥",
      address: isEn ? "Xinduqiao, Kangding, Garze, Sichuan, China" : "四川省甘孜州康定市新都桥镇",
    },
    datePublished: p.enOnly ? "2026-11-30" : "2026-11-12",
    dateModified: "2026-11-30",
  };
}

function ldFaq(p) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: p.faq.map(([q, a]) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };
}

function ldCrumb(p, url, isEn) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: isEn ? "Xinduqiao Travel" : "新都桥旅行", item: isEn ? BASE + "/en/" : BASE + "/" },
      { "@type": "ListItem", position: 2, name: isEn ? "Travel Guides" : "旅行指南", item: isEn ? BASE + "/en/guide/" : BASE + "/guide/" },
      { "@type": "ListItem", position: 3, name: p.h1, item: url },
    ],
  };
}

function render(p, all, isEn = false) {
  const zhUrl = `${BASE}/guide/${p.slug}.html`;
  const enUrl = `${BASE}/en/guide/${p.slug}.html`;
  const url = isEn ? enUrl : zhUrl;
  const prefix = isEn ? "/en/guide" : "/guide";
  const home = isEn ? "/en/" : "/";
  const nav = all
    .filter((x) => x.slug !== p.slug)
    .map((x) => `<li><a href="${prefix}/${x.slug}.html">${x.h1}</a></li>`)
    .join("\n            ");

  const hreflangTags = p.enOnly
    ? `<link rel="alternate" hreflang="en" href="${enUrl}" />
  <link rel="alternate" hreflang="x-default" href="${enUrl}" />`
    : `<link rel="alternate" hreflang="zh-CN" href="${zhUrl}" />
  <link rel="alternate" hreflang="en" href="${enUrl}" />
  <link rel="alternate" hreflang="x-default" href="${zhUrl}" />`;

  const switchHref = isEn ? (p.enOnly ? "/guide/" : `/guide/${p.slug}.html`) : `/en/guide/${p.slug}.html`;

  const ctaHtml = isEn
    ? `<aside class="guide__cta">
      <h2>Stay in Xinduqiao</h2>
      <p>${CTX.hotelEn} — opened in 2023 beside National Highway 318 (2.4 km from Mount Gongga Viewpoint). 36 smart rooms (Twin / King / Family / View), central floor heating, in-room oxygen equipment and free breakfast included.</p>
      <p class="guide__cta-links">
        <a href="${CTX.trip}" target="_blank" rel="noopener noreferrer" data-umami-event="click-trip">Book on Trip.com</a>
        <a href="${CTX.whatsapp}" target="_blank" rel="noopener noreferrer" data-umami-event="click-whatsapp">WhatsApp</a>
        <a href="${CTX.zalo}" target="_blank" rel="noopener noreferrer" data-umami-event="click-zalo">Zalo</a>
        <a href="/en/guide/where-to-stay.html">Where to stay ›</a>
      </p>
    </aside>`
    : `<aside class="guide__cta">
      <h2>住在新都桥</h2>
      <p>${CTX.hotel}，2023 年开业，36 间客房（双床 / 大床 / 家庭房 / 观景房），全屋智能、中央地暖、房间配供氧设备，住店含免费早餐。位于国道 318 旁摄影天堂小镇，距贡嘎山观景台 2.4 公里。</p>
      <p class="guide__cta-links">
        <a href="${CTX.ctrip}" target="_blank" rel="noopener noreferrer" data-umami-event="click-ctrip">携程预订</a>
        <a href="${CTX.trip}" target="_blank" rel="noopener noreferrer" data-umami-event="click-trip">Trip.com</a>
        <a href="${CTX.whatsapp}" target="_blank" rel="noopener noreferrer" data-umami-event="click-whatsapp">WhatsApp</a>
        <a href="/guide/where-to-stay.html">住宿怎么选 ›</a>
      </p>
    </aside>`;

  return `<!DOCTYPE html>
<html lang="${isEn ? "en" : "zh-CN"}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${p.title}</title>
  <meta name="description" content="${p.description}">
  <link rel="canonical" href="${url}" />
  ${hreflangTags}
  <meta property="og:type" content="article" />
  <meta property="og:locale" content="${isEn ? "en_US" : "zh_CN"}" />
  <meta property="og:title" content="${p.h1}" />
  <meta property="og:description" content="${p.description}" />
  <meta property="og:url" content="${url}" />
  <meta property="og:image" content="${OG_IMAGE}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${p.h1}" />
  <meta name="twitter:description" content="${p.description}" />
  <meta name="twitter:image" content="${OG_IMAGE}" />
  <link rel="stylesheet" href="/assets/css/style.css?v=6">
  <link rel="stylesheet" href="/assets/css/guide.css?v=2">
  <link rel="stylesheet" href="/assets/css/chat.css?v=3" />
  <script type="application/ld+json">${JSON.stringify(ldArticle(p, url, isEn))}</script>
  <script type="application/ld+json">${JSON.stringify(ldFaq(p))}</script>
  <script type="application/ld+json">${JSON.stringify(ldCrumb(p, url, isEn))}</script>
</head>
<body>
  <header class="site-header">
    <div class="container">
      <a class="brand" href="${home}" aria-label="${isEn ? "Back to home" : "返回主页"}">
        <span class="brand__logo" aria-hidden="true">ཨོཾ</span>
        <span class="brand__text">
          <strong>${isEn ? "Xinduqiao Travel" : "新都桥旅行"}</strong>
          <small>${isEn ? "Highway 318 · Western Sichuan" : "藏地旅行指南"}</small>
        </span>
      </a>
      <div style="display:flex;align-items:center;gap:0.75rem;">
        <a class="language-toggle" href="${switchHref}" hreflang="${isEn ? "zh-CN" : "en"}" lang="${isEn ? "zh-CN" : "en"}">${isEn ? "中文" : "EN"}</a>
        <a class="guide__book" href="${home}#booking">${isEn ? "Book / Contact" : "预订 / 咨询"}</a>
      </div>
    </div>
  </header>

  <main class="guide">
    <nav class="guide__crumb" aria-label="${isEn ? "Breadcrumb" : "面包屑"}">
      <a href="${home}">${isEn ? "Xinduqiao Travel" : "新都桥旅行"}</a> › <a href="${prefix}/">${isEn ? "Travel Guides" : "旅行指南"}</a>
    </nav>

    <h1>${p.h1}</h1>
    <p class="guide__lede">${p.lede}</p>

${p.sections.map((s) => `    <h2>${s.h2}</h2>\n    ${s.html}`).join("\n\n")}

    <h2>${isEn ? "FAQ" : "常见问题"}</h2>
    <dl class="guide__faq">
${p.faq.map(([q, a]) => `      <dt>${q}</dt>\n      <dd>${a}</dd>`).join("\n")}
    </dl>

    ${ctaHtml}

    <nav class="guide__more" aria-label="${isEn ? "More guides" : "更多攻略"}">
      <h2>${isEn ? "Read next" : "继续看"}</h2>
      <ul>
            ${nav}
      </ul>
    </nav>
  </main>

  <footer class="site-footer">
    <div class="container">
      <p class="footer__copyright">© <span id="year"></span> ${isEn ? "Xinduqiao Travel. All rights reserved." : "新都桥旅行. 保留所有权利。"}</p>
    </div>
  </footer>
  <script src="/assets/js/travel-assistant.js?v=4" defer></script>
  <script defer src="https://stats.yongli.wang/script.js" data-website-id="345b3488-3ef8-46df-80ab-b1b8038acaa6"></script>
  <script>document.getElementById('year').textContent = new Date().getFullYear();</script>
</body>
</html>
`;
}

function renderIndex(list, isEn = false) {
  const zhUrl = `${BASE}/guide/`;
  const enUrl = `${BASE}/en/guide/`;
  const url = isEn ? enUrl : zhUrl;
  const prefix = isEn ? "/en/guide" : "/guide";
  const home = isEn ? "/en/" : "/";
  const title = isEn
    ? "Xinduqiao Travel Guides · Route, Altitude, Seasons, Stays & Itinerary"
    : "新都桥旅行指南 · 路线、海拔、季节、住宿与行程";
  const desc = isEn
    ? "Practical English guides to Xinduqiao on Highway 318: getting there from Chengdu, altitude sickness, best months to visit, where to stay and a 3-day itinerary."
    : "新都桥旅行指南：成都到新都桥怎么走、海拔与高反、几月去最好、住哪里、3天行程。全部基于实地距离与海拔数据。";

  return `<!DOCTYPE html>
<html lang="${isEn ? "en" : "zh-CN"}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <meta name="description" content="${desc}">
  <link rel="canonical" href="${url}" />
  <link rel="alternate" hreflang="zh-CN" href="${zhUrl}" />
  <link rel="alternate" hreflang="en" href="${enUrl}" />
  <link rel="alternate" hreflang="x-default" href="${zhUrl}" />
  <meta property="og:type" content="website" />
  <meta property="og:locale" content="${isEn ? "en_US" : "zh_CN"}" />
  <meta property="og:title" content="${title}" />
  <meta property="og:description" content="${desc}" />
  <meta property="og:url" content="${url}" />
  <meta property="og:image" content="${OG_IMAGE}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:image" content="${OG_IMAGE}" />
  <link rel="stylesheet" href="/assets/css/style.css?v=6">
  <link rel="stylesheet" href="/assets/css/guide.css?v=2">
  <link rel="stylesheet" href="/assets/css/chat.css?v=3" />
  <script type="application/ld+json">${JSON.stringify({
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: isEn ? "Xinduqiao Travel Guides" : "新都桥旅行指南",
    inLanguage: isEn ? "en" : "zh-CN",
    url,
    hasPart: list.map((p) => ({
      "@type": "Article",
      headline: p.h1,
      url: `${BASE}${prefix}/${p.slug}.html`,
    })),
  })}</script>
</head>
<body>
  <header class="site-header">
    <div class="container">
      <a class="brand" href="${home}" aria-label="${isEn ? "Back to home" : "返回主页"}">
        <span class="brand__logo" aria-hidden="true">ཨོཾ</span>
        <span class="brand__text">
          <strong>${isEn ? "Xinduqiao Travel" : "新都桥旅行"}</strong>
          <small>${isEn ? "Highway 318 · Western Sichuan" : "藏地旅行指南"}</small>
        </span>
      </a>
      <div style="display:flex;align-items:center;gap:0.75rem;">
        <a class="language-toggle" href="${isEn ? "/guide/" : "/en/guide/"}" hreflang="${isEn ? "zh-CN" : "en"}" lang="${isEn ? "zh-CN" : "en"}">${isEn ? "中文" : "EN"}</a>
        <a class="guide__book" href="${home}#booking">${isEn ? "Book / Contact" : "预订 / 咨询"}</a>
      </div>
    </div>
  </header>
  <main class="guide">
    <h1>${isEn ? "Xinduqiao Travel Guides" : "新都桥旅行指南"}</h1>
    <p class="guide__lede">${isEn
      ? "Practical English guides based on real local distances and elevations: <strong>routes from Chengdu, Tibet permit rules, altitude safety, Mount Gongga viewpoints, Tagong day trips, best months, foreign visitor tips and where to stay</strong>."
      : "五篇讲清楚一件事：<strong>怎么到新都桥、会不会高反、几月去、住哪里、三天怎么玩</strong>。距离和海拔都按实地数据写，不写“大概”“左右”。"}</p>
    <ul class="guide__more-list">
${list.map((p) => `      <li><a href="${prefix}/${p.slug}.html"><strong>${p.h1}</strong></a><br><span>${p.description}</span></li>`).join("\n")}
    </ul>
  </main>
  <footer class="site-footer">
    <div class="container">
      <p class="footer__copyright">© <span id="year"></span> ${isEn ? "Xinduqiao Travel. All rights reserved." : "新都桥旅行. 保留所有权利。"}</p>
    </div>
  </footer>
  <script src="/assets/js/travel-assistant.js?v=4" defer></script>
  <script defer src="https://stats.yongli.wang/script.js" data-website-id="345b3488-3ef8-46df-80ab-b1b8038acaa6"></script>
  <script>document.getElementById("year").textContent = new Date().getFullYear();</script>
</body>
</html>
`;
}

fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(OUT_EN, { recursive: true });

for (const p of pages) {
  fs.writeFileSync(path.join(OUT, `${p.slug}.html`), render(p, pages, false), "utf8");
  console.log(`guide/${p.slug}.html`);
}
fs.writeFileSync(path.join(OUT, "index.html"), renderIndex(pages, false), "utf8");
console.log("guide/index.html");

for (const p of pagesEn) {
  fs.writeFileSync(path.join(OUT_EN, `${p.slug}.html`), render(p, pagesEn, true), "utf8");
  console.log(`en/guide/${p.slug}.html`);
}
fs.writeFileSync(path.join(OUT_EN, "index.html"), renderIndex(pagesEn, true), "utf8");
console.log("en/guide/index.html");
console.log(`共 ${pages.length + 1 + pagesEn.length + 1} 页（中文 ${pages.length + 1} 页，英文 ${pagesEn.length + 1} 页）`);
