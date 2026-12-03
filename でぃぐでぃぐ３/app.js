(() => {
  const CURRENT_YEAR = 2026;
  const TOTAL_VISITORS = 6;
  const MAX_QUESTIONS = 3;

  const QUESTIONS = [
    { id: "identity", label: "氏名・生年・現在の年齢は？" },
    { id: "district", label: "居住区の今朝の出来事は？" },
    { id: "temp", label: "体温が少し変だが…体調は？" },
    { id: "wound", label: "首の傷／手元の違和感は何だ？" },
    { id: "idcheck", label: "身分証の特徴と違う点があるな？" },
    { id: "regret", label: "最近の『後悔』か『恥』は？" },
  ];

  const DISTRICTS = [
    { name: "第1区（湾岸）", news: "今朝の潮位警報とフェリーの欠航" },
    { name: "第2区（旧市街）", news: "中央時計台の鐘が鳴り止まなかった件" },
    { name: "第3区（工業地帯）", news: "第2変電所のボヤ騒ぎと朝の停電" },
    { name: "第4区（山の手）", news: "桜通りの倒木によるバス迂回" },
  ];

  const SURNAMES = ["佐藤", "鈴木", "高橋", "田中", "伊藤", "渡辺", "山本", "中村"];
  const GIVEN_NAMES = ["健太", "美咲", "翔太", "陽子", "大輔", "愛", "直樹", "さくら"];
  const SKIN_TONES = ["#f2cbb0", "#e6b89c", "#d9a384", "#f5d6c3"];
  const HAIR_COLORS = ["#1e1b18", "#3a281c", "#523a28", "#2d3142"];

  const HUMAN_REGRETS = [
    "昨日の朝、寝ぼけて歯磨き粉と洗顔料を間違えたこと…口の中が最悪だった。",
    "先週、上司の名前を会議中に噛んで呼び間違えたのがまだ恥ずかしい。",
    "傘を持たずに出かけて、駅まで全力疾走したのに結局びしょ濡れになったこと。",
    "深夜にカップ麺にお湯を入れたまま寝落ちして、朝起きたら汁が消えてた。",
  ];

  const IMITATOR_REGRETS = [
    "後悔？処理効率が0.4%低下したため、不要な感情ログとして削除しました。",
    "昨日、笑う筋肉の角度を間違えてしまい、周囲の個体に少し見られました。",
    "人間の『恥』という概念はとても興味深いですね。私もいつか体験してみたいです。",
    "……記憶フォルダに『後悔』という名前のファイルが見当たりません。",
  ];

  const TICKER_MESSAGES = [
    "今夜の天候: 冷たい雨（外気温 4℃）— 低体温の人間が避難してくる可能性あり",
    "第1区（湾岸）速報: 今朝の潮位警報によりフェリーが全便欠航中",
    "第2区（旧市街）速報: 中央時計台の鐘が早朝から鳴り止まない怪現象",
    "第3区（工業地帯）速報: 第2変電所でボヤ騒ぎ、一部で朝の停電が発生",
    "第4区（山の手）速報: 桜通りの倒木により路線バスが終日迂回中",
    "検問所通達: 擬態体は『生年と年齢の計算』や『感情の記憶』に綻びが出やすい",
  ];

  const OPENERS = [
    "「深夜にすみません。外が危ないので、中に入れてください。」",
    "「はぁ…はぁ…やっと検問所に着いた。頼む、ここを通らせてくれ。」",
    "「こんばんは。規定の通行証は持っています。確認をお願いします。」",
    "「寒い…早く中に入りたいんですが、検査はすぐ終わりますか？」",
  ];

  const state = {
    index: 0,
    correct: 0,
    wrong: 0,
    humansAdmitted: 0,
    imitatorsAdmitted: 0,
    humansRejected: 0,
    tool: "normal",
    questionsLeft: MAX_QUESTIONS,
    asked: new Set(),
    visitor: null,
    soundOn: true,
    tickerIdx: 0,
    camSeconds: 0,
  };

  const el = {
    hudVisitor: document.getElementById("hud-visitor"),
    hudCorrect: document.getElementById("hud-correct"),
    hudWrong: document.getElementById("hud-wrong"),
    btnSound: document.getElementById("btn-sound"),
    tickerText: document.getElementById("ticker-text"),
    camTimestamp: document.getElementById("cam-timestamp"),
    shutterFx: document.getElementById("shutter-fx"),
    boothViewport: document.getElementById("booth-viewport"),
    boothModeTag: document.getElementById("booth-mode-tag"),
    charStage: document.getElementById("character-stage"),
    thermoReadout: document.getElementById("thermo-readout"),
    handInset: document.getElementById("hand-inset"),
    handVisual: document.getElementById("hand-visual"),
    idCode: document.getElementById("id-code"),
    idName: document.getElementById("id-name"),
    idBirth: document.getElementById("id-birth"),
    idDistrict: document.getElementById("id-district"),
    idTrait: document.getElementById("id-trait"),
    questionsLeft: document.getElementById("questions-left"),
    chatLog: document.getElementById("chat-log"),
    questionButtons: document.getElementById("question-buttons"),
    btnApprove: document.getElementById("btn-approve"),
    btnReject: document.getElementById("btn-reject"),
    modal: document.getElementById("result-modal"),
    resStamp: document.getElementById("res-stamp"),
    resBadge: document.getElementById("res-badge"),
    resShout: document.getElementById("res-shout"),
    resTitle: document.getElementById("res-title"),
    resTruth: document.getElementById("res-truth"),
    resClues: document.getElementById("res-clues"),
    resNextBtn: document.getElementById("res-next-btn"),
  };

  // Web Audio SFX
  let audioCtx = null;
  function playSfx(freq, dur, type = "sine", vol = 0.08, delay = 0) {
    if (!state.soundOn) return;
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (!audioCtx) return;
    if (audioCtx.state === "suspended") audioCtx.resume();
    const now = audioCtx.currentTime + delay;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + dur);
  }

  function speakShout(text, pitch = 1.15) {
    if (!state.soundOn || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "ja-JP";
    utter.rate = 1.12;
    utter.pitch = pitch;
    utter.volume = 1.0;
    window.speechSynthesis.speak(utter);
  }

  function shoutVerdict(isHuman) {
    speakShout(
      isHuman ? "インゾーン！！" : "のっとインゾーン！！",
      isHuman ? 1.25 : 0.78
    );
  }

  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  function generateVisitor() {
    const isHuman = Math.random() < 0.5;
    const surname = pick(SURNAMES);
    const given = pick(GIVEN_NAMES);
    const fullName = `${surname} ${given}`;
    const birthYear = 1974 + Math.floor(Math.random() * 30);
    const realAge = CURRENT_YEAR - birthYear;
    const idCode = `#${1000 + Math.floor(Math.random() * 8999)}`;
    const districtObj = pick(DISTRICTS);

    const hasMole = Math.random() < 0.5;
    let hasGlasses = Math.random() < 0.4;
    const skin = pick(SKIN_TONES);
    const hair = pick(HAIR_COLORS);

    // 見た目・検査状態（人間でも紛らわしい事情がある！）
    const visual = {
      slitEyes: false,
      badTemp: false,
      tempType: "normal", // "cold" | "fever" | "normal"
      sixFingers: false,
      neckScar: false,
      idMismatch: false,
    };

    // 擬態体固有のボロ
    const tells = {
      mathSlip: false,
      districtLie: false,
      uncannyRegret: false,
      fakeTempExcuse: false,
      fakeWoundExcuse: false,
      fakeIdExcuse: false,
    };

    const clues = [];

    if (isHuman) {
      // 45%の確率で「紛らわしい事情を持つ人間」になる
      const quirkRoll = Math.random();
      if (quirkRoll < 0.2) {
        visual.badTemp = true;
        visual.tempType = "cold";
        clues.push("🥶 外の冷たい雨で体が冷えていた（質問で合理的な説明あり）");
      } else if (quirkRoll < 0.35) {
        visual.badTemp = true;
        visual.tempType = "fever";
        clues.push("🤒 風邪気味で微熱があった（質問で合理的な説明あり）");
      } else if (quirkRoll < 0.48) {
        visual.neckScar = true;
        clues.push("🩹 先月の手術痕が首に残っていた（質問で合理的な説明あり）");
      } else if (quirkRoll < 0.6 && hasGlasses) {
        // IDはメガネ着用だが、本人はメガネを外している
        visual.idMismatch = true;
        hasGlasses = false;
        clues.push("👓 走る途中でメガネを落としていた（質問で合理的な説明あり）");
      }
      if (clues.length === 0) {
        clues.push("✨ 検査結果・証言ともに矛盾のない本物の人間だった");
      }
    } else {
      // 擬態体：あえて1〜2個だけの巧妙なボロを出す
      const tellPool = ["slitEyes", "sixFingers", "badTemp", "neckScar", "idMismatch", "mathSlip", "districtLie", "uncannyRegret"];
      const count = Math.random() < 0.55 ? 2 : 1;
      const chosen = tellPool.sort(() => Math.random() - 0.5).slice(0, count);

      chosen.forEach((t) => {
        if (t === "slitEyes") {
          visual.slitEyes = true;
          clues.push("👁️ ペンライトで照らすと瞳孔がわずかに縦長だった");
        } else if (t === "sixFingers") {
          visual.sixFingers = true;
          clues.push("🔍 拡大鏡で見ると指が6本あった");
        } else if (t === "badTemp") {
          visual.badTemp = true;
          visual.tempType = Math.random() < 0.5 ? "cold" : "fever";
          tells.fakeTempExcuse = true;
          clues.push("🌡️ 体温異常があり、質問すると不自然な言い訳をした");
        } else if (t === "neckScar") {
          visual.neckScar = true;
          tells.fakeWoundExcuse = true;
          clues.push("🔍 首筋の縫い目について尋ねると不自然な返答をした");
        } else if (t === "idMismatch") {
          visual.idMismatch = true;
          tells.fakeIdExcuse = true;
          clues.push("🪪 身分証との食い違いに気づいておらず嘘をついた");
        } else if (t === "mathSlip") {
          tells.mathSlip = true;
          clues.push("🔢 生年と自分の年齢の計算が合っていなかった");
        } else if (t === "districtLie") {
          tells.districtLie = true;
          clues.push("🏘️ 居住区（" + districtObj.name + "）の今朝の出来事を知らなかった");
        } else if (t === "uncannyRegret") {
          tells.uncannyRegret = true;
          clues.push("💬 感情・後悔に関する質問への答えが人間離れしていた");
        }
      });
    }

    let temp = (36.1 + Math.random() * 0.9).toFixed(1);
    if (visual.badTemp) {
      temp = visual.tempType === "cold"
        ? (34.4 + Math.random() * 0.7).toFixed(1)
        : (38.3 + Math.random() * 1.1).toFixed(1);
    }

    let idTraitText = hasMole ? "左頬にホクロ" : hasGlasses ? "メガネ着用" : "特記事項なし";
    if (visual.idMismatch) {
      if (isHuman) {
        idTraitText = "メガネ着用"; // 本人は外している
      } else {
        idTraitText = hasMole ? "ホクロなし" : "左頬にホクロ";
      }
    }

    state.visitor = {
      isHuman,
      fullName,
      birthYear,
      realAge,
      idCode,
      districtObj,
      skin,
      hair,
      hasMole,
      hasGlasses,
      temp,
      visual,
      tells,
      clues,
      idTraitText,
    };

    state.questionsLeft = MAX_QUESTIONS;
    state.asked.clear();
    setTool("normal");
    renderVisitor();
  }

  function renderCharacterSVG(v) {
    const pupilHTML = v.visual.slitEyes
      ? `<ellipse cx="115" cy="118" rx="3.4" ry="9.5" fill="#111" />
         <ellipse cx="165" cy="118" rx="3.4" ry="9.5" fill="#111" />`
      : `<circle cx="115" cy="118" r="6.8" fill="#111" />
         <circle cx="165" cy="118" r="6.8" fill="#111" />
         <circle cx="117" cy="115" r="1.8" fill="#fff" />
         <circle cx="167" cy="115" r="1.8" fill="#fff" />`;

    const moleHTML = v.hasMole
      ? `<circle cx="172" cy="146" r="2.4" fill="#3b261d" />`
      : "";

    const glassesHTML = v.hasGlasses
      ? `<rect x="96" y="106" width="38" height="24" rx="5" fill="none" stroke="#94a3b8" stroke-width="2.5" />
         <rect x="146" y="106" width="38" height="24" rx="5" fill="none" stroke="#94a3b8" stroke-width="2.5" />
         <line x1="134" y1="118" x2="146" y2="118" stroke="#94a3b8" stroke-width="2.5" />`
      : "";

    const scarHTML = v.visual.neckScar
      ? `<path d="M124 192 L156 192" stroke="#7f1d1d" stroke-width="2" stroke-dasharray="3 3" opacity="0.72" />
         <line x1="130" y1="188" x2="130" y2="196" stroke="#7f1d1d" stroke-width="1.5" opacity="0.72" />
         <line x1="140" y1="188" x2="140" y2="196" stroke="#7f1d1d" stroke-width="1.5" opacity="0.72" />
         <line x1="150" y1="188" x2="150" y2="196" stroke="#7f1d1d" stroke-width="1.5" opacity="0.72" />`
      : "";

    return `
      <svg viewBox="0 0 280 260" width="280" height="260" aria-label="訪問者">
        <path d="M40 260 C45 205, 90 190, 140 190 C190 190, 235 205, 240 260 Z" fill="#27323a" />
        <rect x="120" y="165" width="40" height="40" rx="8" fill="${v.skin}" />
        ${scarHTML}
        <ellipse cx="140" cy="102" rx="64" ry="70" fill="${v.hair}" />
        <ellipse cx="140" cy="120" rx="54" ry="62" fill="${v.skin}" />
        <path d="M86 105 C92 60, 188 60, 194 105 C175 86, 105 86, 86 105 Z" fill="${v.hair}" />
        <ellipse cx="115" cy="118" rx="14" ry="10" fill="#f8fafc" />
        <ellipse cx="165" cy="118" rx="14" ry="10" fill="#f8fafc" />
        ${pupilHTML}
        <line x1="100" y1="100" x2="128" y2="102" stroke="${v.hair}" stroke-width="3.5" stroke-linecap="round" />
        <line x1="152" y1="102" x2="180" y2="100" stroke="${v.hair}" stroke-width="3.5" stroke-linecap="round" />
        <path d="M140 124 L136 140 L143 141" fill="none" stroke="#a87960" stroke-width="2" stroke-linecap="round" />
        <path d="M124 156 Q140 162 156 156" fill="none" stroke="#7c4a3a" stroke-width="2.5" stroke-linecap="round" />
        ${moleHTML}
        ${glassesHTML}
      </svg>
    `;
  }

  function renderVisitor() {
    const v = state.visitor;
    el.hudVisitor.textContent = `${state.index + 1} / ${TOTAL_VISITORS}`;
    el.hudCorrect.textContent = state.correct;
    el.hudWrong.textContent = state.wrong;

    el.charStage.innerHTML = renderCharacterSVG(v);
    el.thermoReadout.textContent = `体温: ${v.temp}℃`;
    el.handVisual.textContent = v.visual.sixFingers ? "🖐️☝️ (6本)" : "✋ (5本)";

    el.idCode.textContent = v.idCode;
    el.idName.textContent = v.fullName;
    el.idBirth.textContent = `${v.birthYear}年生`;
    el.idDistrict.textContent = v.districtObj.name;
    el.idTrait.textContent = v.idTraitText;

    el.chatLog.innerHTML = `
      <div class="msg visitor">${pick(OPENERS)}</div>
    `;
    el.shutterFx.className = "shutter-fx";
    renderQuestions();
  }

  function renderQuestions() {
    el.questionsLeft.textContent = `残り質問: ${state.questionsLeft}回`;
    el.questionButtons.innerHTML = QUESTIONS.map((q) => {
      const disabled = state.asked.has(q.id) || state.questionsLeft <= 0;
      return `<button class="q-btn" data-qid="${q.id}" ${disabled ? "disabled" : ""}>${q.label}</button>`;
    }).join("");
  }

  function askQuestion(qid) {
    if (state.questionsLeft <= 0 || state.asked.has(qid)) return;
    const v = state.visitor;
    const qObj = QUESTIONS.find((q) => q.id === qid);

    state.asked.add(qid);
    state.questionsLeft -= 1;

    let answer = "";

    if (qid === "identity") {
      if (v.tells.mathSlip) {
        const wrongAge = v.realAge + (Math.random() < 0.5 ? 7 : -6);
        answer = `「${v.fullName}、${v.birthYear}年生まれの…${wrongAge}歳です。問題ありませんよね？」`;
      } else {
        answer = `「${v.fullName}、${v.birthYear}年生まれの${v.realAge}歳です。」`;
      }
    } else if (qid === "district") {
      if (v.tells.districtLie) {
        const other = pick(DISTRICTS.filter((d) => d.name !== v.districtObj.name));
        answer = `「ええっと…確か『${other.news}』が話題になっていましたね。」`;
      } else {
        answer = `「ああ、『${v.districtObj.news}』のことだろ？朝から大騒ぎだったよ。」`;
      }
    } else if (qid === "temp") {
      if (!v.visual.badTemp) {
        answer = `「え？普通に元気ですよ。何か変な数値でも出てますか？」`;
      } else if (v.tells.fakeTempExcuse) {
        answer = v.visual.tempType === "cold"
          ? `「冷たい？おかしいな…標準設定では36.5℃に保っているはずなんですが。」`
          : `「熱い？ああ、体内の発酵が少し進みすぎただけですので気にしないでください。」`;
      } else {
        answer = v.visual.tempType === "cold"
          ? `「さっきまで冷たい雨の中を1時間以上歩いてたんだ…芯まで冷え切ってるよ。」`
          : `「すみません、昨日から少し風邪気味で微熱があるんです。感染るような病気じゃないですが…。」`;
      }
    } else if (qid === "wound") {
      if (!v.visual.neckScar && !v.visual.sixFingers) {
        answer = `「傷も手も特に何もないと思いますが…念入りですね。」`;
      } else if (v.tells.fakeWoundExcuse) {
        answer = v.visual.sixFingers
          ? `「指？人間の標準は5本から6本でしたよね。昔からこの数です。」`
          : `「首の線？ただの深いシワですよ。昨日強くこすりすぎただけですから。」`;
      } else {
        answer = `「ああ、先月バイクで転んで首を6針縫ったんです。先週抜糸したばかりで。」`;
      }
    } else if (qid === "idcheck") {
      if (!v.visual.idMismatch) {
        answer = `「特徴も写真の通りのはずですが…暗いから見間違いでは？」`;
      } else if (v.tells.fakeIdExcuse) {
        answer = `「えっ？身分証と全く同じ見た目のはずですよ。ほら、ちゃんと同じでしょう？」`;
      } else {
        answer = `「すみません、ここまで走ってくる途中でメガネを落として割ってしまったんです…。」`;
      }
    } else if (qid === "regret") {
      answer = v.tells.uncannyRegret
        ? `「${pick(IMITATOR_REGRETS)}」`
        : `「${pick(HUMAN_REGRETS)}」`;
    }

    el.chatLog.innerHTML += `
      <div class="msg guard">${qObj.label}</div>
      <div class="msg visitor">${answer}</div>
    `;
    el.chatLog.scrollTop = el.chatLog.scrollHeight;
    playSfx(620, 0.05, "square", 0.05);
    renderQuestions();
  }

  function setTool(tool) {
    state.tool = tool;
    document.querySelectorAll(".tool-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tool === tool);
    });

    el.boothViewport.className = "booth-viewport";
    el.thermoReadout.classList.add("hidden");
    el.handInset.classList.add("hidden");

    if (tool === "normal") {
      el.boothModeTag.textContent = "通常視界";
      playSfx(320, 0.04, "triangle", 0.06);
    } else if (tool === "light") {
      el.boothViewport.classList.add("mode-light");
      el.boothModeTag.textContent = "ペンライト照射";
      playSfx(520, 0.05, "triangle", 0.06);
    } else if (tool === "thermo") {
      el.boothViewport.classList.add("mode-thermo");
      el.thermoReadout.classList.remove("hidden");
      el.boothModeTag.textContent = "サーモグラフィー";
      playSfx(880, 0.07, "sine", 0.07);
    } else if (tool === "neck") {
      el.boothViewport.classList.add("mode-neck");
      el.boothModeTag.textContent = "拡大鏡（首筋）";
      playSfx(440, 0.05, "triangle", 0.06);
    } else if (tool === "arm") {
      el.boothViewport.classList.add("mode-arm");
      el.handInset.classList.remove("hidden");
      el.boothModeTag.textContent = "拡大鏡（腕・手元）";
      playSfx(440, 0.05, "triangle", 0.06);
    }
  }

  function judge(admit) {
    const v = state.visitor;
    const isCorrect = (admit && v.isHuman) || (!admit && !v.isHuman);

    if (isCorrect) {
      state.correct += 1;
    } else {
      state.wrong += 1;
    }

    if (admit && v.isHuman) state.humansAdmitted += 1;
    if (admit && !v.isHuman) state.imitatorsAdmitted += 1;
    if (!admit && v.isHuman) state.humansRejected += 1;

    el.resStamp.textContent = admit ? "APPROVED" : "QUARANTINED";
    el.resStamp.className = "res-stamp" + (admit ? "" : " rejected");
    el.resBadge.textContent = isCorrect ? "CORRECT" : "MISTAKE";
    el.resBadge.className = "res-badge" + (isCorrect ? "" : " wrong");

    el.resShout.classList.remove("hidden", "not-inzone");
    if (v.isHuman) {
      el.resShout.textContent = "インゾーン！！";
    } else {
      el.resShout.textContent = "ノットインゾーン！！";
      el.resShout.classList.add("not-inzone");
    }
    shoutVerdict(v.isHuman);

    el.shutterFx.className = "shutter-fx " + (admit ? "approve" : "reject");
    if (admit) {
      playSfx(523, 0.12, "triangle", 0.1, 0);
      playSfx(659, 0.18, "triangle", 0.1, 0.09);
    } else {
      playSfx(190, 0.16, "sawtooth", 0.1, 0);
      playSfx(145, 0.22, "sawtooth", 0.1, 0.12);
    }

    const identityStr = v.isHuman ? "【本物の人間】" : "【人間ではない擬態体】";
    el.resTitle.textContent = isCorrect ? "判定成功！" : "誤判定…！";
    el.resTruth.textContent = `${v.fullName} の正体は ${identityStr} でした。`;
    el.resClues.innerHTML = v.clues.map((c) => `<div>${c}</div>`).join("");

    const isLast = state.index + 1 >= TOTAL_VISITORS;
    el.resNextBtn.textContent = isLast ? "シフト結果を見る" : "次の訪問者へ";
    el.resNextBtn.onclick = () => {
      el.modal.classList.add("hidden");
      if (isLast) {
        showFinalSummary();
      } else {
        state.index += 1;
        generateVisitor();
      }
    };

    el.modal.classList.remove("hidden");
  }

  function showFinalSummary() {
    el.resBadge.textContent = "SHIFT COMPLETE";
    el.resBadge.className = "res-badge" + (state.imitatorsAdmitted > 0 ? " wrong" : "");

    let rank = "S（完璧な門番）";
    if (state.imitatorsAdmitted >= 2) rank = "F（シェルター壊滅）";
    else if (state.wrong >= 2) rank = "B（要再訓練）";
    else if (state.wrong === 1) rank = "A（優秀な検問官）";

    const isRankS = rank.startsWith("S");
    el.resShout.classList.remove("hidden", "not-inzone");
    if (isRankS) {
      el.resShout.textContent = "パーフェクトインゾーン！！";
      speakShout("パーフェクトインゾーン！！", 1.3);
    } else {
      el.resShout.textContent = "しゃばインゾーン…";
      el.resShout.classList.add("not-inzone");
      speakShout("しゃばインゾーン", 0.75);
    }

    el.resTitle.textContent = `深夜シフト終了：評価 ${rank}`;
    el.resTruth.textContent = `全${TOTAL_VISITORS}人のうち、${state.correct}人を正しく見極めました。`;
    el.resClues.innerHTML = `
      <div>✅ 保護した人間: ${state.humansAdmitted}人</div>
      <div>🚨 誤って隔離した人間: ${state.humansRejected}人</div>
      <div>👾 侵入させてしまった擬態体: ${state.imitatorsAdmitted}体</div>
    `;
    el.resNextBtn.textContent = "もう一度シフトに入る";
    el.resNextBtn.onclick = resetGame;
    el.modal.classList.remove("hidden");
  }

  function resetGame() {
    state.index = 0;
    state.correct = 0;
    state.wrong = 0;
    state.humansAdmitted = 0;
    state.imitatorsAdmitted = 0;
    state.humansRejected = 0;
    el.modal.classList.add("hidden");
    generateVisitor();
  }

  // Events
  document.querySelectorAll(".tool-btn").forEach((btn) => {
    btn.addEventListener("click", () => setTool(btn.dataset.tool));
  });

  el.questionButtons.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-qid]");
    if (btn) askQuestion(btn.dataset.qid);
  });

  el.btnApprove.addEventListener("click", () => judge(true));
  el.btnReject.addEventListener("click", () => judge(false));
  el.btnSound.addEventListener("click", () => {
    state.soundOn = !state.soundOn;
    el.btnSound.textContent = state.soundOn ? "🔊 音ON" : "🔇 音OFF";
  });

  // Live camera clock & radio ticker
  setInterval(() => {
    state.camSeconds += 1;
    const min = 14 + Math.floor(state.camSeconds / 60);
    const sec = String(state.camSeconds % 60).padStart(2, "0");
    el.camTimestamp.textContent = `REC ● 02:${String(min).padStart(2, "0")}:${sec}`;
  }, 1000);

  setInterval(() => {
    state.tickerIdx = (state.tickerIdx + 1) % TICKER_MESSAGES.length;
    el.tickerText.textContent = TICKER_MESSAGES[state.tickerIdx];
  }, 6500);

  // Init
  resetGame();
})();
