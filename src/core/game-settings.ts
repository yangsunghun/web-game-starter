export type GameSettings = {
  title: string;
  saveId: string;
  tileSize: number;
  player: { image: string; speed: number };
  pointsPerCrystal: number;
  map: readonly string[];
};

export function validateGameSettings(config: GameSettings, crystalCount: number) {
  if (!config.title.trim() || !/^[a-zA-Z0-9_-]+$/.test(config.saveId)) {
    throw new Error(
      '제목과 저장 ID를 확인하세요. 저장 ID에는 영문, 숫자, -, _만 사용할 수 있습니다.',
    );
  }
  if (
    !Number.isFinite(config.tileSize) ||
    config.tileSize < 8 ||
    !Number.isFinite(config.player.speed) ||
    config.player.speed <= 0 ||
    config.player.speed > config.tileSize * 30
  ) {
    throw new Error('타일 크기는 8 이상, 이동 속도는 0 초과 및 타일 크기의 30배 이하여야 합니다.');
  }
  if (!config.player.image.trim()) throw new Error('캐릭터 이미지 경로가 필요합니다.');
  if (
    !Number.isSafeInteger(config.pointsPerCrystal) ||
    config.pointsPerCrystal <= 0 ||
    !Number.isSafeInteger(config.pointsPerCrystal * crystalCount)
  ) {
    throw new Error('아이템 점수와 총점은 안전한 양의 정수여야 합니다.');
  }
}
