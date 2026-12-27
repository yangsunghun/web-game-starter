import type Phaser from 'phaser';
import type { SquadOrder } from '../domain/types';
import type { BattleWorldState } from './world-state';

export type BattleInputParams = {
  scene: Phaser.Scene;
  getWorld: () => BattleWorldState;
  unlockSound: () => void;
  syncAimWorldPoint: () => void;
  selectWeapon: (index: number) => void;
  dropActiveWeapon: () => void;
  triggerReload: () => void;
  throwGrenade: () => void;
  triggerMelee: () => void;
  setSquadOrder: (order: SquadOrder) => void;
  emitHud: () => void;
};

export function bindBattleInput(params: BattleInputParams): () => void {
  const { scene, getWorld } = params;

  const handlePointerMove = (pointer: Phaser.Input.Pointer) => {
    const world = getWorld();
    world.hasPointerMoved = true;
    world.pointerScreenX = pointer.x;
    world.pointerScreenY = pointer.y;
    params.syncAimWorldPoint();
  };

  const handlePointerDown = (pointer: Phaser.Input.Pointer) => {
    params.unlockSound();
    const world = getWorld();
    world.hasPointerMoved = true;
    world.pointerScreenX = pointer.x;
    world.pointerScreenY = pointer.y;
    params.syncAimWorldPoint();

    if (world.ended) return;
    if (pointer.rightButtonDown() || pointer.button === 2) {
      world.grenadeRequested = true;
    } else if (pointer.button === 0) {
      world.fireHeld = true;
      world.fireJustPressed = true;
    }
  };

  const handlePointerUp = (pointer: Phaser.Input.Pointer) => {
    if (pointer.button === 0) {
      const world = getWorld();
      world.fireHeld = false;
      world.fireJustReleased = true;
    }
  };

  const handleWheel = (
    _pointer: Phaser.Input.Pointer,
    _gameObjects: Phaser.GameObjects.GameObject[],
    _deltaX: number,
    deltaY: number,
  ) => {
    const world = getWorld();
    if (world.ended || deltaY === 0) return;
    const step = deltaY > 0 ? 1 : -1;
    if (world.weaponController.cycle(step)) {
      params.emitHud();
    }
  };

  const keydownHandler = (event: KeyboardEvent) => {
    const world = getWorld();
    if (world.ended || !scene.scene.isActive()) return;
    if (event.ctrlKey || event.altKey || event.metaKey) return;
    const target = event.target;
    if (
      target instanceof HTMLElement &&
      target.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])')
    ) {
      return;
    }

    if (event.code.startsWith('Digit')) {
      const num = Number(event.code.replace('Digit', ''));
      if (num >= 1 && num <= world.activeWeapons.length) {
        event.preventDefault();
        params.selectWeapon(num - 1);
      }
      return;
    }

    if (event.repeat) return;
    switch (event.code) {
      case 'KeyR':
        event.preventDefault();
        params.triggerReload();
        break;
      case 'KeyG':
        event.preventDefault();
        params.throwGrenade();
        break;
      case 'KeyF':
      case 'Space':
        event.preventDefault();
        params.triggerMelee();
        break;
      case 'KeyQ':
        event.preventDefault();
        params.dropActiveWeapon();
        break;
      case 'KeyZ':
        event.preventDefault();
        params.setSquadOrder('follow');
        break;
      case 'KeyX':
        event.preventDefault();
        params.setSquadOrder('charge');
        break;
      case 'KeyC':
        event.preventDefault();
        params.setSquadOrder('hold');
        break;
    }
  };

  scene.input.on('pointermove', handlePointerMove);
  scene.input.on('pointerdown', handlePointerDown);
  scene.input.on('pointerup', handlePointerUp);
  scene.input.on('wheel', handleWheel);
  window.addEventListener('keydown', keydownHandler);

  return () => {
    scene.input.off('pointermove', handlePointerMove);
    scene.input.off('pointerdown', handlePointerDown);
    scene.input.off('pointerup', handlePointerUp);
    scene.input.off('wheel', handleWheel);
    window.removeEventListener('keydown', keydownHandler);
  };
}
