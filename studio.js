// Calendar and reporting
const ar = () => db.lang === "ar",
  tr = (en, arabic) => (ar() ? arabic : en);
const locale = () => (ar() ? "ar-LB" : "en-GB");
const localDay = (d) =>
  date(d).toLocaleDateString(locale(), {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
const monthName = (d) =>
  date(d).toLocaleDateString(locale(), { month: "long", year: "numeric" });
const offset = (d, n) => {
  const a = date(d);
  a.setDate(a.getDate() + n);
  return day(a);
};
const shiftMonth = (d, n) => {
  let a = date(d);
  a.setDate(1);
  a.setMonth(a.getMonth() + n);
  return day(a);
};
let chosenDay = "",
  statDay = "",
  monthly = false;
function pickDay(d) {
  chosenDay = d;
  render();
}
function addDated() {
  editTask();
  $("due").value = chosenDay;
}
function planner() {
  chosenDay ||= day();
  const first = shiftMonth(chosenDay, 0),
    monday = offset(first, -((date(first).getDay() + 6) % 7)),
    events = (d) => db.tasks.filter((t) => matches(t, d));
  const selected = events(chosenDay);
  return (
    pageHeading(
      "Calendar",
      "Plan deadlines and recurring work.",
      btn("Add task", "addDated()", "primary", "plus"),
    ) +
    `<div class="grid calendarLayout"><section><div class=between><h2>${monthName(first)}</h2><div class=row>${btn("−", "pickDay(shiftMonth(chosenDay,-1))")}${btn("Today", "pickDay(day())")}${btn("+", "pickDay(shiftMonth(chosenDay,1))")}</div></div><div class="month mt">
 ${Array.from({ length: 7 }, (_, i) => "<small>" + date(offset(monday, i)).toLocaleDateString(locale(), { weekday: "short" }) + "</small>").join("")}
 ${Array.from({ length: 42 }, (_, i) => {
   const d = offset(monday, i),
     all = events(d),
     remaining = all.filter((t) => !t.done.includes(d));
   return `<button data-date="${d}" class="${d === chosenDay ? "activeDay" : d === day() ? "currentDay" : d.slice(0, 7) !== first.slice(0, 7) ? "dim" : ""}" onclick="pickDay('${d}')"><b>${+d.slice(-2)}</b><span class=markers>${all
     .slice(0, 3)
     .map(
       (t) =>
         '<i class="' +
         (t.done.includes(d)
           ? "finished"
           : t.priority === "High"
             ? "urgent"
             : "") +
         '"></i>',
     )
     .join("")}${all.length > 3 ? " +" : ""}</span></button>`;
 }).join("")}</div>
 <div class="row wrap legend"><span><i></i> ${tr("Scheduled", "مجدولة")}</span><span><i class=urgent></i> ${tr("High priority", "أولوية عالية")}</span><span><i class=finished></i> ${tr("Done", "مكتملة")}</span></div></section>
 <section class=stack><div class=eyebrow>Day plan</div><h2>${localDay(chosenDay)}</h2>${selected.map((t) => taskRow(occurrence(t, chosenDay))).join("") || tip(tr("No tasks scheduled.", "لا مهام مجدولة."))}
 ${btn("Daily report", "reportDay=chosenDay;go('report')", "plain", "report")}</section></div>`
  );
}
function statsChange(n) {
  statDay = n
    ? monthly
      ? shiftMonth(statDay, n)
      : offset(statDay, n * 7)
    : day();
  render();
}
function stats() {
  statDay ||= day();
  const start = monthly
      ? shiftMonth(statDay, 0)
      : offset(statDay, -((date(statDay).getDay() + 6) % 7)),
    end = monthly ? offset(shiftMonth(start, 1), -1) : offset(start, 6);
  let rows = [],
    scheduled = 0,
    closed = 0,
    late = 0,
    total = 0;
  for (let d = start; d <= end; d = offset(d, 1)) {
    let due = db.tasks.filter((t) => matches(t, d)),
      done = due.filter((t) => t.done.includes(d)),
      count = db.tasks.reduce(
        (n, t) => n + Object.values(t.completed).filter((x) => x === d).length,
        0,
      );
    scheduled += due.length;
    closed += done.length;
    total += count;
    if (d < day()) late += due.length - done.length;
    rows.push([d, due.length, done.length, count]);
  }
  const title = monthly ? monthName(start) : start + " → " + end;
  const max = Math.max(1, ...rows.map((r) => r[3]));
  return (
    pageHeading(
      "Productivity",
      "Based on your task history.",
      btn("Export CSV", "exportStats()", "", "download"),
    ) +
    `<div class="between wrap">${tabs(["Weekly", "Monthly"], +monthly, "periodMode")}<div class=row>${btn("−", "statsChange(-1)")}<b dir=auto>${title}</b>${btn("+", "statsChange(1)")}${btn("Today", "statsChange(0)")}</div></div>
 <div class="metrics4 mt">${[
   ["Scheduled", scheduled],
   ["Completed in period", total],
   ["Past due and open", late],
   [
     "Scheduled work done",
     scheduled ? Math.round((100 * closed) / scheduled) + "%" : "—",
   ],
 ]
   .map(
     ([label, v]) => `<section><small>${label}</small><h1>${v}</h1></section>`,
   )
   .join("")}</div>
 ${monthly?'':weekly10(start,rows,total,late)}<section class="mt stack"><h2>Tasks completed by day</h2><div class=bars>${rows.map(([d, a, b, n]) => `<button title="${d} · ${n}" onclick="reportDay='${d}';go('report')"><b>${n || ""}</b><span style="height:${Math.max(3, (140 * n) / max)}px;opacity:${n ? 1 : 0.17}"></span><small>${monthly ? +d.slice(-2) : date(d).toLocaleDateString(locale(), { weekday: "short" })}</small></button>`).join("")}</div><p class=muted>Select a bar for the daily report. Completion dates and scheduled dates may differ.</p></section>`
  );
}
function periodMode(i) {
  monthly = !!i;
  render();
}
function exportStats() {
  let d = monthly
      ? shiftMonth(statDay, 0)
      : offset(statDay, -((date(statDay).getDay() + 6) % 7)),
    end = monthly ? offset(shiftMonth(d, 1), -1) : offset(d, 6);
  let a = ["Date,Scheduled,Completed scheduled,Completed on day"];
  for (; d <= end; d = offset(d, 1)) {
    let t = db.tasks.filter((t) => matches(t, d));
    a.push(
      [
        d,
        t.length,
        t.filter((x) => x.done.includes(d)).length,
        db.tasks
          .flatMap((t) => Object.values(t.completed))
          .filter((x) => x === d).length,
      ].join(","),
    );
  }
  deliver("PocketDesk-Activity.csv", a.join("\r\n"), "text/csv");
}
// Writing tools
let writing = {
  text: "",
  result: "",
  mode: 0,
  model: "",
  busy: false,
  ai: false,
  hint: "",
  old: "",
};
const writeActions = [
  "Quick polish",
  "Professional rewrite",
  "Fix grammar",
  "Make shorter",
  "Translate to Arabic",
  "Translate to English",
];
function writer() {
  const w = writing;
  return (
    pageHeading(
      "Writing assistant",
      "Review every draft before sharing.",
      btn("Try sample", "sampleWriting()"),
    ) +
    banner(
      "writer",
      tr("Draft, polish and translate", "اكتب ونقّح وترجم"),
      tr(
        "Four editing tools work offline with English rules. Translation and optional AI editing use your local Ollama model.",
        "أربع أدوات لتحرير الإنجليزية بقواعد محلية. الترجمة والتحرير بالذكاء الاصطناعي يتطلبان نموذج Ollama محلياً.",
      ),
    ) +
    `<div class="grid half mt"><section class=stack>${select("Action", "writeMode", writeActions, writeActions[w.mode])}
 <div id=optionAI><label><input type=checkbox id=useAI ${w.ai ? "checked" : ""}> ${tr("Use Ollama for this edit", "استخدام Ollama للتحرير")}</label></div>
 <div id=aiBox>${field("Installed Ollama model", "model", w.model, "text", 'placeholder="qwen2.5:3b"')}<small>Start Ollama and enter the exact model name. Only the submitted draft goes to localhost.</small></div>
 <label>Draft<textarea id=writeIn dir=auto rows=9 maxlength=10000>${esc(w.text)}</textarea></label>
 <div class="row wrap">${btn(w.busy ? "Working…" : "Improve draft", "improve()", "primary", "writer")}${btn("Clear", "clearWriter()", "plain")}</div></section>
 <section class=stack><h2>Editable result</h2><p class=feedback7 id=writeHint role=status></p>
 <textarea id=writeOut dir=auto rows=10 oninput="writing.result=this.value">${esc(w.result)}</textarea>
 <div class="row wrap">${btn("Copy", "copy(writing.result)", "", "copy")}${btn("Save as shortcut", "editSnippet('',writing.result)")}<button id=previous7 onclick="restoreWriting()">${tr("Previous result", "النتيجة السابقة")}</button></div></section></div>`
  );
}
function restoreWriting() {
  let w = writing;
  [w.old, w.result] = [w.result, w.old];
  w.hint = tr("Previous result restored.", "تمت استعادة النتيجة السابقة.");
  render();
}
function clearWriter() {
  Object.assign(writing, { text: "", result: "", old: "", hint: "" });
  render();
}
function invalidateWriting() {
  let w = writing;
  if (w.result) w.old = w.result;
  w.result = w.hint = "";
  if ($("writeOut")) $("writeOut").value = "";
}
function writeUI() {
  const w = writing,
    translate = w.mode >= 4;
  $("optionAI").hidden = translate;
  $("aiBox").hidden = !(translate || w.ai);
  $("previous7").hidden = !w.old;
  $("writeHint").textContent =
    w.hint ||
    (translate || w.ai
      ? tr(
          "Requires a running Ollama model. Enter its name on the left.",
          "أدخل اسم نموذج Ollama المحلي قيد التشغيل.",
        )
      : tr(
          "Offline rules · Review suggested edits before copying.",
          "قواعد محلية · راجع التعديلات قبل النسخ.",
        ));
  for (let el of document.querySelectorAll(
    "main section input,main section textarea,main section button,#writeMode,main .top button",
  ))
    el.disabled = w.busy;
}
function initWriter() {
  const w = writing;
  $("writeMode").onchange = (e) => {
    w.mode = e.target.selectedIndex;
    invalidateWriting();
    writeUI();
  };
  $("useAI").onchange = (e) => {
    w.ai = e.target.checked;
    invalidateWriting();
    writeUI();
  };
  for (const [k, v] of [
    ["writeIn", "text"],
    ["model", "model"],
  ])
    $(k).oninput = (e) => {
      w[v] = e.target.value;
      invalidateWriting();
      writeUI();
    };
  writeUI();
}
function sampleWriting() {
  Object.assign(writing, {
    text: "hi team,  pls send me the updated stock report asap.  thanks",
    mode: 0,
    ai: false,
    result: "",
    hint: "",
  });
  render();
}
function polish(s) {
  return s
    .trim()
    .replace(/[ \t]+/g, " ")
    .replace(/ +([.,!?،؟])/g, "$1")
    .replace(/([,،])(?=[a-zA-Z\u0621-\u064a])/g, "$1 ")
    .replace(
      /\b(pls|plz|asap|thx|dont|doesnt|didnt|im|ive|teh|recieve|recieved|tommorow|updtae|seperate|adress)\b/gi,
      (m) =>
        ({
          pls: "please",
          plz: "please",
          asap: "as soon as possible",
          thx: "thank you",
          dont: "don't",
          doesnt: "doesn't",
          didnt: "didn't",
          im: "I'm",
          ive: "I've",
          teh: "the",
          recieve: "receive",
          recieved: "received",
          tommorow: "tomorrow",
          updtae: "update",
          seperate: "separate",
          adress: "address",
        })[m.toLowerCase()],
    )
    .replace(/\bi\b/g, "I")
    .replace(/(^|[.!?]\s+|\n)([a-z])/g, (_, a, b) => a + b.toUpperCase())
    .replace(/([a-z\u0621-\u064a])$/i, "$1.");
}
function offlineEdit(raw, mode) {
  // Leave addresses, links and codes intact when applying language rules.
  const keep = [];
  const masked = raw.replace(
    /https?:\/\/[^\s]+|[\w.+-]+@[\w.-]+|\b[\w-]*\d[\w.-]*\b/gi,
    (m) => "\uE000" + (keep.push(m) - 1) + "\uE001",
  );
  let s = polish(masked);
  if (mode && /[a-z]/i.test(s)) {
    s = s
      .replace(
        /\b(he|she|it) (have|are|do not|go|need|want|don't)\b/gi,
        (_, p, v) =>
          p +
          " " +
          {
            have: "has",
            are: "is",
            "do not": "does not",
            go: "goes",
            need: "needs",
            want: "wants",
            "don't": "doesn't",
          }[v.toLowerCase()],
      )
      .replace(
        /\b(you|we|they) (is|has|was)\b/gi,
        (_, p, v) =>
          p + " " + { is: "are", has: "have", was: "were" }[v.toLowerCase()],
      )
      .replace(/\bI (?:is|are)\b/g, "I am")
      .replace(/\bI has\b/g, "I have")
      .replace(/\b(the|a|an|to|is) +\1\b/gi, "$1")
      .replace(
        /\b(did|didn't) (went|sent|received)\b/gi,
        (_, a, b) =>
          a +
          " " +
          { went: "go", sent: "send", received: "receive" }[b.toLowerCase()],
      );
    if (mode === 1) {
      s = s
        .replace(/^(hi|hey)\b/i, "Hello")
        .replace(/\bcan you\b/gi, "could you please")
        .replace(/\bplease please\b/gi, "please")
        .replace(/\bthanks\b/gi, "Thank you")
        .replace(/\bI need you to /gi, "Please ")
        .replace(/\bI'm\b/g, "I am")
        .replace(/\bI've\b/g, "I have")
        .replace(/\binfo\b/gi, "information")
        .replace(
          /(^|[.!?]\s+|, )(?:please )?(send|check|review|share|provide|confirm|update|forward|let me know)\b([^.!?\n]*)([.!?]|$)/gi,
          (_, lead, v, tail) =>
            lead + "Could you please " + v.toLowerCase() + tail + "?",
        );
      if (!/^(hello|dear|good (morning|afternoon|evening))\b/i.test(s))
        s = "Hello,\n\n" + s;
      if (!/\b(thank you|regards|sincerely)\b/i.test(s)) s += "\n\nThank you.";
    }
    if (mode === 3) {
      let short = s
        .replace(
          /\b(?:I (?:just )?(?:wanted|would like) to (?:let you know that |ask (?:if you could |you to ))|I am writing to (?:inform you that |request that )|please be advised that |as you may already know,? )/gi,
          "",
        )
        .replace(/\bin order to\b/gi, "to")
        .replace(/\bat this (?:point in time|moment)\b/gi, "now")
        .replace(/\bdue to the fact that\b/gi, "because")
        .replace(/\bas soon as possible\b/gi, "ASAP")
        .replace(/\bcould you please\b/gi, "Please")
        .replace(/\b(?:very|really|basically|actually) +/gi, "")
        .replace(/\bplease send me\b/gi, "Send me");
      short = short.replace(
        /(^|[.!?]\s+|\n)([a-z])/g,
        (_, a, b) => a + b.toUpperCase(),
      );
      s =
        short.trim() && short.length < masked.trim().length
          ? short
          : masked.trim();
    }
  }
  return s.replace(/\uE000(\d+)\uE001/g, (m, i) => keep[i] ?? m);
}
async function improve() {
  const w = writing;
  if (w.busy) return;
  const raw = $("writeIn").value,
    mode = $("writeMode").selectedIndex,
    model = $("model").value.trim(),
    ai = mode >= 4 || $("useAI").checked;
  Object.assign(w, { text: raw, model, mode });
  invalidateWriting();
  w.busy = true;
  w.hint = tr("Working…", "جارٍ العمل…");
  writeUI();
  try {
    if (!raw.trim()) {
      w.hint = tr("Enter a draft first.", "أدخل مسودة أولاً.");
      return;
    }
    if(ai && window.PocketFiles){w.hint=tr("This offline Android build supports the four local edits. Use the desktop edition for model-based translation.","يدعم أندرويد أدوات التحرير المحلية الأربع. استخدم إصدار الكمبيوتر للترجمة.");return}
    if (ai && !model) {
      w.hint = tr(
        "Enter the name of an installed Ollama model. Translation requires Ollama.",
        "أدخل اسم نموذج Ollama المثبت. الترجمة تتطلب Ollama.",
      );
      return;
    }
    let result;
    if (ai) {
      const instruction = [
        "Polish the draft",
        "Rewrite professionally",
        "Correct spelling and grammar",
        "Shorten while preserving key details",
        "Translate into Arabic",
        "Translate into English",
      ][mode];
      const r = await fetch(
        window.bridgeKey ? "write" : "http://127.0.0.1:11434/api/generate",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(window.bridgeKey ? { "X-PocketDesk": bridgeKey } : {}),
          },
          body: JSON.stringify({
            model,
            stream: false,
            prompt:
              instruction +
              ". Preserve names and numbers. Return only the edited text.\n\n" +
              raw,
          }),
          signal: AbortSignal.timeout(120000),
        },
      );
      if (!r.ok) throw Error();
      result = (await r.json()).response?.trim();
      if (!result) throw Error();
    } else result = offlineEdit(raw, mode);
    if (w.text !== raw) return;
    if (result.trim() === raw.trim()) {
      w.hint = ai
        ? tr(
            "The model returned the original draft. Try another model or action.",
            "لم يغيّر النموذج النص. جرّب نموذجاً أو خياراً آخر.",
          )
        : tr(
            "No applicable edits found. Try Professional rewrite for a business email, or use Ollama for broader edits.",
            "لم نجد تعديلات مناسبة. جرّب الصياغة المهنية أو نموذج Ollama.",
          );
      return;
    }
    w.result = result;
    w.hint = tr(
      ai
        ? "Local model · Review the result."
        : "Offline edit · Review the result.",
      ai ? "نموذج محلي · راجع النتيجة." : "تحرير محلي · راجع النتيجة.",
    );
  } catch {
    w.hint = tr(
      "No result. Check that Ollama is running and the model is installed. Browser access may be blocked.",
      "تعذّر الحصول على نتيجة. تحقق من تشغيل Ollama وتثبيت النموذج.",
    );
  } finally {
    w.busy = false;
    if (page === "writer") render();
  }
}
const letters = [
  [
    "Follow-up",
    "Update on {item}",
    "Hello {recipient},\n\nCould you please share an update on {item} by {deadline}?\n\nThank you,\n{name}",
    "متابعة بشأن {item}",
    "مرحباً {recipient}،\n\nهل يمكنكم تزويدي بآخر المستجدات حول {item} بحلول {deadline}؟\n\nشكراً لكم،\n{name}",
  ],
  [
    "Delivery receipt",
    "Delivery received • {item}",
    "Hello {recipient},\n\nI confirm receipt of {item} on {date}. Please send the signed delivery note when available.\n\nRegards,\n{name}",
    "تأكيد استلام {item}",
    "مرحباً {recipient}،\n\nأؤكد استلام {item} بتاريخ {date}. يرجى إرسال نسخة موقّعة من إشعار التسليم عند توفّرها.\n\nمع التحية،\n{name}",
  ],
  [
    "IT incident",
    "Support request • {item}",
    "Hello {recipient},\n\nI am reporting an issue with {item}.\nImpact: {impact}\nChecks completed: {checks}\n\nPlease advise on the next steps.\n{name}",
    "طلب دعم • {item}",
    "مرحباً {recipient}،\n\nأواجه مشكلة في {item}.\nالأثر: {impact}\nالخطوات التي جرّبتها: {checks}\n\nيرجى إرشادي إلى الخطوة التالية.\n{name}",
  ],
  [
    "Leave request",
    "Leave request • {date}",
    "Hello {recipient},\n\nI would like to request leave from {date} through {deadline}. I will coordinate the handover before leaving.\n\nBest regards,\n{name}",
    "طلب إجازة • {date}",
    "مرحباً {recipient}،\n\nأود طلب إجازة من {date} حتى {deadline}. سأنسّق تسليم المهام قبل المغادرة.\n\nمع التحية،\n{name}",
  ],
];
let mailIndex = 0,
  mailArabic = null,
  values = {},
  mailSubject = "",
  mailBody = "";
function mail() {
  if (mailArabic === null) mailArabic = ar();
  let t = letters[mailIndex],
    k = mailArabic ? 3 : 1,
    fields = [...new Set((t[k] + t[k + 1]).match(/\{\w+\}/g))].map((x) =>
      x.slice(1, -1),
    );
  values.name ??= db.name;
  values.date ??= day();
  return (
    pageHeading(
      "Email templates",
      "Fill the fields and review the message. Nothing is sent automatically.",
      btn(
        mailArabic ? "English" : "العربية",
        "mailArabic=!mailArabic;render()",
      ),
    ) +
    tabs(
      letters.map((t) => t[0]),
      mailIndex,
      "setLetter",
    ) +
    `<div class=grid><section class=stack oninput="fillMail()">${fields.map((x) => field({ name: "Sender", date: "Date", item: "Subject or reference", recipient: "Recipient", deadline: "Deadline or end date", impact: "Impact", checks: "Checks completed" }[x], "m_" + x, values[x] || "", "text", "dir=auto")).join("")}</section>
 <section class=stack>${field("Subject", "mailTitle", "", "text", "dir=auto")}<label>Message<textarea dir=auto id=mailText rows=10></textarea></label><div class="row wrap">${btn("Copy message", "copyEmail('mailText')", "primary", "copy")}${btn("Copy subject", "copyEmail('mailTitle')")}${btn("Open in writer", "writing.text=$('mailText').value;writing.result='';writing.hint='';writing.mode=0;go('writer')")}</div></section></div>`
  );
}
function fillMail() {
  document
    .querySelectorAll("input[id^=m_]")
    .forEach((x) => (values[x.id.slice(2)] = x.value));
  const expand = (s) => s.replace(/\{(\w+)\}/g, (m, k) => values[k] || m);
  const t = letters[mailIndex],
    k = mailArabic ? 3 : 1;
  $("mailTitle").value = expand(t[k]);
  $("mailText").value = expand(t[k + 1]);
}
function copyEmail(id) {
  const msg = $(id).value;
  if (/\{[a-z]+\}/.test(msg) && !confirm("Placeholders remain. Copy anyway?"))
    return;
  copy(msg);
}
function setLetter(i) {
  mailIndex = i;
  render();
}
// Excel workbooks and pasted tables
let sheets4 = [],
  auditMode = 0,
  auditRows = [],
  auditCol = 0,
  auditA = 0,
  auditB = 1;
const head4 = (i) => sheets4[i]?.rows[0] || [];
function audit() {
  return (
    pageHeading(
      "Workbook review",
      "Compare sheets or check a column for missing and similar entries.",
      btn("Try sample", "sampleAudit()"),
    ) +
    `<section class=stack><div class="between wrap"><label>Open one or two Excel files<input type=file accept=".xlsx" id=books multiple onchange="openBooks(this.files)"></label>${btn("Paste table", "pasteTable()")} </div><small>First row contains headings. Maximum 5,000 rows and 80 columns per sheet.</small></section><div class=mt>${tabs(["Missing cells", "Similar entries", "Compare sheets"], auditMode, "setAudit")}</div><div id=review></div>`
  );
}
function setAudit(i) {
  auditMode = i;
  auditCol =
    i === 1
      ? Math.max(
          0,
          head4(auditA).findIndex((x) => /description|name|وصف|اسم/i.test(x)),
        )
      : 0;
  render();
}
function sampleAudit() {
  sheets4 = [
    {
      name: "Warehouse",
      rows: [
        ["Code", "Description", "Quantity"],
        ["SP-001", "Bearing 6205", "24"],
        ["SP-002", "Bearing 620S", "18"],
        ["SP-003", "Oil filter", ""],
        ["SP-004", "Label roll", "6"],
      ],
    },
    {
      name: "Stock count",
      rows: [
        ["Code", "Description", "Quantity"],
        ["SP-001", "Bearing 6205", "21"],
        ["SP-002", "Bearing 620S", "18"],
        ["SP-003", "Oil filter", "4"],
        ["SP-005", "HDMI cable", "10"],
      ],
    },
  ];
  auditA = 0;
  auditB = 1;
  auditCol = auditMode === 1 ? 1 : 0;
  drawAudit();
}
function pasteTable() {
  pop(
    tr("Paste a table", "لصق جدول"),
    `<textarea id=pasted rows=8 placeholder="Paste cells from Excel here"></textarea>${btn("Add sheet", "importPaste()", "primary")}`,
  );
}
function importPaste() {
  let rows = $("pasted")
    .value.trimEnd()
    .split(/\r?\n/)
    .map((x) => x.split("\t"));
  if (rows.length < 2 || rows.length > 5001 || rows.some((r) => r.length > 80))
    return alert(
      tr(
        "Check the table size and include headings.",
        "تحقق من حجم الجدول والعناوين.",
      ),
    );
  sheets4.push({ name: tr("Table ", "جدول ") + (sheets4.length + 1), rows });
  $("modal").close();
  if (sheets4.length === 1) auditA = 0;
  else auditB = sheets4.length - 1;
  drawAudit();
}
async function openBooks(files) {
  if (!files.length) return;
  if (files.length > 2 || Array.from(files).some((f) => f.size > 10000000))
    return toast(
      tr(
        "Choose up to two files under 10 MB each.",
        "اختر ملفين كحد أقصى بحجم أقل من 10 ميغابايت لكل ملف.",
      ),
    );
  let all = [];
  toast(tr("Opening workbook…", "جارٍ فتح المصنف…"));
  try {
    for (let f of files) {
      const book = new ExcelJS.Workbook();
      await book.xlsx.load(await f.arrayBuffer());
      for (let s of book.worksheets) {
        if (!s.rowCount) continue;
        if (s.rowCount > 5001 || s.columnCount > 80 || all.length >= 20)
          throw Error();
        let rows = [];
        for (let i = 1; i <= s.rowCount; i++) {
          let row = s.getRow(i);
          rows.push(
            Array.from({ length: s.columnCount }, (_, j) =>
              row.getCell(j + 1).text.trim(),
            ),
          );
        }
        all.push({ name: f.name + " / " + s.name, rows });
      }
    }
    if (!all.length) throw Error();
    sheets4 = all;
    auditA = auditCol = 0;
    auditB = 1;
    if (page === "audit") drawAudit();
    toast(tr("Workbook ready", "المصنف جاهز"));
  } catch {
    toast(
      tr(
        "Use unlocked .xlsx files with up to 20 sheets within the size limits.",
        "استخدم ملفات xlsx غير مقفلة بحد أقصى ٢٠ ورقة ضمن حدود الحجم.",
      ),
    );
  }
}
const choices = (id, label, items, idx, js) =>
  `<label class=grow>${label}<select id="${id}" onchange="${js}">${items.map((x, i) => `<option value="${i}" ${idx === i ? "selected" : ""}>${esc(x || "#" + (i + 1))}</option>`).join("")}</select></label>`;
function drawAudit() {
  let root = $("review");
  if (!root) return;
  if (!sheets4.length) {
    root.innerHTML = empty(
      "audit",
      tr("Choose a workbook", "اختر مصنفاً"),
      tr("Or try the warehouse sample.", "أو جرّب مثال المستودع."),
    );
    return;
  }
  let names = sheets4.map((s) => s.name),
    A = sheets4[auditA],
    B = sheets4[auditB];
  if (auditCol >= head4(auditA).length) auditCol = 0;
  root.innerHTML = `<section class=stack><div class="row wrap">${choices("aSheet", "Sheet A", names, auditA, "auditA=+this.value;drawAudit()")}${auditMode === 2 && B ? choices("bSheet", "Sheet B", names, auditB, "auditB=+this.value;drawAudit()") : ""}${auditMode ? choices("keyIndex", auditMode === 1 ? "Check column" : "Key column", head4(auditA), auditCol, "auditCol=+this.value;drawAudit()") : ""}</div><div id=auditInfo></div></section>`;
  const norm = (x) =>
    String(x ?? "")
      .trim()
      .replace(/\s+/g, " ")
      .toLowerCase();
  let out = [],
    header,
    info = $("auditInfo"),
    notice = "";
  if (!auditMode) {
    header = ["Row", "Column", "First cell"];
    A.rows.slice(1).forEach((r, i) =>
      A.rows[0].forEach((h, j) => {
        if (!norm(r[j])) out.push([i + 2, h || j + 1, r[0]]);
      }),
    );
  } else if (auditMode === 1) {
    header = ["Row", "Value", "Similar row", "Similar value", "Match"];
    const pairs = new Map(),
      tally = [];
    A.rows.slice(1).forEach((r, i) => {
      let x = norm(r[auditCol])
        .replace(/[^\p{L}\p{N}]/gu, "")
        .slice(0, 100);
      if (!x) return;
      let grams = new Set();
      for (let z = 0; z < Math.max(1, x.length - 1); z++)
        grams.add(x.slice(z, z + 2));
      let scores = new Map();
      for (let g of grams) {
        let ids = pairs.get(g) || [];
        for (let j of ids.slice(-150)) scores.set(j, (scores.get(j) || 0) + 1);
        ids.push(i);
        pairs.set(g, ids);
      }
      let best = 0.79,
        hit = -1;
      scores.forEach((n, j) => {
        let ratio = (2 * n) / (grams.size + tally[j]);
        if (ratio > best) {
          best = ratio;
          hit = j;
        }
      });
      tally[i] = grams.size;
      if (hit >= 0)
        out.push([
          hit + 2,
          A.rows[hit + 1][auditCol],
          i + 2,
          r[auditCol],
          Math.round(best * 100) + "%",
        ]);
    });
    notice = tr(
      "Closest earlier candidate per row, at least 80% character-pair overlap. Review before editing.",
      "أقرب تطابق سابق لكل صف بنسبة تشابه لا تقل عن ٨٠٪. راجع النتائج قبل التعديل.",
    );
  } else {
    if (!B || A === B) {
      info.textContent = tr(
        "Choose two different sheets.",
        "اختر ورقتين مختلفتين.",
      );
      return;
    }
    const cols = A.rows[0].map(norm),
      other = B.rows[0].map(norm);
    if (
      !cols[auditCol] ||
      !other.includes(cols[auditCol]) ||
      [cols, other].some((v) => v.includes("") || new Set(v).size !== v.length)
    ) {
      info.textContent = tr(
        "Use unique headings and the same key heading on both sheets.",
        "استخدم عناوين فريدة وعنوان مفتاح مشتركاً بين الورقتين.",
      );
      return;
    }
    const index = (rows, k) => {
      let m = new Map();
      rows.slice(1).forEach((r, i) => {
        let v = norm(r[k]);
        if (!v || m.has(v)) throw Error();
        m.set(v, r);
      });
      return m;
    };
    header = ["Key", "Column", "Sheet A", "Sheet B"];
    try {
      let a = index(A.rows, auditCol),
        b = index(B.rows, other.indexOf(cols[auditCol]));
      for (let v of new Set([...a.keys(), ...b.keys()])) {
        const l = a.get(v),
          r = b.get(v);
        if (!l || !r) {
          out.push([
            l ? l[auditCol] : r[other.indexOf(cols[auditCol])],
            tr("Entire row", "الصف بالكامل"),
            l ? "✓" : "—",
            r ? "✓" : "—",
          ]);
          continue;
        }
        for (let c of new Set([...cols, ...other])) {
          let i = cols.indexOf(c),
            j = other.indexOf(c);
          if (c !== cols[auditCol] && (i < 0 || j < 0 || l[i] !== r[j]))
            out.push([
              l[auditCol],
              A.rows[0][i] ?? B.rows[0][j],
              l[i] ?? "—",
              r[j] ?? "—",
            ]);
        }
      }
    } catch {
      info.textContent = tr(
        "Key values must be unique and filled in on both sheets.",
        "يجب أن تكون قيم المفتاح فريدة وغير فارغة في الورقتين.",
      );
      return;
    }
  }
  auditRows = [header.map((x) => (ar() ? arab(x) : x)), ...out];
  info.innerHTML = `<div class="between mt"><h2>${out.length} ${tr(out.length === 1 ? "finding" : "findings", "نتيجة")}</h2>${btn("Export Excel", "saveAudit()", "", "download")}</div><small>${notice} ${out.length > 200 ? tr("Showing the first 200. Export for all rows.", "يظهر أول ٢٠٠ صف. صدّر جميع النتائج.") : ""}</small><div class="gridScroll mt"><table>${auditRows
    .slice(0, 201)
    .map(
      (r) =>
        "<tr>" + r.map((v) => "<td>" + esc(v) + "</td>").join("") + "</tr>",
    )
    .join("")}</table></div>`;
}
async function saveAudit() {
  const b = new ExcelJS.Workbook(),
    s = b.addWorksheet("Review");
  s.addRows(auditRows);
  s.getRow(1).font = { bold: true };
  s.columns.forEach((c) => (c.width = 25));
  deliver(
    "PocketDesk-Review.xlsx",
    await b.xlsx.writeBuffer(),
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  );
}
// Local photo processing
let photo = null,
  photoName = "",
  rotation = 0;
function images() {
  return photoTool(false);
}
function scanner() {
  return photoTool(true);
}
function photoTool(scan) {
  return (
    pageHeading(
      scan ? "Document scanner" : "Image toolbox",
      scan
        ? "Straighten a document photo and enhance the text."
        : "Resize and convert a photo without uploading it.",
    ) +
    `<div class="grid photoGrid"><section class=stack><label class=drop>Choose image<input type=file accept="image/jpeg,image/png,image/webp" onchange="openPhoto(this.files[0])"></label>
 ${
   scan
     ? `<label>Deskew <output id=tilt></output><input id=tiltVal type=range min=-15 max=15 step=0.1 value=0 oninput="paint()"></label>${select("Enhancement", "enhance", ["Grayscale", "Black and white", "Color"])}<label>Contrast<input id=strength type=range min=50 max=250 value=135 oninput="paint()"></label><label>Trim edges (%)<input type=range id=trimVal min=0 max=20 value=0 oninput="paint()"></label>`
     : field(
         "Width in pixels",
         "px",
         photo?.naturalWidth || 1200,
         "number",
         'min=1 max=6000 oninput="paint()"',
       ) +
       select("Format", "format4", ["JPEG", "WebP", "PNG"]) +
       '<label>Quality (%)<input type=range min=10 max=100 value=80 id=quality4 oninput="paint()"></label>'
 }
 <div class="row wrap">${btn("Rotate 90°", "rotation=(rotation+90)%360;paint()")}${btn("Reset", "resetPhoto()")}</div>
 <div class="row wrap">${btn(scan ? "Save PDF" : "Save image", "savePhoto()", "primary", "download")}${scan ? btn("Read text", "scanOCR()") : ""}</div>
 </section><section class=stack><h2>Preview</h2><div class=artboard><canvas id=canvas4 hidden></canvas><span id=photoEmpty>Choose an image to start</span></div><p id=size4 class=muted></p></section></div>`
  );
}
function initPhoto() {
  let el = $("enhance") || $("format4");
  el.onchange = paint;
  paint();
}
let photoTicket = 0;
function resetPhoto() {
  ++photoTicket;
  ++previewVersion;
  photo = null;
  photoName = "";
  rotation = 0;
  render();
}
async function openPhoto(f) {
  if (!f) return;
  const ticket = ++photoTicket;
  let img = new Image();
  img.src = URL.createObjectURL(f);
  try {
    await img.decode();
    if (img.naturalWidth * img.naturalHeight > 25000000) throw Error();
    if (ticket !== photoTicket) return;
    photo = img;
    photoName = f.name;
    rotation = 0;
    if ($("canvas4")) render();
  } catch {
    toast(
      tr(
        "Choose a valid image up to 25 megapixels.",
        "اختر صورة صالحة حتى ٢٥ ميغابكسل.",
      ),
    );
  } finally {
    URL.revokeObjectURL(img.src);
  }
}
let previewVersion = 0;
function encodePhoto() {
  let el = $("format4"),
    format = el ? ["jpeg", "webp", "png"][el.selectedIndex] : "jpeg";
  return new Promise((resolve) =>
    $("canvas4").toBlob(
      resolve,
      "image/" + format,
      el ? +$("quality4").value / 100 : 0.92,
    ),
  );
}
function paint() {
  const c = $("canvas4");
  if (!photo || !c) return;
  let scan = page === "scanner",
    w = photo.naturalWidth,
    h = photo.naturalHeight,
    swap = rotation % 180 !== 0;
  let scale = scan
    ? Math.min(1, 3200 / Math.max(w, h))
    : +$("px").value / (swap ? h : w);
  const cut = scan ? 1 - +$("trimVal").value / 50 : 1;
  const width = Math.round((swap ? h : w) * scale * cut),
    height = Math.round((swap ? w : h) * scale * cut);
  let rev = ++previewVersion;
  c.hidden = true;
  $("photoEmpty").hidden = false;
  if (
    width < 1 ||
    height < 1 ||
    width > 6000 ||
    height > 10000 ||
    width * height > 25000000
  ) {
    $("photoEmpty").textContent = tr(
      "Choose a valid width up to 6000 pixels.",
      "اختر عرضاً صالحاً حتى ٦٠٠٠ بكسل.",
    );
    return;
  }
  c.width = width;
  c.height = height;
  c.hidden = false;
  $("photoEmpty").hidden = true;
  let ctx = c.getContext("2d"),
    tilt = scan ? +$("tiltVal").value : 0;
  if (scan || $("format4").selectedIndex === 0) {
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, width, height);
  }
  ctx.translate(width / 2, height / 2);
  ctx.rotate(((rotation + tilt) * Math.PI) / 180);
  if (scan) {
    $("tilt").textContent = tilt + "°";
    ctx.filter =
      "contrast(" +
      $("strength").value +
      "%) " +
      ($("enhance").selectedIndex === 2 ? "" : "grayscale(100%)");
  }
  ctx.drawImage(
    photo,
    (-w * scale) / 2,
    (-h * scale) / 2,
    w * scale,
    h * scale,
  );
  if (scan && $("enhance").selectedIndex === 1) {
    let data = ctx.getImageData(0, 0, width, height);
    for (let i = 0; i < data.data.length; i += 4)
      data.data[i] =
        data.data[i + 1] =
        data.data[i + 2] =
          data.data[i] < 151 ? 0 : 255;
    ctx.putImageData(data, 0, 0);
  }
  encodePhoto().then((b) => {
    if (rev === previewVersion && $("size4") && b)
      $("size4").textContent =
        width +
        " × " +
        height +
        " px · " +
        sizeLabel(b.size) +
        " · " +
        photoName;
  });
}
async function savePhoto() {
  let c = $("canvas4");
  if (c.hidden) return toast(tr("Choose an image first.", "اختر صورة أولاً."));
  let scan = page === "scanner",
    b = await encodePhoto();
  if (!scan)
    return deliver("PocketDesk-image." + b.type.split("/")[1], b, b.type);
  let doc = await PDFLib.PDFDocument.create(),
    jpg = await doc.embedJpg(await b.arrayBuffer()),
    p = doc.addPage(jpg.width > jpg.height ? [842, 595] : [595, 842]),
    { width, height } = p.getSize(),
    ratio = Math.min((width - 36) / jpg.width, (height - 36) / jpg.height);
  p.drawImage(jpg, {
    x: (width - jpg.width * ratio) / 2,
    y: (height - jpg.height * ratio) / 2,
    width: jpg.width * ratio,
    height: jpg.height * ratio,
  });
  deliver("PocketDesk-scan.pdf", await doc.save(), "application/pdf");
}
async function scanOCR() {
  if ($("canvas4").hidden || working) return;
  const ticket = photoTicket;
  const blob = await new Promise((resolve) =>
    $("canvas4").toBlob(resolve, "image/png"),
  );
  if (ticket !== photoTicket || !blob || page !== "scanner") return;
  go("capture");
  setShot(blob);
}
