import { beforeEach, describe, expect, it } from 'vitest';
import { createLocalRecord } from '../../src/core/local-record';

beforeEach(() => localStorage.clear());

describe('최고 기록 저장', () => {
  it('낮은 점수로 덮어쓰지 않고 새 세션에서 복원한다', () => {
    const record = createLocalRecord('test');
    expect(record.update(500)).toBe(500);
    expect(record.update(100)).toBe(500);
    expect(createLocalRecord('test').read()).toBe(500);
    expect(createLocalRecord('other').read()).toBe(0);
  });
  it.each(['broken', '-1', 'Infinity', '1.5', '9007199254740992'])(
    '손상된 기록 %s를 무시한다',
    (value) => {
      localStorage.setItem('web-game:test:best:v1', value);
      expect(createLocalRecord('test').read()).toBe(0);
    },
  );
  it('유효하지 않은 점수를 저장하지 않는다', () => {
    const record = createLocalRecord('test');
    for (const score of [NaN, Infinity, -1, 1.5, Number.MAX_SAFE_INTEGER + 1]) {
      expect(record.update(score)).toBe(0);
    }
    expect(localStorage.length).toBe(0);
  });
  it('저장소 접근이 차단되어도 세션 기록을 유지한다', () => {
    const record = createLocalRecord('test', () => {
      throw new Error('blocked');
    });
    expect(record.read()).toBe(0);
    expect(record.update(300)).toBe(300);
    expect(record.read()).toBe(300);
    expect(record.isPersistent()).toBe(false);
  });
  it('용량 초과 뒤에도 기록을 유지하고 저장이 회복되면 반영한다', () => {
    let blocked = true;
    const record = createLocalRecord('test', () => ({
      getItem: () => null,
      setItem: (key, value) => {
        if (blocked) throw new Error('quota exceeded');
        localStorage.setItem(key, value);
      },
    }));
    expect(record.update(300)).toBe(300);
    expect(record.isPersistent()).toBe(false);
    blocked = false;
    expect(record.update(500)).toBe(500);
    expect(record.isPersistent()).toBe(true);
    expect(createLocalRecord('test').read()).toBe(500);
  });
  it('다른 탭에서 저장한 더 높은 점수를 보존한다', () => {
    const record = createLocalRecord('test');
    record.update(100);
    localStorage.setItem('web-game:test:best:v1', '700');
    expect(record.update(300)).toBe(700);
  });
});
