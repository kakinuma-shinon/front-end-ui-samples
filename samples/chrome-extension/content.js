"use strict";

/**
 * Chrome拡張サンプル（一般化版）
 *
 * 実務エピソード「検証作業の自動化」を、特定サイトに依存しない形で再現。
 * ページ右下に検証チェックリストのパネルを表示し、
 * フォーム項目の数・必須項目・画像のalt不足を自動で数えます。
 *
 * 動作確認: chrome://extensions で「パッケージ化されていない拡張機能を読み込む」→
 *           このフォルダを選択 → example.com 系のページ（matches を変更可）で表示。
 * 注意: matches はサンプル用に example.com のみにしています。
 *       自分のデモページで試す場合は、自分の公開URLに書き換えてください。
 */

(function () {
  if (document.getElementById("vh-panel")) return;

  function countChecks() {
    const inputs = document.querySelectorAll("input, select, textarea");
    const required = document.querySelectorAll("[required], .required");
    const imagesWithoutAlt = Array.from(document.querySelectorAll("img")).filter(
      (img) => !img.getAttribute("alt")
    );
    return {
      inputs: inputs.length,
      required: required.length,
      imagesWithoutAlt: imagesWithoutAlt.length,
    };
  }

  function render() {
    const result = countChecks();
    const panel = document.createElement("aside");
    panel.id = "vh-panel";
    panel.setAttribute("aria-label", "検証チェックリスト（サンプル）");
    panel.style.cssText = [
      "position:fixed", "right:16px", "bottom:16px", "z-index:99999",
      "background:#fff", "color:#243044", "border:2px solid #6b7fd7",
      "border-radius:12px", "padding:14px 16px", "font-size:14px",
      "box-shadow:0 10px 30px rgba(0,0,0,.15)", "max-width:280px",
      "font-family:sans-serif",
    ].join(";");

    panel.innerHTML =
      "<strong>検証チェック（サンプル）</strong>" +
      "<ul style='margin:8px 0;padding-left:18px'>" +
      "<li>入力項目: " + result.inputs + "件</li>" +
      "<li>必須表示: " + result.required + "件</li>" +
      "<li>alt未設定の画像: " + result.imagesWithoutAlt + "件" +
      (result.imagesWithoutAlt > 0 ? "（要確認）" : "（OK）") +
      "</li></ul>" +
      "<button id='vh-close' type='button'>閉じる</button>";

    document.body.appendChild(panel);
    document.getElementById("vh-close").addEventListener("click", () => panel.remove());
  }

  render();
})();
