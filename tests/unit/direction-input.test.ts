import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DirectionInput } from '../../src/core/direction-input';

let input: DirectionInput;
let button: HTMLButtonElement;
const key = (
  type: string,
  code: string,
  extra: KeyboardEventInit = {},
  target: EventTarget = window,
) =>
  target.dispatchEvent(
    new KeyboardEvent(type, { code, bubbles: true, cancelable: true, ...extra }),
  );

beforeEach(() => {
  document.body.innerHTML = '<button data-move="right"></button><input />';
  button = document.querySelector('button')!;
  button.setPointerCapture = vi.fn();
  button.hasPointerCapture = vi.fn(() => false);
  button.releasePointerCapture = vi.fn();
  input = new DirectionInput([button]);
  input.setEnabled(true);
});
afterEach(() => {
  input.destroy();
  document.body.innerHTML = '';
});

describe('PC 및 터치 입력', () => {
  it('같은 방향의 두 키를 독립적으로 해제한다', () => {
    key('keydown', 'ArrowRight');
    key('keydown', 'KeyD');
    key('keyup', 'KeyD');
    expect(input.read()).toEqual({ x: 1, y: 0 });
    key('keydown', 'KeyA');
    expect(input.read().x).toBe(0);
    key('keyup', 'ArrowRight');
    expect(input.read().x).toBe(-1);
  });
  it('대각선 입력을 전달한다', () => {
    key('keydown', 'KeyW');
    key('keydown', 'KeyD');
    expect(input.read()).toEqual({ x: 1, y: -1 });
  });
  it('편집 요소와 브라우저 단축키를 가로채지 않는다', () => {
    expect(key('keydown', 'KeyD', {}, document.querySelector('input')!)).toBe(true);
    expect(key('keydown', 'KeyW', { ctrlKey: true })).toBe(true);
    expect(input.read()).toEqual({ x: 0, y: 0 });
  });
  it('일시정지와 포커스 이탈 시 눌린 키를 초기화한다', () => {
    key('keydown', 'KeyD');
    input.setEnabled(false);
    input.setEnabled(true);
    expect(input.read().x).toBe(0);
    key('keydown', 'KeyD');
    window.dispatchEvent(new Event('blur'));
    expect(input.read().x).toBe(0);
  });
  it.each(['pointerup', 'pointercancel', 'lostpointercapture'])(
    '터치 %s로 이동을 멈춘다',
    (type) => {
      const pointer = (name: string) => {
        const event = new Event(name);
        Object.assign(event, { pointerId: 7, button: 0 });
        button.dispatchEvent(event);
      };
      pointer('pointerdown');
      expect(input.read().x).toBe(1);
      pointer(type);
      expect(input.read().x).toBe(0);
    },
  );
  it('방향 버튼을 키보드로도 조작한다', () => {
    key('keydown', 'Space', {}, button);
    expect(input.read().x).toBe(1);
    key('keyup', 'Space', {}, button);
    expect(input.read().x).toBe(0);
  });
  it('종료 시 리스너와 버튼을 정리한다', () => {
    input.destroy();
    key('keydown', 'KeyD');
    expect(input.read().x).toBe(0);
    expect(button.disabled).toBe(true);
  });
});
