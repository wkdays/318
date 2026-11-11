/* 网页 AI 客服小组件。
 * 会话跑在 AstrBot 上（独立人格「新都桥旅居顾问」），这里只负责界面。
 * 语言：按浏览器语言给界面文案；回答语言由 AI 自己跟访客走。
 */
(function () {
  "use strict";
  try {

  var COPY = {
    zh: {
      launcher: "问问旅居顾问",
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
      launcher: "問問旅居顧問",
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
      launcher: "Ask the assistant",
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
      launcher: "旅の相談",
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
      launcher: "여행 상담",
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

  function locale() {
    var lang = (navigator.language || "en").toLowerCase();
    if (lang.indexOf("zh") === 0) return /hant|tw|hk|mo/.test(lang) ? "zht" : "zh";
    if (lang.indexOf("ja") === 0) return "ja";
    if (lang.indexOf("ko") === 0) return "ko";
    return "en";
  }

  var t = COPY[locale()] || COPY.en;

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  }

  var root = el("div", "chat");
  var launcher = el("button", "chat__launcher");
  launcher.type = "button";
  launcher.setAttribute("aria-expanded", "false");
  launcher.innerHTML =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-8.5 8.4 8.9 8.9 0 0 1-3.8-.8L3 21l1.9-5.3a8.3 8.3 0 0 1-.9-3.7A8.4 8.4 0 0 1 12.5 3a8.4 8.4 0 0 1 8.5 8.5z"/></svg>';
  launcher.appendChild(el("span", "", t.launcher));

  var panel = el("section", "chat__panel");
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", t.title);
  panel.dataset.open = "false";

  var head = el("div", "chat__head");
  var headText = el("div", "");
  headText.appendChild(el("p", "chat__title", t.title));
  headText.appendChild(el("p", "chat__subtitle", t.subtitle));
  var close = el("button", "chat__close", "×");
  close.type = "button";
  close.setAttribute("aria-label", t.close);
  head.appendChild(headText);
  head.appendChild(close);

  var log = el("div", "chat__log");
  log.setAttribute("role", "log");
  log.setAttribute("aria-live", "polite");

  var quick = el("div", "chat__quick");
  t.quick.forEach(function (question) {
    var chip = el("button", "chat__chip", question);
    chip.type = "button";
    chip.addEventListener("click", function () {
      send(question);
    });
    quick.appendChild(chip);
  });

  var form = el("form", "chat__form");
  var input = el("input", "chat__input");
  input.type = "text";
  input.maxLength = 300;
  input.placeholder = t.placeholder;
  input.setAttribute("aria-label", t.placeholder);
  var sendBtn = el("button", "chat__send", t.send);
  sendBtn.type = "submit";
  form.appendChild(input);
  form.appendChild(sendBtn);

  var foot = el("p", "chat__foot");
  foot.innerHTML = "";
  foot.appendChild(document.createTextNode(t.human + " "));
  var waLink = el("a", "", "WhatsApp");
  waLink.href = WHATSAPP;
  waLink.target = "_blank";
  waLink.rel = "noopener noreferrer";
  waLink.setAttribute("data-umami-event", "chat-human-whatsapp");
  foot.appendChild(waLink);

  panel.appendChild(head);
  panel.appendChild(log);
  panel.appendChild(quick);
  panel.appendChild(form);
  panel.appendChild(foot);
  root.appendChild(panel);
  root.appendChild(launcher);
  document.body.appendChild(root);

  var greeted = false;
  var busy = false;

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
      bubble(t.greeting, "bot");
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
} catch (e) { /* 初始化失败静默退出 */ }
})();
