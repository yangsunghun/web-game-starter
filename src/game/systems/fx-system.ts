import type { BattleWorldState } from '../world-state';

export function updateVisualEffects(world: BattleWorldState, dtMs: number, dtSec: number): void {
  for (let i = world.beams.length - 1; i >= 0; i -= 1) {
    const b = world.beams[i]!;
    b.lifeMs -= dtMs;
    if (b.lifeMs <= 0) world.beams.splice(i, 1);
  }
  for (let i = world.lightningBolts.length - 1; i >= 0; i -= 1) {
    const l = world.lightningBolts[i]!;
    l.lifeMs -= dtMs;
    if (l.lifeMs <= 0) world.lightningBolts.splice(i, 1);
  }
  for (let i = world.explosions.length - 1; i >= 0; i -= 1) {
    const e = world.explosions[i]!;
    e.lifeMs -= dtMs;
    if (e.lifeMs <= 0) world.explosions.splice(i, 1);
  }
  for (let i = world.muzzleFlashes.length - 1; i >= 0; i -= 1) {
    const m = world.muzzleFlashes[i]!;
    m.lifeMs -= dtMs;
    if (m.lifeMs <= 0) world.muzzleFlashes.splice(i, 1);
  }
  for (let i = world.particles.length - 1; i >= 0; i -= 1) {
    const p = world.particles[i]!;
    p.lifeMs -= dtMs;
    if (p.lifeMs <= 0) {
      world.particles.splice(i, 1);
      continue;
    }
    const drag = Math.max(0, 1 - p.drag * dtSec);
    p.vx *= drag;
    p.vy *= drag;
    p.x += p.vx * dtSec;
    p.y += p.vy * dtSec;
  }
  for (let i = world.shellCasings.length - 1; i >= 0; i -= 1) {
    const s = world.shellCasings[i]!;
    s.lifeMs -= dtMs;
    if (s.lifeMs <= 0) {
      world.shellCasings.splice(i, 1);
      continue;
    }
    const drag = Math.max(0, 1 - 6.5 * dtSec);
    s.vx *= drag;
    s.vy *= drag;
    s.spin *= drag;
    s.x += s.vx * dtSec;
    s.y += s.vy * dtSec;
    s.angle += s.spin * dtSec;
  }
  for (let i = world.noiseRings.length - 1; i >= 0; i -= 1) {
    const r = world.noiseRings[i]!;
    r.lifeMs -= dtMs;
    if (r.lifeMs <= 0) world.noiseRings.splice(i, 1);
  }
  for (let i = world.meleeSlashes.length - 1; i >= 0; i -= 1) {
    const m = world.meleeSlashes[i]!;
    m.lifeMs -= dtMs;
    if (m.lifeMs <= 0) world.meleeSlashes.splice(i, 1);
  }
  for (let i = world.floatingTexts.length - 1; i >= 0; i -= 1) {
    const ft = world.floatingTexts[i]!;
    ft.lifeMs -= dtMs;
    if (ft.lifeMs <= 0) {
      world.floatingTexts.splice(i, 1);
      continue;
    }
    ft.y += ft.vy * dtSec;
    ft.vy *= Math.max(0, 1 - 2.4 * dtSec);
  }
  const mapW = world.mapConfig.width;
  const mapH = world.mapConfig.height;
  const slideDrag = Math.exp(-10.5 * dtSec);
  const spinDrag = Math.exp(-9.5 * dtSec);
  for (let i = world.corpses.length - 1; i >= 0; i -= 1) {
    const c = world.corpses[i]!;
    c.ageMs += dtMs;
    if (c.ageMs >= c.maxLifeMs) {
      world.corpses.splice(i, 1);
      continue;
    }
    if (Math.abs(c.vx) > 0.5 || Math.abs(c.vy) > 0.5) {
      c.x = Math.max(20, Math.min(mapW - 20, c.x + c.vx * dtSec));
      c.y = Math.max(20, Math.min(mapH - 20, c.y + c.vy * dtSec));
      c.vx *= slideDrag;
      c.vy *= slideDrag;
    } else {
      c.vx = 0;
      c.vy = 0;
    }
    if (Math.abs(c.spin) > 0.01) {
      c.angle += c.spin * dtSec;
      c.spin *= spinDrag;
    } else {
      c.spin = 0;
    }
    // Expand blood/oil pool smoothly using easeOutQuad over the first 950ms
    const poolT = Math.min(1, c.ageMs / 950);
    const eased = 1 - (1 - poolT) * (1 - poolT);
    c.bloodPoolRadius = c.maxBloodPoolRadius * eased;

    if ((c.charred || c.isRobot) && c.ageMs < 1800) {
      c.smokeTimerMs -= dtMs;
      if (c.smokeTimerMs <= 0) {
        c.smokeTimerMs = c.isRobot ? 140 + Math.random() * 120 : 190 + Math.random() * 140;
        const isSpark = c.isRobot && Math.random() > 0.55;
        world.particles.push({
          x: c.x + (Math.random() - 0.5) * 14,
          y: c.y + (Math.random() - 0.5) * 14,
          vx: (Math.random() - 0.5) * (isSpark ? 75 : 18),
          vy: isSpark ? (Math.random() - 0.5) * 75 : -24 - Math.random() * 20,
          size: isSpark ? 2.2 : 4 + Math.random() * 3.5,
          color: isSpark ? 0x62f2ff : 0x2a2622,
          lifeMs: isSpark ? 190 : 460,
          maxLifeMs: isSpark ? 190 : 460,
          drag: isSpark ? 4 : 1.2,
        });
      }
    }
  }
}

export function spawnFloatingText(
  world: BattleWorldState,
  x: number,
  y: number,
  text: string,
  color: string,
  scale = 1,
): void {
  if (world.floatingTexts.length >= 24) {
    world.floatingTexts.shift();
  }
  const jitterX = (Math.random() - 0.5) * 14;
  world.floatingTexts.push({
    x: x + jitterX,
    y,
    vy: -42,
    text,
    color,
    lifeMs: 650,
    maxLifeMs: 650,
    scale,
  });
}

export function spawnSparks(
  world: BattleWorldState,
  x: number,
  y: number,
  color: number,
  count: number,
  maxSpeed: number,
): void {
  for (let i = 0; i < count; i += 1) {
    const angle = Math.random() * Math.PI * 2;
    const speed = (0.25 + Math.random() * 0.75) * maxSpeed;
    const life = 180 + Math.random() * 220;
    world.particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: 2.2 + Math.random() * 3.2,
      color,
      lifeMs: life,
      maxLifeMs: life,
      drag: 3.2,
    });
  }
}

export function pushLightningBolt(
  world: BattleWorldState,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: number,
): void {
  const segments = 5;
  const points: { x: number; y: number }[] = [{ x: x1, y: y1 }];
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  for (let i = 1; i < segments; i += 1) {
    const t = i / segments;
    const jitter = (Math.random() - 0.5) * 20;
    points.push({
      x: x1 + dx * t + nx * jitter,
      y: y1 + dy * t + ny * jitter,
    });
  }
  points.push({ x: x2, y: y2 });
  world.lightningBolts.push({ points, color, lifeMs: 190, maxLifeMs: 190 });
}
