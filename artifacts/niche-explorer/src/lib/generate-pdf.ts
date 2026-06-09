import jsPDF from "jspdf";
import type { NicheData } from "./data";

const DARK_BG = [13, 17, 23] as const;
const DARK_CARD = [22, 27, 34] as const;
const BORDER = [48, 54, 61] as const;
const PRIMARY = [56, 189, 248] as const;
const TEXT_PRIMARY = [230, 237, 243] as const;
const TEXT_MUTED = [110, 118, 129] as const;
const GREEN = [63, 185, 80] as const;
const YELLOW = [210, 153, 34] as const;

function rgb(c: readonly [number, number, number]) {
  return { r: c[0], g: c[1], b: c[2] };
}

function setFill(doc: jsPDF, c: readonly [number, number, number]) {
  doc.setFillColor(c[0], c[1], c[2]);
}

function setDraw(doc: jsPDF, c: readonly [number, number, number]) {
  doc.setDrawColor(c[0], c[1], c[2]);
}

function setTextColor(doc: jsPDF, c: readonly [number, number, number]) {
  doc.setTextColor(c[0], c[1], c[2]);
}

function wrapText(doc: jsPDF, text: string, x: number, maxWidth: number, lineHeight: number, startY: number): number {
  const lines = doc.splitTextToSize(text, maxWidth);
  lines.forEach((line: string, i: number) => {
    doc.text(line, x, startY + i * lineHeight);
  });
  return startY + lines.length * lineHeight;
}

function sectionHeader(doc: jsPDF, label: string, y: number, pageW: number, margin: number) {
  const contentW = pageW - margin * 2;
  setFill(doc, DARK_CARD);
  doc.roundedRect(margin, y - 5, contentW, 10, 1, 1, "F");
  setTextColor(doc, PRIMARY);
  doc.setFontSize(7);
  doc.setFont("helvetica", "bold");
  doc.text(label.toUpperCase(), margin + 6, y + 1.5);
  return y + 9;
}

function pill(doc: jsPDF, label: string, value: string, x: number, y: number, w: number) {
  setFill(doc, DARK_CARD);
  setDraw(doc, BORDER);
  doc.setLineWidth(0.3);
  doc.roundedRect(x, y, w, 14, 2, 2, "FD");
  setTextColor(doc, TEXT_MUTED);
  doc.setFontSize(6);
  doc.setFont("helvetica", "normal");
  doc.text(label.toUpperCase(), x + 5, y + 5.5);
  setTextColor(doc, TEXT_PRIMARY);
  doc.setFontSize(8.5);
  doc.setFont("helvetica", "bold");
  doc.text(value, x + 5, y + 11.5);
}

function checkIfNewPage(doc: jsPDF, y: number, pageH: number, margin: number): number {
  if (y > pageH - margin - 20) {
    doc.addPage();
    setFill(doc, DARK_BG);
    const pw = doc.internal.pageSize.getWidth();
    const ph = doc.internal.pageSize.getHeight();
    doc.rect(0, 0, pw, ph, "F");
    return margin + 10;
  }
  return y;
}

export function generateLaunchPlanPDF(niche: NicheData, matchScore: number) {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 15;
  const contentW = pageW - margin * 2;

  // --- BACKGROUND ---
  setFill(doc, DARK_BG);
  doc.rect(0, 0, pageW, pageH, "F");

  let y = margin;

  // --- HEADER BAR ---
  setFill(doc, DARK_CARD);
  doc.rect(0, 0, pageW, 38, "F");
  setFill(doc, PRIMARY);
  doc.rect(0, 38, pageW, 0.8, "F");

  // Rank badge
  setFill(doc, PRIMARY);
  doc.roundedRect(margin, 8, 22, 10, 1.5, 1.5, "F");
  setTextColor(doc, [10, 20, 30]);
  doc.setFontSize(6.5);
  doc.setFont("helvetica", "bold");
  doc.text("TOP MATCH", margin + 11, 14.2, { align: "center" });

  // Match % badge
  const matchTxt = `${matchScore}% FIT`;
  const matchW = doc.getTextWidth(matchTxt) + 10;
  setFill(doc, [20, 30, 40]);
  setDraw(doc, BORDER);
  doc.setLineWidth(0.3);
  doc.roundedRect(margin + 25, 8, matchW, 10, 1.5, 1.5, "FD");
  setTextColor(doc, GREEN);
  doc.setFontSize(6.5);
  doc.setFont("helvetica", "bold");
  doc.text(matchTxt, margin + 25 + matchW / 2, 14.2, { align: "center" });

  // Niche title
  setTextColor(doc, TEXT_PRIMARY);
  doc.setFontSize(16);
  doc.setFont("helvetica", "bold");
  doc.text(niche.name, margin, 33);

  // Generated date top right
  setTextColor(doc, TEXT_MUTED);
  doc.setFontSize(6);
  doc.setFont("helvetica", "normal");
  const dateStr = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
  doc.text(`Generated ${dateStr}`, pageW - margin, 14, { align: "right" });
  doc.text("Online Niche Explorer", pageW - margin, 9, { align: "right" });

  y = 50;

  // --- KEY STATS PILLS ---
  const pillW = (contentW - 12) / 4;
  pill(doc, "Income (Month 3+)", niche.incomeRange, margin, y, pillW);
  pill(doc, "Startup Capital", niche.startupCost, margin + pillW + 4, y, pillW);
  pill(doc, "Days to Launch", `${niche.launchDays}d`, margin + (pillW + 4) * 2, y, pillW);
  pill(doc, "Overall Score", `${niche.total}/90`, margin + (pillW + 4) * 3, y, pillW);

  y += 22;

  // --- OVERVIEW ---
  y = sectionHeader(doc, "Overview", y, pageW, margin);
  y += 3;
  setTextColor(doc, TEXT_PRIMARY);
  doc.setFontSize(8.5);
  doc.setFont("helvetica", "normal");
  y = wrapText(doc, niche.overview, margin + 4, contentW - 8, 5, y);

  y += 4;
  setTextColor(doc, TEXT_MUTED);
  doc.setFontSize(7);
  doc.setFont("helvetica", "bold");
  doc.text("TARGET AUDIENCE", margin + 4, y);
  y += 4;
  setTextColor(doc, TEXT_PRIMARY);
  doc.setFontSize(8.5);
  doc.setFont("helvetica", "normal");
  y = wrapText(doc, niche.targetAudience, margin + 4, contentW - 8, 5, y);

  y += 6;

  // --- PRICING TIERS ---
  y = checkIfNewPage(doc, y, pageH, margin);
  y = sectionHeader(doc, "Pricing Tiers", y, pageW, margin);
  y += 4;

  const tierW = (contentW - 8) / niche.pricing.length;
  niche.pricing.forEach((tier, i) => {
    const tx = margin + i * (tierW + 4);
    setFill(doc, DARK_CARD);
    setDraw(doc, BORDER);
    doc.setLineWidth(0.3);
    doc.roundedRect(tx, y, tierW, 20, 2, 2, "FD");

    setTextColor(doc, TEXT_MUTED);
    doc.setFontSize(6);
    doc.setFont("helvetica", "normal");
    doc.text(tier.tier.toUpperCase(), tx + 5, y + 6);

    setTextColor(doc, PRIMARY);
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.text(tier.price, tx + 5, y + 13);

    setTextColor(doc, TEXT_MUTED);
    doc.setFontSize(6.5);
    doc.setFont("helvetica", "normal");
    const inclLines = doc.splitTextToSize(tier.includes, tierW - 10);
    inclLines.slice(0, 2).forEach((ln: string, li: number) => {
      doc.text(ln, tx + 5, y + 18 + li * 4);
    });
  });

  y += 30;

  // --- 7-DAY PLAN ---
  y = checkIfNewPage(doc, y, pageH, margin);
  y = sectionHeader(doc, "7-Day Launch Plan", y, pageW, margin);
  y += 4;

  niche.sevenDayPlan.forEach((dayItem) => {
    y = checkIfNewPage(doc, y, pageH, margin);

    const dayTextLines = doc.splitTextToSize(dayItem.action, contentW - 26);
    const rowH = Math.max(12, dayTextLines.length * 4.5 + 7);

    setFill(doc, DARK_CARD);
    setDraw(doc, BORDER);
    doc.setLineWidth(0.3);
    doc.roundedRect(margin, y, contentW, rowH, 1.5, 1.5, "FD");

    // Day badge
    setFill(doc, [20, 45, 65]);
    doc.roundedRect(margin + 3, y + (rowH - 8) / 2, 14, 8, 1, 1, "F");
    setTextColor(doc, PRIMARY);
    doc.setFontSize(7);
    doc.setFont("helvetica", "bold");
    doc.text(`D${dayItem.day}`, margin + 10, y + (rowH - 8) / 2 + 5.5, { align: "center" });

    setTextColor(doc, TEXT_PRIMARY);
    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    dayTextLines.forEach((line: string, li: number) => {
      doc.text(line, margin + 21, y + 7 + li * 4.5);
    });

    y += rowH + 2.5;
  });

  y += 4;

  // --- ACQUISITION FUNNEL ---
  y = checkIfNewPage(doc, y, pageH, margin);
  y = sectionHeader(doc, "Client Acquisition Funnel", y, pageW, margin);
  y += 4;

  niche.funnelSteps.forEach((step, i) => {
    y = checkIfNewPage(doc, y, pageH, margin);
    const stepLines = doc.splitTextToSize(step, contentW - 22);
    const stepH = Math.max(10, stepLines.length * 4.5 + 6);

    setFill(doc, DARK_CARD);
    setDraw(doc, BORDER);
    doc.setLineWidth(0.3);
    doc.roundedRect(margin, y, contentW, stepH, 1.5, 1.5, "FD");

    // Step number
    setTextColor(doc, TEXT_MUTED);
    doc.setFontSize(6);
    doc.setFont("helvetica", "bold");
    doc.text(`${i + 1}`, margin + 5, y + stepH / 2 + 2, { align: "center" });

    // Arrow connector (not for last step)
    if (i < niche.funnelSteps.length - 1) {
      setFill(doc, PRIMARY);
      doc.rect(margin + contentW / 2 - 0.3, y + stepH + 0.5, 0.6, 1.5, "F");
    }

    setTextColor(doc, TEXT_PRIMARY);
    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    stepLines.forEach((line: string, li: number) => {
      doc.text(line, margin + 12, y + 7 + li * 4.5);
    });

    y += stepH + 3;
  });

  y += 2;

  // --- LEAD MAGNETS ---
  y = checkIfNewPage(doc, y, pageH, margin);
  y = sectionHeader(doc, "Lead Magnets", y, pageW, margin);
  y += 4;

  niche.leadMagnets.forEach((lm) => {
    y = checkIfNewPage(doc, y, pageH, margin);
    const lmLines = doc.splitTextToSize(lm, contentW - 16);
    const lmH = Math.max(9, lmLines.length * 4.5 + 5);

    setFill(doc, DARK_CARD);
    setDraw(doc, BORDER);
    doc.setLineWidth(0.3);
    doc.roundedRect(margin, y, contentW, lmH, 1.5, 1.5, "FD");

    setFill(doc, GREEN);
    doc.circle(margin + 6, y + lmH / 2, 1.2, "F");

    setTextColor(doc, TEXT_PRIMARY);
    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    lmLines.forEach((line: string, li: number) => {
      doc.text(line, margin + 12, y + 6.5 + li * 4.5);
    });
    y += lmH + 2.5;
  });

  y += 4;

  // --- STRENGTHS & WEAKNESSES ---
  y = checkIfNewPage(doc, y, pageH, margin);
  y = sectionHeader(doc, "Strengths & Weaknesses", y, pageW, margin);
  y += 4;

  const swW = (contentW - 6) / 2;

  // Strengths box
  setFill(doc, [15, 35, 20]);
  setDraw(doc, [30, 70, 40]);
  doc.setLineWidth(0.3);
  const strengthLines = doc.splitTextToSize(niche.strengths, swW - 10);
  const swH = Math.max(24, strengthLines.length * 4.5 + 14);
  doc.roundedRect(margin, y, swW, swH, 2, 2, "FD");
  setTextColor(doc, GREEN);
  doc.setFontSize(6.5);
  doc.setFont("helvetica", "bold");
  doc.text("STRENGTHS", margin + 5, y + 7);
  setTextColor(doc, TEXT_PRIMARY);
  doc.setFontSize(7.5);
  doc.setFont("helvetica", "normal");
  strengthLines.forEach((line: string, li: number) => {
    doc.text(line, margin + 5, y + 13 + li * 4.5);
  });

  // Weaknesses box
  setFill(doc, [35, 20, 15]);
  setDraw(doc, [70, 40, 30]);
  doc.setLineWidth(0.3);
  const weaknessLines = doc.splitTextToSize(niche.weaknesses, swW - 10);
  const wwH = Math.max(24, weaknessLines.length * 4.5 + 14);
  const swMaxH = Math.max(swH, wwH);
  doc.roundedRect(margin + swW + 6, y, swW, swMaxH, 2, 2, "FD");
  setTextColor(doc, YELLOW);
  doc.setFontSize(6.5);
  doc.setFont("helvetica", "bold");
  doc.text("WEAKNESSES", margin + swW + 11, y + 7);
  setTextColor(doc, TEXT_PRIMARY);
  doc.setFontSize(7.5);
  doc.setFont("helvetica", "normal");
  weaknessLines.forEach((line: string, li: number) => {
    doc.text(line, margin + swW + 11, y + 13 + li * 4.5);
  });

  y += swMaxH + 6;

  // --- RECOMMENDED ANGLE ---
  y = checkIfNewPage(doc, y, pageH, margin);
  y = sectionHeader(doc, "Recommended Angle", y, pageW, margin);
  y += 4;

  setFill(doc, [18, 25, 40]);
  setDraw(doc, [40, 60, 100]);
  doc.setLineWidth(0.3);
  const angleLines = doc.splitTextToSize(niche.recommendedAngle, contentW - 14);
  const angleH = Math.max(14, angleLines.length * 5 + 10);
  doc.roundedRect(margin, y, contentW, angleH, 2, 2, "FD");
  setFill(doc, PRIMARY);
  doc.rect(margin, y, 2.5, angleH, "F");
  setTextColor(doc, TEXT_PRIMARY);
  doc.setFontSize(8.5);
  doc.setFont("helvetica", "italic");
  angleLines.forEach((line: string, li: number) => {
    doc.text(line, margin + 9, y + 8 + li * 5);
  });

  y += angleH + 6;

  // --- UPSELLS ---
  y = checkIfNewPage(doc, y, pageH, margin);
  y = sectionHeader(doc, "Upsell Opportunities", y, pageW, margin);
  y += 4;

  niche.upsells.forEach((upsell) => {
    y = checkIfNewPage(doc, y, pageH, margin);
    const upsellLines = doc.splitTextToSize(upsell, contentW - 16);
    const upsellH = Math.max(9, upsellLines.length * 4.5 + 5);

    setFill(doc, DARK_CARD);
    setDraw(doc, BORDER);
    doc.setLineWidth(0.3);
    doc.roundedRect(margin, y, contentW, upsellH, 1.5, 1.5, "FD");

    setFill(doc, PRIMARY);
    doc.circle(margin + 6, y + upsellH / 2, 1.2, "F");

    setTextColor(doc, TEXT_PRIMARY);
    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    upsellLines.forEach((line: string, li: number) => {
      doc.text(line, margin + 12, y + 6.5 + li * 4.5);
    });
    y += upsellH + 2.5;
  });

  y += 6;

  // --- FOOTER on every page ---
  const totalPages = (doc.internal as unknown as { getNumberOfPages: () => number }).getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    setFill(doc, DARK_BG);
    doc.rect(0, pageH - 12, pageW, 12, "F");
    setFill(doc, BORDER);
    doc.rect(0, pageH - 12, pageW, 0.5, "F");

    setTextColor(doc, TEXT_MUTED);
    doc.setFontSize(6);
    doc.setFont("helvetica", "normal");
    doc.text("Online Niche Explorer — Personalized Launch Plan", margin, pageH - 4.5);
    doc.text(`Page ${p} of ${totalPages}`, pageW - margin, pageH - 4.5, { align: "right" });
    setTextColor(doc, [40, 50, 60]);
    doc.text("Research-based niche intelligence for solo operators", pageW / 2, pageH - 4.5, { align: "center" });
  }

  const fileName = `${niche.name.replace(/[^a-z0-9]/gi, "-").toLowerCase()}-launch-plan.pdf`;
  doc.save(fileName);
}
