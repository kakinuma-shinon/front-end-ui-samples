/**
 * GASサンプル（一般化版）
 *
 * 実務エピソード「検証シート作成 約5時間 → 約30分」を、
 * 守秘情報なしのダミーデータで再現したサンプルです。
 *
 * やっていること:
 *  1. 入力シートの表記ゆれ（全角/半角・前後空白）をそろえる
 *  2. 重複行を検出して色付けする
 *  3. 集計結果を別シートに出力し、確認ポイントを一覧化する
 *
 * 使い方: スプレッドシートの「拡張機能 > Apps Script」に貼り、
 *         setupDummyData() → buildVerificationSheet() の順で実行。
 */

const INPUT_SHEET = "入力データ";
const OUTPUT_SHEET = "検証シート";

/** 表記ゆれをそろえる: 前後空白除去・全角英数を半角へ */
function normalizeText(value) {
  return String(value == null ? "" : value)
    .trim()
    .replace(/[Ａ-Ｚａ-ｚ０-９]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xfee0))
    .replace(/\s+/g, " ");
}

/** 検証シートを作るメイン処理 */
function buildVerificationSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const input = ss.getSheetByName(INPUT_SHEET);
  if (!input) throw new Error("シート「" + INPUT_SHEET + "」がありません。setupDummyData() を先に実行してください。");

  const values = input.getDataRange().getValues();
  const header = values[0];
  const rows = values.slice(1).filter((r) => r.some((c) => String(c).trim() !== ""));

  // 1) 正規化 + 重複検出（ID列をキーにする）
  const seen = new Map();
  const cleaned = rows.map((row, i) => {
    const normalized = row.map(normalizeText);
    const key = normalized[0];
    const duplicated = seen.has(key);
    if (!duplicated) seen.set(key, i + 2); // 元シートの行番号
    return { row: normalized, duplicated, sourceRow: i + 2 };
  });

  // 2) 出力シートへ書き出す（既存は作り直す）
  const output = ss.getSheetByName(OUTPUT_SHEET) || ss.insertSheet(OUTPUT_SHEET);
  output.clear();
  const outHeader = header.concat(["重複チェック", "元シート行"]);
  output.getRange(1, 1, 1, outHeader.length).setValues([outHeader]).setFontWeight("bold");

  const outRows = cleaned.map((c) =>
    c.row.concat([c.duplicated ? "重複あり（要確認）" : "OK", c.sourceRow])
  );
  if (outRows.length > 0) {
    output.getRange(2, 1, outRows.length, outHeader.length).setValues(outRows);
  }

  // 3) 重複行を色付けして、目視確認の場所を一目で分かるようにする
  cleaned.forEach((c, i) => {
    if (c.duplicated) {
      output.getRange(i + 2, 1, 1, outHeader.length).setBackground("#fdecec");
    }
  });

  // 4) サマリーを先頭行の上にメモする
  const dupCount = cleaned.filter((c) => c.duplicated).length;
  output.getRange(outRows.length + 3, 1).setValue(
    "処理件数: " + cleaned.length + "件 / 重複: " + dupCount + "件（赤色の行を確認してください）"
  );

  SpreadsheetApp.getActive().toast("検証シートを作成しました（" + cleaned.length + "件）");
}

/** 動作確認用のダミーデータを作る */
function setupDummyData() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(INPUT_SHEET) || ss.insertSheet(INPUT_SHEET);
  sheet.clear();
  const data = [
    ["ID", "画面名", "確認項目", "結果"],
    ["SCR-001", "申し込みフォーム", "必須チェック", "OK"],
    ["SCR-002", "申し込みフォーム", "メール形式", "OK"],
    ["ＳＣＲ-００２", "申し込みフォーム ", "メール形式", "OK"], // 表記ゆれ＋重複の例
    ["SCR-003", "確認画面", "戻る導線", "要確認"],
    ["SCR-004", "完了画面", "完了メッセージ", "OK"],
  ];
  sheet.getRange(1, 1, data.length, data[0].length).setValues(data);
  SpreadsheetApp.getActive().toast("ダミーデータを作成しました。buildVerificationSheet() を実行してください。");
}
