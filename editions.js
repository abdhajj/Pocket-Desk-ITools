// The hosted package is marked at build time. Local files and the desktop loopback
// never register service workers.
const isWeb8 = !!document.querySelector('meta[name="wm-build"]');
let install8 = null,
  offline8 = "checking",
  update8 = false;
function status8() {
  let name = window.PocketFiles
    ? "Pocket Desk ITools · Android"
    : window.bridgeKey
      ? "Pocket Desk ITools Desktop"
      : isWeb8
        ? "Pocket Desk ITools Web"
        : "Pocket Desk ITools HTML";
  let ready = !isWeb8 || offline8 === "ready";
  let label = ready
    ? tr("Offline ready", "جاهز دون إنترنت")
    : offline8 === "checking"
      ? tr("Preparing offline access…", "جارٍ التحضير…")
      : tr("Offline access unavailable", "العمل دون إنترنت غير متاح");
  return `<section class="edition8 stack"><div class="between wrap"><div class=row><span class="square green">${ic("home")}</span><div><h2>${name} · 1.0</h2><small>${label}</small></div></div>${isWeb8 && install8 ? btn(tr("Install web app", "تثبيت التطبيق"), "installWeb8()", "primary", "download") : ""}</div>
 <p>${window.bridgeKey ? tr("Portable Windows app. Data is saved in your Windows profile.", "يتم حفظ البيانات ضمن حساب ويندوز.") : tr("Saved in this browser profile. Export before moving files, switching devices or clearing browser data.", "الحفظ في ملف المتصفح الحالي. صدّر نسخة قبل تغيير الجهاز أو حذف بيانات المتصفح.")}</p>
 ${isWeb8 ? "<p class=muted>" + (update8 ? tr("Update ready. Close all Pocket Desk ITools Web windows and reopen to update.", "أغلق كل النوافذ وافتحها مجدداً للتحديث.") : matchMedia("(display-mode: standalone)").matches ? tr("Running as a web app.", "قيد التشغيل كتطبيق ويب.") : install8 ? "" : tr("Installation is optional. Use the browser install menu if available and approved.", "التثبيت اختياري عبر قائمة المتصفح إذا كان مسموحاً.")) + "</p>" : ""}
 <div class="row wrap">${btn(tr("Export workspace", "تصدير مساحة العمل"), "download('Backup',JSON.stringify(db))", "", "download")}${btn(tr("Import backup", "استيراد نسخة"), "document.getElementById('transfer8').click()")}${btn(tr("Merge records", "دمج السجلات"), "document.getElementById('mergeFile9').click()")}<input id=mergeFile9 type=file hidden accept=".json" onchange="restore(this.files[0],true);this.value=''"><input id=transfer8 type=file hidden accept=".json" onchange="restore(this.files[0]);this.value=''"></div>
 <small>${tr("Full backups include notes, expenses and pinned clips in plain text. Import replaces this workspace after confirmation.", "تتضمن النسخة الكاملة الملاحظات والمصاريف والنصوص المثبتة دون تشفير. الاستيراد يستبدل البيانات بعد التأكيد.")}</small></section>`;
}
function refresh8() {
  if ($("editionMount")) $("editionMount").innerHTML = status8();
  if ($("appBadge8")) $("appBadge8").textContent = badge8();
}
function badge8() {
  if (!isWeb8) return window.bridgeKey ? "Desktop · 1.0" : "HTML · 1.0";
  return update8
    ? tr("Update ready", "تحديث جاهز")
    : offline8 === "ready"
      ? tr("Web · Offline ready", "ويب · جاهز دون إنترنت")
      : "Web · 1.0";
}
async function installWeb8() {
  const request = install8;
  if (!request) return;
  try {
    await request.prompt();
    await request.userChoice;
  } catch {
    toast(
      tr("Use your browser install menu.", "استخدم قائمة المتصفح للتثبيت."),
    );
  }
  install8 = null;
  refresh8();
}
if (isWeb8) {
  addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    install8 = e;
    refresh8();
  });
  addEventListener("appinstalled", () => {
    install8 = null;
    refresh8();
  });
  addEventListener("load", async () => {
    try {
      const sw = navigator.serviceWorker;
      const reg = await sw.register("./sw.js", {
        scope: "./",
        updateViaCache: "none",
      });
      const watch = () => {
        const worker = reg.installing;
        if (worker)
          worker.addEventListener("statechange", () => {
            if (worker.state === "installed" && sw.controller) {
              update8 = true;
              refresh8();
            }
            if (worker.state === "redundant" && !sw.controller) {
              offline8 = "failed";
              refresh8();
            }
          });
      };
      watch();
      reg.addEventListener("updatefound", watch);
      update8 = !!reg.waiting;
      await sw.ready;
      offline8 = "ready";
    } catch {
      offline8 = "failed";
    }
    refresh8();
  });
}
function browse8() {
  pop(
    tr("All tools", "كل الأدوات"),
    '<div class="browse8 mt">' +
      Object.keys(pages)
        .map((k) =>
          btn(
            pages[k],
            "document.getElementById('modal').close();go('" + k + "')",
            page === k ? "soft" : "",
            k,
          ),
        )
        .join("") +
      "</div>",
  );
}

function quick9() {
  pop(
    tr("Quick add", "إضافة سريعة"),
    '<div class="browse8 mt">' +
      [
        ["tasks", tr("Task", "مهمة"), "editTask()"],
        ["notes", tr("Note", "ملاحظة"), "editNote()"],
        [
          "wallet",
          tr("Income", "دخل"),
          "walletDate=day();go('wallet');editExpense('',true)",
        ],
        [
          "wallet",
          tr("Expense", "مصروف"),
          "walletDate=day();go('wallet');editExpense()",
        ],
        ["capture", tr("Scan text", "مسح النص"), "go('capture')"],
        ["meeting", tr("Meeting", "اجتماع"), "go('meeting')"],
      ]
        .map(([k, n, f]) => btn(n, "$('modal').close();" + f, "", k))
        .join("") +
      "</div>",
  );
}
function dock9() {
  return (
    "<nav id=dock9>" +
    [
      ["home", tr("Home", "الرئيسية")],
      ["tasks", tr("Tasks", "المهام")],
      ["plus", tr("Add", "إضافة")],
      ["wallet", tr("Wallet", "المحفظة")],
      ["settings", tr("Tools", "أدوات")],
    ]
      .map(([k, n]) =>
        btn(
          "<span>" + n + "</span>",
          k === "plus"
            ? "quick9()"
            : k === "settings"
              ? "browse8()"
              : "go('" + k + "')",
          k === "plus" ? "add9" : page === k ? "soft" : "plain",
          k,
        ),
      )
      .join("") +
    "</nav>"
  );
}
function ocrTask9() {
  const box = $("ocrResult"),
    s = (
      box.value.substring(box.selectionStart, box.selectionEnd) || box.value
    ).trim();
  if (!s) return toast(tr("Read an image first.", "اقرأ الصورة أولاً."));
  editTask();
  $("title").value = s.split("\n")[0].slice(0, 150);
}
function back9() {
  if ($("modal").open) {
    if (document.querySelector(".setup6")) return false;
    $("modal").close();
    return true;
  }
  if (page !== "home") {
    go("home");
    return true;
  }
  return false;
}
async function saveMobile9(name, blob) {
  if (blob.size > 125 * 1024 * 1024)
    return toast(tr("File too large", "الملف كبير جداً"));
  try {
    const data = new Uint8Array(await blob.arrayBuffer());
    if (!PocketFiles.start(name, blob.type.split(";")[0])) throw Error();
    for (let i = 0; i < data.length; i += 24576)
      PocketFiles.append(
        btoa(String.fromCharCode(...data.subarray(i, i + 24576))),
      );
    PocketFiles.finish();
  } catch {
    toast(tr("Could not prepare this file.", "تعذر إعداد الملف."));
  }
}

// Assisted offline transfer between personal devices. Only selected records travel into the active workspace.
function mergeReview9(source) {
  const changes = [];
  for (const key of ["tasks", "notes", "expenses"]) {
    const local = new Map(db[key].map((row) => [row.id, row])),
      seen = new Set();
    for (const row of source[key]) {
      if (seen.has(row.id)) throw Error();
      seen.add(row.id);
      const here = local.get(row.id);
      if (!here || JSON.stringify(here) !== JSON.stringify(row))
        changes.push({ key, row, here });
    }
  }
  if (!changes.length)
    return toast(
      tr("No new or changed records.", "لا توجد سجلات جديدة أو معدلة."),
    );
  const describe = (k, x) =>
    k === "expenses"
      ? [
          x.d,
          x.what,
          x.where,
          (x.income ? "+" : "−") + money6(x.units, x.c),
        ].join(" · ")
      : k === "notes"
        ? x.title + " — " + x.body
        : [
            x.title,
            x.date,
            x.time,
            x.priority,
            x.repeat,
            x.done.join(", "),
          ].join(" · ");
  const names = {
    tasks: tr("Task", "مهمة"),
    notes: tr("Note", "ملاحظة"),
    expenses: tr("Wallet", "المحفظة"),
  };
  pop(
    tr("Merge from another device", "دمج من جهاز آخر"),
    `<p class=muted>${tr("Review the incoming records. Matching IDs with edits start unchecked. Check to replace the local copy. Deletions are not tracked.", "راجع السجلات. حدّد السجل المختلف لاستبدال المحلي. لا تتم مزامنة الحذف.")}</p><div class="mergeList9 stack">${changes.map(({ key, row, here }, i) => `<label><input type=checkbox id="incoming${i}" ${here ? "" : "checked"}> ${names[key]} · ${here ? tr("Conflict", "تعارض") : tr("New", "جديد")}<div dir=auto>${esc(describe(key, row))}</div>${here ? "<small>" + tr("On this device — ", "على هذا الجهاز — ") + esc(describe(key, here)) + "</small>" : ""}</label>`).join("")}</div><button type=button class="primary mt" id=accept9>${tr("Merge selected", "دمج المحدد")}</button>`,
  );
  $("accept9").onclick = async (e) => {
    const picked = changes.filter((_, i) => $("incoming" + i).checked);
    if (!picked.length) return $("modal").close();
    const control = e.currentTarget;
    control.disabled = true;
    if (!(await snapshot("restore"))) {
      control.disabled = false;
      return;
    }
    for (const { key, row } of picked.reverse()) {
      const i = db[key].findIndex((x) => x.id === row.id);
      if (i === -1) db[key].unshift(row);
      else db[key][i] = row;
    }
    commit();
  };
}
