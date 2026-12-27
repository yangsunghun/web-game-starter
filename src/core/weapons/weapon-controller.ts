import type { WeaponSpec } from '../../domain/weapons';

export type WeaponSlotState = {
  weapon: WeaponSpec;
  ammo: number;
  reloadingMs: number;
  cooldownMs: number;
  heat: number;
  overheatedMs: number;
  chargeMs: number;
  isCharging: boolean;
  bloomDeg: number;
};

export type FireInput = {
  held: boolean;
  justPressed: boolean;
  justReleased: boolean;
};

export type FireShotEvent = {
  weapon: WeaponSpec;
  damageMultiplier: number;
  anglesRad: number[];
  recoilKick: number;
  muzzleHeatRatio: number;
  overclocked: boolean;
};

function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export type WeaponModifiers = {
  damageMultiplier: number;
  reloadSpeedMultiplier: number;
};

export class WeaponController {
  private readonly slots: WeaponSlotState[];
  private activeIndex = 0;
  private modifiers: WeaponModifiers = {
    damageMultiplier: 1,
    reloadSpeedMultiplier: 1,
  };

  constructor(
    weapons: readonly WeaponSpec[],
    private readonly rng: () => number = Math.random,
  ) {
    if (weapons.length === 0) {
      throw new Error('무기 목록이 비어 있습니다.');
    }
    this.slots = weapons.map((weapon) => this.createInitialState(weapon));
  }

  private createInitialState(weapon: WeaponSpec): WeaponSlotState {
    return {
      weapon,
      ammo: weapon.magSize,
      reloadingMs: 0,
      cooldownMs: 0,
      heat: 0,
      overheatedMs: 0,
      chargeMs: 0,
      isCharging: false,
      bloomDeg: 0,
    };
  }

  getActiveIndex(): number {
    return this.activeIndex;
  }

  getActiveState(): WeaponSlotState {
    return this.slots[this.activeIndex]!;
  }

  getAllStates(): readonly WeaponSlotState[] {
    return this.slots;
  }

  switchTo(index: number): boolean {
    if (index < 0 || index >= this.slots.length || index === this.activeIndex) {
      return false;
    }
    const prev = this.getActiveState();
    prev.chargeMs = 0;
    prev.isCharging = false;
    this.activeIndex = index;
    return true;
  }

  cycle(delta: number): boolean {
    if (delta === 0 || this.slots.length <= 1) return false;
    const len = this.slots.length;
    const next = (((this.activeIndex + delta) % len) + len) % len;
    return this.switchTo(next);
  }

  setModifiers(next: Partial<WeaponModifiers>): void {
    if (next.damageMultiplier !== undefined) {
      this.modifiers.damageMultiplier = Math.max(0.1, next.damageMultiplier);
    }
    if (next.reloadSpeedMultiplier !== undefined) {
      this.modifiers.reloadSpeedMultiplier = Math.max(0.25, next.reloadSpeedMultiplier);
    }
  }

  getModifiers(): WeaponModifiers {
    return { ...this.modifiers };
  }

  private computeReloadMs(weapon: WeaponSpec): number {
    if (weapon.reloadMs <= 0) return 0;
    return Math.max(250, Math.round(weapon.reloadMs / this.modifiers.reloadSpeedMultiplier));
  }

  requestReload(): boolean {
    const slot = this.getActiveState();
    if (slot.weapon.useHeat || slot.weapon.reloadMs <= 0) return false;
    if (slot.reloadingMs > 0 || slot.ammo >= slot.weapon.magSize) return false;
    slot.reloadingMs = this.computeReloadMs(slot.weapon);
    slot.chargeMs = 0;
    slot.isCharging = false;
    return true;
  }

  reset(): void {
    for (let i = 0; i < this.slots.length; i += 1) {
      const slot = this.slots[i]!;
      this.slots[i] = this.createInitialState(slot.weapon);
    }
    this.activeIndex = 0;
    this.modifiers = { damageMultiplier: 1, reloadSpeedMultiplier: 1 };
  }

  step(dtMs: number, aimAngleRad: number, input: FireInput): FireShotEvent | null {
    const dtSec = Math.max(0, dtMs) / 1000;

    const activeSlot = this.getActiveState();

    // Update timers, passive cooling, and bloom decay across all slots.
    for (const slot of this.slots) {
      if (slot.cooldownMs > 0) {
        slot.cooldownMs = Math.max(0, slot.cooldownMs - dtMs);
      }
      if (slot.reloadingMs > 0) {
        slot.reloadingMs = Math.max(0, slot.reloadingMs - dtMs);
        if (slot.reloadingMs === 0) {
          slot.ammo = slot.weapon.magSize;
        }
      }
      if (slot.overheatedMs > 0) {
        slot.overheatedMs = Math.max(0, slot.overheatedMs - dtMs);
      }
      const startingChargeNow =
        slot === activeSlot &&
        slot.weapon.fireMode === 'charge' &&
        input.held &&
        slot.cooldownMs <= 0 &&
        slot.overheatedMs <= 0;
      if (slot.weapon.useHeat && slot.heat > 0 && !slot.isCharging && !startingChargeNow) {
        const coolRate = slot.weapon.coolRatePerSec ?? 20;
        slot.heat = Math.max(0, slot.heat - coolRate * dtSec);
      }
      if (slot.bloomDeg > 0) {
        slot.bloomDeg = Math.max(0, slot.bloomDeg - slot.weapon.bloomDecayPerSec * dtSec);
      }
    }

    const active = activeSlot;
    const { weapon } = active;

    if (weapon.fireMode === 'charge') {
      return this.stepChargeWeapon(active, dtMs, aimAngleRad, input);
    }

    if (active.reloadingMs > 0 || active.overheatedMs > 0) return null;

    const wantsFire = weapon.fireMode === 'semi' ? input.justPressed : input.held;
    if (!wantsFire) return null;

    if (active.ammo <= 0) {
      this.requestReload();
      return null;
    }

    if (active.cooldownMs > 0) return null;

    return this.emitShot(active, aimAngleRad, 1);
  }

  private stepChargeWeapon(
    slot: WeaponSlotState,
    dtMs: number,
    aimAngleRad: number,
    input: FireInput,
  ): FireShotEvent | null {
    const chargeMax = slot.weapon.chargeMs ?? 600;
    const minRatio = slot.weapon.minChargeRatio ?? 0.5;

    if (slot.overheatedMs > 0 || slot.cooldownMs > 0) {
      slot.isCharging = false;
      slot.chargeMs = 0;
      return null;
    }

    if (input.held) {
      slot.isCharging = true;
      slot.chargeMs = Math.min(chargeMax, slot.chargeMs + Math.max(0, dtMs));
      if (slot.chargeMs >= chargeMax) {
        slot.isCharging = false;
        slot.chargeMs = 0;
        return this.emitShot(slot, aimAngleRad, 1);
      }
      return null;
    }

    if (input.justReleased && slot.isCharging) {
      const ratio = slot.chargeMs / chargeMax;
      slot.isCharging = false;
      slot.chargeMs = 0;
      if (ratio >= minRatio) {
        return this.emitShot(slot, aimAngleRad, Math.min(1, ratio));
      }
    } else if (!input.held) {
      slot.isCharging = false;
      slot.chargeMs = 0;
    }

    return null;
  }

  private emitShot(
    slot: WeaponSlotState,
    aimAngleRad: number,
    damageMultiplier: number,
  ): FireShotEvent {
    const { weapon } = slot;
    slot.cooldownMs = weapon.fireIntervalMs;

    let overclocked = false;
    let finalDamageMultiplier = damageMultiplier * this.modifiers.damageMultiplier;

    if (!weapon.useHeat) {
      slot.ammo = Math.max(0, slot.ammo - 1);
    } else {
      const maxHeat = weapon.maxHeat ?? 100;
      const heatRatioBefore = slot.heat / maxHeat;
      if (
        weapon.heatBonusThreshold !== undefined &&
        weapon.heatBonusMultiplier !== undefined &&
        heatRatioBefore >= weapon.heatBonusThreshold
      ) {
        overclocked = true;
        finalDamageMultiplier *= weapon.heatBonusMultiplier;
      }
      const heatGain = (weapon.heatPerShot ?? 25) * (0.65 + 0.35 * damageMultiplier);
      slot.heat = Math.min(maxHeat, slot.heat + heatGain);
      if (slot.heat >= maxHeat) {
        slot.overheatedMs = weapon.overheatLockMs ?? 1800;
      }
    }

    const totalSpreadRad = degToRad(weapon.spreadDeg + slot.bloomDeg);
    const anglesRad: number[] = [];
    for (let i = 0; i < weapon.pellets; i += 1) {
      const jitter = (this.rng() - 0.5) * totalSpreadRad;
      anglesRad.push(aimAngleRad + jitter);
    }

    if (weapon.bloomPerShotDeg > 0 && weapon.maxBloomDeg > 0) {
      slot.bloomDeg = Math.min(weapon.maxBloomDeg, slot.bloomDeg + weapon.bloomPerShotDeg);
    }

    if (!weapon.useHeat && slot.ammo === 0 && weapon.reloadMs > 0) {
      slot.reloadingMs = this.computeReloadMs(weapon);
    }

    const muzzleHeatRatio = weapon.useHeat ? slot.heat / (weapon.maxHeat ?? 100) : 0;
    return {
      weapon,
      damageMultiplier: finalDamageMultiplier,
      anglesRad,
      recoilKick: weapon.recoilKick * damageMultiplier,
      muzzleHeatRatio,
      overclocked,
    };
  }
}
