// Personal dashboard. Stable widget keys are stored separately from displayed labels.
const colorSets = {
  iris: ["#6444cf", "#362373", "#7652cb"],
  pine: ["#08765e", "#103835", "#197565"],
  ocean: ["#2056b5", "#112b59", "#286cc3"],
  dusk: ["#ae4366", "#54224a", "#bb546c"],
};
const sceneNames = ["mountains", "coast", "city", "plain"];
const panelOrder = ["tasks", "note", "quote", "tools"];
const dailyLines = [
  ["A short note today saves a long search tomorrow.", "ملاحظة قصيرة اليوم توفّر عليك بحثاً طويلاً غداً."],
  ["Make the next step small enough to start now.", "اجعل خطوتك التالية بسيطة بما يكفي لتبدأ الآن."],
  [
    "Leave the next shift the note you would want to find.",
    "اترك للوردية التالية الملاحظة التي تتمنى أن تجدها.",
  ],
  ["Take a breath before you press Send.", "خذ نفساً قبل أن تضغط على زر الإرسال."],
  ["One clear question can save an afternoon of guessing.", "سؤال واضح قد يوفر ساعات من التخمين."],
  ["Write down what worked while you still remember why.", "دوّن ما نجح معك وأنت ما زلت تتذكّر السبب."],
  ["Finish one small thing before opening another tab.", "أنجز مهمة صغيرة قبل فتح علامة تبويب أخرى."],
  [
    "A useful checklist starts with the step you often forget.",
    "ابدأ قائمة التحقق بالخطوة التي تنساها عادةً.",
  ],
  [
    "Give tomorrow a head start. Choose its first task tonight.",
    "امنح الغد بداية أسهل باختيار مهمته الأولى الليلة.",
  ],
  ["A little patience can turn a problem into a lesson.", "بقليل من الصبر قد تتحوّل المشكلة إلى درس."],
  ["Before you count again, check the unit.", "قبل أن تعيد العد، راجع وحدة القياس."],
  ["Make time for tea. The spreadsheet can wait a minute.", "خذ استراحة شاي، يمكن للجدول أن ينتظر دقيقة."],
];
let lineIndex = Math.floor(Math.random() * dailyLines.length),
  custom = null;
function chooseLine() {
  lineIndex = (lineIndex + 1 + Math.floor(Math.random() * (dailyLines.length - 1))) % dailyLines.length;
  $("thought").textContent = dailyLines[lineIndex][+ar()];
}
function dashboardPrefs(obj) {
  const a = obj && typeof obj === "object" ? obj : {};
  const allowed = (k) =>
    typeof k === "string" && Object.hasOwn(pages, k) && !["settings", "home"].includes(k);
  return {
    palette: typeof a.palette === "string" && Object.hasOwn(colorSets, a.palette) ? a.palette : "iris",
    land: sceneNames.includes(a.land) ? a.land : "mountains",
    order:
      Array.isArray(a.order) &&
      a.order.length === 4 &&
      new Set(a.order).size === 4 &&
      a.order.every((x) => panelOrder.includes(x))
        ? a.order.slice()
        : panelOrder.slice(),
    hidden: Array.isArray(a.hidden) ? a.hidden.filter((k) => panelOrder.includes(k)) : [],
    fav: [
      ...new Set([...(Array.isArray(a.fav) ? a.fav.filter(allowed) : []), "labels", "meeting", "planner"]),
    ].slice(0, 3),
  };
}
function tint() {
  let pref = dashboardPrefs(db.dash),
    [ink, deep, light] = colorSets[pref.palette];
  document.body.dataset.palette = pref.palette;
  for (const [k, v] of Object.entries({ "--accent": ink, "--deep": deep, "--light": light }))
    document.body.style.setProperty(k, v);
}
function panorama(key) {
  if (key === "mountains") return scene();
  if (key === "plain") return "";
  let shape =
    key === "coast"
      ? `<path d="M15 99Q120 78 243 96T510 97V190H0Z" fill="#91d4dc" opacity=".7"/><path d="M230 125h105m-129 12h87m16 10h56M130 158h130" stroke="white" opacity=".6" stroke-width="3"/><path fill="#fff5d7" d="M342 122l40 -64v64zm46 -50v50h27Z"/><path d="M333 127h93l-18 15h-58Z" fill="#243056"/><path d="M0 120Q122 126 205 190H0ZM286 190Q370 145 510 162V190Z" fill="#172d48"/>`
      : Array.from({ length: 20 }, (_, i) => {
          let h = 40 + ((i * 73) % 106);
          return `<g transform="translate(${i * 26},${190 - h})"><rect width="26" height="${h}" fill="${["#1c2449", "#31335b", "#29224c"][i % 3]}"/>${Array.from({ length: Math.floor(h / 18) }, (_, j) => `<path d="M5 ${10 + j * 16}h5m6 0h4" stroke="#ffddb1" stroke-width="4" opacity="${(j + i) % 3 ? 0.7 : 0.15}"/>`).join("")}</g>`;
        }).join("");
  return `<svg class=scene viewBox="0 0 510 190" preserveAspectRatio="xMaxYMax slice"><defs><linearGradient id=haze><stop stop-color="var(--haze)"/><stop offset="1" stop-color="var(--haze)" stop-opacity="0"/></linearGradient></defs><circle cx="301" cy="69" r="59" fill="#ffdbb3" opacity=".16"/><circle cx="301" cy="69" r="40" fill="#ffdfaa"/>${shape}<rect width="174" height="190" fill="url(#haze)"/></svg>`;
}
function home() {
  const cfg = dashboardPrefs(db.dash),
    list = todayList(),
    done = list.filter((x) => x.done).length,
    n = sortedNotes()[0];
  const items = {
    tasks: `<section class=taskbox><div class=between><h2>Today’s tasks</h2>${btn("View all", "filter='Today';go('tasks')", "plain")}</div><small>${done} of ${list.length} completed</small>${overdue().length ? btn(overdue().length + " overdue", "filter='Overdue';go('tasks')", "plain danger") : ""}<div class=miniTrack><div style="width:${(done * 100) / (list.length || 1)}%"></div></div>${list.slice(0, 5).map(taskRow).join("") || empty("tasks", "Plan your first task", "Set a due time or repeat it every weekday.", addTask() + (!db.tasks.length ? "<div class=mt>" + btn("Try a sample workday", "demo()", "plain") + "</div>" : ""))}${btn("Open daily report", "reportDay=day();go('report')", "plain", "report")}</section>`,
    note: `<section><div class=between><h2>Quick note</h2>${icon("New note", "plus", "editNote()")}</div><div class=mt>${n ? noteCard(n, 0) : btn("Write a note or save a template", "editNote()", "", "notes")}</div></section>`,
    quote: `<section class=thought><div class=between><div class=eyebrow>${tr("A moment to pause", "لحظة تأمل")}</div>${icon(tr("Another quote", "عبارة أخرى"), "shuffle", "chooseLine()")}</div><p id=thought>${dailyLines[lineIndex][+ar()]}</p></section>`,
    tools: `<section class=tools><h2>Quick tools</h2>${["table", "stamp", "capture"].map((k) => `<button onclick="shortcut('${k}')"><span class="square">${ic(k)}</span>${pages[k]}${ic("next")}</button>`).join("")}</section>`,
  };
  const shown = cfg.order.filter((k) => !cfg.hidden.includes(k));
  return (
    pageHeading(
      tr("Hello, ", "مرحباً، ") + db.name,
      nice(day()),
      '<div class="row wrap">' +
        btn(tr("Customize", "تخصيص"), "customize()", "", "settings") +
        addTask() +
        "</div>",
    ) +
    `<header>${panorama(cfg.land)}<div class=hero><div class=eyebrow>My workday &nbsp; / &nbsp; ${db.start} – ${db.end}</div><h1 id=clock></h1><div class=bar><div id=progress></div></div><p id=percent></p><div id=otSlot></div></div></header>
 <div class=quickstrip>${cfg.fav.map((k, i) => `<button onclick="shortcut('${k}')"><span class="square ${["", "green", "amber"][i]}">${ic(k)}</span><span>${pages[k]}</span>${ic("next")}</button>`).join("")}</div>
 <div class="dashPanels ${shown.length === 1 ? "single" : ""}">${shown.map((k) => items[k]).join("")}</div>`
  );
}
function customize() {
  custom = dashboardPrefs(db.dash);
  pop(tr("Customize dashboard", "تخصيص اللوحة"), "<div id=design></div>");
  designForm();
}
function designForm() {
  const names = {
    tasks: tr("Tasks", "المهام"),
    note: tr("Quick note", "ملاحظة"),
    quote: tr("Daily quote", "عبارة اليوم"),
    tools: tr("Quick tools", "أدوات سريعة"),
  };
  const palettes = tr(["Iris", "Pine", "Ocean", "Rose"], ["بنفسجي", "صنوبر", "محيط", "وردي"]);
  const available = Object.keys(pages).filter((k) => !["home", "settings"].includes(k));
  $("design").innerHTML = `<div class="stack mt"><div class="row wrap">${Object.entries(colorSets)
    .map(
      ([k, c], i) =>
        `<button class="${k === custom.palette ? "picked" : ""}" onclick="custom.palette='${k}';designForm()"><span class=swatch style="background:${c[0]}"></span>${palettes[i]}</button>`,
    )
    .join("")}</div>
 <label>${tr("Banner scene", "خلفية اللوحة")}<select id=land onchange="custom.land=this.value">${sceneNames.map((x, i) => `<option value="${x}" ${x === custom.land ? "selected" : ""}>${tr(["Mountains", "Coast", "City lights", "Gradient"], ["جبال", "ساحل", "أضواء المدينة", "تدرج لوني"])[i]}</option>`).join("")}</select></label>
 <h3>${tr("Favorites", "المفضلة")}</h3><div class="row favs">${custom.fav.map((k, i) => `<select aria-label="Favorite ${i + 1}" onchange="setFavorite(${i},this.value)">${available.map((x) => `<option value="${x}" ${k === x ? "selected" : ""}>${pages[x]}</option>`).join("")}</select>`).join("")}</div>
 <h3>${tr("Show and reorder widgets", "إظهار العناصر وترتيبها")}</h3>
 ${custom.order.map((k, i) => `<div class=between><label><input type=checkbox ${custom.hidden.includes(k) ? "" : "checked"} onchange="custom.hidden=this.checked?custom.hidden.filter(x=>x!=='${k}'):[...custom.hidden,'${k}']"> ${names[k]}</label><div class=row>${i ? btn("↑", "movePanel(" + i + ",-1)") : ""}${i < 3 ? btn("↓", "movePanel(" + i + ",1)") : ""}</div></div>`).join("")}
 <div class=between>${btn(tr("Reset", "إعادة ضبط"), "custom=dashboardPrefs();designForm()", "plain")}${btn(tr("Apply layout", "تطبيق التصميم"), "db.dash=dashboardPrefs(custom);commit()", "primary", "check")}</div></div>`;
}
function setFavorite(i, k) {
  const old = custom.fav.indexOf(k);
  if (old >= 0) custom.fav[old] = custom.fav[i];
  custom.fav[i] = k;
  designForm();
}
function movePanel(i, delta) {
  custom.order.splice(i + delta, 0, custom.order.splice(i, 1)[0]);
  designForm();
}

// Daily recovery. Browser snapshots are kept outside the workspace record.
let historyBusy = false;
async function recoveryIO(op, id = "", data = "") {
  if (window.recoveryStore) {
    const r = await window.recoveryStore(bridgeKey, op, id, data);
    if (r === "error") throw Error();
    return op === "list" ? JSON.parse(r) : r;
  }
  const store = await new Promise((resolve, reject) => {
    let req = indexedDB.open("WorkMateRecovery05", 1);
    req.onupgradeneeded = () => req.result.createObjectStore("history");
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  try {
    return await new Promise((resolve, reject) => {
      const tx = store.transaction("history", "readwrite"),
        h = tx.objectStore("history");
      let value = "ok";
      if (op === "read") h.get(id).onsuccess = (e) => (value = e.target.result);
      if (op === "delete") h.delete(id);
      if (op === "save") h.put(data, id);
      if (op === "save" || op === "list")
        h.getAllKeys().onsuccess = (e) => {
          let keys = e.target.result.reverse();
          if (op === "save") keys.slice(14).forEach((k) => h.delete(k));
          else value = keys;
        };
      tx.oncomplete = () => resolve(value);
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    store.close();
  }
}
const savedAt = (k) => new Date(+k.split("-")[0]);
async function snapshot(kind = "manual") {
  if(locked10||kind==="daily"&&!validDays(db.days))return false;
  if (historyBusy) return false;
  historyBusy = true;
  try {
    if (kind === "daily") {
      if (db.autoSave === false || time(new Date()) < (db.saveTime || "15:45")) return;
      const list = await recoveryIO("list");
      if (list.some((k) => k.endsWith("-daily") && day(savedAt(k)) === day())) return;
    }
    await recoveryIO("save", Date.now() + "-" + kind, JSON.stringify(db));
    if (kind !== "restore") toast(tr("Recovery copy saved", "حُفظت نسخة الاسترداد"));
    if ($("recoveryList")) loadRecovery();
    return true;
  } catch {
    toast(
      tr("Backup unavailable. Export a file from Settings.", "تعذر الحفظ. صدّر نسخة من الإعدادات."),
      8000,
    );
    return false;
  } finally {
    historyBusy = false;
  }
}
setInterval(() => snapshot("daily"), 60000);
async function loadRecovery() {
  let target = $("recoveryList");
  if (!target) return;
  try {
    let entries = (await recoveryIO("list")).filter((k) => /^[0-9]{13}-(daily|manual|restore)$/.test(k));
    target.innerHTML =
      entries
        .map(
          (k) =>
            `<div class="between wrap task"><div class=grow><b>${savedAt(k).toLocaleString(locale())}</b><small>${k.endsWith("-daily") ? tr("Daily", "يومية") : k.endsWith("-manual") ? tr("Manual", "يدوية") : tr("Before restore", "قبل الاستعادة")}</small></div>${btn(tr("Restore", "استعادة"), "historyAction('" + k + "','restore')")}${icon("Download", "download", "historyAction('" + k + "','export')")}${icon("Delete", "x", "historyAction('" + k + "','delete')")}</div>`,
        )
        .join("") || tip(tr("No copies yet.", "لا توجد نسخ بعد."));
  } catch {
    target.textContent = tr("History unavailable", "السجل غير متاح");
  }
}
async function historyAction(k, action) {
  try {
    if (action === "delete") {
      if (confirm(tr("Delete this recovery copy?", "هل تريد حذف هذه النسخة؟"))) {
        await recoveryIO("delete", k);
        loadRecovery();
      }
      return;
    }
    const s = await recoveryIO("read", k);
    if (!s) throw Error();
    if (action === "export") return download("Backup", s);
    await restore(new Blob([s]));
  } catch {
    toast(tr("Could not read this backup.", "تعذّر فتح النسخة."));
  }
}
function recoveryPanel() {
  return `<section class="stack recovery"><div class="between wrap"><h2>${tr("Recovery history", "سجل الاسترداد")}</h2>${btn(tr("Back up now", "نسخ الآن"), "snapshot('manual')", "primary", "download")}</div>
 <div class="row wrap"><label><input type=checkbox id=automatic ${db.autoSave !== false ? "checked" : ""} onchange="db.autoSave=this.checked;persist();snapshot('daily')"> ${tr("Daily local backup", "نسخ محلي يومي")}</label><input type=time aria-label="Backup time" value="${esc(db.saveTime || "15:45")}" onchange="if(this.value){db.saveTime=this.value;persist();snapshot('daily')}"></div>
 <small>${tr("Runs while open, including in the tray, or next time you open the app after the scheduled time that day. The latest 14 copies include tasks, notes, expenses, pinned text and settings.", "تعمل النسخ أثناء تشغيل التطبيق أو عند فتحه بعد الموعد في اليوم نفسه. تشمل آخر ١٤ نسخة المهام والملاحظات والمصاريف والنصوص المثبتة والإعدادات.")}</small>
 <div id=recoveryList></div></section>
 <section class="stack recovery"><h2>${tr("Desktop notifications", "إشعارات سطح المكتب")}</h2>
 <label><input type=checkbox id=desktopAlerts ${db.alerts ? "checked" : ""} onchange="enableAlerts(this)"> ${tr("Remind me about due tasks and focus sessions", "تذكيري بالمهام وجلسات التركيز")}</label>
 <p class=muted>${tr("Keep Pocket Desk ITools running. Task names may appear on screen. System notification preferences apply.", "أبقِ التطبيق قيد التشغيل. قد تظهر أسماء المهام على الشاشة وفق إعدادات النظام.")}</p>
 ${btn(tr("Test notification", "اختبار الإشعار"), "notifyDesk('Pocket Desk ITools',tr('Reminders are ready','التذكيرات جاهزة'),true)")}</section>`;
}
async function enableAlerts(el) {
  if (el.checked && !window.desktopTool) {
    try {
      if (!window.Notification || (await Notification.requestPermission()) !== "granted") throw Error();
    } catch {
      el.checked = false;
      toast(tr("Use the Windows edition for desktop reminders.", "استخدم إصدار ويندوز للتذكيرات."));
    }
  }
  db.alerts = el.checked;
  persist();
}
async function notifyDesk(title, body, test = false) {if(locked10)return;
  if (!db.alerts && !test) return;
  try {
    if (window.desktopTool) {
      let result = await window.desktopTool(
        bridgeKey,
        "notify",
        title,
        body.replaceAll("\0", "").slice(0, 250),
      );
      if (result) throw Error();
    } else if (window.Notification && Notification.permission === "granted") {
      new Notification(title, { body });
    } else throw Error();
    if (test)
      toast(
        tr(
          "Notification requested. Check Windows notification settings if hidden.",
          "طُلب الإشعار. راجع إعدادات النظام إن لم يظهر.",
        ),
      );
  } catch {
    if (test)
      toast(
        tr("Enable notifications and check system permissions.", "فعّل الإشعارات وتحقق من أذونات النظام."),
      );
  }
}
// Reviewable meeting actions. Raw notes are never sent to a model.
let memo = "",
  actions5 = [];
function meeting() {
  return (
    pageHeading(
      tr("Meeting assistant", "مساعد الاجتماعات"),
      tr(
        "Turn notes into tasks. Review the proposed actions before adding them.",
        "حوّل الملاحظات إلى مهام وراجعها قبل إضافتها.",
      ),
      btn("Try sample", "sampleMeeting()"),
    ) +
    banner(
      "meeting",
      tr("Capture the next steps", "تسجيل الخطوات التالية"),
      tr(
        "Start a line with Action, TODO or مهمة. Use @name and YYYY-MM-DD to suggest an owner and date.",
        "ابدأ السطر بكلمة مهمة، وأضف @الاسم والتاريخ بالصيغة YYYY-MM-DD.",
      ),
    ) +
    `<div class="grid half mt"><section class=stack><h2>${tr("Meeting notes", "ملاحظات الاجتماع")}</h2><textarea rows=10 dir=auto id=memo placeholder="Action: Check toner @Sam" maxlength=20000 oninput="memo=this.value">${esc(memo)}</textarea><div class="row wrap">${btn(tr("Find actions", "استخراج المهام"), "parseActions()", "primary", "tasks")}${btn("Save note", "meetingNote()")}${btn("Clear", 'memo="";actions5=[];render()'.replace('memo=""', "memo=''"), "plain")}</div><small>${tr("Unmarked lines stay in your notes. Missing dates default to today.", "تبقى الأسطر الأخرى في الملاحظات. التاريخ الافتراضي هو اليوم.")}</small></section><section class=stack><div class=between><h2>${tr("Action items", "بنود المتابعة")}</h2>${btn(tr("Add row", "إضافة سطر"), "addAction()", "plain", "plus")}</div><div id=actionRows>${meetingRows()}</div><div class="row wrap">${btn(tr("Add selected tasks", "إضافة المهام المحددة"), "saveActions()", "primary", "check")}${btn("Copy", "copyActions()")}</div></section></div>`
  );
}
function meetingNote() {
  if (!memo.trim()) return toast(tr("Enter meeting notes first.", "أدخل ملاحظات الاجتماع."));
  editNote();
  $("title").value = tr("Meeting", "اجتماع") + " · " + day();
  $("bodyText").value = memo;
}
function sampleMeeting() {
  memo = tr(
    "Warehouse • Shift handover\nStock count agreed.\nAction: Verify the toner order @Nour " +
      offset(day(), 1) +
      "\nTODO: Send delivery receipts @Sam today\n- [ ] Check printer WH-02 tomorrow",
    "تسليم وردية المستودع\nتمت مطابقة المخزون\nمهمة: تأكيد طلب الحبر @نور " +
      offset(day(), 1) +
      "\nمهمة: إرسال إشعار التسليم @سامي اليوم\n- [ ] فحص الطابعة غداً",
  );
  $("memo").value = memo;
  parseActions();
}
function parseActions() {
  actions5 = [];
  for (let raw of memo.split("\n")) {
    const line = raw.trim().replace(/^[-•*]\s*/, "");
    let m = line.match(
      /^(?:\[\s*\]|(?:action(?: item)?|to-?do|follow[- ]?up|مهمة|إجراء|متابعة)(?=\s|:|：|-))\s*[:：-]?\s*(.+)$/i,
    );
    if (!m) continue;
    let text = m[1],
      who = text.match(/(?:^|\s)@([\p{L}\p{M}\d._-]+)/u),
      dt = text.match(/\d{4}-\d{2}-\d{2}/)?.[0];
    let due = dt && day(date(dt)) === dt ? dt : /(tomorrow|غدًا|غدا)/i.test(text) ? offset(day(), 1) : day();
    let title = text
      .replace(who?.[0] || "", " ")
      .replace(dt === due ? dt : "", " ")
      .replace(/(?:\btoday\b|\btomorrow\b|غدًا|غداً?|اليوم)\s*$/i, "")
      .replace(/\s+/g, " ")
      .trim();
    if (title) actions5.push({ title, owner: who?.[1] || "", due, on: true });
  }
  $("actionRows").innerHTML = meetingRows();
}
function addAction() {
  actions5.push({ title: "", owner: "", due: day(), on: true });
  $("actionRows").innerHTML = meetingRows();
}
function meetingRows() {
  return (
    actions5
      .map(
        (x, i) =>
          `<div class="actionRow stack"><div class=row><input type=checkbox aria-label="Select action" ${x.on ? "checked" : ""} onchange="actions5[${i}].on=this.checked"><input class=grow dir=auto aria-label="Task" value="${esc(x.title)}" oninput="actions5[${i}].title=this.value"></div><div class=row><input class=grow placeholder="${tr("Owner", "المسؤول")}" dir=auto value="${esc(x.owner)}" oninput="actions5[${i}].owner=this.value"><input type=date aria-label="Date" value="${esc(x.due)}" onchange="actions5[${i}].due=this.value"></div></div>`,
      )
      .join("") ||
    tip(tr("No actions yet. Try a marked line or add a row.", "لا توجد بنود. أضف سطراً أو حدّد مهمة."))
  );
}
function actionTitle(x) {
  return x.title.trim() + (x.owner.trim() ? " · " + x.owner.trim() : "");
}
function copyActions() {
  copy(
    actions5
      .filter((x) => x.on)
      .map((x) => x.due + " — " + actionTitle(x))
      .join("\n"),
  );
}
function saveActions() {
  const selected = actions5.filter((x) => x.on);
  if (!selected.length || selected.some((x) => !x.title.trim() || !x.due || actionTitle(x).length > 150))
    return toast(
      tr(
        "Select a task with a date and a title up to 150 characters.",
        "حدّد مهمة بتاريخ وعنوان لا يتجاوز ١٥٠ حرفاً.",
      ),
    );
  let count = 0;
  for (let x of selected) {
    const title = actionTitle(x);
    if (db.tasks.some((t) => t.title === title && t.date === x.due)) continue;
    db.tasks.push({
      id: uid(),
      title,
      date: x.due,
      priority: "Normal",
      time: "",
      repeat: "Once",
      done: [],
      completed: {},
    });
    count++;
  }
  persist();
  toast(tr(count + " tasks added. Exact duplicates skipped.", "أضيفت " + count + " مهام دون تكرار."));
  filter = "All tasks";
  go("tasks");
}
// Generate printable inventory labels. Each line is encoded exactly after trimming.
let labelData = "WH-PR-002",
  symbol = 0;
function labels() {
  return (
    pageHeading(
      tr("QR & barcode labels", "رموز الاستجابة والباركود"),
      tr("Create equipment labels or print a whole batch on A4.", "صمّم ملصقات للمعدات واطبعها على ورق A4."),
      btn("Try sample", "labelSample()"),
    ) +
    tabs(["QR Code", "Code 128"], symbol, "changeSymbol") +
    `<div class="grid half"><section class=stack><label>${tr("One code or URL per line", "رمز أو رابط لكل سطر")}<textarea dir=auto id=labelData rows=8 maxlength=20000 oninput="labelData=this.value;previewLabel()">${esc(labelData)}</textarea></label>
 <small>${symbol ? tr("Use 1–32 printable ASCII characters per label.", "استخدم ١ إلى ٣٢ حرفاً لاتينياً أو رقماً لكل ملصق.") : tr("Text, Arabic or URLs. Up to 300 UTF-8 bytes per code.", "نصوص أو روابط حتى ٣٠٠ بايت لكل رمز.")}</small>
 <div class="row wrap">${btn(tr("Save first PNG", "حفظ أول صورة"), "labelPNG()", "", "download")}${btn(tr("A4 label sheet", "ورقة ملصقات A4"), "labelPDF()", "primary", "download")}</div><small id=labelStatus role=status></small></section>
 <section class=stack><h2>Preview</h2><div id=labelPreview class=labelPreview></div><p class=muted>${tr("Check a printed label with your scanner before printing the batch.", "اختبر ملصقاً مطبوعاً قبل طباعة المجموعة كاملة.")}</p></section></div>`
  );
}
function labelSample() {
  labelData = Array.from({ length: 12 }, (_, i) => "SP-" + String(412 + i).padStart(4, "0")).join("\n");
  $("labelData").value = labelData;
  previewLabel();
}
function changeSymbol(i) {
  symbol = i;
  render();
}
function labelLines() {
  let a = labelData
    .split(/\r?\n/)
    .map((x) => x.trim())
    .filter(Boolean);
  if (!a.length || a.length > 100) throw Error(tr("Use 1–100 labels.", "أدخل من ١ إلى ١٠٠ ملصق."));
  for (let [i, s] of a.entries())
    if (symbol ? !/^[\x20-\x7e]{1,32}$/.test(s) : new TextEncoder().encode(s).length > 300)
      throw Error(tr("Check label ", "راجع الملصق ") + (i + 1));
  return a;
}
function makeLabel(s) {
  let c = document.createElement("canvas");
  if (symbol)
    JsBarcode(c, s, {
      format: "CODE128",
      width: 4,
      height: 226,
      margin: 52,
      fontSize: 45,
      textMargin: 12,
      background: "#ffffff",
      lineColor: "#101322",
    });
  else {
    qrcode.stringToBytes = qrcode.stringToBytesFuncs["UTF-8"];
    let qr = qrcode(0, "M");
    qr.addData(s, "Byte");
    qr.make();
    let n = qr.getModuleCount(),
      unit = Math.ceil(600 / (n + 8));
    c.width = (n + 8) * unit;
    c.height = c.width + 64;
    let ctx = c.getContext("2d");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = "#101322";
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++)
        if (qr.isDark(y, x)) ctx.fillRect((x + 4) * unit, (y + 4) * unit, unit, unit);
    ctx.font = "bold 40px Arial";
    ctx.textAlign = "center";
    ctx.fillText(s.length > 42 ? s.slice(0, 40) + "…" : s, c.width / 2, c.height - 24, c.width - 40);
  }
  return c;
}
function previewLabel() {
  let el = $("labelPreview");
  el.replaceChildren();
  try {
    const lines = labelLines();
    el.append(makeLabel(lines[0]));
    $("labelStatus").textContent = tr("Previewing 1 of ", "معاينة ١ من ") + lines.length;
  } catch (e) {
    $("labelStatus").textContent = e.message;
  }
}
function labelPNG() {
  const c = $("labelPreview").querySelector("canvas");
  if (c) c.toBlob((b) => deliver("PocketDesk-Label.png", b, "image/png"));
}
async function labelPDF() {
  try {
    const list = labelLines(),
      doc = await PDFLib.PDFDocument.create(),
      cols = symbol ? 2 : 3,
      rows = symbol ? 7 : 4,
      w = 540 / cols,
      h = 780 / rows;
    let pg;
    for (let i = 0; i < list.length; i++) {
      let j = i % (cols * rows);
      if (!j) pg = doc.addPage([595, 842]);
      const c = makeLabel(list[i]),
        png = await doc.embedPng(c.toDataURL()),
        scale = Math.min((w - 12) / c.width, (h - 12) / c.height);
      let x = 27 + (j % cols) * w,
        y = 810 - (Math.floor(j / cols) + 1) * h;
      pg.drawRectangle({
        x,
        y,
        width: w,
        height: h,
        borderWidth: 0.45,
        borderColor: PDFLib.rgb(0.82, 0.82, 0.85),
      });
      pg.drawImage(png, {
        x: x + (w - c.width * scale) / 2,
        y: y + (h - c.height * scale) / 2,
        width: c.width * scale,
        height: c.height * scale,
      });
    }
    deliver("PocketDesk-Labels.pdf", await doc.save(), "application/pdf");
  } catch (e) {
    toast(e.message);
  }
}

let signed5 = false;
function stampPage() {
  return (
    pageHeading(
      tr("PDF editor", "تحرير PDF"),
      tr("Add finishing touches to a copy of your document.", "أضف اللمسات الأخيرة إلى نسخة من الملف."),
      btn("PDF toolbox", "go('docs')"),
    ) +
    `<div class="grid half"><section class=stack>
 <label>PDF<input type=file id=sourcePDF accept=".pdf,application/pdf"></label>
 <label>${tr("Watermark", "علامة مائية")}<input id=water dir=auto maxlength=80 placeholder="${tr("Optional, e.g. DRAFT", "اختياري، مثل مسودة")}"></label>
 <label><input type=checkbox id=numbered checked> ${tr("Number pages in the footer", "ترقيم الصفحات في الأسفل")}</label>
 <label>${tr("Pages to edit", "الصفحات المطلوبة")}<input id=ranges placeholder="${tr("All pages or e.g. 1-3, 5", "كل الصفحات أو 1-3, 5")}"></label>
 <div>${btn(tr("Save PDF copy", "حفظ نسخة PDF"), "saveStamp()", "primary", "download")}</div><small role=status id=stampMsg></small></section>
 <section class=stack><div class=between><h2>${tr("Draw a signature", "ارسم توقيعك")}</h2>${btn("Clear", "initSignature()")}</div>
 <canvas id=signpad width=900 height=300></canvas>
 <small>${tr("Optional visual mark only. Review the output for overlaps before sharing.", "علامة مرئية اختيارية فقط. راجع موضعها قبل المشاركة.")}</small>
 <label>${tr("Place signature on", "موضع التوقيع")}<select id=signWhere><option>${tr("Last selected page", "آخر صفحة محددة")}</option><option>${tr("Every selected page", "كل الصفحات المحددة")}</option></select></label>
 <select aria-label="Position" id=signSide><option>${tr("Bottom right", "أسفل اليمين")}</option><option>${tr("Bottom left", "أسفل اليسار")}</option></select></section></div>`
  );
}
function initSignature() {
  const c = $("signpad"),
    ctx = c.getContext("2d");
  signed5 = false;
  ctx.clearRect(0, 0, c.width, c.height);
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.strokeStyle = "#183875";
  const xy = (e) => {
    let r = c.getBoundingClientRect();
    return [((e.clientX - r.left) * c.width) / r.width, ((e.clientY - r.top) * c.height) / r.height];
  };
  c.onpointerdown = (e) => {
    c.setPointerCapture(e.pointerId);
    ctx.beginPath();
    ctx.moveTo(...xy(e));
  };
  c.onpointermove = (e) => {
    if (c.hasPointerCapture(e.pointerId)) {
      ctx.lineTo(...xy(e));
      ctx.stroke();
      signed5 = true;
    }
  };
}
async function saveStamp() {
  const f = $("sourcePDF").files[0],
    msg = $("stampMsg"),
    word = $("water").value.trim(),
    nums = $("numbered").checked,
    range = $("ranges").value,
    all = $("signWhere").selectedIndex,
    left = $("signSide").selectedIndex,
    ink = signed5 ? $("signpad").toDataURL() : null;
  if (!f || !(ink || word || nums))
    return (msg.textContent = tr(
      "Choose a PDF and at least one edit.",
      "اختر ملفاً وتعديلاً واحداً على الأقل.",
    ));
  try {
    msg.textContent = tr("Preparing copy…", "جارٍ الإعداد…");
    const d = await PDFLib.PDFDocument.load(await f.arrayBuffer()),
      n = d.getPageCount(),
      ids = pagesFor(range, n);
    const sig = ink ? await d.embedPng(ink) : null;
    let mark;
    if (word) {
      let c = document.createElement("canvas");
      c.width = 1800;
      c.height = 300;
      let ctx = c.getContext("2d");
      ctx.font = "bold 210px Arial";
      ctx.fillStyle = "#433683";
      ctx.textAlign = "center";
      ctx.fillText(word, 900, 217, 1740);
      mark = await d.embedPng(c.toDataURL());
    }
    const lastPage = ids.reduce((a, b) => Math.max(a, b), -1);
    for (let i of ids) {
      let pg = d.getPage(i),
        { width: W, height: H, x, y } = pg.getCropBox(),
        r = ((pg.getRotation().angle % 360) + 360) % 360,
        w = r % 180 ? H : W,
        h = r % 180 ? W : H;
      let mat = {
        0: [1, 0, 0, 1, x, y],
        90: [0, 1, -1, 0, x + W, y],
        180: [-1, 0, 0, -1, x + W, y + H],
        270: [0, -1, 1, 0, x, y + H],
      }[r];
      pg.pushOperators(PDFLib.pushGraphicsState(), PDFLib.concatTransformationMatrix(...mat));
      if (mark) {
        let a = Math.min(0.78 * w, h);
        pg.drawImage(mark, {
          x: w / 2 - a * 0.39,
          y: h / 2 - a * 0.32,
          width: a,
          height: a / 6,
          opacity: 0.2,
          rotate: PDFLib.degrees(30),
        });
      }
      if (nums) pg.drawText(i + 1 + " / " + n, { size: Math.min(11, w / 20), x: w * 0.47, y: h * 0.025 });
      if (sig && (all || i === lastPage)) {
        let a = Math.min(w * 0.32, h * 0.55, 180);
        pg.drawImage(sig, { x: left ? w * 0.06 : w * 0.94 - a, y: h * 0.07, width: a, height: a / 3 });
      }
      pg.pushOperators(PDFLib.popGraphicsState());
    }
    await deliver("PocketDesk-Edited.pdf", await d.save(), "application/pdf");
    msg.textContent = "";
  } catch (e) {
    msg.textContent = tr(
      "Check the page range and use a readable, unlocked PDF.",
      "تحقق من الصفحات ومن أن الملف غير مقفل.",
    );
  }
}
