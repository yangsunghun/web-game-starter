import { describe, expect, it } from 'vitest';
import { WeaponController } from '../../src/core/weapons/weapon-controller';
import { getWeaponById, WEAPONS } from '../../src/domain/weapons';

const idle = { held: false, justPressed: false, justReleased: false };
const press = { held: true, justPressed: true, justReleased: false };
const hold = { held: true, justPressed: false, justReleased: false };
const release = { held: false, justPressed: false, justReleased: true };

describe('WeaponController', () => {
  it('단발 소총은 클릭할 때만 발사되고 블룸이 증가했다가 감소한다', () => {
    const ctrl = new WeaponController(WEAPONS, () => 0.5);
    const shot = ctrl.step(16, 0, press);
    expect(shot).not.toBeNull();
    expect(shot!.weapon.id).toBe('rifle');
    expect(ctrl.getActiveState().ammo).toBe(7);
    expect(ctrl.getActiveState().bloomDeg).toBeGreaterThan(0);

    // Holding does not fire semi-auto again.
    expect(ctrl.step(500, 0, hold)).toBeNull();

    // Waiting decays bloom back to 0.
    ctrl.step(2000, 0, idle);
    expect(ctrl.getActiveState().bloomDeg).toBe(0);
  });

  it('SMG 연사, 샷건 7펠릿, 화염방사기, 바주카 자동 재장전이 동작한다', () => {
    const ctrl = new WeaponController(WEAPONS, () => 0.5);

    // SMG auto fire
    expect(ctrl.switchTo(1)).toBe(true);
    expect(ctrl.step(16, 0, press)?.weapon.id).toBe('smg');
    expect(ctrl.step(100, 0, hold)?.weapon.id).toBe('smg');

    // Shotgun fires 7 pellets
    expect(ctrl.switchTo(2)).toBe(true);
    const shotgunShot = ctrl.step(16, 0, press);
    expect(shotgunShot?.anglesRad).toHaveLength(7);

    // Flamethrower stream
    expect(ctrl.switchTo(3)).toBe(true);
    expect(ctrl.step(16, 0, hold)?.weapon.id).toBe('flamethrower');

    // Bazooka single round triggers auto-reload
    expect(ctrl.switchTo(4)).toBe(true);
    expect(ctrl.step(16, 0, press)?.weapon.id).toBe('bazooka');
    expect(ctrl.getActiveState().ammo).toBe(0);
    expect(ctrl.getActiveState().reloadingMs).toBeGreaterThan(0);
    ctrl.step(2000, 0, idle);
    expect(ctrl.getActiveState().ammo).toBe(1);
    expect(ctrl.getActiveState().reloadingMs).toBe(0);
  });

  it('레일건은 최소 차징 이상에서 릴리즈 시 발사되고 과열 및 비활성 냉각이 동작한다', () => {
    const railIndex = WEAPONS.findIndex((w) => w.id === 'railgun');
    const ctrl = new WeaponController(WEAPONS, () => 0.5);
    expect(ctrl.switchTo(railIndex)).toBe(true);

    // Too short charge cancels without firing
    ctrl.step(150, 0, hold);
    expect(ctrl.step(16, 0, release)).toBeNull();

    // Valid partial charge (>= 55% of 650ms) fires on release
    ctrl.step(400, 0, hold);
    const partial = ctrl.step(16, 0, release);
    expect(partial).not.toBeNull();
    expect(partial!.damageMultiplier).toBeGreaterThanOrEqual(0.55);
    expect(ctrl.getActiveState().heat).toBeGreaterThan(0);

    // Wait cooldown then full-charge repeatedly until overheated
    ctrl.step(350, 0, idle);
    ctrl.step(650, 0, hold); // auto-fires at 100%
    ctrl.step(350, 0, idle);
    ctrl.step(650, 0, hold); // pushes heat to 100 -> overheat
    expect(ctrl.getActiveState().overheatedMs).toBeGreaterThan(0);

    // Passive cooling continues while switched to rifle
    const heatBefore = ctrl.getActiveState().heat;
    ctrl.switchTo(0);
    ctrl.step(1000, 0, idle);
    ctrl.switchTo(railIndex);
    expect(ctrl.getActiveState().heat).toBeLessThan(heatBefore);
  });

  it('MG42, 저격소총, 화력/재장전 강화 모디파이어가 정상 동작한다', () => {
    const ctrl = new WeaponController([getWeaponById('mg42'), getWeaponById('sniper')], () => 0.5);
    ctrl.setModifiers({ damageMultiplier: 1.5, reloadSpeedMultiplier: 2 });

    const mgShot = ctrl.step(16, 0, hold);
    expect(mgShot?.weapon.id).toBe('mg42');
    expect(mgShot?.damageMultiplier).toBeCloseTo(1.5);
    expect(ctrl.getActiveState().ammo).toBe(74);

    ctrl.requestReload();
    expect(ctrl.getActiveState().reloadingMs).toBeLessThan(1300);

    ctrl.switchTo(1);
    const sniperShot = ctrl.step(16, 0, press);
    expect(sniperShot?.weapon.id).toBe('sniper');
    expect(sniperShot?.weapon.pierceCount).toBe(3);
  });

  it('플라즈마 라이플은 고열 구간에서 오버클럭(1.35배) 보너스를 발동한다', () => {
    const ctrl = new WeaponController([getWeaponById('plasma_rifle')], () => 0.5);
    let overclockTriggered = false;
    for (let i = 0; i < 12; i += 1) {
      const shot = ctrl.step(110, 0, hold);
      if (shot?.overclocked) {
        overclockTriggered = true;
        expect(shot.damageMultiplier).toBeCloseTo(1.35);
        break;
      }
    }
    expect(overclockTriggered).toBe(true);
  });

  it('재장전은 유한 예비 탄약을 소모하며 예비 탄약이 0이면 재장전할 수 없다', () => {
    const bazooka = getWeaponById('bazooka');
    const ctrl = new WeaponController([bazooka], () => 0.5);
    expect(ctrl.getActiveState().reserveAmmo).toBe(6);

    // Fire 1 -> auto reload consumes 1 reserve
    ctrl.step(16, 0, press);
    ctrl.step(2000, 0, idle);
    expect(ctrl.getActiveState().ammo).toBe(1);
    expect(ctrl.getActiveState().reserveAmmo).toBe(5);

    // Deplete remaining reserve
    for (let i = 0; i < 5; i += 1) {
      ctrl.step(16, 0, press);
      ctrl.step(2000, 0, idle);
    }
    expect(ctrl.getActiveState().reserveAmmo).toBe(0);
    // Final shot empties mag with 0 reserve left -> no reload triggered
    ctrl.step(16, 0, press);
    expect(ctrl.getActiveState().ammo).toBe(0);
    expect(ctrl.getActiveState().reloadingMs).toBe(0);
    expect(ctrl.requestReload()).toBe(false);
  });

  it('근미래 열기 무기는 유한 배터리를 소모하고 0이면 발사할 수 없다', () => {
    const rail = getWeaponById('railgun');
    const ctrl = new WeaponController([rail], () => 0.5);
    expect(ctrl.getActiveState().ammo).toBe(18);
    // Drain 1 shot
    ctrl.step(650, 0, hold);
    expect(ctrl.getActiveState().ammo).toBe(17);
    // Set depleted via resupply & firing simulation
    for (let i = 0; i < 17; i += 1) {
      ctrl.step(3000, 0, idle);
      ctrl.step(650, 0, hold);
    }
    expect(ctrl.getActiveState().ammo).toBe(0);
    ctrl.step(3000, 0, idle);
    expect(ctrl.step(650, 0, hold)).toBeNull();

    ctrl.resupplyAll(0.5);
    expect(ctrl.getActiveState().ammo).toBe(9);
  });

  it('무기를 버리면 맨손 상태가 되고 빈 슬롯에만 주운 무기를 장착할 수 있다', () => {
    const rifle = getWeaponById('rifle');
    const smg = getWeaponById('smg');
    const ctrl = new WeaponController([rifle, smg], () => 0.5);

    ctrl.step(16, 0, press); // rifle 7 / 48
    expect(ctrl.pickupIntoActiveSlot(smg, 20, 40)).toBe(false);

    const dropped = ctrl.dropActiveWeapon();
    expect(dropped?.weapon.id).toBe('rifle');
    expect(dropped?.ammo).toBe(7);
    expect(dropped?.reserveAmmo).toBe(48);
    expect(ctrl.isActiveSlotEmpty()).toBe(true);
    expect(ctrl.step(16, 0, press)).toBeNull();
    expect(ctrl.dropActiveWeapon()).toBeNull();

    expect(ctrl.pickupIntoActiveSlot(smg, 20, 40)).toBe(true);
    expect(ctrl.isActiveSlotEmpty()).toBe(false);
    expect(ctrl.getActiveState().weapon?.id).toBe('smg');
    expect(ctrl.getActiveState().ammo).toBe(20);
    expect(ctrl.getActiveState().reserveAmmo).toBe(40);
  });

  it('탄약 상자를 주우면 남은 예비 탄약이 보충된다', () => {
    const rifle = getWeaponById('rifle');
    const ctrl = new WeaponController([rifle], () => 0.5);
    for (let i = 0; i < 8; i += 1) {
      ctrl.step(16, 0, press);
      ctrl.step(400, 0, idle);
    }
    ctrl.step(3000, 0, idle);
    const beforeReserve = ctrl.getActiveState().reserveAmmo;
    const beforeAmmo = ctrl.getActiveState().ammo;
    expect(ctrl.addAmmoPack(0.25)).toBe(true);
    ctrl.refillInfiniteAmmo();
    expect(ctrl.getActiveState().ammo).toBe(rifle.magSize);
    expect(
      ctrl.getActiveState().reserveAmmo > beforeReserve || ctrl.getActiveState().ammo > beforeAmmo,
    ).toBe(true);
  });
});
