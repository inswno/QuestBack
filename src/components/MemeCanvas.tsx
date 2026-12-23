import { useEffect, useRef } from 'react';
import { MEME_BURNING_DUCK_IMAGE } from '../lib/gameData';
import type { MemeTemplateId } from '../types/game';

interface MemeCanvasProps {
  templateId: MemeTemplateId;
  topText: string;
  bottomText: string;
  sticker: string;
  textColor: string;
  canvasRef?: React.RefObject<HTMLCanvasElement | null>;
  className?: string;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawScene(ctx: CanvasRenderingContext2D, w: number, h: number, templateId: MemeTemplateId) {
  if (templateId === 'meeting_scroll') {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#0f2438');
    grad.addColorStop(1, '#1e3a5f');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Mini calculator on the left
    ctx.fillStyle = '#334155';
    drawRoundedRect(ctx, 76, 175, 190, 265, 22);
    ctx.fill();
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.fillStyle = '#064e3b';
    drawRoundedRect(ctx, 98, 200, 146, 56, 10);
    ctx.fill();
    ctx.fillStyle = '#6ee7b7';
    ctx.font = 'bold 26px "JetBrains Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillText('-1.000', 234, 238);
    ctx.textAlign = 'left';
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        ctx.fillStyle = r === 2 && c === 2 ? '#f59e0b' : '#475569';
        drawRoundedRect(ctx, 102 + c * 49, 276 + r * 48, 38, 36, 8);
        ctx.fill();
      }
    }

    // Giant bank reconciliation ledger scroll
    ctx.fillStyle = '#fef3c7';
    drawRoundedRect(ctx, 305, 118, 415, 364, 22);
    ctx.fill();
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 8;
    ctx.stroke();
    ctx.fillStyle = '#d97706';
    drawRoundedRect(ctx, 285, 106, 455, 34, 17);
    ctx.fill();
    drawRoundedRect(ctx, 285, 458, 455, 34, 17);
    ctx.fill();

    ctx.fillStyle = '#78350f';
    ctx.font = 'bold 22px "JetBrains Mono", monospace';
    ctx.fillText('MUTASI BANK - HAL 48/48', 338, 182);

    const rows = [
      { label: 'TRSF #8812', ok: true },
      { label: 'TRSF #8813', ok: true },
      { label: 'FEE ADMIN', ok: true },
      { label: '??? Rp 1.000', ok: false },
    ];
    rows.forEach((row, i) => {
      const y = 212 + i * 56;
      ctx.fillStyle = row.ok ? '#fde68a' : '#fecdd3';
      drawRoundedRect(ctx, 336, y, 352, 42, 10);
      ctx.fill();
      ctx.fillStyle = row.ok ? '#78350f' : '#9f1239';
      ctx.font = 'bold 21px "JetBrains Mono", monospace';
      ctx.fillText(row.label, 354, y + 28);
      ctx.fillStyle = row.ok ? '#059669' : '#e11d48';
      ctx.font = 'bold 22px "JetBrains Mono", monospace';
      ctx.textAlign = 'right';
      ctx.fillText(row.ok ? 'KLOP' : 'SELISIH!', 670, y + 28);
      ctx.textAlign = 'left';
    });
    return;
  }

  if (templateId === 'friday_deploy') {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#3f0f24');
    grad.addColorStop(1, '#111827');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Big red e-Filing SPT submit console
    ctx.fillStyle = '#334155';
    drawRoundedRect(ctx, 180, 310, 440, 185, 28);
    ctx.fill();
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 6;
    ctx.stroke();

    const btnGlow = ctx.createRadialGradient(400, 305, 15, 400, 305, 160);
    btnGlow.addColorStop(0, 'rgba(244,63,94,0.65)');
    btnGlow.addColorStop(1, 'rgba(244,63,94,0)');
    ctx.fillStyle = btnGlow;
    ctx.fillRect(180, 145, 440, 240);

    ctx.fillStyle = '#e11d48';
    ctx.beginPath();
    ctx.ellipse(400, 330, 130, 62, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fb7185';
    ctx.beginPath();
    ctx.ellipse(400, 298, 130, 58, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fff';
    ctx.font = 'bold 30px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('LAPOR SPT', 400, 309);

    // Deadline countdown / HP bar
    ctx.fillStyle = '#0f172a';
    drawRoundedRect(ctx, 215, 425, 370, 34, 17);
    ctx.fill();
    ctx.fillStyle = '#f43f5e';
    drawRoundedRect(ctx, 221, 431, 42, 22, 11);
    ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 20px "JetBrains Mono", monospace';
    ctx.fillText('BATAS PAJAK: 5 MENIT!', 418, 449);
    ctx.textAlign = 'left';
    return;
  }

  if (templateId === 'client_approve') {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#0f3f3c');
    grad.addColorStop(1, '#111827');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Stack of messy reimbursement receipts & invoices
    const labels = [
      { file: 'STRUK_BLUR.jpg', note: 'Total kepotong!' },
      { file: 'NOTA_KUSUT.pdf', note: 'Tanggal hilang' },
      { file: 'INVOICE_REV3.pdf', note: 'Salah NPWP' },
      { file: 'REIMBURSE_FIX.pdf', note: 'Minta cair hari ini' },
    ];
    labels.forEach((item, idx) => {
      const offset = idx * 24;
      ctx.save();
      ctx.translate(390, 300);
      ctx.rotate(-0.09 + idx * 0.06);
      ctx.fillStyle = idx === 3 ? '#fef3c7' : '#f1f5f9';
      drawRoundedRect(ctx, -185 + offset * 0.5, -130 + offset * 0.4, 355, 210, 18);
      ctx.fill();
      ctx.strokeStyle = idx === 3 ? '#f59e0b' : '#475569';
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 25px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(item.file, -8 + offset * 0.5, -18 + offset * 0.4);
      ctx.fillStyle = '#e11d48';
      ctx.font = 'bold 22px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(item.note, -8 + offset * 0.5, 28 + offset * 0.4);
      ctx.restore();
    });
    ctx.textAlign = 'left';
    return;
  }

  if (templateId === 'demo_bug') {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#0b192c');
    grad.addColorStop(1, '#1e3a5f');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Split screen card: Draft Excel vs Hasil Audit
    ctx.fillStyle = '#064e3b';
    drawRoundedRect(ctx, 48, 125, 336, 350, 24);
    ctx.fill();
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 6;
    ctx.stroke();

    ctx.fillStyle = '#4c0519';
    drawRoundedRect(ctx, 416, 125, 336, 350, 24);
    ctx.fill();
    ctx.strokeStyle = '#f43f5e';
    ctx.lineWidth = 6;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#6ee7b7';
    ctx.font = 'bold 28px "JetBrains Mono", monospace';
    ctx.fillText('DRAFT EXCEL', 216, 200);
    ctx.font = 'bold 70px "Bricolage Grotesque", sans-serif';
    ctx.fillText('Rp 0', 216, 310);
    ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#d1fae5';
    ctx.fillText('Neraca Balance', 216, 370);

    ctx.fillStyle = '#fda4af';
    ctx.font = 'bold 28px "JetBrains Mono", monospace';
    ctx.fillText('HASIL AUDIT', 584, 200);
    ctx.font = 'bold 64px "Bricolage Grotesque", sans-serif';
    ctx.fillText('REVISI!', 584, 310);
    ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#ffe4e6';
    ctx.fillText('Pos akun ketuker', 584, 370);
    ctx.textAlign = 'left';
    return;
  }

  if (templateId === 'ai_audit') {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#0a1f2c');
    grad.addColorStop(1, '#113a45');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Mini spreadsheet window
    ctx.fillStyle = '#0f172a';
    drawRoundedRect(ctx, 64, 130, 380, 330, 20);
    ctx.fill();
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 5;
    ctx.stroke();

    ctx.fillStyle = '#064e3b';
    drawRoundedRect(ctx, 84, 152, 340, 44, 10);
    ctx.fill();
    ctx.fillStyle = '#6ee7b7';
    ctx.font = 'bold 20px "JetBrains Mono", monospace';
    ctx.fillText('fx =SUM(A1:Z999)', 102, 181);

    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 3; c++) {
        ctx.fillStyle = r === 3 && c === 2 ? '#7f1d1d' : '#1e293b';
        drawRoundedRect(ctx, 84 + c * 116, 214 + r * 58, 106, 46, 8);
        ctx.fill();
        ctx.fillStyle = r === 3 && c === 2 ? '#fda4af' : '#cbd5e1';
        ctx.font = 'bold 18px "JetBrains Mono", monospace';
        ctx.fillText(
          r === 3 && c === 2 ? '#REF!' : c === 2 ? 'OK' : `B${r + 1}`,
          104 + c * 116,
          244 + r * 58
        );
      }
    }

    // AI assistant bubble card
    ctx.fillStyle = '#fef3c7';
    drawRoundedRect(ctx, 470, 175, 266, 235, 24);
    ctx.fill();
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#92400e';
    ctx.font = 'bold 22px "JetBrains Mono", monospace';
    ctx.fillText('AI COPILOT 2027', 603, 224);
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 26px "Bricolage Grotesque", sans-serif';
    ctx.fillText('Cek 1 rumus?', 603, 282);
    ctx.fillStyle = '#047857';
    ctx.font = 'bold 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Sekalian saya buat', 603, 330);
    ctx.fillText('50 slide strategi!', 603, 358);
    ctx.textAlign = 'left';
    return;
  }

  if (templateId === 'doom_spending') {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#1e1b2e');
    grad.addColorStop(1, '#3b1525');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Chart baseline card
    ctx.fillStyle = 'rgba(15, 23, 34, 0.8)';
    drawRoundedRect(ctx, 88, 120, 624, 360, 24);
    ctx.fill();
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Baseline
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(140, 412);
    ctx.lineTo(660, 412);
    ctx.stroke();

    // Budget bar (neat & small)
    ctx.fillStyle = '#10b981';
    drawRoundedRect(ctx, 195, 290, 150, 122, 16);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#d1fae5';
    ctx.font = 'bold 22px "JetBrains Mono", monospace';
    ctx.fillText('BUDGET', 270, 448);
    ctx.fillStyle = '#052e16';
    ctx.font = 'bold 26px "JetBrains Mono", monospace';
    ctx.fillText('100%', 270, 362);

    // Actual bar (bursting sky high!)
    ctx.fillStyle = '#f43f5e';
    drawRoundedRect(ctx, 435, 138, 150, 274, 16);
    ctx.fill();
    ctx.fillStyle = '#fda4af';
    ctx.font = 'bold 22px "JetBrains Mono", monospace';
    ctx.fillText('REALITA', 510, 448);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px "JetBrains Mono", monospace';
    ctx.fillText('284%', 510, 255);
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('+ Tools SaaS', 510, 290);
    ctx.textAlign = 'left';
    return;
  }

  if (templateId === 'cashflow_roller') {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#0b192c');
    grad.addColorStop(1, '#102a43');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Grid backdrop
    ctx.strokeStyle = 'rgba(148,163,184,0.16)';
    ctx.lineWidth = 2;
    for (let x = 80; x <= 720; x += 80) {
      ctx.beginPath();
      ctx.moveTo(x, 120);
      ctx.lineTo(x, 470);
      ctx.stroke();
    }
    for (let y = 140; y <= 460; y += 64) {
      ctx.beginPath();
      ctx.moveTo(80, y);
      ctx.lineTo(720, y);
      ctx.stroke();
    }

    // Rollercoaster cashflow line
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(90, 390);
    ctx.lineTo(220, 155);
    ctx.lineTo(310, 175);
    ctx.lineTo(445, 435);
    ctx.lineTo(575, 295);
    ctx.lineTo(705, 442);
    ctx.stroke();

    // High point marker
    ctx.fillStyle = '#10b981';
    ctx.beginPath();
    ctx.arc(220, 155, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6ee7b7';
    ctx.font = 'bold 22px "JetBrains Mono", monospace';
    ctx.fillText('PAGI: SULTAN', 120, 134);

    // Low point marker
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.arc(445, 435, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fda4af';
    ctx.fillText('SORE: BAYAR VENDOR', 340, 474);
    return;
  }

  if (templateId === 'soft_close') {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#172554');
    grad.addColorStop(1, '#0f172a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Calendar card H+2
    ctx.fillStyle = '#f8fafc';
    drawRoundedRect(ctx, 110, 150, 230, 270, 24);
    ctx.fill();
    ctx.fillStyle = '#f59e0b';
    drawRoundedRect(ctx, 110, 150, 230, 68, 24);
    ctx.fill();
    ctx.fillRect(110, 190, 230, 28);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 24px "JetBrains Mono", monospace';
    ctx.fillText('TARGET', 225, 194);
    ctx.font = 'bold 92px "Bricolage Grotesque", sans-serif';
    ctx.fillText('H+2', 225, 336);
    ctx.font = 'bold 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#475569';
    ctx.fillText('Soft Close 2027', 225, 386);

    // Pending approval box
    ctx.fillStyle = '#1e293b';
    drawRoundedRect(ctx, 386, 175, 315, 220, 24);
    ctx.fill();
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 6;
    ctx.stroke();

    // Progress ring
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(544, 255, 42, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(544, 255, 42, -Math.PI / 2, Math.PI * 0.9);
    ctx.stroke();

    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 24px "JetBrains Mono", monospace';
    ctx.fillText('PENDING: 1 SIGN', 544, 340);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 19px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('"Bentar ya, masih meeting"', 544, 372);
    ctx.textAlign = 'left';
    return;
  }

  // scope_dragon -> Jurnal Penyesuaian Boss Fight
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#1e293b');
  grad.addColorStop(1, '#7c2d12');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = 'rgba(15, 23, 34, 0.78)';
  drawRoundedRect(ctx, 68, 122, 664, 110, 20);
  ctx.fill();
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = '#fde047';
  ctx.font = 'bold 25px "JetBrains Mono", monospace';
  ctx.fillText('BOSS: JURNAL PENYESUAIAN', 102, 166);
  ctx.fillStyle = '#1e293b';
  drawRoundedRect(ctx, 102, 184, 596, 26, 12);
  ctx.fill();
  ctx.fillStyle = '#f43f5e';
  drawRoundedRect(ctx, 106, 188, 560, 18, 9);
  ctx.fill();

  ctx.fillStyle = '#fef3c7';
  drawRoundedRect(ctx, 130, 272, 540, 168, 28);
  ctx.fill();
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 31px "Bricolage Grotesque", sans-serif';
  ctx.fillText('"Oh ya, ada nota bulan lalu lupa kirim"', 400, 346);
  ctx.fillStyle = '#b91c1c';
  ctx.font = 'bold 22px "JetBrains Mono", monospace';
  ctx.fillText('DAMAGE: BUKA ULANG CLOSING', 400, 394);
  ctx.textAlign = 'left';
}

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  fromBottom = false
) {
  const words = text.trim().toUpperCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return;

  const lines: string[] = [];
  let current = words[0];
  for (let i = 1; i < words.length; i++) {
    const test = `${current} ${words[i]}`;
    if (ctx.measureText(test).width > maxWidth) {
      lines.push(current);
      current = words[i];
    } else {
      current = test;
    }
  }
  lines.push(current);

  const visible = lines.slice(0, 3);
  const startY = fromBottom ? y - (visible.length - 1) * lineHeight : y;

  visible.forEach((line, idx) => {
    const ly = startY + idx * lineHeight;
    ctx.strokeText(line, x, ly);
    ctx.fillText(line, x, ly);
  });
}

function renderOverlay(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  topText: string,
  bottomText: string,
  sticker: string,
  textColor: string
) {
  // Subtle scrim top & bottom for readability
  const topGrad = ctx.createLinearGradient(0, 0, 0, 150);
  topGrad.addColorStop(0, 'rgba(0,0,0,0.68)');
  topGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = topGrad;
  ctx.fillRect(0, 0, w, 150);

  const botGrad = ctx.createLinearGradient(0, h - 160, 0, h);
  botGrad.addColorStop(0, 'rgba(0,0,0,0)');
  botGrad.addColorStop(1, 'rgba(0,0,0,0.78)');
  ctx.fillStyle = botGrad;
  ctx.fillRect(0, h - 160, w, 160);

  ctx.textAlign = 'center';
  ctx.font = '800 42px "Bricolage Grotesque", Impact, sans-serif';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 8;
  ctx.strokeStyle = 'rgba(0,0,0,0.92)';
  ctx.fillStyle = textColor || '#ffffff';

  if (topText.trim()) {
    drawWrappedText(ctx, topText, w / 2, 62, w - 64, 48, false);
  }
  if (bottomText.trim()) {
    drawWrappedText(ctx, bottomText, w / 2, h - 38, w - 64, 48, true);
  }

  if (sticker.trim()) {
    ctx.save();
    ctx.translate(w - 135, 112);
    ctx.rotate(0.14);
    ctx.fillStyle = '#f59e0b';
    drawRoundedRect(ctx, -95, -24, 190, 48, 12);
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 20px "JetBrains Mono", monospace';
    ctx.fillText(sticker.toUpperCase(), 0, 7);
    ctx.restore();
  }

  ctx.textAlign = 'left';
}

export function MemeCanvas({
  templateId,
  topText,
  bottomText,
  sticker,
  textColor,
  canvasRef,
  className = '',
}: MemeCanvasProps) {
  const internalRef = useRef<HTMLCanvasElement | null>(null);
  const ref = canvasRef ?? internalRef;

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 800;
    const h = 600;
    canvas.width = w;
    canvas.height = h;

    let cancelled = false;

    const paintFallback = () => {
      if (cancelled) return;
      drawScene(ctx, w, h, templateId === 'burning_duck' ? 'scope_dragon' : templateId);
      renderOverlay(ctx, w, h, topText, bottomText, sticker, textColor);
    };

    if (templateId === 'burning_duck') {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        if (cancelled) return;
        // cover fit 800x600
        const scale = Math.max(w / img.width, h / img.height);
        const dw = img.width * scale;
        const dh = img.height * scale;
        ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
        renderOverlay(ctx, w, h, topText, bottomText, sticker, textColor);
      };
      img.onerror = paintFallback;
      img.src = MEME_BURNING_DUCK_IMAGE;
    } else {
      drawScene(ctx, w, h, templateId);
      renderOverlay(ctx, w, h, topText, bottomText, sticker, textColor);
    }

    return () => {
      cancelled = true;
    };
  }, [templateId, topText, bottomText, sticker, textColor, ref]);

  return (
    <canvas
      ref={ref}
      className={`w-full aspect-[4/3] rounded-xl bg-[#0f1722] border border-[#2a3a50] block ${className}`}
      aria-label={`Meme ${templateId}: ${topText} ${bottomText}`}
    />
  );
}
