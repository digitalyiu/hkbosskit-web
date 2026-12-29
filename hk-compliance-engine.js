/**
 * HKBossKit (港企合規管家) — Verified 2026–2027 Hong Kong Statutory Compliance Engine
 * Pure deterministic UMD module (runs in Browser & Node.js node:test).
 *
 * Statutory Rules Covered:
 *  - 417/468 Continuous Contract Rule (Employment Ordinance Cap. 57, eff. 18 Jan 2026)
 *  - Statutory Minimum Wage HK$43.10/hr & HK$17,600/mo hours-recording cap (eff. 1 May 2026)
 *  - 713 Average Daily Wage (ADW) & 15 Statutory Holidays (2026–2027)
 *  - MPF 5% (HK$7,100 min / HK$30,000 cap -> HK$1,500) & eMPF (10th deadline, 5% surcharge)
 *  - Abolition of MPF Offsetting (eff. 1 May 2025) pre/post split + HK$390,000 cap
 *  - HKMA Faster Payment System (FPS) EMVCo Common QR Payload + CRC16-CCITT (0x1021)
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.HKBossEngine = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  const CONSTANTS_2026_27 = {
    MIN_WAGE_HOURLY: 43.1,
    HOURS_RECORD_THRESHOLD_MONTHLY: 17600,
    MPF_RATE: 0.05,
    MPF_MIN_RELEVANT_INCOME: 7100,
    MPF_MAX_RELEVANT_INCOME: 30000,
    MPF_MAX_CONTRIBUTION: 1500,
    LSP_WAGE_CAP: 22500,
    LSP_MAX_TOTAL_CAP: 390000,
    LSP_MULTIPLIER: 2 / 3,
    STATUTORY_HOLIDAYS_2026_27: 15,
    RULE_417_WEEKLY_HOURS: 17,
    RULE_468_WINDOW_HOURS: 68,
    RULE_468_AMBER_HOURS: 56,
  };

  function round2(n) {
    return Math.round((Number(n) + Number.EPSILON) * 100) / 100;
  }

  /**
   * 1) 417/468 Continuous Contract Rolling Checker (eff. 18 Jan 2026)
   * @param {number[]} weeklyHours Array of weekly hours worked (Week 1..N)
   */
  function evaluate468Rule(weeklyHours) {
    const hours = (weeklyHours || []).map((v) => Math.max(0, Number(v) || 0));
    const windows = [];
    let anyTriggered = false;
    let max4WeekSum = 0;

    for (let i = 0; i < hours.length; i++) {
      if (i < 3) {
        windows.push({
          weekIndex: i + 1,
          weekHours: hours[i],
          rolling4WeekSum: null,
          rule417: false,
          rule468: false,
          status: "building",
        });
        continue;
      }

      const slice = hours.slice(i - 3, i + 1);
      const sum4 = round2(slice.reduce((a, b) => a + b, 0));
      if (sum4 > max4WeekSum) max4WeekSum = sum4;

      const rule417 = slice.every((h) => h >= CONSTANTS_2026_27.RULE_417_WEEKLY_HOURS);
      const rule468 = sum4 >= CONSTANTS_2026_27.RULE_468_WINDOW_HOURS;
      const triggered = rule417 || rule468;
      if (triggered) anyTriggered = true;

      const status = triggered
        ? "triggered"
        : sum4 >= CONSTANTS_2026_27.RULE_468_AMBER_HOURS
        ? "warning"
        : "safe";

      windows.push({
        weekIndex: i + 1,
        weekHours: hours[i],
        rolling4WeekSum: sum4,
        rule417,
        rule468,
        status,
      });
    }

    // Compute safe cap for NEXT week so rolling 4-week sum stays <= 67.0 hrs
    const lastThree = hours.slice(-3);
    const lastThreeSum = round2(lastThree.reduce((a, b) => a + b, 0));
    const nextWeekSafeMaxHours =
      hours.length >= 3 ? round2(Math.max(0, 67 - lastThreeSum)) : null;

    const overallStatus = anyTriggered
      ? "triggered"
      : max4WeekSum >= CONSTANTS_2026_27.RULE_468_AMBER_HOURS ||
        (lastThree.length === 3 && lastThreeSum >= 52)
      ? "warning"
      : "safe";

    return {
      totalWeeks: hours.length,
      totalHours: round2(hours.reduce((a, b) => a + b, 0)),
      max4WeekSum,
      isContinuousContract: anyTriggered,
      overallStatus,
      lastThreeSum,
      nextWeekSafeMaxHours,
      windows,
    };
  }

  /**
   * 2) HK Payroll, Minimum Wage (HK$43.10), MPF / eMPF & 713 ADW Calculator
   */
  function calculatePayrollMpf713(input) {
    const monthlyWage = Math.max(0, Number(input.monthlyWage) || 0);
    const hoursWorked = Math.max(0, Number(input.hoursWorked) || 0);
    const total12mWages = Math.max(0, Number(input.total12mWages ?? monthlyWage * 12) || 0);
    const disregardedWages = Math.max(0, Number(input.disregardedWages) || 0);
    const disregardedDays = Math.max(0, Math.min(364, Number(input.disregardedDays) || 0));

    // MPF mandatory contributions
    const employerMpf = round2(
      Math.min(monthlyWage * CONSTANTS_2026_27.MPF_RATE, CONSTANTS_2026_27.MPF_MAX_CONTRIBUTION)
    );
    const employeeMpf =
      monthlyWage < CONSTANTS_2026_27.MPF_MIN_RELEVANT_INCOME
        ? 0
        : round2(
            Math.min(
              monthlyWage * CONSTANTS_2026_27.MPF_RATE,
              CONSTANTS_2026_27.MPF_MAX_CONTRIBUTION
            )
          );

    const netEmployeePay = round2(monthlyWage - employeeMpf);
    const totalEmployerCost = round2(monthlyWage + employerMpf);
    const lateSurcharge5Pct = round2((employerMpf + employeeMpf) * 0.05);

    // Minimum Wage & hours-recording check
    const effectiveHourlyRate = hoursWorked > 0 ? round2(monthlyWage / hoursWorked) : null;
    const minWageCompliant =
      effectiveHourlyRate === null
        ? true
        : effectiveHourlyRate >= CONSTANTS_2026_27.MIN_WAGE_HOURLY;
    const mustRecordHours = monthlyWage < CONSTANTS_2026_27.HOURS_RECORD_THRESHOLD_MONTHLY;

    // 713 Average Daily Wage (ADW)
    const eligibleWages12m = Math.max(0, total12mWages - disregardedWages);
    const eligibleDays12m = Math.max(1, 365 - disregardedDays);
    const adw713 = round2(eligibleWages12m / eligibleDays12m);
    const sicknessAllowanceDay = round2(adw713 * 0.8);

    return {
      monthlyWage,
      employerMpf,
      employeeMpf,
      totalMpfRemittance: round2(employerMpf + employeeMpf),
      lateSurcharge5Pct,
      netEmployeePay,
      totalEmployerCost,
      effectiveHourlyRate,
      minWageCompliant,
      mustRecordHours,
      adw713,
      statutoryHolidayDayPay: adw713,
      sicknessAllowanceDay,
    };
  }

  /**
   * 3) MPF Offsetting Abolition (eff. 1 May 2025) — Pre/Post Split LSP/SP Estimator
   */
  function calculateOffsettingLspSp(input) {
    const preYears = Math.max(0, Number(input.preTransitionYears) || 0);
    const postYears = Math.max(0, Number(input.postTransitionYears) || 0);
    const preWage = Math.max(0, Number(input.preTransitionMonthlyWage) || 0);
    const lastWage = Math.max(0, Number(input.lastMonthlyWage) || 0);
    const employerMpfAccrued = Math.max(0, Number(input.employerMpfAccrued) || 0);

    const cappedPreWage = Math.min(preWage, CONSTANTS_2026_27.LSP_WAGE_CAP);
    const cappedPostWage = Math.min(lastWage, CONSTANTS_2026_27.LSP_WAGE_CAP);

    let prePortion = round2(cappedPreWage * CONSTANTS_2026_27.LSP_MULTIPLIER * preYears);
    let postPortion = round2(cappedPostWage * CONSTANTS_2026_27.LSP_MULTIPLIER * postYears);

    let grossTotal = round2(prePortion + postPortion);
    let capApplied = false;
    if (grossTotal > CONSTANTS_2026_27.LSP_MAX_TOTAL_CAP) {
      // Statutory cap of HK$390,000 reduces post-transition excess first per Labour Dept rule
      const excess = round2(grossTotal - CONSTANTS_2026_27.LSP_MAX_TOTAL_CAP);
      if (postPortion >= excess) {
        postPortion = round2(postPortion - excess);
      } else {
        const rem = round2(excess - postPortion);
        postPortion = 0;
        prePortion = round2(Math.max(0, prePortion - rem));
      }
      grossTotal = CONSTANTS_2026_27.LSP_MAX_TOTAL_CAP;
      capApplied = true;
    }

    // Employer Mandatory MPF can ONLY offset pre-transition portion
    const mpfOffsetUsed = round2(Math.min(prePortion, employerMpfAccrued));
    const netPreCash = round2(prePortion - mpfOffsetUsed);
    const netPostCashBeforeSubsidy = postPortion;
    const totalEmployerCashBeforeSubsidy = round2(netPreCash + netPostCashBeforeSubsidy);

    // Year 1-3 Gov Subsidy Scheme estimate (within first HK$500K annual aggregate: employer share = 50% capped at HK$3,000/employee)
    const govSubsidyYr1to3EmployerShare = round2(Math.min(postPortion * 0.5, 3000));
    const estimatedGovSubsidyYr1to3 = round2(Math.max(0, postPortion - govSubsidyYr1to3EmployerShare));

    return {
      prePortion,
      postPortion,
      grossTotal,
      capApplied,
      mpfOffsetUsed,
      netPreCash,
      netPostCashBeforeSubsidy,
      totalEmployerCashBeforeSubsidy,
      govSubsidyYr1to3EmployerShare,
      estimatedGovSubsidyYr1to3,
      netCashAfterYr1to3Subsidy: round2(netPreCash + govSubsidyYr1to3EmployerShare),
    };
  }

  /**
   * 4) HKMA FPS EMVCo Common QR Payload Generator + CRC16-CCITT (0x1021, init 0xFFFF)
   */
  function tlv(tag, value) {
    const str = String(value);
    const len = String(str.length).padStart(2, "0");
    return `${tag}${len}${str}`;
  }

  function crc16Ccitt(str) {
    let crc = 0xffff;
    for (let i = 0; i < str.length; i++) {
      crc ^= str.charCodeAt(i) << 8;
      for (let bit = 0; bit < 8; bit++) {
        if ((crc & 0x8000) !== 0) {
          crc = ((crc << 1) ^ 0x1021) & 0xffff;
        } else {
          crc = (crc << 1) & 0xffff;
        }
      }
    }
    return crc.toString(16).toUpperCase().padStart(4, "0");
  }

  function sanitizeAscii(text, maxLen) {
    const cleaned = String(text || "")
      .replace(/[^\x20-\x7E]/g, "")
      .trim();
    return (cleaned || "HK MERCHANT").slice(0, maxLen);
  }

  function normalizeHkMobile(raw) {
    const digits = String(raw || "").replace(/\D/g, "");
    if (digits.length === 8) return `+852-${digits}`;
    if (digits.startsWith("852") && digits.length === 11) {
      return `+852-${digits.slice(3)}`;
    }
    return String(raw || "").trim();
  }

  function buildFpsEmvQrPayload({
    proxyType = "fps_id", // "fps_id" | "mobile" | "email"
    proxyValue = "100000001",
    amountHkd = 0,
    reference = "",
    merchantName = "HKBossKit Studio",
  }) {
    const amountNum = round2(Math.max(0, Number(amountHkd) || 0));
    const isDynamic = amountNum > 0;

    let subTag = "02";
    let cleanProxy = String(proxyValue || "").trim();
    if (proxyType === "mobile") {
      subTag = "03";
      cleanProxy = normalizeHkMobile(cleanProxy);
    } else if (proxyType === "email") {
      subTag = "04";
    }

    const merchantAccount = tlv("00", "hk.com.hkicl") + tlv(subTag, cleanProxy || "100000001");

    let payload = "";
    payload += tlv("00", "01"); // Payload Format Indicator
    payload += tlv("01", isDynamic ? "12" : "11"); // Dynamic vs Static
    payload += tlv("26", merchantAccount); // HK FPS Merchant Account Info
    payload += tlv("52", "0000"); // Merchant Category Code
    payload += tlv("53", "344"); // Currency: 344 = HKD
    if (isDynamic) {
      payload += tlv("54", amountNum.toFixed(2));
    }
    payload += tlv("58", "HK");
    payload += tlv("59", sanitizeAscii(merchantName, 25));
    payload += tlv("60", "HK");

    const cleanRef = sanitizeAscii(reference, 25);
    if (cleanRef && reference && reference.trim()) {
      payload += tlv("62", tlv("05", cleanRef));
    }

    const withoutCrc = payload + "6304";
    const checksum = crc16Ccitt(withoutCrc);
    return withoutCrc + checksum;
  }

  /**
   * 5) HK Termination Final Pay, Notice Period (Cap. 57 s.6-7), Statutory Annual Leave (7-14d) & 7-Day Deadline
   */
  function getStatutoryAnnualLeaveDays(completedYears) {
    const yrs = Math.floor(Math.max(0, Number(completedYears) || 0));
    if (yrs < 1) return 0;
    if (yrs <= 2) return 7;
    return Math.min(14, 7 + (yrs - 2));
  }

  function addCalendarDays(isoDate, days) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(isoDate || "").trim());
    if (!m) return null;
    const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
    d.setUTCDate(d.getUTCDate() + days);
    const yyyy = d.getUTCFullYear();
    const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
    const dd = String(d.getUTCDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  }

  function calculateTerminationFinalPay(input) {
    const stage = input.stage || "confirmed"; // "probation_m1" | "probation_after_m1" | "confirmed"
    const contractNoticeDays = Math.max(0, Number(input.contractNoticeDays) || 0);
    const adw713 = Math.max(0, Number(input.adw713) || 0);
    const amw713 = Math.max(0, Number(input.amw713 ?? adw713 * 30) || 0);
    const completedYears = Math.max(0, Number(input.completedYears) || 0);
    const untakenAnnualLeaveDays = Math.max(0, Number(input.untakenAnnualLeaveDays) || 0);
    const outstandingWages = Math.max(0, Number(input.outstandingWages) || 0);
    const terminationDate = input.terminationDate || "2027-01-31";

    let requiredNoticeDays = 0;
    let useMonthlyFormula = false;

    if (stage === "probation_m1") {
      // Cap. 57 s.6(3)(a) & s.6(3A)(a): 0 days notice during 1st month of probation even if contract states otherwise
      requiredNoticeDays = 0;
    } else if (stage === "probation_after_m1") {
      requiredNoticeDays = Math.max(7, contractNoticeDays || 7);
    } else {
      if (contractNoticeDays > 0) {
        requiredNoticeDays = Math.max(7, contractNoticeDays);
      } else {
        requiredNoticeDays = 30;
        useMonthlyFormula = true;
      }
    }

    const paymentInLieuOfNotice =
      requiredNoticeDays === 0
        ? 0
        : useMonthlyFormula
        ? round2(amw713)
        : round2(adw713 * requiredNoticeDays);

    const statutoryAnnualLeaveDays = getStatutoryAnnualLeaveDays(completedYears);
    const untakenLeavePay = round2(adw713 * untakenAnnualLeaveDays);
    const totalFinalPayment = round2(outstandingWages + paymentInLieuOfNotice + untakenLeavePay);
    const finalPayDeadlineDate = addCalendarDays(terminationDate, 7);

    return {
      stage,
      requiredNoticeDays,
      useMonthlyFormula,
      paymentInLieuOfNotice,
      statutoryAnnualLeaveDays,
      untakenAnnualLeaveDays,
      untakenLeavePay,
      outstandingWages: round2(outstandingWages),
      totalFinalPayment,
      terminationDate,
      finalPayDeadlineDate,
    };
  }

  return {
    CONSTANTS_2026_27,
    round2,
    evaluate468Rule,
    calculatePayrollMpf713,
    calculateOffsettingLspSp,
    crc16Ccitt,
    buildFpsEmvQrPayload,
    getStatutoryAnnualLeaveDays,
    calculateTerminationFinalPay,
  };
});

