import Phaser from 'phaser';
import { LOGICAL_HEIGHT, LOGICAL_WIDTH, resolveRenderScale } from '../core/render-scale';
import type { UpgradeId } from '../core/modes/defense-economy';
import type { SurvivalUpgradeId } from '../core/modes/vampire-survival';
import type { SquadOrder } from '../domain/types';
import { BattleScene } from './battle-scene';
import type { BattleSceneOptions, BattleStartConfig } from './types';

export { LOGICAL_HEIGHT, LOGICAL_WIDTH, resolveRenderScale };

export type BattleHost = {
  startBattle: (config: BattleStartConfig) => void;
  pause: () => void;
  resume: () => void;
  isActive: () => boolean;
  syncScale: () => void;
  selectWeapon: (index: number) => void;
  dropActiveWeapon: () => void;
  throwGrenade: () => void;
  triggerMelee: () => void;
  setSquadOrder: (order: SquadOrder) => void;
  buyUpgrade: (id: UpgradeId) => boolean;
  chooseSurvivalUpgrade: (id: SurvivalUpgradeId) => boolean;
  destroy: () => void;
};

export type BattleHostOptions = BattleSceneOptions & {
  parentId: string;
  isHidden: () => boolean;
};

export function createBattleHost(options: BattleHostOptions): BattleHost {
  const { parentId, isHidden, ...sceneOptions } = options;
  const renderScale = resolveRenderScale(window.innerWidth, window.devicePixelRatio || 1);
  const scene = new BattleScene(sceneOptions);
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    backgroundColor: '#121610',
    render: {
      antialias: true,
      roundPixels: false,
    },
    scale: {
      parent: parentId,
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      width: Math.round(LOGICAL_WIDTH * renderScale),
      height: Math.round(LOGICAL_HEIGHT * renderScale),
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
    dropActiveWeapon() {
      scene.dropActiveWeapon();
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
    chooseSurvivalUpgrade(id) {
      return scene.chooseSurvivalUpgrade(id);
    },
    destroy() {
      game.destroy(true);
    },
  };
}
