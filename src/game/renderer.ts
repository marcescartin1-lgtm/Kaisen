import { STAGE_GEOMETRY, STAGE_HEIGHT, STAGE_WIDTH } from './levels';
import {
  CheckpointNode,
  Collectible,
  Hazard,
  MachineNode,
  Platform,
  StageRuntimeState,
  Updraft,
} from './types';

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawBadgeLabel(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  cy: number,
  color = '#E2E8F0',
  bg = 'rgba(9, 17, 30, 0.84)'
) {
  ctx.save();
  ctx.font = '600 11px "Plus Jakarta Sans", system-ui, sans-serif';
  const metrics = ctx.measureText(text);
  const pw = metrics.width + 14;
  const ph = 20;
  ctx.fillStyle = bg;
  drawRoundedRect(ctx, cx - pw / 2, cy - ph / 2, pw, ph, 5);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, cx, cy + 0.5);
  ctx.restore();
}

function drawBackground(ctx: CanvasRenderingContext2D, state: StageRuntimeState) {
  const t = state.elapsedSeconds;

  if (state.stageId === 1) {
    // Stage 1: Cytoplasm
    const grad = ctx.createLinearGradient(0, 0, STAGE_WIDTH, STAGE_HEIGHT);
    grad.addColorStop(0, '#091A2B');
    grad.addColorStop(0.55, '#0D273B');
    grad.addColorStop(1, '#102C3D');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);

    // Floating cellular vesicles
    ctx.save();
    for (let i = 0; i < 18; i++) {
      const bx = ((i * 89 + t * 10) % (STAGE_WIDTH - 40)) + 20;
      const by = ((i * 67 + Math.sin(t * 0.8 + i) * 14) % 470) + 35;
      ctx.beginPath();
      ctx.arc(bx, by, 6 + (i % 3) * 4, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.1)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    ctx.restore();
  } else if (state.stageId === 2) {
    // Stage 2: Mitochondrial Outer Pathway
    const grad = ctx.createLinearGradient(0, 0, STAGE_WIDTH, STAGE_HEIGHT);
    grad.addColorStop(0, '#091F24');
    grad.addColorStop(0.55, '#0C2D2C');
    grad.addColorStop(1, '#1E1B12');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);

    // Diagonal directional pathway chevron pattern
    ctx.save();
    ctx.strokeStyle = 'rgba(52, 211, 153, 0.08)';
    ctx.lineWidth = 3;
    for (let x = -60; x < STAGE_WIDTH + 60; x += 90) {
      const shift = (t * 26) % 90;
      ctx.beginPath();
      ctx.moveTo(x + shift, 80);
      ctx.lineTo(x + shift + 30, 300);
      ctx.lineTo(x + shift, 520);
      ctx.stroke();
    }
    ctx.restore();
  } else if (state.stageId === 3) {
    // Stage 3: Krebs Cycle inside Matrix
    const grad = ctx.createRadialGradient(560, 300, 40, 560, 300, 660);
    grad.addColorStop(0, '#3D1E0B');
    grad.addColorStop(0.6, '#241108');
    grad.addColorStop(1, '#120805');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);

    // Central animated Krebs Cycle Wheel in background
    const wc = STAGE_GEOMETRY[3].wheelCenter;
    ctx.save();
    ctx.translate(wc.x, wc.y);
    ctx.rotate(t * (0.25 + state.krebsTurns * 0.22));
    const wheelColor = state.exitUnlocked ? 'rgba(250, 204, 21, 0.26)' : 'rgba(245, 158, 11, 0.14)';
    ctx.strokeStyle = wheelColor;
    ctx.lineWidth = 10;
    ctx.setLineDash([42, 20]);
    ctx.beginPath();
    ctx.arc(0, 0, 128, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    for (let i = 0; i < 6; i++) {
      const ang = (i * Math.PI) / 3;
      ctx.fillStyle = wheelColor;
      ctx.beginPath();
      ctx.arc(Math.cos(ang) * 128, Math.sin(ang) * 128, 12, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    ctx.save();
    ctx.font = '700 13px "Bricolage Grotesque", system-ui, sans-serif';
    ctx.fillStyle = 'rgba(253, 224, 71, 0.42)';
    ctx.textAlign = 'center';
    ctx.fillText(`KREBS CYCLE WHEEL (${state.krebsTurns}/3 NODES)`, wc.x, wc.y + 4);
    ctx.restore();
  } else if (state.stageId === 4) {
    // Stage 4: Electron Transport Chain
    const grad = ctx.createRadialGradient(560, 150, 30, 560, 300, 680);
    grad.addColorStop(0, '#3A190C');
    grad.addColorStop(0.55, '#1D1124');
    grad.addColorStop(1, '#0C0E1D');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);

    // Electron arc pulses along cristae
    ctx.save();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.16)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let x = 0; x <= STAGE_WIDTH; x += 28) {
      const y = 335 + Math.sin(x * 0.015 + t * 3) * 24;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
  } else {
    // Stage 5: ATP Factory
    const grad = ctx.createLinearGradient(0, 0, 0, STAGE_HEIGHT);
    grad.addColorStop(0, '#0A1322');
    grad.addColorStop(1, '#132036');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);

    // Blueprint grid
    ctx.save();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.06)';
    ctx.lineWidth = 1;
    for (let gx = 0; gx < STAGE_WIDTH; gx += 48) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, STAGE_HEIGHT);
      ctx.stroke();
    }
    for (let gy = 0; gy < STAGE_HEIGHT; gy += 48) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(STAGE_WIDTH, gy);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function drawPlatform(ctx: CanvasRenderingContext2D, plat: Platform) {
  const x = plat.currX ?? plat.x;
  const y = plat.currY ?? plat.y;

  ctx.save();
  if (plat.kind === 'cytoplasm') {
    const g = ctx.createLinearGradient(x, y, x, y + plat.h);
    g.addColorStop(0, '#0E7490');
    g.addColorStop(1, '#164E63');
    ctx.fillStyle = g;
    drawRoundedRect(ctx, x, y, plat.w, plat.h, 10);
    ctx.fill();
    ctx.strokeStyle = '#22D3EE';
    ctx.lineWidth = 1.8;
    ctx.stroke();
  } else if (plat.kind === 'ribosome') {
    ctx.fillStyle = '#4A1D52';
    drawRoundedRect(ctx, x, y, plat.w, plat.h, 10);
    ctx.fill();
    ctx.strokeStyle = '#E879F9';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    for (let rx = x + 16; rx < x + plat.w - 12; rx += 22) {
      ctx.fillStyle = '#F0ABFC';
      ctx.beginPath();
      ctx.arc(rx, y + 8, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (plat.kind === 'pathway') {
    ctx.fillStyle = plat.moveAxis ? '#065F46' : '#0F3D3E';
    drawRoundedRect(ctx, x, y, plat.w, plat.h, 9);
    ctx.fill();
    ctx.strokeStyle = plat.moveAxis ? '#34D399' : '#2DD4BF';
    ctx.lineWidth = 2;
    ctx.stroke();
  } else if (plat.kind === 'cristae' || plat.kind === 'matrix') {
    const g = ctx.createLinearGradient(x, y, x + plat.w, y);
    g.addColorStop(0, '#9A3412');
    g.addColorStop(0.5, '#D97706');
    g.addColorStop(1, '#B45309');
    ctx.fillStyle = g;
    drawRoundedRect(ctx, x, y, plat.w, plat.h, 8);
    ctx.fill();
    ctx.strokeStyle = '#FBBF24';
    ctx.lineWidth = 1.8;
    ctx.stroke();
  } else if (plat.kind === 'factory') {
    const isDynamic = Boolean(plat.requiresMachineId);
    ctx.fillStyle = isDynamic ? '#065F46' : '#1E293B';
    drawRoundedRect(ctx, x, y, plat.w, plat.h, 6);
    ctx.fill();
    ctx.strokeStyle = isDynamic ? '#34D399' : '#475569';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = isDynamic ? '#10B981' : '#38BDF8';
    ctx.fillRect(x + 4, y, plat.w - 8, 3);
  } else if (plat.kind === 'altar') {
    const g = ctx.createLinearGradient(x, y, x + plat.w, y);
    g.addColorStop(0, '#78350F');
    g.addColorStop(0.5, '#D97706');
    g.addColorStop(1, '#78350F');
    ctx.fillStyle = g;
    drawRoundedRect(ctx, x, y, plat.w, plat.h, 8);
    ctx.fill();
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 2.2;
    ctx.stroke();
  } else {
    ctx.fillStyle = '#1E293B';
    drawRoundedRect(ctx, x, y, plat.w, plat.h, 6);
    ctx.fill();
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.8;
    ctx.stroke();
  }

  if (plat.label && plat.h < 45) {
    drawBadgeLabel(ctx, plat.label, x + plat.w / 2, y + plat.h + 13);
  }
  ctx.restore();
}

function drawUpdraft(ctx: CanvasRenderingContext2D, up: Updraft, t: number) {
  ctx.save();
  const g = ctx.createLinearGradient(up.x, up.y + up.h, up.x, up.y);
  g.addColorStop(0, 'rgba(56, 189, 248, 0.28)');
  g.addColorStop(1, 'rgba(167, 139, 250, 0.04)');
  ctx.fillStyle = g;
  ctx.fillRect(up.x, up.y, up.w, up.h);

  // Rising H+ particles inside stream
  for (let i = 0; i < 6; i++) {
    const progress = ((t * 1.4 + i * 0.17) % 1);
    const py = up.y + up.h - progress * up.h;
    const px = up.x + up.w / 2 + Math.sin(t * 6 + i) * 14;
    ctx.fillStyle = `rgba(186, 230, 253, ${0.8 - progress * 0.6})`;
    ctx.beginPath();
    ctx.arc(px, py, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#BAE6FD';
  ctx.font = '700 10px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('▲ H⁺', up.x + up.w / 2, up.y + up.h - 10);
  ctx.restore();
}

function drawCollectible(ctx: CanvasRenderingContext2D, item: Collectible, t: number) {
  if (item.collected) return;
  const bob = Math.sin(t * 3.8 + item.bobOffset) * 5;
  const x = item.x;
  const y = item.y + bob;

  ctx.save();
  if (item.kind === 'atp_coin') {
    const glow = ctx.createRadialGradient(x, y, 2, x, y, 20);
    glow.addColorStop(0, 'rgba(250, 204, 21, 0.55)');
    glow.addColorStop(1, 'rgba(250, 204, 21, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, 20, 0, Math.PI * 2);
    ctx.fill();

    const widthScale = 0.72 + Math.abs(Math.cos(t * 3.5 + item.bobOffset)) * 0.28;
    ctx.translate(x, y);
    ctx.scale(widthScale, 1);
    ctx.fillStyle = '#FACC15';
    ctx.strokeStyle = '#FEF08A';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#422006';
    ctx.font = '700 8px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ATP', 0, 0.5);
  } else if (item.kind === 'glucose_shard') {
    const glow = ctx.createRadialGradient(x, y, 2, x, y, 22);
    glow.addColorStop(0, 'rgba(251, 191, 36, 0.5)');
    glow.addColorStop(1, 'rgba(251, 191, 36, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(x, y);
    ctx.rotate(Math.sin(t * 2 + item.bobOffset) * 0.15);
    ctx.fillStyle = '#F59E0B';
    ctx.strokeStyle = '#FEF08A';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const vx = Math.cos(a) * 13;
      const vy = Math.sin(a) * 13;
      if (i === 0) ctx.moveTo(vx, vy);
      else ctx.lineTo(vx, vy);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFFBEB';
    ctx.font = '700 9px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('C₆', 0, 0.5);
  } else if (item.kind === 'coa_token') {
    ctx.fillStyle = '#059669';
    ctx.strokeStyle = '#6EE7B7';
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, x - 14, y - 10, 28, 20, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ECFDF5';
    ctx.font = '700 9px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('CoA', x, y + 0.5);
  } else if (item.kind === 'energy_carrier') {
    const glow = ctx.createRadialGradient(x, y, 2, x, y, 22);
    glow.addColorStop(0, 'rgba(167, 139, 250, 0.55)');
    glow.addColorStop(1, 'rgba(167, 139, 250, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#7C3AED';
    ctx.strokeStyle = '#DDD6FE';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y - 15);
    ctx.lineTo(x + 15, y);
    ctx.lineTo(x, y + 15);
    ctx.lineTo(x - 15, y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#F5F3FF';
    ctx.font = '700 8px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(item.label, x, y + 0.5);
  } else if (item.kind === 'oxygen') {
    const glow = ctx.createRadialGradient(x, y, 2, x, y, 23);
    glow.addColorStop(0, 'rgba(56, 189, 248, 0.55)');
    glow.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, 23, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#0284C7';
    ctx.strokeStyle = '#BAE6FD';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x - 7, y, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + 7, y, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 10px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('O₂', x, y + 0.5);
  } else if (item.kind === 'heart') {
    ctx.translate(x, y);
    ctx.fillStyle = '#F43F5E';
    ctx.strokeStyle = '#FECDD3';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 10);
    ctx.bezierCurveTo(-16, -2, -14, -14, 0, -6);
    ctx.bezierCurveTo(14, -14, 16, -2, 0, 10);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function drawHazard(ctx: CanvasRenderingContext2D, hz: Hazard, t: number) {
  const cx = hz.x + hz.w / 2;
  const cy = hz.y + hz.h / 2;

  ctx.save();
  ctx.translate(cx, cy);
  if (hz.kind === 'acid_blob') {
    const squish = Math.sin(t * 7 + hz.phase) * 2;
    ctx.fillStyle = '#E11D48';
    ctx.strokeStyle = '#FDA4AF';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 2, hz.w / 2 + squish, hz.h / 2 - squish * 0.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Angry brows & eyes
    ctx.fillStyle = '#FFF1F2';
    ctx.beginPath();
    ctx.arc(-5, -2, 2.5, 0, Math.PI * 2);
    ctx.arc(5, -2, 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (hz.kind === 'radical_spark') {
    ctx.rotate(t * 4.5);
    ctx.fillStyle = '#9333EA';
    ctx.strokeStyle = '#F43F5E';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const r = i % 2 === 0 ? 16 : 7;
      const a = (i * Math.PI) / 4;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    // Ion barrier orb
    ctx.fillStyle = '#DC2626';
    ctx.strokeStyle = '#FDBA74';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#FEF08A';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-7, -7);
    ctx.lineTo(7, 7);
    ctx.moveTo(7, -7);
    ctx.lineTo(-7, 7);
    ctx.stroke();
  }
  ctx.restore();
}

function drawExitPortal(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  unlocked: boolean,
  label: string,
  t: number,
  isAltar = false
) {
  ctx.save();
  const cx = x + w / 2;
  const cy = y + h / 2;
  const pulse = 1 + Math.sin(t * 4.2) * 0.05;

  const aura = ctx.createRadialGradient(cx, cy, 4, cx, cy, (unlocked ? 56 : 34) * pulse);
  aura.addColorStop(0, unlocked ? 'rgba(250, 204, 21, 0.55)' : 'rgba(100, 116, 139, 0.25)');
  aura.addColorStop(1, 'rgba(250, 204, 21, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(cx, cy, 58 * pulse, 0, Math.PI * 2);
  ctx.fill();

  if (isAltar) {
    ctx.fillStyle = unlocked ? '#FACC15' : '#64748B';
    ctx.beginPath();
    ctx.moveTo(cx - 20, y + 22);
    ctx.lineTo(cx + 20, y + 22);
    ctx.lineTo(cx + 12, y + 56);
    ctx.lineTo(cx - 12, y + 56);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(cx - 4, y + 56, 8, 18);
    ctx.fillRect(cx - 16, y + 74, 32, 10);
  } else {
    ctx.fillStyle = unlocked ? 'rgba(16, 185, 129, 0.28)' : 'rgba(51, 65, 85, 0.48)';
    drawRoundedRect(ctx, x, y, w, h, 14);
    ctx.fill();
    ctx.strokeStyle = unlocked ? '#34D399' : '#64748B';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    if (unlocked) {
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 18 * pulse, 30 * pulse, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  drawBadgeLabel(
    ctx,
    label,
    cx,
    y - 16,
    unlocked ? '#6EE7B7' : '#94A3B8'
  );
  ctx.restore();
}

function drawStageProps(ctx: CanvasRenderingContext2D, state: StageRuntimeState) {
  const t = state.elapsedSeconds;

  if (state.stageId === 1) {
    const sp = STAGE_GEOMETRY[1].splitter;
    const shards = state.collectibles.filter((c) => c.kind === 'glucose_shard');
    const collected = shards.filter((c) => c.collected).length;

    ctx.save();
    ctx.fillStyle = state.splitterTriggered ? '#065F46' : '#1E293B';
    drawRoundedRect(ctx, sp.x, sp.y + 18, sp.w, sp.h - 18, 10);
    ctx.fill();
    ctx.strokeStyle = state.splitterTriggered ? '#34D399' : '#F59E0B';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Animated splitter blades
    ctx.fillStyle = state.splitterTriggered ? '#FACC15' : '#FBBF24';
    const gap = state.splitterTriggered ? 14 : 4 + Math.sin(t * 4) * 3;
    drawRoundedRect(ctx, sp.x + 12, sp.y + 32, 22, 24, 5);
    ctx.fill();
    drawRoundedRect(ctx, sp.x + sp.w - 34 + gap * 0.2, sp.y + 32, 22, 24, 5);
    ctx.fill();

    drawBadgeLabel(
      ctx,
      state.splitterTriggered
        ? 'Pyruvate Split! ✓'
        : `Pyruvate Splitter (${collected}/${shards.length} Glucose)`,
      sp.x + sp.w / 2,
      sp.y + 4,
      state.splitterTriggered ? '#6EE7B7' : '#FDE68A'
    );
    ctx.restore();

    const p = STAGE_GEOMETRY[1].portal;
    drawExitPortal(
      ctx,
      p.x,
      p.y,
      p.w,
      p.h,
      state.exitUnlocked,
      state.exitUnlocked ? 'Mitochondrion Gate →' : 'Split Glucose First',
      t
    );
  }

  if (state.stageId === 2) {
    const conv = STAGE_GEOMETRY[2].converter;
    const coas = state.collectibles.filter((c) => c.kind === 'coa_token');
    const collected = coas.filter((c) => c.collected).length;

    ctx.save();
    ctx.fillStyle = state.pyruvateProcessed ? '#064E3B' : '#1E293B';
    drawRoundedRect(ctx, conv.x, conv.y + 18, conv.w, conv.h - 18, 10);
    ctx.fill();
    ctx.strokeStyle = state.pyruvateProcessed ? '#34D399' : '#2DD4BF';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    drawBadgeLabel(
      ctx,
      state.pyruvateProcessed
        ? 'Acetyl-CoA Ready! ✓'
        : `CoA Converter (${collected}/${coas.length} CoA)`,
      conv.x + conv.w / 2,
      conv.y + 4,
      state.pyruvateProcessed ? '#6EE7B7' : '#99F6E4'
    );
    ctx.restore();

    const p = STAGE_GEOMETRY[2].portal;
    drawExitPortal(
      ctx,
      p.x,
      p.y,
      p.w,
      p.h,
      state.exitUnlocked,
      state.exitUnlocked ? 'Matrix Entrance →' : 'Process Pyruvate First',
      t
    );
  }

  if (state.stageId === 3) {
    for (const cp of state.checkpoints) {
      drawCheckpoint(ctx, cp, t);
    }
    const p = STAGE_GEOMETRY[3].portal;
    drawExitPortal(
      ctx,
      p.x,
      p.y,
      p.w,
      p.h,
      state.exitUnlocked,
      state.exitUnlocked ? 'Cristae Exit →' : `Krebs Nodes (${state.krebsTurns}/3)`,
      t
    );
  }

  if (state.stageId === 4) {
    const turb = STAGE_GEOMETRY[4].turbine;
    const oxygens = state.collectibles.filter((c) => c.kind === 'oxygen');
    const collectedO2 = oxygens.filter((c) => c.collected).length;
    const cx = turb.x + turb.w / 2;
    const cy = turb.y + turb.h / 2;

    ctx.save();
    ctx.fillStyle = '#451A03';
    drawRoundedRect(ctx, turb.x + 8, turb.y + turb.h - 22, turb.w - 16, 22, 4);
    ctx.fill();
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 2;
    ctx.stroke();

    const aura = ctx.createRadialGradient(cx, cy - 6, 4, cx, cy - 6, state.turbineActivated ? 58 : 38);
    aura.addColorStop(0, state.turbineActivated ? 'rgba(250, 204, 21, 0.72)' : 'rgba(245, 158, 11, 0.28)');
    aura.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(cx, cy - 6, state.turbineActivated ? 58 : 38, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(cx, cy - 6);
    ctx.rotate(state.turbineSpin);
    for (let i = 0; i < 6; i++) {
      ctx.rotate(Math.PI / 3);
      ctx.fillStyle = state.turbineActivated ? '#FACC15' : '#D97706';
      drawRoundedRect(ctx, -4, -26, 8, 22, 3);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(0, 0, 11, 0, Math.PI * 2);
    ctx.fillStyle = state.turbineActivated ? '#38BDF8' : '#FEF3C7';
    ctx.fill();
    ctx.restore();

    drawBadgeLabel(
      ctx,
      state.turbineActivated ? 'ATP Turbine Active!' : `ATP Turbine · O₂: ${collectedO2}/${oxygens.length}`,
      cx,
      turb.y - 14,
      state.turbineActivated ? '#FDE047' : '#BAE6FD'
    );

    const p = STAGE_GEOMETRY[4].portal;
    drawExitPortal(
      ctx,
      p.x,
      p.y,
      p.w,
      p.h,
      state.exitUnlocked,
      state.exitUnlocked ? 'ATP Factory →' : 'Ignite Turbine First',
      t
    );
  }

  if (state.stageId === 5) {
    // Food -> Glucose -> ATP interactive conveyor station
    const hp = STAGE_GEOMETRY[5].foodHopper;
    ctx.save();
    ctx.fillStyle = state.foodHopperTriggered ? '#064E3B' : '#1E293B';
    drawRoundedRect(ctx, hp.x, hp.y + 18, hp.w, hp.h - 18, 10);
    ctx.fill();
    ctx.strokeStyle = state.foodHopperTriggered ? '#34D399' : '#F59E0B';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Animated rolling orb along Food -> Cell -> ATP conveyor
    if (state.foodHopperTriggered) {
      ctx.fillStyle = state.conveyorOrbX > 220 ? '#FACC15' : '#F59E0B';
      ctx.beginPath();
      ctx.arc(state.conveyorOrbX, hp.y + hp.h - 10, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    drawBadgeLabel(
      ctx,
      state.foodHopperTriggered ? 'Food → Glucose → ATP ✓' : 'Touch Food Hopper (+3 ATP)',
      hp.x + hp.w / 2,
      hp.y + 4,
      state.foodHopperTriggered ? '#6EE7B7' : '#FDE68A'
    );
    ctx.restore();

    // Heavy gate controlled by Muscle Piston
    const hg = STAGE_GEOMETRY[5].heavyGate;
    const currentBottom = hg.closedBottomY - state.heavyGateProgress * (hg.closedBottomY - hg.openBottomY);
    const h = Math.max(12, currentBottom - hg.y);
    ctx.save();
    ctx.fillStyle = '#334155';
    ctx.fillRect(hg.x, hg.y, hg.w, h);
    ctx.strokeStyle = state.heavyGateProgress > 0.85 ? '#10B981' : '#EF4444';
    ctx.lineWidth = 2;
    ctx.strokeRect(hg.x, hg.y, hg.w, h);
    ctx.fillStyle = 'rgba(245, 158, 11, 0.35)';
    for (let sy = hg.y + 8; sy < hg.y + h - 14; sy += 24) {
      ctx.fillRect(hg.x + 4, sy, hg.w - 8, 8);
    }
    ctx.restore();

    for (const m of state.machines) {
      drawMachine(ctx, m, t);
    }

    const poweredCount = state.machines.filter((m) => m.powered).length;
    const p = STAGE_GEOMETRY[5].portal;
    drawExitPortal(
      ctx,
      p.x,
      p.y,
      p.w,
      p.h,
      state.exitUnlocked,
      state.exitUnlocked ? 'Victory Altar · Step Here!' : `Power Machines (${poweredCount}/3)`,
      t,
      true
    );
  }
}

function drawCheckpoint(ctx: CanvasRenderingContext2D, cp: CheckpointNode, t: number) {
  const cx = cp.x + cp.w / 2;
  const cy = cp.y + cp.h / 2;
  ctx.save();
  ctx.fillStyle = cp.activated ? 'rgba(250, 204, 21, 0.28)' : 'rgba(245, 158, 11, 0.12)';
  drawRoundedRect(ctx, cp.x, cp.y + 10, cp.w, cp.h - 10, 10);
  ctx.fill();
  ctx.strokeStyle = cp.activated ? '#FACC15' : '#D97706';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.translate(cx, cy + 4);
  ctx.rotate(cp.activated ? t * 3 : t * 0.8);
  ctx.fillStyle = cp.activated ? '#FACC15' : '#F59E0B';
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    const vx = Math.cos(a) * 11;
    const vy = Math.sin(a) * 11;
    if (i === 0) ctx.moveTo(vx, vy);
    else ctx.lineTo(vx, vy);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  drawBadgeLabel(
    ctx,
    cp.activated ? `${cp.label} ✓` : cp.label,
    cx,
    cp.y - 4,
    cp.activated ? '#FDE047' : '#FDE68A'
  );
}

function drawMachine(ctx: CanvasRenderingContext2D, m: MachineNode, t: number) {
  ctx.save();
  const cx = m.x + m.w / 2;

  ctx.fillStyle = m.powered ? '#0F2922' : '#1E293B';
  drawRoundedRect(ctx, m.x, m.y + 24, m.w, m.h - 24, 8);
  ctx.fill();
  ctx.strokeStyle = m.powered ? '#10B981' : '#64748B';
  ctx.lineWidth = 2;
  ctx.stroke();

  if (m.id === 'piston') {
    const lift = m.powered ? Math.sin(t * 5) * 4 + 14 : 0;
    ctx.fillStyle = m.powered ? '#FACC15' : '#94A3B8';
    drawRoundedRect(ctx, cx - 10, m.y + 4 - lift, 20, 28 + lift, 4);
    ctx.fill();
    drawRoundedRect(ctx, cx - 24, m.y - lift, 48, 12, 4);
    ctx.fill();
  } else if (m.id === 'protein') {
    const bend = m.powered ? Math.sin(t * 4) * 0.18 : -0.35;
    ctx.save();
    ctx.translate(cx, m.y + 32);
    ctx.rotate(bend);
    ctx.fillStyle = m.powered ? '#38BDF8' : '#64748B';
    drawRoundedRect(ctx, -6, -34, 12, 34, 4);
    ctx.fill();
    ctx.restore();

    if (m.powered) {
      const colors = ['#F472B6', '#38BDF8', '#FACC15', '#34D399', '#A78BFA'];
      for (let i = 0; i < 5; i++) {
        ctx.fillStyle = colors[i];
        ctx.beginPath();
        ctx.arc(m.x + 12 + i * 13, m.y + 52 + Math.sin(t * 4 + i) * 2, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (m.id === 'pump') {
    ctx.fillStyle = m.powered ? '#5B21B6' : '#334155';
    drawRoundedRect(ctx, m.x + 16, m.y + 4, m.w - 32, m.h - 10, 8);
    ctx.fill();
    ctx.strokeStyle = m.powered ? '#A78BFA' : '#64748B';
    ctx.lineWidth = 2;
    ctx.stroke();

    if (m.powered) {
      for (let i = 0; i < 4; i++) {
        const yOff = (t * 95 + i * 55) % 220;
        ctx.fillStyle = 'rgba(167, 139, 250, 0.6)';
        ctx.beginPath();
        ctx.arc(cx + Math.sin(t * 5 + i) * 8, m.y - yOff, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#DDD6FE';
      ctx.font = '700 11px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('▲ UP-BOOST', cx, m.y - 12);
    }
  }

  drawBadgeLabel(
    ctx,
    m.powered ? `${m.name} · ON` : `${m.name} · Needs ATP`,
    cx,
    m.y + m.h + 14,
    m.powered ? '#6EE7B7' : '#FDE68A'
  );
  ctx.restore();
}

function drawPlayer(ctx: CanvasRenderingContext2D, state: StageRuntimeState) {
  const p = state.player;
  // Invulnerability blink
  if (p.invulnTimer > 0 && Math.floor(p.invulnTimer * 16) % 2 === 0) {
    return;
  }

  const cx = p.x + p.w / 2;
  const cy = p.y + p.h / 2;
  const bob = p.onGround ? Math.sin(p.animTime * 9) * 1.2 : 0;

  ctx.save();
  ctx.translate(cx, cy + bob);
  ctx.scale(p.squashX, p.squashY);

  if (p.transformFlash > 0) {
    ctx.fillStyle = `rgba(250, 204, 21, ${p.transformFlash * 0.65})`;
    ctx.beginPath();
    ctx.arc(0, 0, 38 * (1.4 - p.transformFlash * 0.4), 0, Math.PI * 2);
    ctx.fill();
  }

  if (p.form === 'glucose') {
    const aura = ctx.createRadialGradient(0, 0, 4, 0, 0, 28);
    aura.addColorStop(0, 'rgba(251, 191, 36, 0.48)');
    aura.addColorStop(1, 'rgba(251, 191, 36, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, 28, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#F59E0B';
    ctx.strokeStyle = '#FEF08A';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const ang = (i * Math.PI) / 3 - Math.PI / 6;
      const vx = Math.cos(ang) * 18;
      const vy = Math.sin(ang) * 18;
      if (i === 0) ctx.moveTo(vx, vy);
      else ctx.lineTo(vx, vy);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    const eyeShift = p.facing * 3.5;
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.arc(eyeShift - 4.5, -2, 2.4, 0, Math.PI * 2);
    ctx.arc(eyeShift + 4.5, -2, 2.4, 0, Math.PI * 2);
    ctx.fill();
  } else if (p.form === 'pyruvate' || p.form === 'acetyl_coa') {
    const isCoa = p.form === 'acetyl_coa';
    const aura = ctx.createRadialGradient(0, 0, 4, 0, 0, 28);
    aura.addColorStop(0, isCoa ? 'rgba(52, 211, 153, 0.55)' : 'rgba(16, 185, 129, 0.45)');
    aura.addColorStop(1, 'rgba(16, 185, 129, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, 28, 0, Math.PI * 2);
    ctx.fill();

    // Twin 3-carbon Pyruvate spheres
    ctx.fillStyle = isCoa ? '#2DD4BF' : '#10B981';
    ctx.strokeStyle = '#ECFDF5';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(-8, 2, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isCoa ? '#FACC15' : '#34D399';
    ctx.beginPath();
    ctx.arc(9, -2, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    const eyeShift = p.facing * 2.5;
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.arc(eyeShift - 5, 1, 2.2, 0, Math.PI * 2);
    ctx.arc(eyeShift + 9, -3, 2.2, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Supercharged ATP Energy Bolt
    const pulse = 1 + Math.sin(p.animTime * 12) * 0.08;
    const aura = ctx.createRadialGradient(0, 0, 4, 0, 0, 34 * pulse);
    aura.addColorStop(0, 'rgba(250, 204, 21, 0.75)');
    aura.addColorStop(0.5, 'rgba(56, 189, 248, 0.35)');
    aura.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, 34 * pulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FACC15';
    ctx.strokeStyle = '#E0F2FE';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(4, -20);
    ctx.lineTo(-14, 2);
    ctx.lineTo(-2, 2);
    ctx.lineTo(-7, 20);
    ctx.lineTo(15, -2);
    ctx.lineTo(2, -2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    const eyeShift = p.facing * 2.5;
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.arc(eyeShift - 3, -4, 2.1, 0, Math.PI * 2);
    ctx.arc(eyeShift + 4, -4, 2.1, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawParticlesAndPopups(ctx: CanvasRenderingContext2D, state: StageRuntimeState) {
  for (const pt of state.particles) {
    ctx.save();
    ctx.globalAlpha = pt.alpha;
    if (pt.label) {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = pt.color;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.fillStyle = '#F8FAFC';
      ctx.font = '700 10px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(pt.label, pt.x, pt.y + 0.5);
    } else {
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  for (const pop of state.popups) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, pop.life / pop.maxLife));
    ctx.font = '700 13px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#09111E';
    ctx.fillText(pop.text, pop.x + 1, pop.y + 1);
    ctx.fillStyle = pop.color;
    ctx.fillText(pop.text, pop.x, pop.y);
    ctx.restore();
  }
}

export function renderStageCanvas(ctx: CanvasRenderingContext2D, state: StageRuntimeState) {
  ctx.clearRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);

  ctx.save();
  if (state.screenShake > 0) {
    const sx = (Math.random() - 0.5) * state.screenShake * 2;
    const sy = (Math.random() - 0.5) * state.screenShake * 2;
    ctx.translate(sx, sy);
  }

  drawBackground(ctx, state);

  for (const up of state.updrafts) {
    drawUpdraft(ctx, up, state.elapsedSeconds);
  }

  for (const plat of state.platforms) {
    if (
      plat.requiresMachineId &&
      !state.machines.some((m) => m.id === plat.requiresMachineId && m.powered)
    ) {
      continue;
    }
    drawPlatform(ctx, plat);
  }

  drawStageProps(ctx, state);

  for (const item of state.collectibles) {
    drawCollectible(ctx, item, state.elapsedSeconds);
  }

  for (const hz of state.hazards) {
    drawHazard(ctx, hz, state.elapsedSeconds);
  }

  drawPlayer(ctx, state);
  drawParticlesAndPopups(ctx, state);

  ctx.restore();
}
