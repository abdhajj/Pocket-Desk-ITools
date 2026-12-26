// Local calendar days. An overnight shift belongs to the date it starts.
const validDays = (v) =>
  Array.isArray(v) &&
  v.length >= 1 &&
  v.length <= 7 &&
  new Set(v).size === v.length &&
  v.every((i) => Number.isInteger(i) && i >= 0 && i <= 6);
const normalWeek = [1, 2, 3, 4, 5];
const workWeek = () => (validDays(db.days) ? db.days : normalWeek);
function scheduleFields() {
  return `<div class="row times6">${field(tr("From", "من"), "begin", db.start, "time", "required")}${field(tr("To", "إلى"), "finish", db.end, "time", "required")}</div>
<div><h3>${tr("Work days", "أيام العمل")}</h3><div class=week6>${[1, 2, 3, 4, 5, 6, 0].map((i) => `<label><input type=checkbox name=onDay value="${i}" ${workWeek().includes(i) ? "checked" : ""}><span>${tr(["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], ["أحد", "إثنين", "ثلاثاء", "أربعاء", "خميس", "جمعة", "سبت"])[i]}</span></label>`).join("")}</div></div>
<small id=hint role=status>${tr("For overnight shifts, select the days you start work.", "للدوام الليلي، اختر أيام بدء العمل.")}</small>`;
}
function setupLanguage() {
  const fields = ["person", "begin", "finish"].map((k) => $(k).value),
    checks = Array.from(
      document.querySelectorAll("[name=onDay]"),
      (c) => c.checked,
    );
  db.lang = ar() ? "en" : "ar";
  render();
  onboarding();
  ["person", "begin", "finish"].forEach((k, i) => ($(k).value = fields[i]));
  document
    .querySelectorAll("[name=onDay]")
    .forEach((c, i) => (c.checked = checks[i]));
}
function onboarding() {
  const dlg = $("modal");
  dlg.innerHTML = `<form class="stack setup6" onsubmit="savePrefs(event)"><div class=between><strong>Pocket Desk ITools</strong>${btn(ar() ? "English" : "العربية", "setupLanguage()", "plain")}</div>
<div><h1>${tr("Plan your workweek", "نظّم أسبوع عملك")}</h1><p class=muted>${tr("Set your usual hours. You can change them in Settings anytime.", "حدد ساعات الدوام. يمكنك تعديلها لاحقاً في الإعدادات.")}</p></div>
${field(tr("First name", "الاسم"), "person", db.name, "text", "required maxlength=45 autocomplete=given-name")}${scheduleFields()}
<button class=primary>${tr("Open my workspace", "فتح مساحة العمل")}</button></form>`;
  dlg.oncancel = (e) => e.preventDefault();
  if (!dlg.open) dlg.showModal();
}
function savePrefs(e) {
  e.preventDefault();
  const name = $("person").value.trim(),
    start = $("begin").value,
    end = $("finish").value,
    days = Array.from(
      document.querySelectorAll("[name=onDay]:checked"),
      (c) => +c.value,
    );
  if (!name || !start || !end || start === end || !validDays(days)) {
    $("hint").textContent = tr(
      "Enter your name, two different times and at least one work day.",
      "أدخل الاسم ووقتين مختلفين ويوم عمل واحداً على الأقل.",
    );
    return;
  }
  if (
    db.ot?.since &&
    (db.start !== start || db.end !== end || String(days) !== String(db.days))
  ) {
    db.ot.total += Math.max(0, Date.now() - db.ot.since);
    db.ot.since = 0;
  }
  Object.assign(db, { name, start, end, days });
  $("modal").oncancel = null;
  $("modal").close();
  persist();
  go("home");
  snapshot("daily");
}
function shiftAt(now) {
  const d = day(now),
    at = (ds, t) => new Date(ds + "T" + t + ":00"),
    span = (ds) => [
      at(ds, db.start),
      at(db.start > db.end ? offset(ds, 1) : ds, db.end),
    ];
  const scheduled = (ds) => workWeek().includes(date(ds).getDay());
  let last = null;
  for (let ds of [offset(d, -1), d]) {
    if (!scheduled(ds)) continue;
    let [a, b] = span(ds);
    if (now >= a && now < b)
      return {
        state: "active",
        left: Math.ceil((b - now) / 60000),
        pct: Math.floor((100 * (now - a)) / (b - a)),
      };
    if (now >= b && day(b) === d) last = b;
  }
  if (last)
    return {
      state: "after",
      next: scheduled(d) && span(d)[0] > now ? span(d)[0] : null,
      past: Math.floor((now - last) / 60000),
    };
  if (scheduled(d))
    return { state: "early", left: Math.ceil((span(d)[0] - now) / 60000) };
  return { state: "off" };
}
const elapsed6 = (n) =>
  ar() ? Math.floor(n / 60) + " س " + pad(n % 60) + " د" : duration(n);
function overtimeToday(now) {
  let v = db.ot;
  if (
    v?.since &&
    v.d === day(now) &&
    db.start > db.end &&
    workWeek().includes(now.getDay())
  ) {
    const limit = +new Date(day(now) + "T" + db.start + ":00");
    if (+now >= limit && v.since < limit) {
      v.total += limit - v.since;
      v.since = 0;
      persist();
    }
  }
  return v && v.d === day(now) ? v : { d: day(now), total: 0, since: 0 };
}
function toggleOT() {
  let now = new Date(),
    v = overtimeToday(now);
  if (!["off", "after"].includes(shiftAt(now).state)) return clock();
  if (v.since) {
    v.total += Math.max(0, now - v.since);
    v.since = 0;
  } else v.since = +now;
  db.ot = v;
  persist();
  clock();
}
function clock() {
  const now = new Date(),
    s = shiftAt(now),
    v = overtimeToday(now),
    extra = ["after", "off"].includes(s.state);
  let title, desc;
  if (s.state === "early") {
    title = tr("Starts in ", "يبدأ الدوام بعد ") + elapsed6(s.left);
    desc = tr(
      "You’re early. Take a moment to plan your day.",
      "وصلت مبكراً. خذ وقتك للتخطيط ليومك.",
    );
  } else if (s.state === "active") {
    title = tr(elapsed6(s.left) + " left", "متبقٍ " + elapsed6(s.left));
    desc = s.pct + tr("% of scheduled hours", "٪ من ساعات الدوام");
  } else {
    const seconds = Math.floor(
      (v.total + (v.since ? Math.max(0, now - v.since) : 0)) / 1000,
    );
    title =
      tr("Overtime", "وقت إضافي") +
      " · " +
      [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
        .map(pad)
        .join(":");
    desc =
      s.state === "off"
        ? tr(
            "Day off. Your effort counts. Make room for rest, too.",
            "يوم عطلة. نقدّر جهدك، ولا تنسَ الراحة.",
          )
        : tr(
            "Shift ended " + elapsed6(s.past) + " ago. Great work today!",
            "انتهى الدوام منذ " + elapsed6(s.past) + ". أحسنت اليوم!",
          );
  }
  if (s.next)
    desc +=
      tr(" Next shift in ", " الدوام التالي بعد ") +
      elapsed6(Math.ceil((s.next - now) / 60000));
  $("clock").textContent = time(now) + "  ·  " + title;
  $("progress").parentElement.hidden = extra;
  $("progress").style.width = (s.pct || 0) + "%";
  $("percent").textContent = desc;
  let slot = $("otSlot"),
    key = extra ? (v.since ? "stop" : "start") : "none";
  if (slot.dataset.state !== key) {
    slot.dataset.state = key;
    slot.innerHTML = extra
      ? btn(
          v.since
            ? tr("Stop overtime", "إيقاف المؤقت")
            : tr("Start overtime", "بدء الوقت الإضافي"),
          "toggleOT()",
        ) +
        "<span>" +
        tr(
          "Today only · resets at midnight",
          "لليوم فقط · يُصفّر عند منتصف الليل",
        ) +
        "</span>"
      : "";
  }
}
setInterval(() => {
  if (validDays(db.days) && page === "home" && $("clock")) clock();
}, 1000);

// Amounts are stored as integer minor units. Different currencies never share a total.
const currencies6 = [
  "USD",
  "LBP",
  "EUR",
  "GBP",
  "AED",
  "SAR",
  "QAR",
  "CAD",
  "AUD",
  "EGP",
  "INR",
  "TRY",
  "JPY",
  "CHF",
  "JOD",
  "KWD",
];
const decimals6 = (c) =>
  ["JPY", "LBP"].includes(c) ? 0 : ["JOD", "KWD"].includes(c) ? 3 : 2;
const money6 = (units, c) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: c,
    currencyDisplay: "code",
    minimumFractionDigits: decimals6(c),
    maximumFractionDigits: decimals6(c),
  }).format(units / 10 ** decimals6(c));
const groups6 = () =>
  tr(
    [
      "Food & drinks",
      "Transport",
      "Groceries",
      "Shopping",
      "Bills",
      "Health",
      "Work",
      "Other",
    ],
    ["طعام وشراب", "نقل", "بقالة", "تسوق", "فواتير", "صحة", "عمل", "أخرى"],
  );
const validExpense = (x) =>
  x &&
  typeof x.id === "string" &&
  /^[a-z0-9]+$/.test(x.id) &&
  typeof x.d === "string" &&
  /^\d{4}-\d\d-\d\d$/.test(x.d) &&
  day(date(x.d)) === x.d &&
  Number.isSafeInteger(x.units) &&
  x.units > 0 &&
  x.units <= 1e12 &&
  currencies6.includes(x.c) &&
  Number.isInteger(x.cat) &&
  x.cat >= 0 &&
  (x.income === undefined || typeof x.income === "boolean") &&
  x.cat < cats9(x).length &&
  [x.what, x.where].every(
    (t) => typeof t === "string" && t.trim() && t.length <= 100,
  );
let walletDate = "",
  wholeMonth = false;
function checkDailyData(x) {
  x.expenses ??= [];
  x.series??=[]
  if(!Array.isArray(x.series)||x.series.length>500||!x.series.every(s=>s&&validExpense(s.base)&&['week','month'].includes(s.freq)&&Number.isInteger(s.next)&&s.next>=1&&s.next<=1200))throw Error()
  if (
    x.limits &&
    (!Object.entries(x.limits).every(
      ([c, n]) =>
        currencies6.includes(c) &&
        Number.isSafeInteger(n) &&
        n > 0 &&
        n <= 1e12,
    ) ||
      Array.isArray(x.limits) ||
      typeof x.limits !== "object")
  )
    throw Error();

  if (
    !Array.isArray(x.expenses) ||
    !x.expenses.every(validExpense) ||
    new Set(x.expenses.map((t) => t.id)).size !== x.expenses.length
  )
    throw Error();
  if (!validDays(x.days)) delete x.days;
  if (!currencies6.includes(x.currency)) x.currency = "USD";
  if (
    x.ot &&
    (!Number.isSafeInteger(x.ot.total) ||
      !Number.isSafeInteger(x.ot.since) ||
      x.ot.total < 0 ||
      x.ot.since < 0)
  )
    delete x.ot;
}
function changeWallet(d) {
  if (d && day(date(d)) === d) {
    walletDate = d;
    render();
  }
}
function moveDate(n) {
  if (!wholeMonth) return changeWallet(offset(walletDate, n));
  let a = date(walletDate);
  a.setDate(1);
  a.setMonth(a.getMonth() + n);
  changeWallet(day(a));
}
function periodCosts() {
  return db.expenses
    .filter((x) =>
      wholeMonth
        ? x.d.slice(0, 7) === walletDate.slice(0, 7)
        : x.d === walletDate,
    )
    .sort((a, b) => b.d.localeCompare(a.d));
}
const incomeCats = () =>
  tr(
    ["Salary", "Freelance", "Refund", "Bonus", "Gift", "Other"],
    ["راتب", "عمل حر", "استرداد", "مكافأة", "هدية", "أخرى"],
  );
const cats9 = (x) => (x.income ? incomeCats() : groups6());
const sum9 = (rows, c, inc) =>
  rows.reduce((v, x) => v + (x.c === c && !!x.income === inc ? x.units : 0), 0);
function wallet() {
  walletDate ||= day();
  const list = periodCosts(),
    month = walletDate.slice(0, 7),
    all = db.expenses,
    monthly = all.filter((x) => x.d.startsWith(month));
  const currencies = [
    ...new Set([...all.map((x) => x.c), ...Object.keys(db.limits || {})]),
  ];
  const cards = (currencies.length ? currencies : [db.currency])
    .map((c) => {
      const total = sum9(all, c, true) - sum9(all, c, false),
        received = sum9(list, c, true),
        spent = sum9(list, c, false),
        used = sum9(monthly, c, false),
        cap = db.limits?.[c];
      return `<article><div class=between><small>${tr("Balance · all entries", "الرصيد · كل الحركات")}</small><b>${c}</b></div>
 <strong dir=ltr>${money6(total, c)}</strong><div class="row flow9"><div>${tr("Income", "الدخل")}<b dir=ltr>+ ${money6(received, c)}</b></div><div>${tr("Expenses", "المصاريف")}<b dir=ltr>− ${money6(spent, c)}</b></div></div>
 ${cap ? `<div class="miniTrack"><div style="width:${Math.min(100, (100 * used) / cap)}%;background:${used > cap ? "#ffb282" : "#6decc7"}"></div></div><small>${month} · ${used > cap ? tr("Over budget", "تجاوز الميزانية") : tr("Left to spend", "متاح للإنفاق")} <bdi dir=ltr>${money6(Math.abs(cap - used), c)}</bdi></small>` : ""}</article>`;
    })
    .join("");
  let details = currencies
    .map((c) => {
      const costs = list.filter((x) => !x.income && x.c === c);
      if (!costs.length) return "";
      let a = groups6().map(() => 0);
      for (let x of costs) a[x.cat] += x.units;
      return (
        "<h3>" +
        c +
        "</h3>" +
        a
          .map((v, i) => ({ v, i }))
          .filter((t) => t.v)
          .sort((x, y) => y.v - x.v)
          .map(
            (t) =>
              `<div><div class="between wrap">${groups6()[t.i]}<b dir=ltr>${money6(t.v, c)}</b></div><div class=miniTrack><div style="width:${(t.v * 100) / sum9(costs, c, false)}%;background:var(--a)"></div></div></div>`,
          )
          .join("")
      );
    })
    .join("");
  return (
    pageHeading(
      tr("Wallet", "المحفظة"),
      tr(
        "Track income and spending in each currency.",
        "تابع الدخل والمصروفات لكل عملة.",
      ),
      '<div class="row wrap">' +
        btn(
          tr("Add income", "إضافة دخل"),
          "editExpense('',true)",
          "money9",
          "plus",
        ) +
        btn(
          tr("Add expense", "إضافة مصروف"),
          "editExpense()",
          "primary",
          "plus",
        ) +
        "</div>",
    ) +
    `<div class="between wrap walletBar"><div class="row wrap">${btn("−", "moveDate(-1)")}<input aria-label="Date" type=date value="${walletDate}" onchange="changeWallet(this.value)">${btn("+", "moveDate(1)")}${btn(tr("Today", "اليوم"), "wholeMonth=false;changeWallet(day())", "plain")}</div>${tabs([tr("Day", "يوم"), tr("Month", "شهر")], +wholeMonth, "walletMode")}</div>
 <div class="row wrap new10">${btn(tr('Scan receipt','مسح إيصال'),'scanReceipt10()','soft','capture')}${btn(tr('Recurring','متكرر')+' · '+db.series.length,'seriesPanel10()','','clock')}</div><div class="cards9">${cards}</div>
 <div class="grid walletGrid"><section><div class="between wrap"><h2>${tr("Transactions", "الحركات")} · ${list.length}</h2>${list.length ? btn("CSV", "expenseCSV()", "plain", "download") : ""}</div>
 ${list.map((x) => `<div class="row item6"><span class="square ${x.income ? "green" : ""}">${x.income ? "↙" : "↗"}</span><div class=grow><b dir=auto>${esc(x.what)}</b><small><bdi>${esc(x.where)}</bdi> · ${cats9(x)[x.cat]} · ${x.d}</small></div><strong class="${x.income ? "gain9" : ""}" dir=ltr>${x.income ? "+" : "−"} ${money6(x.units, x.c)}</strong>${icon(tr("Edit", "تعديل"), "edit", "editExpense('" + x.id + "')")}</div>`).join("") || `<div class=empty6>${tr("No entries for this period. Add income or your opening balance to begin.", "لا حركات لهذه الفترة. أضف دخلاً أو رصيداً افتتاحياً.")}</div>`}</section>
 <section class=stack><h2>${tr("Spending by category", "المصاريف حسب الفئة")}</h2>${btn(tr("Monthly budget", "الميزانية الشهرية"), "limit9()", "soft", "wallet")}${details}<small>${tr("Income and spending follow the selected period. Your balance includes all dates.", "يعرض الدخل والإنفاق للفترة المحددة والرصيد لكل التواريخ.")}</small></section></div>`
  );
}
function limit9() {
  pop(
    tr("Monthly budget", "الميزانية الشهرية"),
    `<form class="stack mt" onsubmit="storeLimit9(event)">${select(tr("Currency", "العملة"), "cur9", currencies6, db.currency)}${field(tr("Monthly spending limit", "حد الإنفاق الشهري"), "limit9", "", "number", "step=any required min=0")}<p>${tr("Applies to every month in this currency. Enter 0 to remove.", "يتكرر في كل شهر لهذه العملة. أدخل صفراً للإزالة.")}</p><button class=primary>${tr("Save", "حفظ")}</button></form>`,
  );
  const c = $("cur9");
  c.onchange = () =>
    ($("limit9").value =
      (db.limits?.[c.value] || 0) / 10 ** decimals6(c.value));
  c.onchange();
}
function storeLimit9(e) {
  e.preventDefault();
  let c = $("cur9").value,
    n = +$("limit9").value,
    k = 10 ** decimals6(c),
    u = Math.round(n * k);
  if (!Number.isSafeInteger(u) || u > 1e12 || u < 0 || u / k !== n)
    return toast(
      tr("Check amount and decimal places", "راجع القيمة والمنازل العشرية"),
    );
  db.limits ??= {};
  if (u) db.limits[c] = u;
  else delete db.limits[c];
  commit();
}
function walletMode(i) {
  wholeMonth = !!i;
  render();
}
function editExpense(id = "", income = false) {
  const x = db.expenses.find((t) => t.id === id) || {
    income,
    d: walletDate || day(),
    what: "",
    where: "",
    cat: 0,
    c: db.currency,
  };
  pop(
    x.income
      ? id
        ? tr("Edit income", "تعديل الدخل")
        : tr("Add income", "إضافة دخل")
      : id
        ? tr("Edit expense", "تعديل المصروف")
        : tr("Add expense", "إضافة مصروف"),
    `<form class="stack mt" onsubmit="saveExpense(event,${!!x.income},'${id}')">
 ${field(x.income ? tr("Description", "الوصف") : tr("What did you buy?", "ماذا اشتريت؟"), "purchase", x.what, "text", "autofocus required maxlength=100 dir=auto")}
 ${field(x.income ? tr("Source", "المصدر") : tr("Where?", "أين؟"), "place6", x.where, "text", "required maxlength=100 dir=auto")}
 <div class="row times6">${field(tr("Amount", "المبلغ"), "cost6", id ? (x.units / 10 ** decimals6(x.c)).toFixed(decimals6(x.c)) : "", "number", "step=any required min=0 inputmode=decimal")}${select(tr("Currency", "العملة"), "currency6", currencies6, x.c)}</div>
 <div class="row times6">${field(tr("Date", "التاريخ"), "date6", x.d, "date", "required")}${select(tr("Category", "الفئة"), "cat6", cats9(x), cats9(x)[x.cat])}</div>
 ${id?'':select(tr('Repeat','التكرار'),'repeat10',tr(['Once','Weekly','Monthly'],['مرة','أسبوعي','شهري']))}<small id=expenseHint role=status></small><div class=between>${id ? btn("Delete", "deleteExpense('" + id + "')", "plain danger") : "<span></span>"}<button class=primary>${x.income ? tr("Save income", "حفظ الدخل") : tr("Save expense", "حفظ المصروف")}</button></div></form>`,
  );
}
function saveExpense(e, income, id) {
  e.preventDefault();
  const c = $("currency6").value,
    amt = $("cost6").value,
    units = Math.round(Number(amt) * 10 ** decimals6(c));
  let x = {
    income,
    id: id || uid(),
    c,
    units,
    d: $("date6").value,
    what: $("purchase").value.trim(),
    where: $("place6").value.trim(),
    cat: $("cat6").selectedIndex,
  };
  if (
    !/^\d+(\.\d+)?$/.test(amt) ||
    !validExpense(x) ||
    Number(amt) !== units / 10 ** decimals6(c)
  )
    return ($("expenseHint").textContent = tr(
      "Check the fields. Use a positive amount with up to " +
        decimals6(c) +
        " decimals.",
      "تحقق من الحقول وأدخل مبلغاً موجباً بعدد منازل عشرية لا يتجاوز " +
        decimals6(c),
    ));
  if(!id&&$('repeat10').selectedIndex){
  if(db.series.length>=500||x.d<offset(day(),-366)||x.d>day())return $('expenseHint').textContent=tr('Use a start date within the past year through today.','حدد تاريخاً ضمن السنة الماضية حتى اليوم.')
  const freq=$('repeat10').selectedIndex===1?'week':'month'
  let n=1;while(repeatDate10(x.d,n,freq)<=day())n++
  if(n>1&&!confirm(tr('Post all due transactions including the first? Count · ','إضافة الحركات المستحقة وعددها ')+n))return
  db.series.push({base:{...x},next:1,freq})
  }
  if (id) db.expenses = db.expenses.map((t) => (t.id === id ? x : t));
  else db.expenses.unshift(x);
  db.currency = c;
  walletDate = x.d;postRecurring10();
  commit();
}
function deleteExpense(id) {
  if (confirm(tr("Delete this transaction?", "حذف هذه الحركة؟"))) {
    db.expenses = db.expenses.filter((x) => x.id !== id);
    commit();
  }
}
function expenseCSV() {
  const csvCell = (s) =>
    '"' +
    (/^[\s]*[=+@-]/.test(s) ? "'" : "") +
    String(s).replaceAll('"', '""') +
    '"';
  const lines = periodCosts().map((x) =>
    [
      x.d,
      x.what,
      x.where,
      cats9(x)[x.cat],
      x.income ? "Income" : "Expense",
      (x.units / 10 ** decimals6(x.c)).toFixed(decimals6(x.c)),
      x.c,
    ]
      .map(csvCell)
      .join(","),
  );
  deliver(
    "PocketDesk-Expenses-" + walletDate.slice(0, wholeMonth ? 7 : 10) + ".csv",
    "\ufeffDate,Description,Place or source,Category,Type,Amount,Currency\r\n" +
      lines.join("\r\n"),
    "text/csv;charset=utf-8",
  );
}
