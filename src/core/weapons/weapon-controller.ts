import type { WeaponSpec } from '../../domain/weapons';

export type WeaponSlotState = {
  weapon: WeaponSpec | null;
  ammo: number;
  reserveAmmo: number;
  maxReserveAmmo: number;
  reloadingMs: number;
  cooldownMs: number;
  heat: number;
  overheatedMs: number;
  chargeMs: number;
  isCharging: boolean;
  bloomDeg: number;
};

export type DroppedWeaponPayload = {
  weapon: WeaponSpec;
  ammo: number;
  reserveAmmo: number;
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
  fireIntervalMultiplier: number;
};

export class WeaponController {
  private readonly slots: WeaponSlotState[];
  private activeIndex = 0;
  private modifiers: WeaponModifiers = {
    damageMultiplier: 1,
    reloadSpeedMultiplier: 1,
    fireIntervalMultiplier: 1,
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

  private createInitialState(weapon: WeaponSpec | null): WeaponSlotState {
    if (!weapon) {
      return {
        weapon: null,
        ammo: 0,
        reserveAmmo: 0,
        maxReserveAmmo: 0,
        reloadingMs: 0,
        cooldownMs: 0,
        heat: 0,
        overheatedMs: 0,
        chargeMs: 0,
        isCharging: false,
        bloomDeg: 0,
      };
    }
    return {
      weapon,
      ammo: weapon.magSize,
      reserveAmmo: weapon.reserveAmmo,
      maxReserveAmmo: weapon.reserveAmmo,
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

  isActiveSlotEmpty(): boolean {
    return this.getActiveState().weapon === null;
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

  dropActiveWeapon(): DroppedWeaponPayload | null {
    const slot = this.getActiveState();
    if (!slot.weapon) return null;
    const payload: DroppedWeaponPayload = {
      weapon: slot.weapon,
      ammo: slot.ammo,
      reserveAmmo: slot.reserveAmmo,
    };
    this.slots[this.activeIndex] = this.createInitialState(null);
    return payload;
  }

  pickupIntoActiveSlot(weapon: WeaponSpec, ammo: number, reserveAmmo: number): boolean {
    const slot = this.getActiveState();
    if (slot.weapon !== null) return false;
    this.slots[this.activeIndex] = {
      weapon,
      ammo: Math.max(0, Math.min(weapon.magSize, Math.round(ammo))),
      reserveAmmo: Math.max(0, Math.min(weapon.reserveAmmo, Math.round(reserveAmmo))),
      maxReserveAmmo: weapon.reserveAmmo,
      reloadingMs: 0,
      cooldownMs: 120,
      heat: 0,
      overheatedMs: 0,
      chargeMs: 0,
      isCharging: false,
      bloomDeg: 0,
    };
    return true;
  }

  addAmmoPack(ratio = 0.26): boolean {
    const r = Math.max(0, Math.min(1, ratio));
    let added = false;
    for (const slot of this.slots) {
      if (!slot.weapon) continue;
      if (slot.weapon.useHeat) {
        const add = Math.max(1, Math.ceil(slot.weapon.magSize * r));
        const next = Math.min(slot.weapon.magSize, slot.ammo + add);
        if (next > slot.ammo) added = true;
        slot.ammo = next;
        continue;
      }
      const addReserve = Math.max(slot.weapon.magSize, Math.ceil(slot.maxReserveAmmo * r));
      const nextReserve = Math.min(slot.maxReserveAmmo, slot.reserveAmmo + addReserve);
      if (nextReserve > slot.reserveAmmo) added = true;
      slot.reserveAmmo = nextReserve;
      if (slot.ammo < slot.weapon.magSize) {
        const addMag = Math.max(1, Math.ceil(slot.weapon.magSize * 0.4));
        const nextAmmo = Math.min(slot.weapon.magSize, slot.ammo + addMag);
        if (nextAmmo > slot.ammo) added = true;
        slot.ammo = nextAmmo;
      }
    }
    return added;
  }

  resupplyAll(ratio = 0.6): void {
    const r = Math.max(0, Math.min(1, ratio));
    for (const slot of this.slots) {
      if (!slot.weapon) continue;
      if (slot.weapon.useHeat) {
        const add = Math.ceil(slot.weapon.magSize * r);
        slot.ammo = Math.min(slot.weapon.magSize, slot.ammo + add);
      } else {
        const add = Math.ceil(slot.maxReserveAmmo * r);
        slot.reserveAmmo = Math.min(slot.maxReserveAmmo, slot.reserveAmmo + add);
      }
    }
  }

  setModifiers(next: Partial<WeaponModifiers>): void {
    if (next.damageMultiplier !== undefined) {
      this.modifiers.damageMultiplier = Math.max(0.1, next.damageMultiplier);
    }
    if (next.reloadSpeedMultiplier !== undefined) {
      this.modifiers.reloadSpeedMultiplier = Math.max(0.25, next.reloadSpeedMultiplier);
    }
    if (next.fireIntervalMultiplier !== undefined) {
      this.modifiers.fireIntervalMultiplier = Math.max(0.35, next.fireIntervalMultiplier);
    }
  }

  refillInfiniteAmmo(): void {
    for (const slot of this.slots) {
      if (!slot.weapon) continue;
      slot.ammo = slot.weapon.magSize;
      slot.reserveAmmo = Math.max(slot.reserveAmmo, slot.maxReserveAmmo);
      slot.reloadingMs = 0;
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
    if (!slot.weapon || slot.weapon.useHeat || slot.weapon.reloadMs <= 0) return false;
    if (slot.reloadingMs > 0 || slot.ammo >= slot.weapon.magSize || slot.reserveAmmo <= 0) {
      return false;
    }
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
    this.modifiers = { damageMultiplier: 1, reloadSpeedMultiplier: 1, fireIntervalMultiplier: 1 };
  }

  step(dtMs: number, aimAngleRad: number, input: FireInput): FireShotEvent | null {
    const dtSec = Math.max(0, dtMs) / 1000;
    const activeSlot = this.getActiveState();

    // Update timers, passive cooling, and bloom decay across all slots.
    for (const slot of this.slots) {
      if (slot.cooldownMs > 0) {
        slot.cooldownMs = Math.max(0, slot.cooldownMs - dtMs);
      }
      if (!slot.weapon) continue;
      if (slot.reloadingMs > 0) {
        slot.reloadingMs = Math.max(0, slot.reloadingMs - dtMs);
        if (slot.reloadingMs === 0) {
          const needed = Math.max(0, slot.weapon.magSize - slot.ammo);
          const loaded = Math.min(needed, slot.reserveAmmo);
          slot.ammo += loaded;
          slot.reserveAmmo -= loaded;
        }
      }
      if (slot.overheatedMs > 0) {
        slot.overheatedMs = Math.max(0, slot.overheatedMs - dtMs);
      }
      const startingChargeNow =
        slot === activeSlot &&
        slot.weapon.fireMode === 'charge' &&
        input.held &&
        slot.ammo > 0 &&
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
    if (!weapon) return null;

    if (weapon.fireMode === 'charge') {
      return this.stepChargeWeapon(active, weapon, dtMs, aimAngleRad, input);
    }

    if (active.reloadingMs > 0 || active.overheatedMs > 0) return null;

    const wantsFire = weapon.fireMode === 'semi' ? input.justPressed : input.held;
    if (!wantsFire) return null;

    if (active.ammo <= 0) {
      if (!weapon.useHeat) this.requestReload();
      return null;
    }

    if (active.cooldownMs > 0) return null;

    return this.emitShot(active, weapon, aimAngleRad, 1);
  }

  private stepChargeWeapon(
    slot: WeaponSlotState,
    weapon: WeaponSpec,
    dtMs: number,
    aimAngleRad: number,
    input: FireInput,
  ): FireShotEvent | null {
    const chargeMax = weapon.chargeMs ?? 600;
    const minRatio = weapon.minChargeRatio ?? 0.5;

    if (slot.overheatedMs > 0 || slot.cooldownMs > 0 || slot.ammo <= 0) {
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
        return this.emitShot(slot, weapon, aimAngleRad, 1);
      }
      return null;
    }

    if (input.justReleased && slot.isCharging) {
      const ratio = slot.chargeMs / chargeMax;
      slot.isCharging = false;
      slot.chargeMs = 0;
      if (ratio >= minRatio) {
        return this.emitShot(slot, weapon, aimAngleRad, Math.min(1, ratio));
      }
    } else if (!input.held) {
      slot.isCharging = false;
      slot.chargeMs = 0;
    }

    return null;
  }

  private emitShot(
    slot: WeaponSlotState,
    weapon: WeaponSpec,
    aimAngleRad: number,
    damageMultiplier: number,
  ): FireShotEvent {
    slot.cooldownMs = weapon.fireIntervalMs * this.modifiers.fireIntervalMultiplier;

    let overclocked = false;
    let finalDamageMultiplier = damageMultiplier * this.modifiers.damageMultiplier;

    // Both magazine weapons and future energy batteries consume finite ammo.
    slot.ammo = Math.max(0, slot.ammo - 1);

    if (weapon.useHeat) {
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

    if (!weapon.useHeat && slot.ammo === 0 && slot.reserveAmmo > 0 && weapon.reloadMs > 0) {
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
