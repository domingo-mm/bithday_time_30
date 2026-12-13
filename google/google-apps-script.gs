/** @OnlyCurrentDoc */
/**
 * ZAPROSZENIE NA 30-TKĘ – zbieranie odpowiedzi do Arkusza Google
 * -------------------------------------------------------------
 * 1. Wklej cały ten kod w Rozszerzenia → Apps Script (w swoim Arkuszu Google).
 * 2. Wybierz funkcję „przygotuj” i kliknij ▶ Uruchom (raz – Google poprosi o zgodę).
 * 3. Wdróż → Nowe wdrożenie → Aplikacja internetowa
 *    Wykonaj jako: Ja · Kto ma dostęp: Każdy → Wdróż → skopiuj adres URL.
 * 4. Wklej ten adres w content/impreza.json w polu "sheetUrl".
 *
 * Po zmianie kodu: uruchom „przygotuj”, a potem Wdróż → Zarządzaj wdrożeniami → ✏️ → Nowa wersja → Wdróż.
 * Wygląd maila sprawdzisz funkcją „probnyMail” (wysyła przykład tylko do Ciebie, nic nie zapisuje).
 */

const EMAIL = Session.getEffectiveUser().getEmail();   // powiadomienia idą na konto Google, na którym działa skrypt
const ARKUSZ = "Odpowiedzi";
const NAGLOWKI = ["Data zgłoszenia", "Imię i nazwisko", "E-mail", "Obecność",
                  "Z mężem / żoną", "Z dziećmi", "Liczba dzieci", "Razem osób", "Uwagi"];
const K = { tusz: "#2a211b", szary: "#6a5d53", krem: "#f4ecdf", papier: "#fffdf9", linia: "#e2d6c4", czerwony: "#c23522",
            niebieski: "#8cc4e4", blady: "#d3e8f4", brzoskwinia: "#f6c9a8", blekit: "#cfe3ff", zolty: "#ffe48a", lila: "#e7d3ff" };

/** Tworzy i upiększa zakładki „Odpowiedzi” i „Podsumowanie”. Można uruchamiać wiele razy, odpowiedzi gości zostają. */
function przygotuj() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName(ARKUSZ) || ss.insertSheet(ARKUSZ);
  if (sh.getLastRow() === 0) sh.appendRow(NAGLOWKI);
  upiekszOdpowiedzi(sh);
  upiekszPodsumowanie(ss.getSheetByName("Podsumowanie") || ss.insertSheet("Podsumowanie", 0));
}

function upiekszOdpowiedzi(sh) {
  const n = NAGLOWKI.length, wiersze = sh.getMaxRows();
  const calosc = sh.getRange(1, 1, wiersze, n);
  sh.getBandings().forEach(b => b.remove());
  calosc.applyRowBanding().setHeaderRowColor(K.tusz).setFirstRowColor(K.papier).setSecondRowColor(K.krem);
  calosc.setFontFamily("DM Sans").setFontSize(11).setFontColor(K.tusz).setVerticalAlignment("middle");
  sh.getRange(1, 1, 1, n).setFontWeight("bold").setFontColor("#ffffff").setBackground(K.tusz).setWrap(true);
  sh.setRowHeight(1, 44);
  sh.setFrozenRows(1);
  sh.setHiddenGridlines(true);
  sh.setTabColor(K.niebieski);
  [150, 210, 240, 130, 120, 100, 100, 100, 360].forEach((w, i) => sh.setColumnWidth(i + 1, w));
  sh.getRange(2, 1, wiersze - 1, 1).setNumberFormat("dd.MM.yyyy HH:mm").setFontColor(K.szary);
  sh.getRange(2, 2, wiersze - 1, 1).setFontWeight("bold");
  sh.getRange(1, 4, wiersze, 5).setHorizontalAlignment("center");
  sh.getRange(2, 8, wiersze - 1, 1).setFontWeight("bold").setFontColor(K.czerwony);
  sh.getRange(2, 9, wiersze - 1, 1).setWrap(true);
  const obecnosc = sh.getRange(2, 4, wiersze - 1, 1);
  const regula = (tekst, tlo) => SpreadsheetApp.newConditionalFormatRule().whenTextStartsWith(tekst).setBackground(tlo).setRanges([obecnosc]).build();
  sh.setConditionalFormatRules([regula("Tak", K.zolty), regula("Nie", K.lila)]);
}

function upiekszPodsumowanie(sum) {
  const o = ARKUSZ + "!";   // we wzorach są średniki, bo tak wymaga arkusz z polskimi ustawieniami
  const calosc = sum.getRange(1, 1, sum.getMaxRows(), sum.getMaxColumns());
  calosc.breakApart();
  sum.clear();
  calosc.setBackground(K.krem).setFontFamily("DM Sans").setFontSize(11).setFontColor(K.tusz).setVerticalAlignment("middle");
  sum.setHiddenGridlines(true);
  sum.setTabColor(K.czerwony);
  [24, 230, 120, 120, 130, 280, 24, 220].forEach((w, i) => sum.setColumnWidth(i + 1, w));
  [[1, 16], [2, 60], [3, 30], [4, 18], [5, 34], [6, 70], [7, 12], [8, 28], [9, 18], [10, 36]].forEach(w => sum.setRowHeight(w[0], w[1]));

  // tytuł
  sum.getRange("B2:H3").setBackground(K.niebieski);
  sum.getRange("B2:H2").merge().setValue("  30-tka: kto wpada do fotobudki 📸").setFontFamily("DM Serif Display").setFontSize(26);
  sum.getRange("B3:H3").merge().setValue("   Wszystko liczy się samo. Poprawki rób w zakładce „" + ARKUSZ + "”.").setVerticalAlignment("top");

  // karty z liczbami
  const tak = `${o}D:D;"Tak*"`;
  [["B", "Razem osób", `=SUMIF(${tak};${o}H:H)`, K.czerwony, "#ffffff"],
   ["C", "Dorośli", `=COUNTIF(${tak})+COUNTIFS(${tak};${o}E:E;"Tak")`, K.brzoskwinia, K.tusz],
   ["D", "Dzieci", `=SUMIF(${tak};${o}G:G)`, K.blekit, K.tusz],
   ["E", "Zgłoszenia", `=COUNTIF(${tak})`, K.zolty, K.tusz],
   ["F", "Nie dadzą rady", `=COUNTIF(${o}D:D;"Nie*")`, K.lila, K.tusz]].forEach(c => {
    sum.getRange(`${c[0]}5:${c[0]}6`).setBackground(c[3]).setFontColor(c[4]).setHorizontalAlignment("center");
    sum.getRange(c[0] + "5").setValue(c[1]).setFontWeight("bold").setVerticalAlignment("bottom");
    sum.getRange(c[0] + "6").setFormula(c[2]).setFontFamily("DM Serif Display").setFontSize(36);
  });
  sum.getRange("B8").setValue("Ostatnia odpowiedź").setFontColor(K.szary);
  sum.getRange("C8:D8").merge().setFormula(`=IF(COUNT(${o}A:A)=0;"jeszcze żadnej";MAX(${o}A:A))`).setNumberFormat("dd.MM.yyyy HH:mm").setHorizontalAlignment("left").setFontWeight("bold");

  // lista gości
  const lista = (kol, kto, brak) => `=IFERROR(FILTER(${o}${kol}:${kol};LEFT(${o}D:D;3)="${kto}");"${brak}")`;
  [["B", "Kto będzie", lista("B", "Tak", "Jeszcze nikt")], ["C", "Razem osób", lista("H", "Tak", "")], ["D", "Dzieci", lista("G", "Tak", "")],
   ["E", "We dwoje", lista("E", "Tak", "")], ["F", "Uwagi", lista("I", "Tak", "")], ["H", "Kto nie da rady", lista("B", "Nie", "Nikt")]].forEach(c => {
    sum.getRange(c[0] + "10").setValue(c[1]).setFontWeight("bold").setFontColor("#ffffff").setBackground(K.tusz);
    sum.getRange(c[0] + "11").setFormula(c[2]);
  });
  sum.getRange("C10:E200").setHorizontalAlignment("center");
  sum.getRange("B11:B200").setFontWeight("bold");
  sum.getRange("F11:F200").setWrap(true).setFontColor(K.szary);
  const kartka = (zakres, kol) => SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied(`=$${kol}11<>""`).setBackground(K.papier).setRanges([sum.getRange(zakres)]).build();
  sum.setConditionalFormatRules([kartka("B11:F200", "B"), kartka("H11:H200", "H")]);
}

/** Formularz wysyła tu odpowiedź (POST). Ta sama osoba (ten sam e-mail) nadpisuje swój wiersz. */
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const d = JSON.parse(e.postData.contents);
    if (d._honey) return json({ success: true });           // bot
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sh = ss.getSheetByName(ARKUSZ) || (przygotuj(), ss.getSheetByName(ARKUSZ));
    const wiersz = [new Date(), k(d.imie), k(d.email), k(d.obecnosc), k(d.partner), k(d.dzieci),
                    Number(d.liczbaDzieci) || 0, Number(d.razem) || 0, k(d.uwagi)];

    const emails = sh.getLastRow() > 1 ? sh.getRange(2, 3, sh.getLastRow() - 1, 1).getValues().flat() : [];
    const idx = emails.findIndex(x => String(x).trim().toLowerCase() === s(d.email).toLowerCase());
    const zmiana = idx >= 0;
    const poprzednio = zmiana ? Number(sh.getRange(idx + 2, 8).getValue()) || 0 : null;
    if (zmiana) sh.getRange(idx + 2, 1, 1, wiersz.length).setValues([wiersz]);
    else sh.appendRow(wiersz);

    const razem = policz(sh);
    wyslijMail(d, razem, poprzednio, ss.getUrl());
    return json({ success: true, osoby: razem.osoby });
  } catch (err) {
    return json({ success: false, message: String(err) });
  } finally {
    lock.releaseLock();
  }
}

/** Wysyła do Ciebie przykładowe powiadomienie. Nic nie zapisuje w arkuszu. */
function probnyMail() {
  wyslijMail({ imie: "Anna Nowak", email: EMAIL, obecnosc: "Tak, będę!", partner: "Tak", liczbaDzieci: 2, razem: 4, uwagi: "To tylko próbny mail. Na karaoke poproszę ABBĘ!" },
             { osoby: 16, zgloszenia: 5 }, null, SpreadsheetApp.getActiveSpreadsheet().getUrl());
}

/** poprzednio = liczba osób sprzed zmiany odpowiedzi albo null, gdy to nowe zgłoszenie */
function wyslijMail(d, razem, poprzednio, adresArkusza) {
  const bedzie = String(d.obecnosc).indexOf("Tak") === 0, zmiana = poprzednio !== null;
  const n = Number(d.razem) || 0, dzieci = Number(d.liczbaDzieci) || 0, dorosli = n - dzieci;
  const imie = s(d.imie), uwagi = s(d.uwagi).trim();
  const sklad = [ile(dorosli, "dorosły", "dorosłych", "dorosłych")].concat(dzieci ? [ile(dzieci, "dziecko", "dzieci", "dzieci")] : []).join(" + ");
  const buzki = "🧑".repeat(Math.max(0, Math.min(dorosli, 2))) + "🧒".repeat(Math.max(0, Math.min(dzieci, 10)));
  const serif = "font-family:'DM Serif Display',Georgia,'Times New Roman',serif;font-weight:normal;";
  const przycisk = (adres, napis, tlo, kolor) => `<a href="${adres}" style="display:inline-block;margin:0 8px 10px 0;padding:13px 20px;background:${tlo};color:${kolor};border:2px solid ${K.tusz};border-radius:12px;font-weight:bold;text-decoration:none">${napis}</a>`;

  const tresc = `<div style="margin:0;padding:24px 12px;background:${K.krem}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;margin:0 auto;border-collapse:separate;background:${K.papier};border:2px solid ${K.tusz};border-radius:20px;overflow:hidden;font-family:'DM Sans',Arial,sans-serif;font-size:16px;line-height:1.5;color:${K.tusz}">
  <tr><td style="padding:12px 24px;background:${K.niebieski};border-bottom:2px solid ${K.tusz};border-radius:18px 18px 0 0;font-size:14px;font-weight:bold">📸 Fotobudka 30 &nbsp;·&nbsp; ${zmiana ? "zmieniona odpowiedź" : "nowa odpowiedź"}</td></tr>
  <tr><td style="padding:26px 24px 6px">
    <div style="${serif}font-size:32px;line-height:1.15">${html(imie)}<br><span style="color:${bedzie ? K.czerwony : K.szary}">${bedzie ? "będzie!" : "nie da rady"}</span></div>
  </td></tr>
  ${bedzie ? `<tr><td style="padding:14px 24px 4px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${K.blekit};border:8px solid #151210;border-radius:4px"><tr><td align="center" style="padding:18px 12px">
      <div style="font-size:30px;line-height:1.3">${buzki}</div>
      <div style="${serif}font-size:28px;line-height:1.3">${osob(n)}</div>
      <div style="font-size:15px">${sklad}</div>
    </td></tr></table>
  </td></tr>` : ""}
  ${zmiana && poprzednio !== n ? `<tr><td style="padding:12px 24px 0;font-size:15px;color:${K.szary}">Wcześniej: <b>${poprzednio ? osob(poprzednio) : "nie da rady"}</b></td></tr>` : ""}
  ${uwagi && uwagi !== "-" ? `<tr><td style="padding:18px 24px 0"><div style="font-size:14px;color:${K.szary}">Uwagi</div><div style="${serif}font-style:italic;font-size:20px;line-height:1.35">„${html(uwagi)}”</div></td></tr>` : ""}
  <tr><td style="padding:18px 24px 0"><div style="font-size:14px;color:${K.szary}">E-mail</div><a href="mailto:${encodeURIComponent(s(d.email))}" style="color:${K.czerwony};font-weight:bold">${html(s(d.email))}</a></td></tr>
  <tr><td style="padding:22px 24px 0">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${K.zolty};border-radius:12px"><tr>
      <td style="padding:12px 18px;font-size:15px">Razem na imprezie<br><span style="font-size:14px">${ile(razem.zgloszenia, "zgłoszenie", "zgłoszenia", "zgłoszeń")}</span></td>
      <td align="right" style="padding:8px 18px;${serif}font-size:40px;line-height:1.1">${razem.osoby}</td>
    </tr></table>
  </td></tr>
  <tr><td style="padding:22px 24px 16px">${przycisk(adresArkusza, "Otwórz arkusz", K.czerwony, "#ffffff")}${przycisk("mailto:" + encodeURIComponent(s(d.email)), "Odpisz", K.papier, K.tusz)}</td></tr>
</table></div>`;

  MailApp.sendEmail({
    to: EMAIL,
    replyTo: s(d.email),
    name: "Fotobudka 30",
    subject: `${bedzie ? "🎉" : "😢"} ${imie} – ${bedzie ? "BĘDZIE (" + osob(n) + ")" : "nie da rady"}${zmiana ? " [zmiana]" : ""}`,
    body: `${imie}: ${bedzie ? "będzie, " + osob(n) + " (" + sklad + ")" : "nie da rady"}\nE-mail: ${s(d.email)}\nUwagi: ${uwagi || "-"}\n\nRazem na imprezie: ${osob(razem.osoby)}\n${adresArkusza}`,
    htmlBody: tresc
  });
}

/** Strona pyta tu o licznik „Już X osób potwierdziło” (GET) – zwraca tylko liczby, bez danych gości. */
function doGet() {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(ARKUSZ);
  return json(sh ? policz(sh) : { osoby: 0, zgloszenia: 0 });
}

function policz(sh) {
  if (sh.getLastRow() < 2) return { osoby: 0, zgloszenia: 0 };
  const rows = sh.getRange(2, 1, sh.getLastRow() - 1, 8).getValues();
  let osoby = 0, zgloszenia = 0;
  rows.forEach(r => { if (String(r[3]).indexOf("Tak") === 0) { osoby += Number(r[7]) || 0; zgloszenia++; } });
  return { osoby, zgloszenia };
}

/** Polska odmiana: ile(2, "osoba", "osoby", "osób") → "2 osoby" */
function ile(n, jeden, kilka, wiele) {
  const j = n % 10, d = n % 100;
  return n + " " + (n === 1 ? jeden : j >= 2 && j <= 4 && (d < 12 || d > 14) ? kilka : wiele);
}
function osob(n) { return ile(n, "osoba", "osoby", "osób"); }
function s(v) { return String(v == null ? "" : v).slice(0, 500); }
/** Tekst do komórki: „=…” wpisane przez gościa zostaje tekstem, a nie działającym wzorem. */
function k(v) { const t = s(v); return /^[=+\-@]./.test(t) ? "'" + t : t; }
/** Tekst do maila: znaczniki HTML wpisane przez gościa nie zadziałają. */
function html(v) { return String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
function json(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
