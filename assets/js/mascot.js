/* 左下角藏獒小狗（写实照片抠图）
 * 动作克制：呼吸起伏、被碰到跳一下 + 冒「汪！」+ 合成吠叫。
 * 懒加载：页面 load 后空闲才请求；省流量 / 2G-3G 不加载；减少动效只静置。
 */
(function () {
  "use strict";

  try {
    var SRC = "/assets/images/mastiff.webp";
    var connection = navigator.connection || {};
    if (connection.saveData) return;
    if (/^(slow-)?2g$|^3g$/.test(connection.effectiveType || "")) return;

    var root = document.createElement("div");
    root.className = "mastiff";
    root.setAttribute("aria-hidden", "true"); // 纯装饰，不进无障碍焦点
    var bubble = document.createElement("span");
    bubble.className = "mastiff__bubble";
    var img = document.createElement("img");
    img.className = "mastiff__dog";
    img.alt = "";
    img.width = 140;
    img.height = 162;
    root.appendChild(bubble);
    root.appendChild(img);
    document.body.appendChild(root);

    // 懒加载：不参与首屏加载
    function show() {
      img.src = SRC;
      root.dataset.ready = "true";
    }
    if ("requestIdleCallback" in window) {
      requestIdleCallback(show, { timeout: 2500 });
    } else {
      setTimeout(show, 1200);
    }

    // ---- 叫声：两声短促「汪」，锯齿波下滑 + 快包络，不加载音频文件 ----
    var audio = null;

    function unlockAudio() {
      if (audio) {
        if (audio.state === "suspended") audio.resume();
        return;
      }
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audio = new Ctx();
    }

    ["pointerdown", "keydown", "touchstart"].forEach(function (name) {
      document.addEventListener(name, unlockAudio, { once: true, passive: true });
    });

    function bark() {
      if (!audio || audio.state !== "running") return;
      var now = audio.currentTime;
      [0, 0.17].forEach(function (offset, index) {
        var osc = audio.createOscillator();
        var gain = audio.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(index ? 300 : 370, now + offset);
        osc.frequency.exponentialRampToValueAtTime(index ? 120 : 150, now + offset + 0.13);
        gain.gain.setValueAtTime(0.0001, now + offset);
        gain.gain.exponentialRampToValueAtTime(0.13, now + offset + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.17);
        osc.connect(gain).connect(audio.destination);
        osc.start(now + offset);
        osc.stop(now + offset + 0.2);
      });
    }

    var lastBark = 0;
    var barking = false;

    function onTouch() {
      var stamp = Date.now();
      if (stamp - lastBark < 1400 || barking) return;
      lastBark = stamp;
      barking = true;
      root.dataset.bark = "true";
      bubble.textContent = document.documentElement.lang === "en" ? "Woof!" : "汪！";
      bubble.dataset.show = "true";
      bark();
      setTimeout(function () {
        root.dataset.bark = "false";
        bubble.dataset.show = "false";
        barking = false;
      }, 900);
    }

    root.addEventListener("mouseenter", onTouch);
    root.addEventListener("pointerdown", onTouch);
  } catch (e) {
    /* 装饰元素，出错就静默跳过 */
  }
})();
