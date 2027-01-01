/**
 * HKBossKit (港企合規管家) — Interactive Bilingual Web Suite Controller
 * 100% browser-local execution: zero payroll or invoice data ever leaves the user's device.
 */
(function () {
  const eng = window.HKBossEngine;
  const cfg = window.HKBOSSKIT_CONFIG || { whatsappNumber: "85290000000", checkoutLinks: {} };

  let currentLang = "zh-HK";

  const COPY = {
    "zh-HK": {
      brandName: "港企合規管家",
      brandTag: "HKBossKit 2027",
      navTools: "免費合規工具",
      navKits: "2027 Excel 買斷包",
      navCompare: "點解唔用月費 SaaS",
      headerCta: "HK$498 全套買斷",
      eyebrow: "468 連續性合約實施將滿一週年 · 100% 瀏覽器本地運算・資料零上傳",
      heroTitle: "468 實施將滿一週年：你公司嘅兼職更表有冇無意中招？一個瀏覽器 + Excel 搞掂 468、eMPF 同離職結算。",
      heroSub:
        "專為香港小店、餐飲、零售、補習社、診所及 Freelancer 而設：即時自檢已生效近一年嘅「468 連續性合約」、HK$43.10 最低工資、全港 eMPF 供款、取消強積金對沖拆帳，仲有免費 FPS 轉數快 QR 報價單／發票 PDF 生成器。",
      meta1: "✓ 468 一週年合規自檢（2026.01.18 起生效）",
      meta2: "✓ 最低工資 HK$43.10（2026.05.01 起生效）",
      meta3: "✓ 全港 eMPF + 取消對沖分拆",
      meta4: "✓ 零伺服器上傳・私隱 100% 本地",
      tab468: "① 468 滾動工時預警器",
      tabMpf: "② 713 / MPF / 取消對沖計算機",
      tabFps: "③ FPS 轉數快 QR 發票生成器",
      tabFinal: "④ 離職結算・代通知金・年假折現",
      storeTitle: "2027 港企 Excel 買斷神器 ＋ 懶人 1-on-1 代砌服務",
      storeSub: "傳統香港 HR／會計雲端系統每年動輒 HK$3,600–$12,000。HKBossKit 一次買斷離線自用，或直接預約 HK$1,680 專人代砌更表及計糧 Setup，公式經自動化測試零錯誤。",
      kit1Name: "港企 468 排更・計糧・eMPF 神器 2027",
      kit1Price: "HK$348",
      kit1Term: "一次性買斷 · 支援 Excel & Google Sheets",
      kit2Name: "香港 Freelancer / 小企 FPS 開單 + IRD 利得稅記帳包",
      kit2Price: "HK$248",
      kit2Term: "一次性買斷 · 對應 2026/27 BIR51 / BIR52 / BIR60",
      bundleName: "2027 老闆全套合規包（最抵・包含以上兩套）",
      bundlePrice: "HK$498",
      bundleTerm: "一次性買斷 · 立省 HK$98 ＋ 包 2027 年 5 月最低工資調整更新 1 次",
      btnBuy1: "FPS / PayMe 購買 Kit #1",
      btnBuy2: "FPS / PayMe 購買 Kit #2",
      btnBuyBundle: "FPS / PayMe 搶購全套包（HK$498）",
      printBtn: "列印 / 另存 PDF 發票",
      copyPayloadBtn: "複製 EMVCo FPS 編碼",
      copied: "已複製！",
    },
    en: {
      brandName: "HKBossKit",
      brandTag: "HK Compliance 2027",
      navTools: "Free Calculators",
      navKits: "Excel Kits & Setup",
      navCompare: "Why Buyout",
      headerCta: "HK$498 Bundle",
      eyebrow: "468 Rule Turns 1 Year Old This Month · 100% Browser-Local · Zero Server Upload",
      heroTitle: "Has your Hong Kong part-time roster quietly triggered 468 liability? Audit 468, eMPF & Final Pay locally.",
      heroSub:
        "Built for Hong Kong cafes, retail shops, tutoring centres, clinics, and freelancers. Audit your team against the 417/468 Continuous Contract rule (in force since 18 Jan 2026), HK$43.10 minimum wage, eMPF contributions, post-May-2025 MPF offsetting splits, and generate scannable HKMA FPS QR PDF invoices.",
      meta1: "✓ 468 1-Year Audit (In Force 18 Jan 2026)",
      meta2: "✓ HK$43.10 Min Wage (In Force 1 May 2026)",
      meta3: "✓ Full eMPF & Offsetting Split",
      meta4: "✓ 100% Client-Side Privacy",
      tab468: "1. 468 Rolling Hours Checker",
      tabMpf: "2. 713 / MPF / Offsetting Calc",
      tabFps: "3. HK FPS QR Invoice Builder",
      tabFinal: "4. Final Pay, Notice & Leave",
      storeTitle: "2027 Hong Kong Excel Buyout Kits + Done-For-You Setup Service",
      storeSub: "Cloud HK payroll/accounting apps cost HK$3,600–$12,000/yr forever. Buy the offline Excel kits once, or book our HK$1,680 Done-For-You 468 & eMPF Setup Service.",
      kit1Name: "HK 468 Roster, Payroll & eMPF Engine 2027",
      kit1Price: "HK$348",
      kit1Term: "One-time buyout · Excel & Google Sheets",
      kit2Name: "HK Freelancer / SME FPS Invoice + IRD Profits Tax Kit",
      kit2Price: "HK$248",
      kit2Term: "One-time buyout · Mapped to BIR51 / BIR52 / BIR60",
      bundleName: "2027 Complete HK Boss Bundle (Both Kits)",
      bundlePrice: "HK$498",
      bundleTerm: "One-time buyout · Save HK$98 + 1 Free May 2027 Statutory Update",
      btnBuy1: "Order Kit #1 (FPS / PayMe)",
      btnBuy2: "Order Kit #2 (FPS / PayMe)",
      btnBuyBundle: "Order Complete Bundle (HK$498)",
      printBtn: "Print / Save Invoice PDF",
      copyPayloadBtn: "Copy EMVCo FPS Payload",
      copied: "Copied!",
    },
  };

  function $(id) {
    return document.getElementById(id);
  }

  function fmtHkd(n) {
    return "HK$" + Number(n || 0).toLocaleString("en-HK", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function waUrl(msg) {
    return `https://wa.me/${cfg.whatsappNumber}?text=${encodeURIComponent(msg)}`;
  }

  function applyLang(lang) {
    currentLang = lang;
    document.documentElement.lang = lang;
    const dict = COPY[lang];

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const k = el.getAttribute("data-i18n");
      if (dict[k]) el.textContent = dict[k];
    });
    document.querySelectorAll("[data-lang-only]").forEach((el) => {
      el.classList.toggle("hidden", el.getAttribute("data-lang-only") !== lang);
    });

    $("btn-lang-zh").setAttribute("aria-pressed", String(lang === "zh-HK"));
    $("btn-lang-en").setAttribute("aria-pressed", String(lang === "en"));

    wireBuyButtons();
    recalc468();
    recalcMpfOffsetting();
    recalcInvoice();
    recalcFinalPay();
  }

  function wireBuyButtons() {
    const isZh = currentLang === "zh-HK";
    const map = [
      {
        id: "buy-kit468",
        href: cfg.checkoutLinks.kit468,
        msg: isZh
          ? "你好！我想用 FPS / PayMe 購買 HKBossKit Kit #1（港企 468 排更・計糧・eMPF 神器 2027，HK$348）。"
          : "Hi! I want to order HKBossKit Kit #1 (HK 468 Roster, Payroll & eMPF Engine 2027, HK$348) via FPS/PayMe.",
      },
      {
        id: "buy-kitTax",
        href: cfg.checkoutLinks.kitTax,
        msg: isZh
          ? "你好！我想用 FPS / PayMe 購買 HKBossKit Kit #2（香港 FPS 開單 + IRD 利得稅記帳包 2026/27，HK$248）。"
          : "Hi! I want to order HKBossKit Kit #2 (HK FPS Invoice + IRD Profits Tax Kit 2026/27, HK$248) via FPS/PayMe.",
      },
      {
        id: "buy-bundle",
        href: cfg.checkoutLinks.bundle,
        msg: isZh
          ? "你好！我想用 FPS / PayMe 購買 HKBossKit 2027 老闆全套合規包（Kit #1 + Kit #2，HK$498）。"
          : "Hi! I want to order the HKBossKit 2027 Complete Boss Bundle (HK$498) via FPS/PayMe.",
      },
      {
        id: "buy-service",
        href: cfg.checkoutLinks.serviceSetup,
        msg: isZh
          ? "你好！我想查詢／預約【468 排更 + eMPF 計糧 1-on-1 懶人代砌 Setup 服務】（試業價 HK$1,680）。"
          : "Hi! I'd like to inquire about the Done-For-You HK 468 Roster + eMPF Setup Service (Pilot HK$1,680).",
      },
    ];
    map.forEach((item) => {
      const el = $(item.id);
      if (!el) return;
      el.href = item.href && !item.href.startsWith("#") ? item.href : waUrl(item.msg);
      el.target = "_blank";
      el.rel = "noopener noreferrer";
    });
  }

  /* ---- Tool 1: 468 Rolling Checker ---- */
  function recalc468() {
    const isZh = currentLang === "zh-HK";
    const hrs = [];
    for (let i = 1; i <= 8; i++) {
      hrs.push(Number($(`wk-${i}`).value) || 0);
    }
    const res = eng.evaluate468Rule(hrs);

    const banner = $("banner-468");
    banner.className = `status-banner status-${res.overallStatus}`;

    if (res.overallStatus === "triggered") {
      banner.innerHTML = isZh
        ? `<strong>🔴 已觸發「468 / 417 連續性合約」！</strong><span>此員工在連續 4 星期內已達 ≥68 小時（或連續 4 週 ≥17 小時），依法享有法定假日薪酬、有薪年假、疾病津貼及遣散費／長服金保障。</span>`
        : `<strong>🔴 468 / 417 Continuous Contract TRIGGERED!</strong><span>Employee reached ≥68 hours across a 4-week window (or ≥17h/wk × 4). Full Employment Ordinance statutory benefits now apply.</span>`;
    } else if (res.overallStatus === "warning") {
      banner.innerHTML = isZh
        ? `<strong>🟠 警告：逼近 68 小時紅線（最高 4 週累計 ${res.max4WeekSum} 小時）</strong><span>建議控制下星期排更於 ${res.nextWeekSafeMaxHours} 小時或以下，避免無意觸發連續性合約責任。</span>`
        : `<strong>🟠 Amber Warning: Approaching 68h Threshold (Peak 4-Wk Sum: ${res.max4WeekSum}h)</strong><span>Cap next week's shift at ≤ ${res.nextWeekSafeMaxHours} hours if you intend to stay below the 468 threshold.</span>`;
    } else {
      banner.innerHTML = isZh
        ? `<strong>🟢 安全：未觸發 468 連續性合約</strong><span>過去 8 週任何連續 4 週總工時均低於預警線（最高 ${res.max4WeekSum} 小時）。</span>`
        : `<strong>🟢 Safe: Below 468 Continuous Contract Threshold</strong><span>All rolling 4-week windows are safely below 56 hours (Peak: ${res.max4WeekSum}h).</span>`;
    }

    $("kpi-468-peak").textContent = `${res.max4WeekSum} hrs`;
    $("kpi-468-last3").textContent = `${res.lastThreeSum} hrs`;
    $("kpi-468-safe").textContent = res.nextWeekSafeMaxHours !== null ? `≤ ${res.nextWeekSafeMaxHours} hrs` : "—";

    const tbody = $("tbody-468");
    tbody.innerHTML = "";
    res.windows.forEach((w) => {
      const tr = document.createElement("tr");
      const statusText =
        w.status === "triggered"
          ? isZh ? "觸發 468" : "Triggered"
          : w.status === "warning"
          ? isZh ? "接近紅線" : "Amber"
          : w.status === "safe"
          ? isZh ? "安全" : "Safe"
          : isZh ? "首 3 週累計中" : "Building";
      const note =
        w.status === "building"
          ? isZh ? "待第 4 週起計算 4 週滾動總和" : "Rolling window starts Week 4"
          : w.rule417
          ? isZh ? "符合 417（連續 4 週 ≥17h）" : "Met 417 (4 wks ≥17h)"
          : w.rule468
          ? isZh ? "符合 468（4 週合計 ≥68h）" : "Met 468 (4-wk sum ≥68h)"
          : isZh ? `距離 68 小時尚餘 ${eng.round2(68 - w.rolling4WeekSum)} 小時` : `${eng.round2(68 - w.rolling4WeekSum)}h headroom below 68h`;

      tr.innerHTML = `
        <td class="mono">W${w.weekIndex}</td>
        <td class="mono">${w.weekHours}h</td>
        <td class="mono">${w.rolling4WeekSum !== null ? w.rolling4WeekSum + "h" : "—"}</td>
        <td><span class="pill pill-${w.status}">${statusText}</span></td>
        <td>${note}</td>
      `;
      tbody.appendChild(tr);
    });
  }

  /* ---- Tool 2: Payroll / MPF / 713 / Offsetting ---- */
  function recalcMpfOffsetting() {
    const isZh = currentLang === "zh-HK";
    const pay = eng.calculatePayrollMpf713({
      monthlyWage: Number($("mpf-wage").value) || 0,
      hoursWorked: Number($("mpf-hours").value) || 0,
      total12mWages: Number($("adw-12m").value) || 0,
      disregardedWages: Number($("adw-dis-wage").value) || 0,
      disregardedDays: Number($("adw-dis-days").value) || 0,
    });

    $("out-er-mpf").textContent = fmtHkd(pay.employerMpf);
    $("out-ee-mpf").textContent = fmtHkd(pay.employeeMpf);
    $("out-net-pay").textContent = fmtHkd(pay.netEmployeePay);
    $("out-adw").textContent = fmtHkd(pay.adw713);
    $("out-sick").textContent = fmtHkd(pay.sicknessAllowanceDay);
    $("out-late").textContent = fmtHkd(pay.lateSurcharge5Pct);

    const mwBox = $("mw-alert");
    if (!pay.minWageCompliant) {
      mwBox.className = "status-banner status-triggered";
      mwBox.innerHTML = isZh
        ? `<strong>🔴 低於香港法定最低工資（HK$43.10/小時）！</strong><span>現時折算時薪僅 ${fmtHkd(pay.effectiveHourlyRate)}/小時，存在違法風險。</span>`
        : `<strong>🔴 Below Statutory Minimum Wage (HK$43.10/hr)!</strong><span>Effective hourly rate is ${fmtHkd(pay.effectiveHourlyRate)}/hr — non-compliant.</span>`;
    } else {
      mwBox.className = pay.mustRecordHours ? "status-banner status-warning" : "status-banner status-safe";
      mwBox.innerHTML = isZh
        ? `<strong>${pay.mustRecordHours ? "🟠 符合最低工資，但必須備存總工時紀錄" : "🟢 符合最低工資（HK$43.10/小時）"}</strong><span>折算時薪 ${fmtHkd(pay.effectiveHourlyRate || 0)}/小時${pay.mustRecordHours ? "｜月薪低於 HK$17,600，僱主依法須記錄每月總工作時數。" : "｜月薪高於 HK$17,600 豁免記錄工時門檻。"}</span>`
        : `<strong>${pay.mustRecordHours ? "🟠 Min Wage OK — Mandatory Hours Recording Required" : "🟢 Compliant with HK$43.10/hr Minimum Wage"}</strong><span>Effective rate: ${fmtHkd(pay.effectiveHourlyRate || 0)}/hr${pay.mustRecordHours ? " | Below HK$17,600/mo threshold: employer must record total hours worked." : " | Above HK$17,600/mo threshold."}</span>`;
    }

    const off = eng.calculateOffsettingLspSp({
      preTransitionYears: Number($("off-pre-yrs").value) || 0,
      postTransitionYears: Number($("off-post-yrs").value) || 0,
      preTransitionMonthlyWage: Number($("off-pre-wage").value) || 0,
      lastMonthlyWage: Number($("off-post-wage").value) || 0,
      employerMpfAccrued: Number($("off-mpf-accrued").value) || 0,
    });

    $("out-off-pre").textContent = fmtHkd(off.prePortion);
    $("out-off-post").textContent = fmtHkd(off.postPortion);
    $("out-off-used").textContent = fmtHkd(off.mpfOffsetUsed);
    $("out-off-cash").textContent = fmtHkd(off.totalEmployerCashBeforeSubsidy);
    $("out-off-subsidy").textContent = fmtHkd(off.estimatedGovSubsidyYr1to3);
    $("out-off-net-after").textContent = fmtHkd(off.netCashAfterYr1to3Subsidy);
  }

  /* ---- Tool 3: HKMA FPS QR Invoice Generator ---- */
  function recalcInvoice() {
    const seller = $("inv-seller").value.trim() || "HKBossKit Studio";
    const client = $("inv-client").value.trim() || "Client Co. Ltd.";
    const invNo = $("inv-no").value.trim() || "INV-2027-001";
    const invDate = $("inv-date").value || "2027-01-02";
    const proxyType = $("inv-proxy-type").value;
    const proxyVal = $("inv-proxy-val").value.trim() || "91234567";
    const itemDesc = $("inv-item-desc").value.trim() || "專業顧問服務 / Professional Services";
    const qty = Math.max(0, Number($("inv-qty").value) || 0);
    const rate = Math.max(0, Number($("inv-rate").value) || 0);
    const total = eng.round2(qty * rate);

    $("prev-seller").textContent = seller;
    $("prev-client").textContent = client;
    $("prev-no").textContent = invNo;
    $("prev-date").textContent = invDate;
    $("prev-item-desc").textContent = itemDesc;
    $("prev-qty").textContent = String(qty);
    $("prev-rate").textContent = fmtHkd(rate);
    $("prev-total").textContent = fmtHkd(total);
    $("prev-fps-label").textContent =
      proxyType === "mobile"
        ? `FPS 手機: +852-${proxyVal.replace(/\D/g, "").slice(-8)}`
        : proxyType === "email"
        ? `FPS Email: ${proxyVal}`
        : `FPS ID: ${proxyVal}`;

    const payload = eng.buildFpsEmvQrPayload({
      proxyType,
      proxyValue: proxyVal,
      amountHkd: total,
      reference: invNo,
      merchantName: seller,
    });
    $("fps-payload-text").textContent = payload;

    const qrHost = $("qr-canvas");
    if (typeof window.qrcode === "function") {
      try {
        const qr = window.qrcode(0, "M");
        qr.addData(payload);
        qr.make();
        qrHost.innerHTML = qr.createSvgTag({ cellSize: 3, margin: 2 });
      } catch {
        qrHost.innerHTML = '<div style="font-size:11px;color:#6b7280;text-align:center;">EMVCo Payload Ready</div>';
      }
    } else {
      qrHost.innerHTML = '<div style="font-size:11px;color:#6b7280;text-align:center;">EMVCo FPS QR<br/>(Copy Payload Below)</div>';
    }
  }

  /* ---- Tool 4: Termination Final Pay, Notice & Annual Leave ---- */
  function recalcFinalPay() {
    if (!$("fin-stage")) return;
    const isZh = currentLang === "zh-HK";
    const res = eng.calculateTerminationFinalPay({
      stage: $("fin-stage").value,
      contractNoticeDays: Number($("fin-notice-days").value) || 0,
      adw713: Number($("fin-adw").value) || 0,
      amw713: Number($("fin-amw").value) || 0,
      completedYears: Number($("fin-years").value) || 0,
      untakenAnnualLeaveDays: Number($("fin-untaken-al").value) || 0,
      outstandingWages: Number($("fin-wages").value) || 0,
      terminationDate: $("fin-term-date").value || "2027-01-31",
    });

    $("out-fin-notice-days").textContent = res.useMonthlyFormula
      ? isZh ? "1 個月（預設）" : "1 Month (Default)"
      : `${res.requiredNoticeDays} ${isZh ? "日" : "days"}`;
    $("out-fin-notice-pay").textContent = fmtHkd(res.paymentInLieuOfNotice);
    $("out-fin-al-entitlement").textContent = `${res.statutoryAnnualLeaveDays} ${isZh ? "日/年" : "days/yr"}`;
    $("out-fin-al-pay").textContent = fmtHkd(res.untakenLeavePay);
    $("out-fin-total").textContent = fmtHkd(res.totalFinalPayment);
    $("out-fin-deadline").textContent = res.finalPayDeadlineDate || "—";

    const finBanner = $("banner-final");
    if (res.stage === "probation_m1") {
      finBanner.className = "status-banner status-safe";
      finBanner.innerHTML = isZh
        ? `<strong>🟢 試用期首個月內：法定通知期為 0 日（Cap. 57 s.6(3A)(a)）</strong><span>即使合約寫明通知期，首個月內任何一方終止合約均無須通知或代通知金；所有欠薪須於 <strong>${res.finalPayDeadlineDate}</strong> 或之前結清。</span>`
        : `<strong>🟢 1st Month of Probation: 0 Days Notice Required (Cap. 57 s.6(3A)(a))</strong><span>Even if the contract specifies notice, neither party owes notice or payment in lieu during month 1. Clear all outstanding wages by <strong>${res.finalPayDeadlineDate}</strong>.</span>`;
    } else {
      finBanner.className = "status-banner status-warning";
      finBanner.innerHTML = isZh
        ? `<strong>🟠 法定 7 日尾糧死線：必須於 ${res.finalPayDeadlineDate} 或之前全數結清！</strong><span>故意無合理辯解逾期支付終止僱傭款項最高罰款 HK$350,000 及監禁 3 年；記得同時於離職前 1 個月提交 IR56F（離港則交 IR56G 並暫扣款項）。</span>`
        : `<strong>🟠 Mandatory 7-Day Final Pay Deadline: Clear Full Settlement by ${res.finalPayDeadlineDate}!</strong><span>Wilful late payment carries up to HK$350,000 fine + 3 yrs imprisonment. Remember to file IRD Form IR56F (or IR56G + withhold pay if departing HK).</span>`;
    }
  }

  function switchTool(toolId) {
    ["468", "mpf", "fps", "final"].forEach((id) => {
      const btn = $(`tab-btn-${id}`);
      const panel = $(`tool-panel-${id}`);
      if (btn) btn.classList.toggle("active", id === toolId);
      if (panel) panel.classList.toggle("hidden", id !== toolId);
    });
  }

  function init() {
    $("btn-lang-zh").addEventListener("click", () => applyLang("zh-HK"));
    $("btn-lang-en").addEventListener("click", () => applyLang("en"));

    ["468", "mpf", "fps", "final"].forEach((id) => {
      const btn = $(`tab-btn-${id}`);
      if (btn) btn.addEventListener("click", () => switchTool(id));
    });

    for (let i = 1; i <= 8; i++) {
      $(`wk-${i}`).addEventListener("input", recalc468);
    }
    [
      "mpf-wage",
      "mpf-hours",
      "adw-12m",
      "adw-dis-wage",
      "adw-dis-days",
      "off-pre-yrs",
      "off-post-yrs",
      "off-pre-wage",
      "off-post-wage",
      "off-mpf-accrued",
    ].forEach((id) => $(id).addEventListener("input", recalcMpfOffsetting));

    [
      "inv-seller",
      "inv-client",
      "inv-no",
      "inv-date",
      "inv-proxy-type",
      "inv-proxy-val",
      "inv-item-desc",
      "inv-qty",
      "inv-rate",
    ].forEach((id) => $(id).addEventListener("input", recalcInvoice));

    [
      "fin-stage",
      "fin-notice-days",
      "fin-adw",
      "fin-amw",
      "fin-years",
      "fin-untaken-al",
      "fin-wages",
      "fin-term-date",
    ].forEach((id) => {
      const el = $(id);
      if (el) el.addEventListener("input", recalcFinalPay);
      if (el && el.tagName === "SELECT") el.addEventListener("change", recalcFinalPay);
    });

    $("btn-print-inv").addEventListener("click", () => window.print());
    $("btn-copy-fps").addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText($("fps-payload-text").textContent);
        const btn = $("btn-copy-fps");
        btn.textContent = COPY[currentLang].copied;
        setTimeout(() => {
          btn.textContent = COPY[currentLang].copyPayloadBtn;
        }, 1600);
      } catch {
        // Clipboard fallback no-op
      }
    });

    const copyFinalBtn = $("btn-copy-final");
    if (copyFinalBtn) {
      copyFinalBtn.addEventListener("click", async () => {
        const summary = [
          `[HKBossKit 離職結算試算 / Final Pay Summary]`,
          `Notice Required: ${$("out-fin-notice-days").textContent} | Payment in Lieu: ${$("out-fin-notice-pay").textContent}`,
          `Statutory AL: ${$("out-fin-al-entitlement").textContent} | Untaken AL Pay: ${$("out-fin-al-pay").textContent}`,
          `Total Final Payment: ${$("out-fin-total").textContent}`,
          `Mandatory 7-Day Pay Deadline (Cap. 57): ${$("out-fin-deadline").textContent}`,
        ].join("\n");
        try {
          await navigator.clipboard.writeText(summary);
          const orig = copyFinalBtn.textContent;
          copyFinalBtn.textContent = COPY[currentLang].copied;
          setTimeout(() => { copyFinalBtn.textContent = orig; }, 1600);
        } catch {}
      });
    }

    const copy468Btn = $("btn-copy-468");
    if (copy468Btn) {
      copy468Btn.addEventListener("click", async () => {
        const isZh = currentLang === "zh-HK";
        const statusTitle = $("banner-468").querySelector("strong")?.textContent || "";
        const summary = isZh
          ? [
              `[HKBossKit 468 排更合規檢查]`,
              statusTitle,
              `最高 4 週累計：${$("kpi-468-peak").textContent} | 最近 3 週：${$("kpi-468-last3").textContent}`,
              `下週安全排更上限：${$("kpi-468-safe").textContent}`,
              `免費 468 本地計算機：https://digitalyiu.github.io/hkbosskit-web/`,
            ].join("\n")
          : [
              `[HKBossKit 468 Continuous Contract Check]`,
              statusTitle,
              `Peak 4-Wk Sum: ${$("kpi-468-peak").textContent} | Last 3 Wks: ${$("kpi-468-last3").textContent}`,
              `Next-Week Safe Cap: ${$("kpi-468-safe").textContent}`,
              `Free Local Calculator: https://digitalyiu.github.io/hkbosskit-web/`,
            ].join("\n");
        try {
          await navigator.clipboard.writeText(summary);
          const orig = copy468Btn.textContent;
          copy468Btn.textContent = COPY[currentLang].copied;
          setTimeout(() => { copy468Btn.textContent = orig; }, 1600);
        } catch {}
      });
    }

    const guideSearch = $("hk-guide-search");
    if (guideSearch) {
      guideSearch.addEventListener("input", () => {
        const q = (guideSearch.value || "").trim().toLowerCase();
        const items = document.querySelectorAll("#guides li");
        let shown = 0;
        items.forEach((li) => {
          const match = !q || li.textContent.toLowerCase().includes(q);
          li.style.display = match ? "" : "none";
          if (match) shown += 1;
        });
        const countEl = $("hk-guide-count");
        if (countEl) countEl.textContent = `${shown} / ${items.length}`;
      });
    }

    const xlsxTabs = document.querySelectorAll(".xlsx-tab");
    if (xlsxTabs.length) {
      xlsxTabs.forEach((btn) => {
        btn.addEventListener("click", () => {
          const target = btn.getAttribute("data-sheet");
          xlsxTabs.forEach((b) => b.classList.toggle("active", b === btn));
          ["468", "mpf", "final", "ird"].forEach((k) => {
            const pane = $(`xlsx-sheet-${k}`);
            if (pane) pane.classList.toggle("hidden", k !== target);
          });
          const fxEl = $("xlsx-formula-text");
          if (fxEl && btn.getAttribute("data-fx")) fxEl.textContent = btn.getAttribute("data-fx");
        });
      });
    }

    const leadForm = $("lead-form");
    if (leadForm) {
      leadForm.addEventListener("submit", async (ev) => {
        ev.preventDefault();
        const emailInput = $("lead-email");
        const statusEl = $("lead-status");
        const email = (emailInput?.value || "").trim();
        if (!email) return;
        const isZh = currentLang === "zh-HK";
        if (cfg.emailCaptureEndpoint) {
          try {
            const resp = await fetch(cfg.emailCaptureEndpoint, {
              method: "POST",
              headers: { "Content-Type": "application/json", Accept: "application/json" },
              body: JSON.stringify({ email, source: "hkbosskit-2027-checklist", lang: currentLang }),
            });
            if (resp.ok) {
              statusEl.textContent = isZh
                ? "✅ 已收到！《2027 港企合規清單》會發送至你嘅電郵。"
                : "✅ Sent! Check your inbox for the 2027 HK Compliance Checklist.";
              emailInput.value = "";
              return;
            }
          } catch {}
        }
        const subj = encodeURIComponent("索取免費《2027 港企 468 + eMPF + 雙糧合規核對清單》");
        const body = encodeURIComponent(`你好 HKBossKit 團隊，\n\n請發送免費《2027 港企合規自檢清單》至：${email}\n\n謝謝！`);
        window.location.href = `mailto:${cfg.contactEmail || "support@aipaydigital.com"}?subject=${subj}&body=${body}`;
        statusEl.textContent = isZh
          ? `✅ 已開啟電郵發送至 ${cfg.contactEmail}（亦可直接 WhatsApp +852 9488 4718 即時索取）`
          : `✅ Email draft opened to ${cfg.contactEmail} (or WhatsApp +852 9488 4718 for instant copy).`;
      });
    }

    applyLang("zh-HK");
  }

  document.addEventListener("DOMContentLoaded", init);
})();
