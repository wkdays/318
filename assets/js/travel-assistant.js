/* 网页 AI 客服小组件。
 * 会话跑在 AstrBot 上（独立人格「新都桥旅居顾问」），这里只负责界面。
 * 语言跟随页面（html[lang] 由 i18n.js 维护），切中英文时界面文案跟着变；回答语言由 AI 跟访客走。
 */
(function () {
  "use strict";

  try {
    var COPY = {
      zh: {
        launcher: "AI 旅行顾问 · 在线",
        title: "新都桥旅居顾问",
        subtitle: "柏曼酒店 · 路线 / 海拔 / 房间",
        close: "关闭",
        placeholder: "问一句，比如几月来最值",
        send: "发送",
        greeting: "你好，我是柏曼酒店的在线顾问。路线、海拔、几月的天气、房间设施，都可以问我。",
        quick: ["怎么到新都桥？", "几月来最合适？", "房间里有什么？"],
        human: "和真人聊：",
        error: "网络不太稳定，请重试，或者直接点 WhatsApp。",
      },
      zht: {
        launcher: "AI 旅遊顧問 · 線上",
        title: "新都橋旅居顧問",
        subtitle: "柏曼酒店 · 路線 / 海拔 / 房間",
        close: "關閉",
        placeholder: "問一句，例如幾月來最值",
        send: "傳送",
        greeting: "你好，我是柏曼酒店的線上顧問。路線、海拔、天氣、房間設施，都可以問我。",
        quick: ["怎麼到新都橋？", "幾月來最合適？", "房間裡有什麼？"],
        human: "和真人聊：",
        error: "網路不太穩定，請重試，或直接點 WhatsApp。",
      },
      en: {
        launcher: "AI travel assistant · online",
        title: "Xinduqiao travel assistant",
        subtitle: "Borrman Hotel · routes / altitude / rooms",
        close: "Close",
        placeholder: "Ask away, e.g. the best months",
        send: "Send",
        greeting: "Hi, I'm the hotel's online assistant. Ask me about routes, altitude, seasons or the rooms.",
        quick: ["How do I get to Xinduqiao?", "Best months to visit?", "What's in the room?"],
        human: "Talk to a person:",
        error: "Something went wrong. Try again, or message us on WhatsApp.",
      },
      ja: {
        launcher: "AI 旅行コンシェルジュ",
        title: "新都橋トラベルアシスタント",
        subtitle: "Borrman Hotel · ルート / 標高 / 客室",
        close: "閉じる",
        placeholder: "例：おすすめの季節は？",
        send: "送信",
        greeting: "こんにちは。ホテルのオンラインアシスタントです。ルート、標高、季節、客室について聞いてください。",
        quick: ["新都橋への行き方", "おすすめの季節", "客室の設備"],
        human: "担当者と話す：",
        error: "通信が不安定です。もう一度お試しいただくか、WhatsApp へご連絡ください。",
      },
      ko: {
        launcher: "AI 여행 상담",
        title: "신두차오 여행 도우미",
        subtitle: "Borrman Hotel · 경로 / 고도 / 객실",
        close: "닫기",
        placeholder: "예: 가장 좋은 계절은?",
        send: "보내기",
        greeting: "안녕하세요. 호텔 온라인 도우미입니다. 이동 경로, 고도, 계절, 객실 정보를 물어보세요.",
        quick: ["신두차오 가는 방법", "가장 좋은 계절", "객실 시설"],
        human: "사람과 상담:",
        error: "연결이 불안정합니다. 다시 시도하시거나 WhatsApp으로 연락 주세요.",
      },
    };

    var WHATSAPP = "https://wa.me/8618683806636";
    var STORE_KEY = "xq-chat-session";

    // 先看页面语言（i18n.js 已写好 html[lang]），没有才退回浏览器语言
    function locale() {
      var lang = (document.documentElement.lang || navigator.language || "en").toLowerCase();
      if (lang.indexOf("zh") === 0) return /hant|tw|hk|mo/.test(lang) ? "zht" : "zh";
      if (lang.indexOf("ja") === 0) return "ja";
      if (lang.indexOf("ko") === 0) return "ko";
      return "en";
    }

    function el(tag, cls, text) {
      var node = document.createElement(tag);
      if (cls) node.className = cls;
      if (text) node.textContent = text;
      return node;
    }

    var root = el("div", "chat");

    // 按钮只放图标：通用客服气泡（三个点），配站点暖色 + 金色外圈的藏式圆牌
    var launcher = el("button", "chat__launcher");
    launcher.type = "button";
    launcher.setAttribute("aria-expanded", "false");
    launcher.innerHTML =
      '<svg viewBox="0 0 24 24" aria-hidden="true">' +
      '<path d="M20.4 12.1c0 3.9-3.7 7-8.2 7-1 0-2-.2-2.9-.5L4.6 20l1.3-3.7c-1-1.2-1.6-2.7-1.6-4.2 0-3.9 3.7-7 8.1-7s8 3.1 8 7z"/>' +
      '<circle cx="9.1" cy="12.1" r="1"/><circle cx="12.2" cy="12.1" r="1"/><circle cx="15.3" cy="12.1" r="1"/>' +
      "</svg>";

    var panel = el("section", "chat__panel");
    panel.setAttribute("role", "dialog");
    panel.dataset.open = "false";

    var head = el("div", "chat__head");
    var headText = el("div", "");
    var titleNode = el("p", "chat__title");
    var subtitleNode = el("p", "chat__subtitle");
    headText.appendChild(titleNode);
    headText.appendChild(subtitleNode);
    var close = el("button", "chat__close", "×");
    close.type = "button";
    head.appendChild(headText);
    head.appendChild(close);

    var log = el("div", "chat__log");
    log.setAttribute("role", "log");
    log.setAttribute("aria-live", "polite");

    var quick = el("div", "chat__quick");

    var form = el("form", "chat__form");
    var input = el("input", "chat__input");
    input.type = "text";
    input.maxLength = 300;
    var sendBtn = el("button", "chat__send");
    sendBtn.type = "submit";
    form.appendChild(input);
    form.appendChild(sendBtn);

    var foot = el("p", "chat__foot");
    var footLabel = el("span", "");
    var waLink = el("a", "", "WhatsApp");
    waLink.href = WHATSAPP;
    waLink.target = "_blank";
    waLink.rel = "noopener noreferrer";
    waLink.setAttribute("data-umami-event", "chat-human-whatsapp");
    foot.appendChild(footLabel);
    foot.appendChild(waLink);

    panel.appendChild(head);
    panel.appendChild(log);
    panel.appendChild(quick);
    panel.appendChild(form);
    panel.appendChild(foot);
    root.appendChild(panel);
    root.appendChild(launcher);
    document.body.appendChild(root);

    var t = COPY.en;
    var greetingNode = null;
    var greeted = false;
    var busy = false;

    // 一份文案函数，初始化时跑一次，语言切换时再跑一次
    function applyCopy() {
      t = COPY[locale()] || COPY.en;
      launcher.setAttribute("aria-label", t.launcher);
      launcher.title = t.launcher;
      panel.setAttribute("aria-label", t.title);
      titleNode.textContent = t.title;
      subtitleNode.textContent = t.subtitle;
      close.setAttribute("aria-label", t.close);
      input.placeholder = t.placeholder;
      input.setAttribute("aria-label", t.placeholder);
      sendBtn.textContent = t.send;
      footLabel.textContent = t.human + " ";

      quick.innerHTML = "";
      t.quick.forEach(function (question) {
        var chip = el("button", "chat__chip", question);
        chip.type = "button";
        chip.addEventListener("click", function () {
          send(question);
        });
        quick.appendChild(chip);
      });

      // 还没开始对话时，把问候语也换成当前语言
      if (greetingNode) greetingNode.textContent = t.greeting;
    }

    function sessionId() {
      var id = localStorage.getItem(STORE_KEY);
      if (!id || !/^[a-zA-Z0-9-]{8,64}$/.test(id)) {
        id = "w" + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
        localStorage.setItem(STORE_KEY, id);
      }
      return id;
    }

    function bubble(text, who) {
      var node = el("div", "chat__msg chat__msg--" + who, text);
      log.appendChild(node);
      log.scrollTop = log.scrollHeight;
      return node;
    }

    function openPanel() {
      panel.dataset.open = "true";
      launcher.setAttribute("aria-expanded", "true");
      if (!greeted) {
        greeted = true;
        greetingNode = bubble(t.greeting, "bot");
      }
      input.focus();
    }

    function closePanel() {
      panel.dataset.open = "false";
      launcher.setAttribute("aria-expanded", "false");
      launcher.focus();
    }

    launcher.addEventListener("click", function () {
      if (panel.dataset.open === "true") closePanel();
      else openPanel();
    });
    close.addEventListener("click", closePanel);
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && panel.dataset.open === "true") closePanel();
    });

    function send(text) {
      var message = (text || "").trim();
      if (!message || busy) return;
      busy = true;
      sendBtn.disabled = true;
      input.value = "";
      bubble(message, "user");
      greetingNode = null; // 已经有对话了，不再改问候语
      var reply = bubble("…", "bot");

      fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ session_id: sessionId(), message: message }),
      })
        .then(function (res) {
          if (!res.ok || !res.body) throw new Error("bad status");
          var reader = res.body.getReader();
          var decoder = new TextDecoder();
          var text = "";
          return (function pump() {
            return reader.read().then(function (chunk) {
              if (chunk.done) return text;
              text += decoder.decode(chunk.value, { stream: true });
              reply.textContent = text;
              log.scrollTop = log.scrollHeight;
              return pump();
            });
          })();
        })
        .then(function (text) {
          if (!text) reply.textContent = t.error;
        })
        .catch(function () {
          reply.textContent = t.error;
        })
        .then(function () {
          busy = false;
          sendBtn.disabled = false;
        });
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      send(input.value);
    });

    applyCopy();

    // i18n.js 切换语言时会改 html[lang]，界面文案跟着它走
    new MutationObserver(applyCopy).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["lang"],
    });
  } catch (e) {
    /* 初始化失败静默退出，页面其他部分照常 */
  }
})();
