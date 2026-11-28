import { STAGE_GEOMETRY, STAGE_HEIGHT, STAGE_WIDTH } from './levels';
import { sound } from './sound';
import {
  Collectible,
  FloatingPopup,
  Particle,
  Platform,
  StageId,
  StageRuntimeState,
} from './types';

export interface InputState {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
  jumpPressed: boolean;
  dashPressed: boolean;
}

const GRAVITY = 1450;
const MOVE_SPEED = 335;
const JUMP_VELOCITY = -645;
const MAX_FALL_SPEED = 880;
const DASH_SPEED = 660;
const DASH_DURATION = 0.16;
const DASH_COOLDOWN = 0.85;

function rectsOverlap(
  ax: number,
  ay: number,
  aw: number,
  ah: number,
  bx: number,
  by: number,
  bw: number,
  bh: number
): boolean {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

function setMitoTip(state: StageRuntimeState, text: string, duration = 6.5) {
  state.mitoBubble = text;
  state.mitoTimer = duration;
}

function addPopup(state: StageRuntimeState, x: number, y: number, text: string, color = '#FACC15') {
  const popup: FloatingPopup = {
    x,
    y,
    vy: -48,
    text,
    color,
    life: 1.05,
    maxLife: 1.05,
  };
  state.popups.push(popup);
}

function spawnParticles(
  state: StageRuntimeState,
  count: number,
  originX: number,
  originY: number,
  options: {
    colors: string[];
    speedMin?: number;
    speedMax?: number;
    angleMin?: number;
    angleMax?: number;
    radiusMin?: number;
    radiusMax?: number;
    lifeMin?: number;
    lifeMax?: number;
    gravity?: number;
    labels?: string[];
  }
) {
  const {
    colors,
    speedMin = 45,
    speedMax = 185,
    angleMin = 0,
    angleMax = Math.PI * 2,
    radiusMin = 3,
    radiusMax = 6,
    lifeMin = 0.5,
    lifeMax = 1.25,
    gravity = 130,
    labels,
  } = options;

  for (let i = 0; i < count; i++) {
    const angle = angleMin + Math.random() * (angleMax - angleMin);
    const speed = speedMin + Math.random() * (speedMax - speedMin);
    const life = lifeMin + Math.random() * (lifeMax - lifeMin);
    const p: Particle = {
      x: originX + (Math.random() - 0.5) * 16,
      y: originY + (Math.random() - 0.5) * 16,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      radius: radiusMin + Math.random() * (radiusMax - radiusMin),
      color: colors[i % colors.length],
      alpha: 1,
      life,
      maxLife: life,
      gravity,
      label: labels ? labels[i % labels.length] : undefined,
    };
    state.particles.push(p);
  }
}

function awardAtp(state: StageRuntimeState, amount: number, x: number, y: number, customLabel?: string) {
  if (amount <= 0) return;
  state.atpScore += amount;
  state.stageAtpEarned += amount;
  addPopup(state, x, y, customLabel ?? `+${amount} ATP`, '#FACC15');
}

function spawnBonusAtpArc(state: StageRuntimeState, points: Array<{ x: number; y: number }>, prefix: string) {
  points.forEach((pt, idx) => {
    const c: Collectible = {
      id: `${prefix}-${idx}-${Math.round(state.elapsedSeconds * 100)}`,
      kind: 'atp_coin',
      x: pt.x,
      y: pt.y,
      label: 'ATP',
      value: 2,
      collected: false,
      bobOffset: idx * 0.5,
    };
    state.collectibles.push(c);
  });
}

export function stepStageSimulation(
  state: StageRuntimeState,
  input: InputState,
  dtRaw: number,
  callbacks: {
    onReachExitGate: (stageId: StageId) => void;
    onGameOver: () => void;
  }
) {
  const dt = Math.min(dtRaw, 0.033);
  state.elapsedSeconds += dt;
  const p = state.player;
  p.animTime += dt;

  if (p.transformFlash > 0) p.transformFlash = Math.max(0, p.transformFlash - dt * 1.5);
  if (p.invulnTimer > 0) p.invulnTimer = Math.max(0, p.invulnTimer - dt);
  if (p.dashCooldown > 0) p.dashCooldown = Math.max(0, p.dashCooldown - dt);
  if (state.screenShake > 0) state.screenShake = Math.max(0, state.screenShake - dt * 24);
  if (state.mitoTimer > 0) state.mitoTimer = Math.max(0, state.mitoTimer - dt);

  // Squash & stretch elastic recovery
  p.squashX += (1 - p.squashX) * Math.min(1, 14 * dt);
  p.squashY += (1 - p.squashY) * Math.min(1, 14 * dt);

  // Update moving platforms
  for (const plat of state.platforms) {
    const prevX = plat.currX ?? plat.x;
    const prevY = plat.currY ?? plat.y;
    plat.prevX = prevX;
    plat.prevY = prevY;

    if (plat.moveAxis === 'x' && plat.moveRange && plat.moveSpeed) {
      plat.currX = plat.x + Math.sin(state.elapsedSeconds * plat.moveSpeed + (plat.movePhase ?? 0)) * plat.moveRange;
      plat.currY = plat.y;
    } else if (plat.moveAxis === 'y' && plat.moveRange && plat.moveSpeed) {
      plat.currX = plat.x;
      plat.currY = plat.y + Math.sin(state.elapsedSeconds * plat.moveSpeed + (plat.movePhase ?? 0)) * plat.moveRange;
    } else {
      plat.currX = plat.x;
      plat.currY = plat.y;
    }
  }

  // Update patrolling hazards
  for (const hz of state.hazards) {
    if (hz.patrolAxis === 'x') {
      hz.x = hz.baseX + Math.sin(state.elapsedSeconds * hz.patrolSpeed + hz.phase) * hz.patrolRange;
    } else if (hz.patrolAxis === 'y') {
      hz.y = hz.baseY + Math.sin(state.elapsedSeconds * hz.patrolSpeed + hz.phase) * hz.patrolRange;
    }
  }

  // Dash initiation
  if (input.dashPressed && p.dashCooldown <= 0 && p.dashTimer <= 0) {
    p.dashTimer = DASH_DURATION;
    p.dashCooldown = DASH_COOLDOWN;
    const dir = input.right ? 1 : input.left ? -1 : p.facing;
    p.facing = dir;
    p.vx = dir * DASH_SPEED;
    p.vy = Math.min(p.vy, 0);
    p.squashX = 1.35;
    p.squashY = 0.72;
    sound.playDash();
    spawnParticles(state, 8, p.x + p.w / 2, p.y + p.h / 2, {
      colors: ['#FACC15', '#38BDF8', '#FEF08A'],
      speedMin: 40,
      speedMax: 120,
      radiusMin: 2.5,
      radiusMax: 5,
      lifeMin: 0.2,
      lifeMax: 0.4,
      gravity: 0,
    });
  }

  // Horizontal movement
  const moveDir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  if (p.dashTimer > 0) {
    p.dashTimer = Math.max(0, p.dashTimer - dt);
    p.vx = p.facing * DASH_SPEED;
    p.vy *= 0.85;
    if (Math.random() < 0.75) {
      spawnParticles(state, 1, p.x + p.w / 2, p.y + p.h / 2, {
        colors: ['#FDE047', '#38BDF8'],
        speedMin: 10,
        speedMax: 40,
        radiusMin: 3,
        radiusMax: 5,
        lifeMin: 0.16,
        lifeMax: 0.25,
        gravity: 0,
      });
    }
  } else {
    const speedBoost = p.form === 'atp' ? 1.08 : 1;
    const targetVx = moveDir * MOVE_SPEED * speedBoost;
    const accel = p.onGround ? 19 : 13;
    p.vx += (targetVx - p.vx) * Math.min(1, accel * dt);
    if (Math.abs(p.vx) < 4 && moveDir === 0) p.vx = 0;
    if (moveDir !== 0) p.facing = moveDir > 0 ? 1 : -1;
  }

  // Coyote & jump buffer
  if (p.onGround) {
    p.coyoteTimer = 0.12;
  } else {
    p.coyoteTimer = Math.max(0, p.coyoteTimer - dt);
  }

  if (input.jumpPressed) {
    p.jumpBuffer = 0.12;
  } else {
    p.jumpBuffer = Math.max(0, p.jumpBuffer - dt);
  }

  // Active solid platforms (including dynamic bridges & gates)
  const activePlatforms: Platform[] = state.platforms.filter((plat) => {
    if (!plat.requiresMachineId) return true;
    return state.machines.some((m) => m.id === plat.requiresMachineId && m.powered);
  });

  if (state.stageId === 5 && state.heavyGateProgress < 0.85) {
    const hg = STAGE_GEOMETRY[5].heavyGate;
    const currentBottom = hg.closedBottomY - state.heavyGateProgress * (hg.closedBottomY - hg.openBottomY);
    activePlatforms.push({
      id: 's5-heavy-gate-solid',
      x: hg.x,
      y: hg.y,
      currX: hg.x,
      currY: hg.y,
      w: hg.w,
      h: Math.max(10, currentBottom - hg.y),
      kind: 'solid',
    });
  }

  // Drop-through one-way platform
  let droppingThrough = false;
  if (input.down && input.jumpPressed && p.onGround) {
    const standingOnOneWay = activePlatforms.some((plat) => {
      const px = plat.currX ?? plat.x;
      const py = plat.currY ?? plat.y;
      return (
        plat.oneWay &&
        p.x + p.w > px + 2 &&
        p.x < px + plat.w - 2 &&
        Math.abs(p.y + p.h - py) <= 5
      );
    });
    if (standingOnOneWay) {
      droppingThrough = true;
      p.y += 7;
      p.onGround = false;
      p.coyoteTimer = 0;
      p.jumpBuffer = 0;
    }
  }

  // Execute jump
  if (!droppingThrough && p.jumpBuffer > 0 && p.coyoteTimer > 0) {
    p.vy = JUMP_VELOCITY;
    p.onGround = false;
    p.coyoteTimer = 0;
    p.jumpBuffer = 0;
    p.squashX = 0.78;
    p.squashY = 1.26;
    sound.playJump();
    spawnParticles(state, 5, p.x + p.w / 2, p.y + p.h, {
      colors: p.form === 'atp' ? ['#FACC15', '#38BDF8'] : ['#FBBF24', '#FDE68A'],
      speedMin: 35,
      speedMax: 90,
      angleMin: Math.PI + 0.3,
      angleMax: Math.PI * 2 - 0.3,
      radiusMin: 2,
      radiusMax: 4,
      lifeMin: 0.2,
      lifeMax: 0.4,
      gravity: 160,
    });
  }

  // Variable jump height cut
  if (!input.up && p.vy < -220 && p.dashTimer <= 0) {
    p.vy += GRAVITY * 1.35 * dt;
  }

  // Updrafts (Stage 4 H+ proton streams)
  let inUpdraft = false;
  for (const up of state.updrafts) {
    if (rectsOverlap(p.x, p.y, p.w, p.h, up.x, up.y, up.w, up.h)) {
      inUpdraft = true;
      p.vy += (up.power - p.vy) * Math.min(1, 5.2 * dt);
      if (Math.random() < 0.35) {
        spawnParticles(state, 1, p.x + p.w / 2, p.y + p.h, {
          colors: ['#38BDF8', '#A78BFA'],
          speedMin: 40,
          speedMax: 90,
          angleMin: -Math.PI * 0.65,
          angleMax: -Math.PI * 0.35,
          radiusMin: 2.5,
          radiusMax: 4.5,
          lifeMin: 0.25,
          lifeMax: 0.45,
          gravity: -60,
        });
      }
    }
  }

  if (!inUpdraft && p.dashTimer <= 0) {
    p.vy = Math.min(MAX_FALL_SPEED, p.vy + GRAVITY * dt);
  }

  // Move X + collide solid walls
  p.x += p.vx * dt;
  p.x = Math.max(4, Math.min(STAGE_WIDTH - p.w - 4, p.x));

  for (const plat of activePlatforms) {
    if (plat.oneWay) continue;
    const px = plat.currX ?? plat.x;
    const py = plat.currY ?? plat.y;
    if (rectsOverlap(p.x, p.y, p.w, p.h, px, py, plat.w, plat.h)) {
      if (p.vx > 0) {
        p.x = px - p.w;
        p.vx = 0;
      } else if (p.vx < 0) {
        p.x = px + plat.w;
        p.vx = 0;
      }
    }
  }

  // Move Y + collide platforms
  const wasOnGround = p.onGround;
  const prevBottom = p.y + p.h;
  p.y += p.vy * dt;
  p.onGround = false;

  for (const plat of activePlatforms) {
    const px = plat.currX ?? plat.x;
    const py = plat.currY ?? plat.y;
    const prevPlatY = plat.prevY ?? py;
    if (plat.oneWay) {
      if (
        p.vy >= 0 &&
        prevBottom <= prevPlatY + 10 &&
        p.x + p.w > px + 2 &&
        p.x < px + plat.w - 2 &&
        p.y + p.h >= py
      ) {
        p.y = py - p.h;
        p.vy = 0;
        p.onGround = true;
        // Carry player along moving platform
        const dx = px - (plat.prevX ?? px);
        p.x = Math.max(4, Math.min(STAGE_WIDTH - p.w - 4, p.x + dx));
      }
    } else if (rectsOverlap(p.x, p.y, p.w, p.h, px, py, plat.w, plat.h)) {
      if (p.vy >= 0) {
        p.y = py - p.h;
        p.vy = 0;
        p.onGround = true;
      } else if (p.vy < 0) {
        p.y = py + plat.h;
        p.vy = 0;
      }
    }
  }

  if (!wasOnGround && p.onGround) {
    p.squashX = 1.24;
    p.squashY = 0.78;
  }

  // Safety floor clamp
  if (p.y + p.h > STAGE_HEIGHT) {
    p.y = STAGE_HEIGHT - p.h;
    p.vy = 0;
    p.onGround = true;
  }

  // --- COLLECTIBLES ---
  for (const item of state.collectibles) {
    if (item.collected) continue;
    const dx = p.x + p.w / 2 - item.x;
    const dy = p.y + p.h / 2 - item.y;
    if (dx * dx + dy * dy < 32 * 32) {
      item.collected = true;
      if (item.kind === 'heart') {
        if (state.lives < state.maxLives) {
          state.lives += 1;
          addPopup(state, item.x, item.y - 10, '+1 LIFE ♥', '#FB7185');
        } else {
          awardAtp(state, 2, item.x, item.y - 10, '+2 ATP');
        }
        sound.playCollectItem();
        spawnParticles(state, 14, item.x, item.y, {
          colors: ['#FB7185', '#FDA4AF', '#FFF1F2'],
          gravity: -20,
        });
      } else if (item.kind === 'atp_coin') {
        sound.playCoin();
        awardAtp(state, item.value, item.x, item.y - 10);
        spawnParticles(state, 10, item.x, item.y, {
          colors: ['#FACC15', '#FEF08A', '#F59E0B'],
          speedMin: 40,
          speedMax: 130,
          gravity: 60,
        });
      } else {
        sound.playCollectItem();
        awardAtp(state, item.value, item.x, item.y - 10, `+${item.label}`);
        const colMap: Record<string, string[]> = {
          glucose_shard: ['#F59E0B', '#FEF08A'],
          coa_token: ['#34D399', '#A7F3D0'],
          energy_carrier: ['#A78BFA', '#38BDF8', '#FACC15'],
          oxygen: ['#38BDF8', '#BAE6FD'],
        };
        spawnParticles(state, 12, item.x, item.y, {
          colors: colMap[item.kind] ?? ['#38BDF8'],
          speedMin: 45,
          speedMax: 145,
          gravity: -25,
          labels: [item.label],
        });
      }
    }
  }

  // --- HAZARDS ---
  if (p.invulnTimer <= 0 && p.dashTimer <= 0) {
    for (const hz of state.hazards) {
      if (rectsOverlap(p.x + 4, p.y + 4, p.w - 8, p.h - 8, hz.x + 3, hz.y + 3, hz.w - 6, hz.h - 6)) {
        state.lives -= 1;
        p.invulnTimer = 1.45;
        state.screenShake = 7;
        sound.playHurt();
        addPopup(state, p.x + p.w / 2, p.y - 10, '-1 LIFE!', '#F87171');
        spawnParticles(state, 16, p.x + p.w / 2, p.y + p.h / 2, {
          colors: ['#EF4444', '#FCA5A5', '#F97316'],
          speedMin: 70,
          speedMax: 210,
          gravity: 160,
        });

        // Knockback hop
        const awayDir = p.x + p.w / 2 < hz.x + hz.w / 2 ? -1 : 1;
        p.vx = awayDir * 240;
        p.vy = -380;
        p.onGround = false;

        setMitoTip(state, 'Watch out for cellular hazards! Dash with Shift/E to zip past!', 4.5);

        if (state.lives <= 0) {
          callbacks.onGameOver();
          return;
        }
        break;
      }
    }
  }

  // --- STAGE-SPECIFIC MECHANICS ---

  // STAGE 1: GLYCOLYSIS
  if (state.stageId === 1) {
    const shards = state.collectibles.filter((c) => c.kind === 'glucose_shard');
    const collectedShards = shards.filter((c) => c.collected).length;
    const splitter = STAGE_GEOMETRY[1].splitter;

    if (
      !state.splitterTriggered &&
      rectsOverlap(p.x, p.y, p.w, p.h, splitter.x, splitter.y, splitter.w, splitter.h)
    ) {
      if (collectedShards < shards.length) {
        setMitoTip(
          state,
          `Collect all ${shards.length} Glucose Shards first! (${collectedShards}/${shards.length})`,
          3.5
        );
      } else {
        state.splitterTriggered = true;
        state.exitUnlocked = true;
        p.form = 'pyruvate';
        p.transformFlash = 1;
        sound.playTransform();
        awardAtp(state, 2, splitter.x + splitter.w / 2, splitter.y - 12, '+2 ATP (Glycolysis!)');
        spawnParticles(state, 22, splitter.x + splitter.w / 2, splitter.y + splitter.h / 2, {
          colors: ['#34D399', '#FACC15', '#22D3EE'],
          speedMin: 70,
          speedMax: 220,
          gravity: 80,
          labels: ['Pyruvate', 'ATP', 'NADH'],
        });
        setMitoTip(
          state,
          'Awesome! Glucose split into 2 Pyruvate + 2 ATP! Hop to the Mitochondrion Gate →',
          7
        );
      }
    }

    const portal = STAGE_GEOMETRY[1].portal;
    if (
      state.exitUnlocked &&
      rectsOverlap(p.x, p.y, p.w, p.h, portal.x, portal.y, portal.w, portal.h)
    ) {
      callbacks.onReachExitGate(1);
    }
  }

  // STAGE 2: PYRUVATE PROCESSING
  if (state.stageId === 2) {
    const coas = state.collectibles.filter((c) => c.kind === 'coa_token');
    const collectedCoa = coas.filter((c) => c.collected).length;
    const conv = STAGE_GEOMETRY[2].converter;

    if (
      !state.pyruvateProcessed &&
      rectsOverlap(p.x, p.y, p.w, p.h, conv.x, conv.y, conv.w, conv.h)
    ) {
      if (collectedCoa < coas.length) {
        setMitoTip(
          state,
          `Grab both CoA Catalysts first! (${collectedCoa}/${coas.length})`,
          3.5
        );
      } else {
        state.pyruvateProcessed = true;
        state.exitUnlocked = true;
        p.form = 'acetyl_coa';
        p.transformFlash = 1;
        sound.playTransform();
        awardAtp(state, 3, conv.x + conv.w / 2, conv.y - 12, '+3 ATP (Acetyl-CoA!)');

        // Puff CO2 bubbles upward!
        spawnParticles(state, 12, conv.x + conv.w / 2, conv.y + 10, {
          colors: ['#94A3B8', '#CBD5E1', '#38BDF8'],
          speedMin: 45,
          speedMax: 115,
          angleMin: -Math.PI * 0.8,
          angleMax: -Math.PI * 0.2,
          radiusMin: 12,
          radiusMax: 15,
          lifeMin: 1.4,
          lifeMax: 2.2,
          gravity: -40,
          labels: ['CO₂'],
        });
        setMitoTip(
          state,
          'CO₂ puffed out & Acetyl-CoA formed! Ride the shuttle up to the Matrix Entrance →',
          7
        );
      }
    }

    const portal = STAGE_GEOMETRY[2].portal;
    if (
      state.exitUnlocked &&
      rectsOverlap(p.x, p.y, p.w, p.h, portal.x, portal.y, portal.w, portal.h)
    ) {
      callbacks.onReachExitGate(2);
    }
  }

  // STAGE 3: KREBS CYCLE
  if (state.stageId === 3) {
    for (const cp of state.checkpoints) {
      if (!cp.activated && rectsOverlap(p.x, p.y, p.w, p.h, cp.x, cp.y, cp.w, cp.h)) {
        cp.activated = true;
        state.krebsTurns += 1;
        sound.playCheckpoint();
        awardAtp(state, 2, cp.x + cp.w / 2, cp.y - 10, `+2 ATP (${cp.label})`);
        spawnParticles(state, 14, cp.x + cp.w / 2, cp.y + cp.h / 2, {
          colors: ['#F59E0B', '#A78BFA', '#94A3B8'],
          speedMin: 55,
          speedMax: 165,
          gravity: -35,
          labels: ['CO₂', 'NADH'],
        });

        if (state.krebsTurns >= state.checkpoints.length) {
          state.exitUnlocked = true;
          sound.playTransform();
          setMitoTip(
            state,
            'Krebs Cycle charged! Energy carriers ready — head to the Cristae Exit →',
            7
          );
        } else {
          setMitoTip(
            state,
            `Krebs Node ${state.krebsTurns}/3 lit! Keep looping the Matrix maze!`,
            4.5
          );
        }
      }
    }

    const portal = STAGE_GEOMETRY[3].portal;
    if (
      state.exitUnlocked &&
      rectsOverlap(p.x, p.y, p.w, p.h, portal.x, portal.y, portal.w, portal.h)
    ) {
      callbacks.onReachExitGate(3);
    }
  }

  // STAGE 4: ELECTRON TRANSPORT CHAIN
  if (state.stageId === 4) {
    const oxygens = state.collectibles.filter((c) => c.kind === 'oxygen');
    const collectedO2 = oxygens.filter((c) => c.collected).length;
    const turbine = STAGE_GEOMETRY[4].turbine;
    state.turbineSpin += dt * (state.turbineActivated ? 8.5 : 1.8);

    if (
      !state.turbineActivated &&
      rectsOverlap(p.x, p.y, p.w, p.h, turbine.x - 10, turbine.y, turbine.w + 20, turbine.h)
    ) {
      if (collectedO2 < oxygens.length) {
        setMitoTip(
          state,
          `Oxygen needed! Collect all ${oxygens.length} O₂ molecules first (${collectedO2}/${oxygens.length}).`,
          3.5
        );
      } else {
        state.turbineActivated = true;
        state.exitUnlocked = true;
        p.form = 'atp';
        p.transformFlash = 1;
        sound.playTransform();
        awardAtp(state, 10, turbine.x + turbine.w / 2, turbine.y - 14, '+10 ATP TURBINE!');

        // H2O droplets + golden sparks
        spawnParticles(state, 26, turbine.x + turbine.w / 2, turbine.y + turbine.h / 2, {
          colors: ['#FACC15', '#38BDF8', '#FEF08A'],
          speedMin: 80,
          speedMax: 260,
          gravity: 130,
        });
        spawnParticles(state, 10, turbine.x + turbine.w / 2, turbine.y + 12, {
          colors: ['#38BDF8', '#BAE6FD'],
          speedMin: 45,
          speedMax: 110,
          angleMin: -Math.PI * 0.8,
          angleMax: -Math.PI * 0.2,
          radiusMin: 11,
          radiusMax: 14,
          lifeMin: 1.5,
          lifeMax: 2.2,
          gravity: -35,
          labels: ['H₂O'],
        });

        // Shower bonus ATP coins across top deck
        spawnBonusAtpArc(
          state,
          [
            { x: 425, y: 105 },
            { x: 475, y: 90 },
            { x: 645, y: 90 },
            { x: 695, y: 105 },
            { x: 935, y: 125 },
          ],
          's4-jackpot'
        );

        setMitoTip(
          state,
          'MEGA ATP! O₂ formed H₂O and you became an ATP Bolt! Scoop the coins & exit →',
          7.5
        );
      }
    }

    const portal = STAGE_GEOMETRY[4].portal;
    if (
      state.exitUnlocked &&
      rectsOverlap(p.x, p.y, p.w, p.h, portal.x, portal.y, portal.w, portal.h)
    ) {
      callbacks.onReachExitGate(4);
    }
  }

  // STAGE 5: ATP FACTORY
  if (state.stageId === 5) {
    // 1. Optional interactive Food -> Nutrients -> Cell -> ATP Conveyor
    const hopper = STAGE_GEOMETRY[5].foodHopper;
    if (
      !state.foodHopperTriggered &&
      rectsOverlap(p.x, p.y, p.w, p.h, hopper.x, hopper.y, hopper.w, hopper.h)
    ) {
      state.foodHopperTriggered = true;
      state.conveyorOrbX = hopper.x + 25;
      sound.playCheckpoint();
      awardAtp(state, 3, hopper.x + hopper.w / 2, hopper.y - 10, '+3 ATP (Food Cycle!)');
      spawnParticles(state, 18, hopper.x + hopper.w / 2, hopper.y + hopper.h / 2, {
        colors: ['#10B981', '#FACC15', '#38BDF8'],
        speedMin: 60,
        speedMax: 180,
        gravity: 50,
        labels: ['Food', 'Glucose', 'ATP'],
      });
      setMitoTip(state, 'Food → Glucose → Mitochondrion → ATP! Now power all 3 Cell Machines!', 6.5);
    }
    if (state.foodHopperTriggered && state.conveyorOrbX < 310) {
      state.conveyorOrbX = Math.min(310, state.conveyorOrbX + 95 * dt);
    }

    // 2. Three Cellular Work Machines
    for (const m of state.machines) {
      if (m.powered && m.progress < 1) {
        m.progress = Math.min(1, m.progress + dt * 1.8);
      }
      const touching = rectsOverlap(
        p.x,
        p.y,
        p.w,
        p.h,
        m.x - 8,
        m.y - 6,
        m.w + 16,
        m.h + 12
      );
      if (touching) {
        if (!m.powered) {
          m.powered = true;
          sound.playPowerMachine();
          awardAtp(state, 3, m.x + m.w / 2, m.y - 12, `+3 ATP (${m.name})`);
          spawnParticles(state, 18, m.x + m.w / 2, m.y + m.h / 2, {
            colors: ['#FACC15', '#38BDF8', '#10B981'],
            speedMin: 70,
            speedMax: 200,
            gravity: 110,
          });
          if (m.id === 'piston') setMitoTip(state, 'Muscle Piston powered! Gate lifted — head right!', 5);
          if (m.id === 'protein') setMitoTip(state, 'Ribosome Bridge extended! Drop down to the Ion Pump!', 5);
          if (m.id === 'pump') setMitoTip(state, 'Active Transport Pump online! Ride the boost to the Victory Altar!', 6);
        }

        if (m.id === 'pump' && p.vy > -450) {
          p.vy = -1040;
          p.onGround = false;
          sound.playLaunch();
          spawnParticles(state, 14, m.x + m.w / 2, m.y + 8, {
            colors: ['#A78BFA', '#38BDF8', '#FACC15'],
            speedMin: 110,
            speedMax: 240,
            angleMin: -Math.PI * 0.72,
            angleMax: -Math.PI * 0.28,
            gravity: -35,
            labels: ['Na⁺', 'K⁺'],
          });
        }
      }
    }

    const pistonPowered = state.machines.find((m) => m.id === 'piston')?.powered;
    if (pistonPowered && state.heavyGateProgress < 1) {
      state.heavyGateProgress = Math.min(1, state.heavyGateProgress + dt * 1.5);
    }

    if (state.machines.every((m) => m.powered)) {
      state.exitUnlocked = true;
    }

    const portal = STAGE_GEOMETRY[5].portal;
    if (
      state.exitUnlocked &&
      rectsOverlap(p.x, p.y, p.w, p.h, portal.x, portal.y, portal.w, portal.h)
    ) {
      callbacks.onReachExitGate(5);
    }
  }

  // Update particles & floating popups
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const pt = state.particles[i];
    pt.life -= dt;
    if (pt.life <= 0) {
      state.particles.splice(i, 1);
      continue;
    }
    pt.vy += (pt.gravity ?? 100) * dt;
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.alpha = Math.max(0, Math.min(1, pt.life / pt.maxLife));
  }

  for (let i = state.popups.length - 1; i >= 0; i--) {
    const pop = state.popups[i];
    pop.life -= dt;
    if (pop.life <= 0) {
      state.popups.splice(i, 1);
      continue;
    }
    pop.y += pop.vy * dt;
  }
}
