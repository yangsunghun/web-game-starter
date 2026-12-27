import { expect, test } from '@playwright/test';

const CAMPAIGN_KEY = 'web-game:endless-war:campaign:v1';

const ALL_MAIN_STAGES = [
  'ww2-1',
  'ww2-2',
  'ww2-3',
  'ww2-4',
  'ww2-5',
  'mod-1',
  'mod-2',
  'mod-3',
  'mod-4',
  'mod-5',
  'fut-1',
  'fut-2',
  'fut-3',
  'fut-4',
  'fut-5',
];

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#shell')).toHaveAttribute('data-state', 'briefing');
  await expect(page.locator('#briefing')).toHaveAttribute('data-briefing-view', 'title');
});

test('초기 렌더링 FOUC 방지, 타이틀 화면 컨셉 아트, 진행 스탬프 및 EVENT OPS 메뉴가 표시된다', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));

  const hasStylesheet = await page.evaluate(
    () => document.head.querySelectorAll('link[rel="stylesheet"]').length > 0,
  );
  expect(hasStylesheet).toBe(true);

  const titleFits = await page.evaluate(
    () => document.documentElement.scrollWidth <= window.innerWidth,
  );
  expect(titleFits).toBe(true);

  await expect(page.locator('#title-progress-stamp')).toHaveText('CAMPAIGN 0/15 | ARSENAL 2/16');
  await expect(page.locator('#menu-events')).toBeVisible();

  await expect
    .poll(() =>
      page.evaluate(async () => {
        await document.fonts.ready;
        const bodyFont = getComputedStyle(document.body).fontFamily;
        const hasPretendard = Array.from(document.fonts).some(
          (f) => f.family.includes('Pretendard') && f.status === 'loaded',
        );
        return bodyFont.includes('Pretendard') && hasPretendard;
      }),
    )
    .toBe(true);

  await expect
    .poll(() =>
      page.evaluate(() => {
        const cover = document.getElementById('cover-art-img') as HTMLImageElement | null;
        const camps = Array.from(
          document.querySelectorAll<HTMLImageElement>('#title-campaigns [data-campaign-card] img'),
        );
        return (
          Boolean(cover && cover.complete && cover.naturalWidth > 0) &&
          camps.length === 3 &&
          camps.every((img) => img.complete && img.naturalWidth > 0)
        );
      }),
    )
    .toBe(true);

  expect(errors).toEqual([]);
});

test('신규 플레이어는 1-1 단독 암살(Welrod+Kar98k)로 출격, 사격, 재장전, 투척이 동작한다', async ({
  page,
}) => {
  await page.locator('#menu-campaign').click();
  await expect(page.locator('#briefing')).toHaveAttribute('data-briefing-view', 'campaign');
  await expect(page.locator('[data-stage="ww2-1"]')).toBeEnabled();
  await expect(page.locator('[data-stage="ww2-2"]')).toBeDisabled();

  await page.locator('[data-stage="ww2-1"]').click();
  await expect(page.locator('#briefing')).toHaveAttribute('data-briefing-view', 'loadout');
  await expect(page.locator('#armory-count')).toHaveText('해금 2 / 16');
  await expect(page.locator('#armory-grid [data-armory-weapon]')).toHaveCount(16);
  await expect(page.locator('#armory-grid [data-armory-weapon]:not([disabled])')).toHaveCount(2);
  await expect(page.locator('#armory-grid [data-armory-weapon][disabled]')).toHaveCount(14);
  await expect(page.locator('#armory-grid img.weapon-art')).toHaveCount(16);
  await expect
    .poll(() =>
      page.evaluate(() => {
        const imgs = Array.from(
          document.querySelectorAll<HTMLImageElement>('#armory-grid img.weapon-art'),
        );
        return imgs.length === 16 && imgs.every((img) => img.complete && img.naturalWidth > 0);
      }),
    )
    .toBe(true);

  const loadoutFits = await page.evaluate(
    () => document.documentElement.scrollWidth <= window.innerWidth,
  );
  expect(loadoutFits).toBe(true);

  await page.locator('#start-battle').click();
  await expect(page.locator('#viewport')).toHaveAttribute('data-state', 'countdown');
  await expect(page.locator('#viewport')).toHaveAttribute('data-state', 'playing', {
    timeout: 10000,
  });
  await expect(page.locator('#game canvas')).toHaveCount(1);
  await expect(page.locator('#mode-badge')).toContainText('1-1');
  await expect(page.locator('#mode-label')).toHaveText('잠입 암살');
  await expect(page.locator('#stealth-status')).toHaveText('GHOST');
  await expect(page.locator('#allies-alive')).toHaveText('1');
  await expect(page.locator('.weapon-bar [data-weapon-slot]:visible')).toHaveCount(2);
  await expect(page.locator('#weapon-name')).toHaveText('Welrod Mk.II');
  await expect(page.locator('#weapon-icon img.weapon-art')).toBeVisible();
  await expect
    .poll(() =>
      page.evaluate(() => {
        const img = document.querySelector<HTMLImageElement>('#weapon-icon img.weapon-art');
        return Boolean(img && img.complete && img.naturalWidth > 0);
      }),
    )
    .toBe(true);

  const battleFits = await page.evaluate(
    () => document.documentElement.scrollWidth <= window.innerWidth,
  );
  expect(battleFits).toBe(true);

  const canvas = page.locator('#game canvas');
  const box = await canvas.boundingBox();
  expect(box).not.toBeNull();
  await canvas.click({ position: { x: box!.width * 0.72, y: box!.height * 0.5 } });
  await expect(page.locator('#ammo')).toHaveText('9 / 10');

  await page.keyboard.press('KeyR');
  await expect(page.locator('#ammo')).toContainText('재장전');
  await expect(page.locator('#ammo')).toHaveText('10 / 10', { timeout: 15000 });

  await page.keyboard.press('Digit2');
  await expect(page.locator('#weapon-name')).toHaveText('Kar98k');

  await expect(page.locator('#grenade-count')).toHaveText('4');
  await page.keyboard.press('KeyG');
  await expect(page.locator('#grenade-count')).toHaveText('3');
});

test('신규 저장 상태에서도 EVENT OPS(해변 상륙, 사방 방어)가 상시 개방되고 정상 동작한다', async ({
  page,
  isMobile,
}) => {
  await page.locator('#menu-events').click();
  await expect(page.locator('#briefing')).toHaveAttribute('data-briefing-view', 'campaign');
  await expect(page.locator('[data-stage="ev-beach"]')).toBeEnabled();
  await expect(page.locator('[data-stage="ev-defense"]')).toBeEnabled();
  await expect(page.locator('[data-stage="ev-shrine"]')).toBeEnabled();
  await expect(page.locator('[data-stage="ev-omega"]')).toBeEnabled();

  await page.locator('[data-stage="ev-defense"]').click();
  await page.locator('#start-battle').click();
  await expect(page.locator('#viewport')).toHaveAttribute('data-state', 'playing', {
    timeout: 10000,
  });
  await expect(page.locator('#mode-label')).toHaveText('웨이브 디펜스');
  await expect(page.locator('#wave')).toHaveText('1/5');
  await expect(page.locator('#defense-shop')).toBeVisible();
  await expect(page.locator('#gold')).toHaveText('120');
  await expect(page.locator('#hq-hp')).toHaveText('450 / 450');

  if (isMobile) {
    await page.locator('[data-order="charge"]').tap();
    await expect(page.locator('#squad-order')).toHaveText('돌격');
    await page.locator('[data-order="hold"]').tap();
    await expect(page.locator('#squad-order')).toHaveText('위치 사수');
  } else {
    await page.keyboard.press('KeyX');
    await expect(page.locator('#squad-order')).toHaveText('돌격');
    await page.keyboard.press('KeyC');
    await expect(page.locator('#squad-order')).toHaveText('위치 사수');
  }

  await page.locator('[data-upgrade="reinforce"]').click();
  await expect(page.locator('#gold')).toHaveText('30');
});

test('전체 캠페인 해금 시 대나무 신사(1-3), 현대 고정 키트(2-2), 근미래 점령전(3-5)이 정상 동작한다', async ({
  page,
}) => {
  await page.evaluate(
    ([key, cleared]) =>
      localStorage.setItem(
        key as string,
        JSON.stringify({ clearedStages: cleared, stageBestScores: {} }),
      ),
    [CAMPAIGN_KEY, ALL_MAIN_STAGES] as const,
  );
  await page.reload();
  await expect(page.locator('#title-progress-stamp')).toHaveText('CAMPAIGN 15/15 | ARSENAL 16/16');

  // Verify new Bamboo Shrine episode (1-3) launches cleanly with no horizontal overflow
  await page.locator('[data-campaign-card="ww2"]').click();
  await page.locator('[data-stage="ww2-3"]').click();
  await page.locator('#start-battle').click();
  await expect(page.locator('#viewport')).toHaveAttribute('data-state', 'playing', {
    timeout: 10000,
  });
  await expect(page.locator('#mode-badge')).toContainText('1-3');
  const shrineFits = await page.evaluate(
    () => document.documentElement.scrollWidth <= window.innerWidth,
  );
  expect(shrineFits).toBe(true);
  await page.locator('#open-briefing').click();

  // Modern 2-2 Fixed-Kit Stealth Spec-Ops
  await page.locator('[data-campaign-tab="modern"]').click();
  await page.locator('[data-stage="mod-2"]').click();
  await expect(page.locator('.kit-badge')).toHaveText('SPEC-OPS KIT');
  await page.locator('#start-battle').click();
  await expect(page.locator('#viewport')).toHaveAttribute('data-state', 'playing', {
    timeout: 10000,
  });
  await expect(page.locator('#mode-label')).toHaveText('잠입 암살');
  await expect(page.locator('#stealth-status')).toBeVisible();
  await expect(page.locator('#stealth-status')).toHaveText('GHOST');
  await expect(page.locator('#allies-alive')).toHaveText('1');
  await expect(page.locator('#weapon-name')).toHaveText('Welrod Mk.II');
  await expect(page.locator('#weapon-icon img.weapon-art')).toBeVisible();
  await expect
    .poll(() =>
      page.evaluate(() => {
        const img = document.querySelector<HTMLImageElement>('#weapon-icon img.weapon-art');
        return Boolean(img && img.complete && img.naturalWidth > 0);
      }),
    )
    .toBe(true);
  await expect(page.locator('#melee-btn')).toBeVisible();

  // Return to stages & open Future 3-5 Domination
  await page.locator('#open-briefing').click();
  await page.locator('[data-campaign-tab="future"]').click();
  await page.locator('[data-stage="fut-5"]').click();
  await expect(page.locator('#shell')).toHaveAttribute('data-era', 'future');
  await page.locator('[data-throwable="emp"]').click();
  await page.locator('[data-armory-filter="future"]').click();
  await expect(page.locator('[data-armory-weapon]')).toHaveCount(4);
  await page.locator('[data-armory-weapon="plasma_rifle"]').click();

  await page.locator('#start-battle').click();
  await expect(page.locator('#viewport')).toHaveAttribute('data-state', 'playing', {
    timeout: 10000,
  });
  await expect(page.locator('#mode-label')).toHaveText('거점 점령전');
  await expect(page.locator('#era-badge')).toHaveText('FUTURE');
  await expect(page.locator('#domination-bar')).toBeVisible();
  await expect(page.locator('.dom-point')).toHaveCount(3);
  await expect(page.locator('#throwable-label')).toHaveText('E-12 EMP');

  const fits = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
  expect(fits).toBe(true);
});

test('일시정지, 스테이지 목록 복귀 및 저장소 차단 폴백이 정상 동작한다', async ({
  page,
  isMobile,
}) => {
  await page.locator('#menu-deploy').click();
  await page.locator('#start-battle').click();
  await expect(page.locator('#viewport')).toHaveAttribute('data-state', 'playing', {
    timeout: 10000,
  });

  if (isMobile) await page.locator('#pause').tap();
  else await page.keyboard.press('KeyP');
  await expect(page.locator('#viewport')).toHaveAttribute('data-state', 'paused');
  await page.locator('#message-action').click();
  await expect(page.locator('#viewport')).toHaveAttribute('data-state', 'playing');

  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  await expect(page.locator('#viewport')).toHaveAttribute('data-state', 'paused');
  await page.locator('#message-briefing').click();
  await expect(page.locator('#shell')).toHaveAttribute('data-state', 'briefing');
  await expect(page.locator('#briefing')).toHaveAttribute('data-briefing-view', 'campaign');

  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new Error('blocked');
      },
    });
  });
  await page.reload();
  await expect(page.locator('#briefing-storage-status')).toContainText('이번 접속 동안만');
});

test('브리핑 대기 후 스테이지 재입장 및 카운트다운 이탈 시 검은 화면이나 상태 납치가 발생하지 않는다', async ({
  page,
}) => {
  await page.locator('#menu-deploy').click();
  await page.locator('#start-battle').click();
  await expect(page.locator('#viewport')).toHaveAttribute('data-state', 'playing', {
    timeout: 10000,
  });

  // Stay in briefing longer than Phaser ScaleManager.resizeInterval (500ms)
  await page.locator('#open-briefing').click();
  await expect(page.locator('#shell')).toHaveAttribute('data-state', 'briefing');
  await page.waitForTimeout(800);

  await page.locator('[data-stage="ww2-1"]').click();
  await page.locator('#start-battle').click();
  await expect(page.locator('#viewport')).toHaveAttribute('data-state', 'countdown');

  const canvas = page.locator('#game canvas');
  const countdownBox = await canvas.boundingBox();
  expect(countdownBox).not.toBeNull();
  expect(countdownBox!.width).toBeGreaterThan(200);
  expect(countdownBox!.height).toBeGreaterThan(150);

  await expect(page.locator('#viewport')).toHaveAttribute('data-state', 'playing', {
    timeout: 10000,
  });
  const playingBox = await canvas.boundingBox();
  expect(playingBox).not.toBeNull();
  expect(playingBox!.width).toBeGreaterThan(200);
  expect(playingBox!.height).toBeGreaterThan(150);

  // Leave during countdown and verify briefing is not hijacked back to playing
  await page.locator('#open-briefing').click();
  await expect(page.locator('#shell')).toHaveAttribute('data-state', 'briefing');
  await page.waitForTimeout(800);
  await page.locator('[data-stage="ww2-1"]').click();
  await page.locator('#start-battle').click();
  await expect(page.locator('#viewport')).toHaveAttribute('data-state', 'countdown');
  await page.locator('#open-briefing').click();
  await expect(page.locator('#shell')).toHaveAttribute('data-state', 'briefing');
  await page.waitForTimeout(1600);
  await expect(page.locator('#shell')).toHaveAttribute('data-state', 'briefing');

  // Re-enter once more and verify canvas remains properly sized
  await page.locator('[data-stage="ww2-1"]').click();
  await page.locator('#start-battle').click();
  await expect(page.locator('#viewport')).toHaveAttribute('data-state', 'playing', {
    timeout: 10000,
  });
  const finalBox = await canvas.boundingBox();
  expect(finalBox).not.toBeNull();
  expect(finalBox!.width).toBeGreaterThan(200);
  expect(finalBox!.height).toBeGreaterThan(150);
});
