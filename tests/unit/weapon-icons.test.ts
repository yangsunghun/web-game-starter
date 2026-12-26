import { describe, expect, it } from 'vitest';
import { THROWABLES, WEAPONS } from '../../src/data/weapons';
import { getThrowableIconSvg, getWeaponIconSvg } from '../../src/ui/weapon-icons';

describe('weapon-icons', () => {
  it('모든 14종 무기가 유효한 인라인 SVG 마크업을 반환한다', () => {
    expect(WEAPONS).toHaveLength(14);
    for (const weapon of WEAPONS) {
      const svg = getWeaponIconSvg(weapon.id);
      expect(svg).toContain('<svg');
      expect(svg).toContain('</svg>');
      expect(svg).toContain('viewBox="0 0 64 24"');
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
});
