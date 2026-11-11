/* 左下角藏獒小狗：卧着 / 站起 / 跑两步，随机循环；鼠标碰到就叫一声。
 * 只用 SVG + CSS 画，叫声用 Web Audio 现场合成——不加载任何图片和音频文件。
 * 浏览器要求先有用户手势才能放声音，所以在首次点击/按键时解锁 AudioContext。
 */
(function () {
  "use strict";

  try {
    var svg =
      '<svg class="mastiff__stage" viewBox="0 0 150 112" aria-hidden="true">' +
      '<ellipse class="mastiff__shadow" cx="70" cy="105" rx="40" ry="6" fill="#3f3228" opacity=".13"/>' +
      '<g class="mastiff__runner">' +
      '<g class="mastiff__dog">' +
      '<g class="mastiff__tail">' +
      '<path d="M31 60c-15-6-20-21-9-28 7-4 15 0 14 7" fill="none" stroke="#5a4534" stroke-width="9" stroke-linecap="round"/>' +
      "</g>" +
      '<g class="mastiff__legs">' +
      '<rect class="mastiff__leg" x="40" y="76" width="9" height="24" rx="4.5" fill="#4a3a2c"/>' +
      '<rect class="mastiff__leg" x="55" y="78" width="9" height="24" rx="4.5" fill="#3f3228"/>' +
      '<rect class="mastiff__leg" x="70" y="76" width="9" height="24" rx="4.5" fill="#4a3a2c"/>' +
      '<rect class="mastiff__leg" x="85" y="78" width="9" height="24" rx="4.5" fill="#3f3228"/>' +
      "</g>" +
      '<ellipse cx="64" cy="62" rx="36" ry="22" fill="#4a3a2c"/>' +
      '<ellipse cx="60" cy="70" rx="26" ry="11" fill="#c9a377" opacity=".45"/>' +
      '<g class="mastiff__head">' +
      '<circle cx="104" cy="44" r="25" fill="#3f3228"/>' +
      '<path d="M90 28 81 12l17 8z" fill="#33291f"/>' +
      '<path d="M114 27l9-16 1 17z" fill="#33291f"/>' +
      '<circle cx="102" cy="45" r="17" fill="#5a4534"/>' +
      '<ellipse cx="110" cy="53" rx="12" ry="9" fill="#e8d7bf"/>' +
      '<circle cx="115" cy="49" r="3.2" fill="#2b2118"/>' +
      '<circle cx="93" cy="33" r="2.3" fill="#c9a377" opacity=".8"/>' +
      '<circle cx="107" cy="32" r="2.3" fill="#c9a377" opacity=".8"/>' +
      '<ellipse class="mastiff__eye" cx="97" cy="40" rx="2.6" ry="3.1" fill="#1d1610"/>' +
      '<ellipse class="mastiff__eye" cx="110" cy="39" rx="2.6" ry="3.1" fill="#1d1610"/>' +
      "</g>" +
      "</g>" +
      "</g>" +
      "</svg>";

    var root = document.createElement("div");
    root.className = "mastiff";
    root.setAttribute("aria-hidden", "true"); // 纯装饰，不占无障碍焦点
    root.innerHTML = svg + '<span class="mastiff__bubble"></span>';
    document.body.appendChild(root);

    var bubble = root.querySelector(".mastiff__bubble");
    var pose = "lie";
    var barking = false;
    var runTimer = null;

    function setPose(next) {
      pose = next;
      root.dataset.pose = next;
    }

    function pickPose() {
      var roll = Math.random();
      if (roll < 0.55) return "lie";
      if (roll < 0.85) return "stand";
      return "run";
    }

    function schedule() {
      var wait = 5200 + Math.random() * 5200;
      setTimeout(function () {
        var next = pickPose();
        setPose(next);
        if (next === "run") {
          clearTimeout(runTimer);
          runTimer = setTimeout(function () {
            setPose(Math.random() < 0.6 ? "lie" : "stand");
            schedule();
          }, 2900);
        } else {
          schedule();
        }
      }, wait);
    }

    // ---- 叫声：两下短促的「汪」，锯齿波下滑 + 快包络 ----
    var audio = null;

    function unlockAudio() {
      if (audio) {
        if (audio.state === "suspended") audio.resume();
        return;
      }
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      audio = new Ctx();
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

    // 调试用：?mascot=lie|stand|run 固定姿势，方便看效果
    var forced = new URLSearchParams(location.search).get("mascot");
    setPose(forced === "stand" || forced === "run" ? forced : "lie");
    if (!forced) schedule();
  } catch (e) {
    /* 装饰元素，出错就静默跳过 */
  }
})();
