"use strict";

/* =========================================================
   Sample 01: フォームバリデーション
   工夫: 入力前に形式を伝える / 項目ごとに直し方を示す /
         上部にエラー要約を出して該当項目へ移動できる /
         入力の進み具合を見せる
   ========================================================= */

const form = document.getElementById("sample-form");
const errorSummary = document.getElementById("error-summary");
const successMessage = document.getElementById("form-success");
const progressBar = document.getElementById("progress-bar");
const progressText = document.getElementById("progress-text");
const messageField = document.getElementById("message");
const messageCount = document.getElementById("message-count");

// 項目ごとの検証ルール。文言は「何が違うか」と「どう直すか」をセットにする。
const rules = {
  name: {
    label: "お名前",
    validate: (v) => (v.trim() ? "" : "お名前を入力してください。例）山田 花子"),
  },
  email: {
    label: "メールアドレス",
    validate: (v) => {
      if (!v.trim()) return "メールアドレスを入力してください。";
      // 厳密なRFC検証ではなく、よくある入力ミス（@忘れ・全角・空白）を拾う簡易チェック
      const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
      return ok ? "" : "「@」とドメイン（.jp など）が入っているか確認してください。";
    },
  },
  plan: {
    label: "ご希望のプラン",
    validate: (v) => (v ? "" : "プランを1つ選んでください。迷ったら「スタンダード」がおすすめです。"),
  },
  message: {
    label: "ご相談内容",
    validate: (v) => (v.trim() ? "" : "ひとことで大丈夫なので、気になっていることを書いてください。"),
  },
};

function showFieldError(id, message) {
  const field = document.getElementById(id);
  const errorEl = document.getElementById(id + "-error");
  field.setAttribute("aria-invalid", message ? "true" : "false");
  errorEl.textContent = message;
  errorEl.hidden = !message;
}

function updateProgress() {
  const ids = Object.keys(rules);
  const done = ids.filter((id) => document.getElementById(id).value.trim() !== "").length;
  progressBar.style.width = (done / ids.length) * 100 + "%";
  progressText.textContent = "入力は " + done + " / " + ids.length + " 項目です";
}

Object.keys(rules).forEach((id) => {
  const field = document.getElementById(id);
  field.addEventListener("input", () => {
    updateProgress();
    // 入力中は責めない。エラーが出ている項目だけ、直ったら消す。
    if (field.getAttribute("aria-invalid") === "true") {
      showFieldError(id, rules[id].validate(field.value));
    }
  });
  field.addEventListener("blur", () => {
    if (field.value.trim() !== "") showFieldError(id, rules[id].validate(field.value));
  });
});

messageField.addEventListener("input", () => {
  messageCount.textContent = messageField.value.length + " / 200文字";
});

form.addEventListener("submit", (event) => {
  event.preventDefault(); // デモのため送信しない
  const errors = [];
  Object.keys(rules).forEach((id) => {
    const message = rules[id].validate(document.getElementById(id).value);
    showFieldError(id, message);
    if (message) errors.push({ id, label: rules[id].label, message });
  });

  if (errors.length > 0) {
    successMessage.hidden = true;
    errorSummary.innerHTML =
      "<p>" + errors.length + "か所、確認してほしいところがあります</p><ul>" +
      errors.map((e) => '<li><a href="#' + e.id + '">' + e.label + "：" + e.message + "</a></li>").join("") +
      "</ul>";
    errorSummary.hidden = false;
    errorSummary.focus(); // 読み上げと視線の両方を要約へ運ぶ
    return;
  }

  errorSummary.hidden = true;
  successMessage.hidden = false;
  successMessage.scrollIntoView({ behavior: "smooth", block: "center" });
});

updateProgress();

/* =========================================================
   Sample 02: 離脱ポイントの可視化（ダミーデータ）
   工夫: グラフだけに頼らず表でも数値を出す /
         「一番離脱が多い場所」を文章でも伝える
   ========================================================= */

const datasets = {
  before: {
    note: "改善前：ステップ2（入力項目が多い画面）で離脱が集中しています。まずここを直すのが優先です。",
    rows: [
      { step: "1. LP到達", rate: 12, note: "想定内" },
      { step: "2. 入力開始", rate: 38, note: "項目の多さで離脱" },
      { step: "3. 確認画面", rate: 18, note: "エラー表示で戻る人が多い" },
      { step: "4. 完了", rate: 6, note: "到達すればほぼ完了" },
    ],
  },
  after: {
    note: "改善後：ステップ2の離脱が38%→21%に。入力前に形式を伝えた効果が出ています。",
    rows: [
      { step: "1. LP到達", rate: 11, note: "ほぼ同じ" },
      { step: "2. 入力開始", rate: 21, note: "必須・形式の事前表示で改善" },
      { step: "3. 確認画面", rate: 12, note: "エラー要約で戻りやすく" },
      { step: "4. 完了", rate: 5, note: "完了率も微増" },
    ],
  },
};

const canvas = document.getElementById("dropoff-chart");
const ctx = canvas.getContext("2d");
const chartNote = document.getElementById("chart-note");
const chartTableBody = document.getElementById("chart-table-body");

function drawChart(rows) {
  const W = canvas.width;
  const H = canvas.height;
  const pad = { left: 48, right: 16, top: 24, bottom: 44 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;
  const maxRate = 50;
  ctx.clearRect(0, 0, W, H);

  // 目盛り（10%ごと）
  ctx.font = "12px sans-serif";
  ctx.fillStyle = "#5b6b82";
  ctx.strokeStyle = "#e3e9f4";
  for (let v = 0; v <= maxRate; v += 10) {
    const y = pad.top + plotH - (v / maxRate) * plotH;
    ctx.beginPath();
    ctx.moveTo(pad.left, y);
    ctx.lineTo(W - pad.right, y);
    ctx.stroke();
    ctx.fillText(v + "%", 10, y + 4);
  }

  const barW = Math.min(90, plotW / rows.length - 30);
  const maxIndex = rows.reduce((m, r, i) => (r.rate > rows[m].rate ? i : m), 0);
  rows.forEach((row, i) => {
    const x = pad.left + (plotW / rows.length) * i + (plotW / rows.length - barW) / 2;
    const h = (row.rate / maxRate) * plotH;
    const y = pad.top + plotH - h;
    // 一番離脱が多い棒だけ色を変えて、見るべき場所を一目で示す
    ctx.fillStyle = i === maxIndex ? "#e8a2bf" : "#6b7fd7";
    ctx.fillRect(x, y, barW, h);
    ctx.fillStyle = "#243044";
    ctx.font = "bold 14px sans-serif";
    ctx.fillText(row.rate + "%", x + barW / 2 - 14, y - 8);
    ctx.font = "12px sans-serif";
    ctx.fillText(row.step, x + barW / 2 - 26, H - 18);
  });
}

function renderDataset(key) {
  const data = datasets[key];
  drawChart(data.rows);
  chartNote.textContent = data.note;
  chartTableBody.innerHTML = data.rows
    .map((r) => "<tr><td>" + r.step + "</td><td>" + r.rate + "%</td><td>" + r.note + "</td></tr>")
    .join("");
  document.querySelectorAll("[data-dataset]").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.dataset === key);
  });
}

document.querySelectorAll("[data-dataset]").forEach((btn) => {
  btn.addEventListener("click", () => renderDataset(btn.dataset.dataset));
});
renderDataset("before");

/* =========================================================
   Sample 03: データ駆動のカード表示
   工夫: 画面部品をデータ配列から描画し、表記と構造を一元化する
        （ページ数が多い画面群での修正漏れ防止を想定）
   ========================================================= */

const cards = [
  { category: "form", tag: "フォーム", title: "入力前の形式案内", text: "必須・形式・例を入力前に示し、送信後のエラーを減らす設計。" },
  { category: "form", tag: "フォーム", title: "エラー要約と移動リンク", text: "上部に要約を出し、クリックで該当項目へ戻れるようにする。" },
  { category: "lp", tag: "LP", title: "CTAは1つに絞る", text: "次の行動を1つに絞り、迷いを減らすヒーロー構成。" },
  { category: "lp", tag: "LP", title: "数字で改善を決める", text: "離脱ログから優先順位を決め、感覚で直さない進め方。" },
  { category: "ops", tag: "運用改善", title: "検証作業の自動化", text: "GASとChrome拡張を組み合わせ、約5時間の作業を約30分に短縮した考え方。" },
  { category: "ops", tag: "運用改善", title: "多画面の整合性チェック", text: "表記・導線・バリデーションの影響範囲を画面単位で洗い出す運用。" },
];

const cardGrid = document.getElementById("card-grid");

function renderCards(filter) {
  const visible = cards.filter((c) => filter === "all" || c.category === filter);
  cardGrid.innerHTML = visible
    .map(
      (c) =>
        '<article class="ui-card"><span class="tag">' + c.tag + "</span><h3>" + c.title + "</h3><p>" + c.text + "</p></article>"
    )
    .join("");
  document.querySelectorAll("[data-filter]").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.filter === filter);
  });
}

document.querySelectorAll("[data-filter]").forEach((btn) => {
  btn.addEventListener("click", () => renderCards(btn.dataset.filter));
});
renderCards("all");
