import { describe, expect, it } from 'vitest';
import { PORTRAIT_EXPRESSION_URLS, WEAPON_ART_URLS } from '../../src/domain/art-assets';
import { ENEMY_FIELD_WEAPONS, getWeaponById, THROWABLES, WEAPONS } from '../../src/domain/weapons';
import {
  getHudIconSvg,
  getModeIconSvg,
  getOrderIconSvg,
  getThrowableIconSvg,
  getWeaponStatBars,
  type HudIconKind,
} from '../../src/ui/icons';

describe('icons and weapon art metadata', () => {
  it('모든 16종 무기가 아트워크 URL과 0..100 스탯 바를 제공한다', () => {
    expect(WEAPONS).toHaveLength(16);
    for (const weapon of WEAPONS) {
      expect(typeof WEAPON_ART_URLS[weapon.id]).toBe('string');
      expect(WEAPON_ART_URLS[weapon.id].length).toBeGreaterThan(0);
      expect(WEAPON_ART_URLS[weapon.id].endsWith('.svg')).toBe(false);

      const bars = getWeaponStatBars(weapon);
      expect(bars.power).toBeGreaterThanOrEqual(0);
      expect(bars.power).toBeLessThanOrEqual(100);
      expect(bars.rate).toBeGreaterThanOrEqual(0);
      expect(bars.rate).toBeLessThanOrEqual(100);
      expect(bars.range).toBeGreaterThanOrEqual(0);
      expect(bars.range).toBeLessThanOrEqual(100);
    }

    expect(ENEMY_FIELD_WEAPONS).toHaveLength(7);
    for (const weapon of ENEMY_FIELD_WEAPONS) {
      expect(getWeaponById(weapon.id).id).toBe(weapon.id);
      expect(typeof WEAPON_ART_URLS[weapon.id]).toBe('string');
      expect(WEAPON_ART_URLS[weapon.id].length).toBeGreaterThan(0);
      const bars = getWeaponStatBars(weapon);
      expect(bars.power).toBeGreaterThanOrEqual(0);
      expect(bars.power).toBeLessThanOrEqual(100);
    }
  });

  it('주요 NPC 표정 바리에이션(smile)이 정상 등록되어 있다', () => {
    for (const npcId of ['elena', 'aria', 'marco', 'vera'] as const) {
      const url = PORTRAIT_EXPRESSION_URLS[npcId].smile;
      expect(typeof url).toBe('string');
      expect(url!.length).toBeGreaterThan(0);
    }
  });

  it('모든 3종 투척 무기가 유효한 인라인 SVG 마크업을 반환한다', () => {
    expect(THROWABLES).toHaveLength(3);
    for (const item of THROWABLES) {
      const svg = getThrowableIconSvg(item.id);
      expect(svg).toContain('<svg');
      expect(svg).toContain('</svg>');
      expect(svg).toContain('viewBox="0 0 24 24"');
    }
  });

  it('모드, 분대 명령, HUD 아이콘이 모두 유효한 SVG를 반환한다', () => {
    for (const mode of ['stealth', 'assault', 'defense', 'domination', 'survival'] as const) {
      expect(getModeIconSvg(mode)).toContain('<svg');
    }
    for (const order of ['follow', 'charge', 'hold'] as const) {
      expect(getOrderIconSvg(order)).toContain('<svg');
    }
    const hudKinds: HudIconKind[] = [
      'hp',
      'wave',
      'enemy',
      'ally',
      'kill',
      'score',
      'best',
      'gold',
      'hq',
      'sound_on',
      'sound_off',
      'melee',
      'lock',
      'check',
    ];
    for (const kind of hudKinds) {
      expect(getHudIconSvg(kind)).toContain('<svg');
    }
  });
});
