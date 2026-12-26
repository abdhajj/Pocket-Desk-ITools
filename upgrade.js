// All financial suggestions are reviewed before saving. Dates use local calendar days.
function weekly10(start, rows, total, late) {
  const prior = offset(start, -7),
    now = day(),
    stop = now >= start && now <= rows[6][0] ? now : rows[6][0];
  const previous = db.tasks.reduce(
    (n, t) =>
      n +
      Object.values(t.completed).filter(
        (x) => x >= prior && x <= offset(stop, -7),
      ).length,
    0,
  );
  const peak = rows.reduce((a, b) => (b[3] > a[3] ? b : a));
  const due = rows.filter((r) => r[0] <= stop).reduce((a, r) => a + r[1], 0);
  const shift = total - previous;
  const tip10 = late
    ? tr(
        "Start with the overdue tasks. Review deadlines before adding more work.",
        "ابدأ بالمهام المتأخرة وراجع المواعيد.",
      )
    : total
      ? tr(
          "Protect a focus block on your most productive day.",
          "خصص وقتاً للتركيز في يومك الأكثر إنتاجية.",
        )
      : tr(
          "Check off tasks as you finish them to build your weekly history.",
          "حدّد المهام المكتملة لبناء سجل أسبوعي.",
        );
  return `<section class="insight10 mt"><div class=eyebrow>${tr("Weekly insights", "ملخص الأسبوع")}</div><h2>${total} ${tr("completed", "مكتملة")} · ${shift > 0 ? "+" : ""}${shift} ${tr("vs. the same days last week", "مقارنة بنفس الأيام من الأسبوع الماضي")}</h2><p>${peak[3] ? tr("Top day", "أفضل يوم") + " · " + localDay(peak[0]) + " (" + peak[3] + ") · " : ""}${due} ${tr("scheduled through", "مهام مجدولة حتى")} ${stop}</p><p>${tip10}</p><div class="row wrap">${late ? btn(tr("Review overdue", "مراجعة المتأخر"), "filter='Overdue';go('tasks')") : ""}${btn(tr("Copy summary", "نسخ الملخص"), "copy(this.closest('section').innerText.split('\\n').slice(0,4).join('\\n'))")}</div></section>`;
}
function receiptFields(raw) {
  const lines = raw
    .replace(/[٠-٩]/g, (n) => "٠١٢٣٤٥٦٧٨٩".indexOf(n))
    .replaceAll("٬", ",")
    .replaceAll("٫", ".")
    .split(/\n/)
    .map((t) => t.trim())
    .filter(Boolean);
  const line =
    [...lines]
      .reverse()
      .find(
        (t) =>
          /(?:\btotal\b|amount due|balance due|المجموع|الإجمالي|الاجمالي|المبلغ)/i.test(
            t,
          ) &&
          !/sub\s*total|tax|vat|ضريبة|فرعي/i.test(t) &&
          /\d/.test(t),
      ) || "";
  const curr =
    line
      .match(
        /\b(USD|LBP|EUR|GBP|AED|SAR|QAR|CAD|AUD|EGP|INR|TRY|JPY|CHF|JOD|KWD)\b/i,
      )?.[1]
      .toUpperCase() ||
    (/ل\.ل|L\.L/.test(line)
      ? "LBP"
      : line.includes("$")
        ? "USD"
        : line.includes("€")
          ? "EUR"
          : db.currency);
  const parts = line.match(/\d+(?:[.,]\d+)*/g) || [];
  let v = parts.length === 1 ? parts[0] : "";
  if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(v) && decimals6(curr) !== 3)
    v = v.replaceAll(",", "");
  else if (/^\d+,\d{1,2}$/.test(v)) v = v.replace(",", ".");
  if (!/^\d+(\.\d+)?$/.test(v) || !Number(v)) v = "";
  const digits = lines
    .join(" ")
    .match(
      /\b(\d{4})[-/](\d\d?)[-/](\d\d?)\b|\b(\d\d?)[-/](\d\d?)[-/](\d{4})\b/,
    );
  let d = digits
    ? (digits[1] || digits[6]) +
      "-" +
      pad(+(digits[2] || digits[5])) +
      "-" +
      pad(+(digits[3] || digits[4]))
    : "";
  if (!d || day(date(d)) !== d) d = day();
  return {
    where: (
      lines.find(
        (t) =>
          /[a-zA-Z\u0621-\u064a]/.test(t) &&
          !/(receipt|invoice|total|فاتورة|المجموع)/i.test(t),
      ) || ""
    ).slice(0, 100),
    amount: v,
    c: curr,
    date: d,
    line,
  };
}
let receiptMode = false;
function scanReceipt10() {
  receiptMode = true;
  go("capture");
}
function reviewReceipt10() {
  if ($("ocrResult")) ocrText = $("ocrResult").value;
  if (!ocrText.trim())
    return ocrInfo(tr("Read a receipt first.", "اقرأ الإيصال أولاً."));
  const x = receiptFields(ocrText);
  editExpense();
  $("purchase").value = tr("Receipt", "إيصال");
  $("place6").value = x.where;
  $("currency6").value = x.c;
  $("cost6").value = x.amount;
  $("date6").value = x.date;
  $("cat6").selectedIndex = 7;
  $("expenseHint").textContent =
    tr(
      "Check the merchant, total, currency and date. Missing dates default to today. ",
      "راجع المتجر والمجموع والعملة والتاريخ. التاريخ الافتراضي اليوم. ",
    ) + x.line;
  receiptMode = false;
}
function repeatDate10(first, count, frequency) {
  if (frequency === "week") return offset(first, count * 7);
  const d = date(first),
    n = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth() + count);
  d.setDate(
    Math.min(n, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()),
  );
  return day(d);
}
function postRecurring10() {
  let changed = false;
  for (const s of db.series || []) {
    for (; s.next < 1200; s.next++) {
      const d = repeatDate10(s.base.d, s.next, s.freq);
      if (d > day()) break;
      const id = "auto" + s.base.id + "d" + d.replaceAll("-", "");
      if (!db.expenses.some((x) => x.id === id))
        db.expenses.unshift({ ...s.base, d, id });
      changed = true;
    }
  }
  if (changed) persist();
  return changed;
}
function seriesPanel10() {
  const items = db.series || [];
  pop(
    tr("Recurring payments", "الحركات المتكررة"),
    '<div class="stack mt"><p>' +
      tr(
        "Choose Repeat when adding income or an expense. Editing a posted entry changes that entry only. Stop a schedule and add a new entry to change future payments.",
        "اختر التكرار عند الإضافة. تعديل الحركة يغيّرها وحدها. أوقف الجدول وأضف حركة جديدة لتغيير المستقبل.",
      ) +
      "</p>" +
      items
        .map(
          (s, i) =>
            `<div class="between wrap"><div class=grow><b>${esc(s.base.what)}</b> · ${money6(s.base.units, s.base.c)}<small style="display:block">${s.freq === "week" ? tr("Weekly", "أسبوعي") : tr("Monthly", "شهري")} · ${tr("Next", "التالي")} ${repeatDate10(s.base.d, s.next, s.freq)}</small></div>${btn(tr("Stop", "إيقاف"), "stopSeries10(" + i + ")", "danger")}</div>`,
        )
        .join("") +
      "</div>",
  );
}
function stopSeries10(i) {
  if (
    confirm(
      tr(
        "Stop future entries? Posted transactions will stay.",
        "إيقاف التكرار مع إبقاء الحركات السابقة؟",
      ),
    )
  ) {
    db.series.splice(i, 1);
    commit();
  }
}

// Device preferences are intentionally separate from portable workspace files.
let device10 = {},
  locked10 = false,
  folder10 = "",
  folderHandle10 = null,
  cloudMessage10 = "",
  lastUse10 = Date.now(),
  running10 = false;
const now10 = () => new Date().toLocaleString(locale());
const strings10 = (s) => new TextEncoder().encode(s);
const hex10 = (a) =>
  Array.from(new Uint8Array(a), (b) => b.toString(16).padStart(2, "0")).join(
    "",
  );
const random10 = () => hex10(crypto.getRandomValues(new Uint8Array(12)));
let queue10 = Promise.resolve();
function config10() {
  const body = JSON.stringify(device10);
  const save = async () => {
    if (window.localConfig) {
      if (!(await window.localConfig(bridgeKey, body))) throw Error();
    } else localStorage.setItem("PocketDevice10", body);
  };
  queue10 = queue10.catch(() => {}).then(save);
  return queue10;
}
async function pin10(s, salt) {
  const key = await crypto.subtle.importKey(
    "raw",
    strings10(s),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  return hex10(
    await crypto.subtle.deriveBits(
      {
        name: "PBKDF2",
        hash: "SHA-256",
        salt: strings10(salt),
        iterations: 600000,
      },
      key,
      256,
    ),
  );
}
function setPin10() {
  pop(
    tr("App lock", "قفل التطبيق"),
    `<form class="stack mt" onsubmit="savePin10(event)"><p>${tr("Screen privacy on this device only. Workspace files, backups and separate sticky windows are not encrypted or hidden. Keep your PIN safe.", "خصوصية الشاشة على هذا الجهاز فقط. الملفات والنسخ والنوافذ المنفصلة غير محمية بالقفل. احتفظ بالرمز.")}</p>
 ${device10.pin ? field(tr("Current PIN", "الرمز الحالي"), "oldPin", "", "password", "inputmode=numeric required") : ""}
 ${field(tr("New PIN · 6–12 digits", "رمز جديد · ٦ إلى ١٢ رقماً"), "newPin", "", "password", 'inputmode=numeric pattern="[0-9]{6,12}" autocomplete=new-password')}
 ${field(tr("Repeat PIN", "تأكيد الرمز"), "repeatPin", "", "password", "inputmode=numeric autocomplete=new-password")}
 ${device10.pin ? "<small>" + tr("Leave both new PIN fields empty to disable.", "اترك الحقلين فارغين لإلغاء القفل.") + "</small>" : ""}
 <small id=pinHint role=status></small><button class=primary>${tr("Save", "حفظ")}</button></form>`,
  );
}
async function savePin10(e) {
  e.preventDefault();
  const v = $("newPin").value,
    old = device10.pin;
  try {
    if (
      $("repeatPin").value !== v ||
      (!old && !v) ||
      (old && (await pin10($("oldPin").value, old.salt)) !== old.hash)
    )
      return ($("pinHint").textContent = tr(
        "Check both PINs.",
        "تحقق من الرموز.",
      ));
    const salt = random10();
    device10.pin = v ? { salt, hash: await pin10(v, salt) } : null;
    await config10();
    $("modal").close();
    render();
  } catch {
    device10.pin = old;
    toast(tr("PIN unavailable here.", "تعذر حفظ الرمز."));
  }
}
function lock10() {
  if (!device10.pin || locked10) return;
  locked10 = true;
  watching = false;
  recent = [];
  const curtain = $("curtain10");
  curtain.innerHTML = `<form class=stack onsubmit="unlock10(event)"><div class=eyebrow>Pocket Desk ITools</div><h1>${tr("Workspace locked", "المساحة مقفلة")}</h1><input autofocus type=password required inputmode=numeric maxlength=12 id=code10 placeholder="PIN"><button class=primary>${tr("Unlock", "فتح")}</button><small id=lockMsg></small></form>`;
  curtain.oncancel = (e) => e.preventDefault();
  curtain.showModal();
  document.body.classList.add("locked10");
}
async function unlock10(e) {
  e.preventDefault();
  const button = e.target.querySelector("button");
  button.disabled = true;
  const pin = device10.pin;
  if ((await pin10($("code10").value, pin.salt)) === pin.hash) {
    locked10 = false;
    lastUse10 = Date.now();
    $("curtain10").close();
    $("curtain10").innerHTML = "";
    document.body.classList.remove("locked10");
    if (!validDays(db.days)) onboarding();
    else tick10();
  } else {
    $("code10").value = "";
    $("lockMsg").textContent = tr(
      "Incorrect PIN. Try again shortly.",
      "الرمز غير صحيح.",
    );
    setTimeout(() => {
      button.disabled = false;
      $("code10")?.focus();
    }, 2500);
  }
}
for (const k of ["pointerdown", "keydown", "input", "wheel"])
  addEventListener(
    k,
    () => {
      lastUse10 = Date.now();
    },
    { passive: true },
  );
document.addEventListener(
  "keydown",
  (e) => {
    if (locked10) e.stopImmediatePropagation();
  },
  true,
);
setInterval(() => {
  if (Date.now() - lastUse10 > 300000) lock10();
}, 5000);
document.addEventListener("visibilitychange", () => {
  if (document.hidden && window.PocketFiles) lock10();
});

function showDrive10() {
  const connected = !!folder10,
    choose =
      window.PocketFiles || (!window.bridgeKey && window.showDirectoryPicker);
  return `<section class="stack vault10"><div class="between wrap"><div class=row><span class="square green">${ic("cloud")}</span><h2>${tr("OneDrive & backups", "OneDrive والنسخ الاحتياطي")}</h2></div>${choose ? btn(tr("Choose folder", "اختر مجلداً"), "chooseFolder10()") : ""}</div>
 <p class=muted>${connected ? tr("Destination", "المجلد") + " · " + esc(folder10) : window.bridgeKey ? tr("No OneDrive folder detected. Connect the OneDrive client and restart, or export a file.", "لم يتم العثور على OneDrive. اربطه وأعد التشغيل أو صدّر ملفاً.") : tr("Choose a dedicated synced folder if supported, or export a backup and save it to OneDrive.", "اختر مجلد مزامنة مخصصاً إن أمكن أو صدّر النسخة إلى OneDrive.")}</p>
 <p>${tr("Full copies contain unencrypted notes, finances, settings and pinned text. Only use a trusted private folder. The folder provider handles uploads.", "النسخ الكاملة غير مشفرة وتشمل الملاحظات والمالية والإعدادات والنصوص المثبتة. استخدم مجلداً خاصاً موثوقاً. مزوّد المجلد يتولّى الرفع.")}</p>
 <div class="row wrap">${btn(connected ? (window.bridgeKey ? tr("Back up to OneDrive", "نسخ إلى OneDrive") : tr("Back up to folder", "نسخ إلى المجلد")) : tr("Export for OneDrive", "تصدير إلى OneDrive"), "backup10(false)", "primary", "download")}${connected ? btn(tr("Backup history", "سجل النسخ"), "backups10()") : ""}</div>
 ${
   connected
     ? `<label><input type=checkbox ${device10.daily ? "checked" : ""} onchange="toggle10(this,'daily')"> ${tr("Daily full backup after", "نسخة كاملة يومية بعد")} ${esc(db.saveTime || "15:45")}</label>
 <div class="between wrap"><label><input type=checkbox ${device10.sync ? "checked" : ""} onchange="toggle10(this,'sync')"> ${tr("Auto-sync records every minute", "مزامنة السجلات كل دقيقة")}</label>${btn(tr("Sync now", "مزامنة الآن"), "runSync10(true)")}</div>
 <small>${tr("While open and unlocked. Sync shares tasks, notes and wallet entries, including deletions. Conflicts need review. Dated backups stay until you remove them.", "أثناء التشغيل وفتح القفل. المزامنة تشمل المهام والملاحظات والمحفظة والحذف. راجع التعارضات. النسخ تبقى حتى حذفها.")}</small>`
     : ""
 }
 <div class=feedback7 id=driveMsg10 role=status>${esc(cloudMessage10 || tr("Ready for a manual backup.", "جاهز للنسخ اليدوي."))}</div>
 <small>${tr("Last folder copy", "آخر نسخة بالمجلد")} · ${esc(device10.copied || "—")}　${tr("Last sync", "آخر مزامنة")} · ${esc(device10.synced || "—")}</small>
 ${conflicts10.length ? btn(tr("Review conflicts", "مراجعة التعارضات") + " (" + conflicts10.length + ")", "review10()", "primary") : ""}
 </section>
 <section class="between wrap vault10"><div><h2>${tr("App lock", "قفل التطبيق")}</h2><small>${device10.pin ? tr("On · startup and 5 minutes idle", "مفعّل · عند التشغيل وبعد ٥ دقائق خمول") : tr("Off · screen privacy only", "غير مفعّل · خصوصية الشاشة فقط")}</small></div><div class="row wrap">${btn(device10.pin ? tr("Manage PIN", "إدارة الرمز") : tr("Set PIN", "إعداد الرمز"), "setPin10()")}${device10.pin ? btn(tr("Lock now", "قفل الآن"), "lock10()", "primary") : ""}</div></section>`;
}
function refresh10(message) {
  if (message) cloudMessage10 = message;
  if ($("vaultMount")) $("vaultMount").innerHTML = showDrive10();
}
const fileMatch10 =
  /^(Backup-[0-9]{13}-[a-z0-9]{8,48}|Sync-[a-z0-9]{8,48})\.json$/;
async function drive10(op, file = "", body = "") {
  if (file && !fileMatch10.test(file)) throw Error();
  if (window.driveStore || window.PocketFiles) {
    let r = window.driveStore
      ? await window.driveStore(bridgeKey, op, file, body)
      : await androidDrive10(op, file, body);
    if (r === "error" || !r) throw Error();
    return op === "list"
      ? JSON.parse(r)
          .filter((x) => fileMatch10.test(x))
          .sort()
          .reverse()
      : r;
  }
  if (!folderHandle10) throw Error();
  if (op === "list") {
    let list = [];
    for await (const k of folderHandle10.keys())
      if (fileMatch10.test(k)) list.push(k);
    return list.sort().reverse();
  }
  const h = await folderHandle10.getFileHandle(file, {
    create: op === "write",
  });
  if (op === "read") return (await h.getFile()).text();
  const w = await h.createWritable();
  await w.write(body);
  await w.close();
  return "ok";
}
let androidJobs10 = new Map();
function androidDrive10(op, file, body) {
  return new Promise((ok, fail) => {
    const id = random10();
    const timer = setTimeout(() => {
      androidJobs10.delete(id);
      fail(Error());
    }, 60000);
    androidJobs10.set(id, (value) => {
      clearTimeout(timer);
      androidJobs10.delete(id);
      ok(value);
    });
    PocketFiles.folder(id, op, file, body, folder10);
  });
}
// Reuse the sync identity only after checking the selected directory handle.
function webFolder10(next) {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("PocketDeskFolder", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("vault");
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const database = request.result;
      const tx = database.transaction("vault", "readwrite"),
        table = tx.objectStore("vault");
      const old = table.get("current");
      tx.oncomplete = () => {
        database.close();
        resolve(old.result);
      };
      tx.onabort = () => {
        database.close();
        reject(tx.error);
      };
      try {
        table.put(next, "current");
      } catch {
        tx.abort();
      }
    };
  });
}
async function chooseFolder10() {
  if (copying10 || running10)
    return toast(
      tr("Wait for the current operation.", "انتظر انتهاء العملية."),
    );

  if (window.PocketFiles) return PocketFiles.chooseFolder();
  try {
    const folder = await showDirectoryPicker({ mode: "readwrite" });
    let match = false;
    try {
      const old = await webFolder10(folder);
      match = old && (await old.isSameEntry(folder));
    } catch {}
    folderHandle10 = folder;
    await folderChanged10(folder.name, !match);
  } catch {
    refresh10(
      tr("Folder selection cancelled or unavailable.", "تعذّر اختيار المجلد."),
    );
  }
}
async function folderChanged10(path, reset = false) {
  if (device10.path !== path || reset) {
    device10.daily = device10.sync = false;
    device10.copied = device10.synced = device10.lastDay = "";
    device10.path = path;
    device10.meta = {};
    device10.id = random10();
    conflicts10 = [];
    await config10();
  }
  folder10 = path;
  cloudMessage10 = "";
  refresh10();
}
function warning10() {
  refresh10(
    tr(
      "Could not finish. Check folder permissions, free space and the sync client. Local data remains available.",
      "تعذر الإكمال. تحقق من المجلد والمساحة والمزامنة.",
    ),
  );
}
async function toggle10(el, k) {
  if (
    el.checked &&
    !confirm(
      tr(
        "Allow automatic writes to this private folder? Files are plain JSON.",
        "السماح بالحفظ التلقائي في المجلد؟ الملفات غير مشفرة.",
      ),
    )
  )
    return (el.checked = false);
  device10[k] = el.checked;
  try {
    await config10();
    if (el.checked) tick10();
  } catch {
    warning10();
  }
}
let copying10 = false;
async function backup10(auto) {
  if (locked10 || copying10) return;
  if (!folder10) return download("Backup", JSON.stringify(db));
  if (
    !auto &&
    !confirm(
      tr(
        "Save the complete unencrypted workspace in this folder?",
        "حفظ مساحة العمل كاملة دون تشفير في هذا المجلد؟",
      ) +
        "\n" +
        folder10,
    )
  )
    return;
  copying10 = true;
  try {
    const file = "Backup-" + Date.now() + "-" + device10.id + ".json",
      s = JSON.stringify(db);
    await drive10("write", file, s);
    if ((await drive10("read", file)) !== s) throw Error();
    device10.copied = now10();
    device10.lastDay = day();
    await config10();
    refresh10(
      tr(
        "Folder copy verified. Check OneDrive for upload status.",
        "تم التحقق من النسخة. راجع حالة الرفع في OneDrive.",
      ),
    );
  } catch {
    warning10();
  } finally {
    copying10 = false;
  }
}
async function backups10() {
  try {
    const list = (await drive10("list")).filter((k) => k.startsWith("Backup-"));
    if (locked10) return;
    pop(
      tr("Folder backups", "نسخ المجلد"),
      '<div class="stack mt">' +
        (list
          .map(
            (k) =>
              `<div class="between wrap"><b>${new Date(+k.split("-")[1]).toLocaleString(locale())} · ${k.split("-")[2].slice(0, 5)}</b><div class=row>${btn(tr("Merge", "دمج"), "fromFolder10('" + k + "',true)")}${btn(tr("Restore", "استعادة"), "fromFolder10('" + k + "',false)")}</div></div>`,
          )
          .join("") || tr("No backups yet.", "لا توجد نسخ.")) +
        "</div>",
    );
  } catch {
    warning10();
  }
}
async function fromFolder10(k, merge) {
  try {
    const s = await drive10("read", k);
    if (locked10) return;
    $("modal").close();
    await restore(new Blob([s]), merge);
  } catch {
    warning10();
  }
}

// One versioned feed per device. Never replace another device's feed.
const types10 = ["tasks", "notes", "expenses"];
let conflicts10 = [];
const same10 = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const covers10 = (a, b) => Object.keys(b).every((k) => (a[k] || 0) >= b[k]);
function union10(a, b) {
  let v = { ...a };
  for (const [k, n] of Object.entries(b)) v[k] = Math.max(v[k] || 0, n);
  return v;
}
function rows10() {
  const m = {};
  for (const k of types10) for (const x of db[k]) m[k + ":" + x.id] = x;
  return m;
}
const stamp10 = async (row) =>
  hex10(await crypto.subtle.digest("SHA-256", strings10(JSON.stringify(row))));
function bump10(v) {
  const id = device10.id;
  return { ...v, [id]: (v[id] || 0) + 1 };
}
async function unpack10(raw) {
  const data = JSON.parse(raw),
    test = {
      name: "Check",
      start: "00:00",
      end: "01:00",
      logs: {},
      tasks: [],
      notes: [],
      expenses: [],
    };
  if (data.version !== 1 || !data.rows || typeof data.rows !== "object")
    throw Error();
  for (const [key, r] of Object.entries(data.rows)) {
    if (
      !/^(tasks|notes|expenses):[a-z0-9]+$/.test(key) ||
      !r.v ||
      !Object.keys(r.v).length ||
      !Object.entries(r.v).every(
        ([id, n]) =>
          /^[a-f0-9]{24}$/.test(id) && Number.isSafeInteger(n) && n > 0,
      )
    )
      throw Error();
    let [k, id] = key.split(":");
    if (r.row !== null) {
      if (r.row.id !== id) throw Error();
      test[k].push(r.row);
    }
  }
  if (!(await restore(new Blob([JSON.stringify(test)]), "check")))
    throw Error();
  return data.rows;
}
function apply10(key, row) {
  let [k, id] = key.split(":"),
    i = db[k].findIndex((x) => x.id === id);
  if (i < 0) {
    if (row) db[k].unshift(row);
  } else if (row) db[k][i] = row;
  else db[k].splice(i, 1);
}
async function runSync10(manual = false, answers = null) {
  if (running10 || locked10 || !folder10 || !validDays(db.days)) return;
  if (
    manual &&
    !device10.sync &&
    !answers &&
    !confirm(
      tr(
        "Share tasks, notes and wallet entries with devices in this folder?",
        "مشاركة المهام والملاحظات والمحفظة مع أجهزة هذا المجلد؟",
      ),
    )
  )
    return;
  running10 = true;
  try {
    const own = "Sync-" + device10.id + ".json",
      source = rows10(),
      before = JSON.stringify(source),
      meta = device10.meta || {},
      rows = {},
      clashes = [];
    const unchanged = () =>
      !locked10 &&
      device10.id === own.slice(5, -5) &&
      before === JSON.stringify(rows10()) &&
      !$("modal").open;
    for (const key of new Set([...Object.keys(source), ...Object.keys(meta)])) {
      let row = source[key] || null,
        last = meta[key];
      rows[key] = {
        row,
        v:
          last && last.hash === (await stamp10(row))
            ? last.v
            : bump10(last?.v || {}),
      };
    }
    let prev = "";
    for (const name of await drive10("list")) {
      if (!name.startsWith("Sync-")) continue;
      const raw = await drive10("read", name);
      if (name === own) {
        prev = raw;
        continue;
      }
      for (const [k, r] of Object.entries(await unpack10(raw))) {
        let local = rows[k];
        if (!local) {
          rows[k] = r;
          continue;
        }
        if (same10(local.row, r.row)) {
          local.v = union10(local.v, r.v);
          continue;
        }
        if (covers10(local.v, r.v)) continue;
        if (covers10(r.v, local.v)) {
          rows[k] = r;
          continue;
        }
        const identity = JSON.stringify([k, local, r]);
        if (answers?.has(identity))
          rows[k] = {
            row: answers.get(identity) ? r.row : local.row,
            v: bump10(union10(local.v, r.v)),
          };
        else
          clashes.push({ identity, key: k, local: local.row, remote: r.row });
      }
    }
    if (!unchanged())
      return refresh10(
        tr(
          "Changes pending. Retry after editing.",
          "أعد المحاولة بعد التحرير.",
        ),
      );
    conflicts10 = clashes;
    const blocked = new Set(clashes.map((x) => x.key)),
      updates = [],
      next = {};
    for (const [k, r] of Object.entries(rows)) {
      if (blocked.has(k)) {
        if (meta[k]) next[k] = meta[k];
        continue;
      }
      if (!same10(source[k] || null, r.row)) updates.push([k, r.row]);
      next[k] = { hash: await stamp10(r.row), v: r.v };
    }
    if (updates.length && !(await snapshot("restore"))) throw Error();
    if (!unchanged()) return;
    for (const [k, row] of updates) apply10(k, row);
    if (updates.length) {
      if (!(await persist())) throw Error();
      if (
        ["home", "tasks", "wallet", "stats", "planner", "notes"].includes(page)
      )
        render();
    }
    device10.meta = next;
    await config10();
    if (clashes.length)
      return refresh10(
        tr(
          "Conflicting edits need review. Publishing paused.",
          "هناك تعديلات متعارضة تحتاج إلى مراجعة.",
        ),
      );
    const body = JSON.stringify({ version: 1, rows });
    if (body !== prev) {
      await drive10("write", own, body);
      if ((await drive10("read", own)) !== body) throw Error();
    }
    device10.synced = now10();
    await config10();
    refresh10(
      tr(
        "Folder synced. Changes received · ",
        "تمت مزامنة المجلد. عدد التغييرات · ",
      ) + updates.length,
    );
  } catch {
    warning10();
  } finally {
    running10 = false;
  }
}
function review10() {
  const print = (x) =>
    x ? esc(JSON.stringify(x, null, 2)) : tr("Deleted", "محذوف");
  const list = conflicts10.slice();
  pop(
    tr("Resolve conflicts", "حل التعارضات"),
    `<div class="mergeList9 stack">${list.map((c, i) => `<section><b>${c.key.split(":")[0]}</b><small>${tr("This device", "هذا الجهاز")}</small><pre>${print(c.local)}</pre><small>${tr("Other device", "الجهاز الآخر")}</small><pre>${print(c.remote)}</pre><select id="choice10${i}"><option value="">${tr("Choose a version", "اختر نسخة")}</option><option value="0">${tr("Keep this device", "الاحتفاظ بالمحلي")}</option><option value="1">${tr("Use other device", "استخدام الآخر")}</option></select></section>`).join("")}</div><button class="primary mt" id=resolve10>${tr("Apply choices", "تطبيق الاختيارات")}</button>`,
  );
  $("resolve10").onclick = () => {
    const a = new Map();
    for (let i = 0; i < list.length; i++) {
      const v = $("choice10" + i).value;
      if (!v) return toast(tr("Choose each version.", "اختر نسخة لكل سجل."));
      a.set(list[i].identity, v === "1");
    }
    $("modal").close();
    runSync10(true, a);
  };
}
async function tick10() {
  if (locked10 || !validDays(db.days)) return;
  if (postRecurring10() && page === "wallet" && !$("modal").open) render();
  if (!folder10) return;
  if (
    device10.daily &&
    device10.lastDay !== day() &&
    time(new Date()) >= (db.saveTime || "15:45")
  )
    await backup10(true);
  if (device10.sync && !$("modal").open) await runSync10();
}
function boot10() {
  device10 = JSON.parse(
    window.bridgeKey
      ? window.deviceSettings || "{}"
      : localStorage.getItem("PocketDevice10") || "{}",
  );
  device10.id ||= random10();
  if (device10.pin) lock10();
  if (!locked10 && !validDays(db.days)) onboarding();
  if (!locked10 && validDays(db.days)) {
    if (postRecurring10()) render();
  }
  (async () => {
    try {
      if (window.driveStore || window.PocketFiles) {
        try {
          const path = await drive10("path");
          if (path) await folderChanged10(path);
        } catch {
          refresh10();
        }
      }
      if (!locked10) await snapshot("daily");
      await tick10();
    } catch {
      refresh10();
    }
  })();
  setInterval(tick10, 60000);
}
