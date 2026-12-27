import Phaser from 'phaser';
import type { UpgradeId } from '../core/modes/defense-economy';
import type { SquadOrder } from '../domain/types';
import { BattleScene } from './battle-scene';
import type { BattleSceneOptions, BattleStartConfig } from './types';

export type BattleHost = {
  startBattle: (config: BattleStartConfig) => void;
  pause: () => void;
  resume: () => void;
  isActive: () => boolean;
  syncScale: () => void;
  selectWeapon: (index: number) => void;
  throwGrenade: () => void;
  triggerMelee: () => void;
  setSquadOrder: (order: SquadOrder) => void;
  buyUpgrade: (id: UpgradeId) => boolean;
  destroy: () => void;
};

export type BattleHostOptions = BattleSceneOptions & {
  parentId: string;
  isHidden: () => boolean;
};

export function createBattleHost(options: BattleHostOptions): BattleHost {
  const { parentId, isHidden, ...sceneOptions } = options;
  const scene = new BattleScene(sceneOptions);
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    backgroundColor: '#121610',
    scale: {
      parent: parentId,
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      width: 960,
      height: 580,
    },
    physics: {
      default: 'arcade',
      arcade: { fixedStep: true, fps: 60, debug: false },
    },
    scene: [scene],
  });

  const syncScale = () => {
    if (isHidden()) return;
    game.scale.getParentBounds();
    game.scale.refresh();
  };

  return {
    startBattle(config) {
      syncScale();
      scene.startBattle(config);
      window.requestAnimationFrame(syncScale);
    },
    pause() {
      if (scene.scene.isActive()) {
        scene.scene.pause();
      }
    },
    resume() {
      if (scene.scene.isPaused()) {
        scene.scene.resume();
      }
    },
    isActive() {
      return scene.scene.isActive();
    },
    syncScale,
    selectWeapon(index) {
      scene.selectWeapon(index);
    },
    throwGrenade() {
      scene.throwGrenade();
    },
    triggerMelee() {
      scene.triggerMelee();
    },
    setSquadOrder(order) {
      scene.setSquadOrder(order);
    },
    buyUpgrade(id) {
      return scene.buyUpgrade(id);
    },
    destroy() {
      game.destroy(true);
    },
  };
}
