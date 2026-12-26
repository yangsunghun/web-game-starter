import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#shell')).toHaveAttribute('data-state', 'briefing');
});

test('초기 렌더링 FOUC 방지용 stylesheet 링크가 head에 존재하고 브리핑이 깔끔히 표시된다', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));

  const hasStylesheet = await page.evaluate(
    () => document.head.querySelectorAll('link[rel="stylesheet"]').length > 0,
  );
  expect(hasStylesheet).toBe(true);

  const briefingFits = await page.evaluate(
    () => document.documentElement.scrollWidth <= window.innerWidth,
  );
  expect(briefingFits).toBe(true);
  await expect(page.locator('#armory-grid svg.weapon-svg')).toHaveCount(16);

  await expect
    .poll(() =>
      page.evaluate(() => {
        const cover = document.getElementById('cover-art-img') as HTMLImageElement | null;
        const eras = Array.from(
          document.querySelectorAll<HTMLImageElement>('#era-grid [data-era] img'),
        );
        return (
          Boolean(cover && cover.complete && cover.naturalWidth > 0) &&
          eras.length === 3 &&
          eras.every((img) => img.complete && img.naturalWidth > 0)
        );
      }),
    )
    .toBe(true);

  await page.locator('[data-preset="precision"]').click();
  await page.locator('#start-battle').click();
  await expect(page.locator('#viewport')).toHaveAttribute('data-state', 'playing');
  await expect(page.locator('#game canvas')).toHaveCount(1);
  await expect(page.locator('.weapon-bar svg.weapon-svg')).toHaveCount(4);
  await expect(page.locator('#weapon-icon svg.weapon-svg')).toHaveCount(1);
  await expect(page.locator('#mode-label')).toHaveText('전선 돌파');
  await expect(page.locator('#weapon-name')).toHaveText('저격소총');
  await expect(page.locator('#defense-shop')).toBeHidden();
  expect(errors).toEqual([]);
});

test('4슬롯 무기 교체, 사격, 재장전, 투척 무기가 정상 동작한다', async ({ page }) => {
  await page.locator('[data-preset="precision"]').click();
  await page.locator('#start-battle').click();
  await expect(page.locator('#viewport')).toHaveAttribute('data-state', 'playing');

  await page.keyboard.press('Digit2');
  await expect(page.locator('#weapon-name')).toHaveText('기관단총');
  await page.locator('[data-weapon-slot="3"]').click();
  await expect(page.locator('#weapon-name')).toHaveText('레일건');
  await expect(page.locator('#ammo')).toContainText('열기');

  await page.keyboard.press('Digit1');
  await expect(page.locator('#weapon-name')).toHaveText('저격소총');
  const canvas = page.locator('#game canvas');
  const box = await canvas.boundingBox();
  expect(box).not.toBeNull();

  await canvas.click({ position: { x: box!.width * 0.72, y: box!.height * 0.5 } });
  await expect(page.locator('#ammo')).toHaveText('3 / 4');

  await page.keyboard.press('KeyR');
  await expect(page.locator('#ammo')).toContainText('재장전');
  await expect(page.locator('#ammo')).toHaveText('4 / 4', { timeout: 15000 });

  await expect(page.locator('#grenade-count')).toHaveText('4');
  await page.keyboard.press('KeyG');
  await expect(page.locator('#grenade-count')).toHaveText('3');
});

test('근미래 테마, EMP, 무기고 필터, 거점 점령전 모드가 정상 동작한다', async ({ page }) => {
  await page.locator('[data-mode="domination"]').click();
  await page.locator('[data-era="future"]').click();
  await expect(page.locator('#shell')).toHaveAttribute('data-era', 'future');
  await page.locator('[data-throwable="emp"]').click();
  await page.locator('[data-armory-filter="future"]').click();
  await expect(page.locator('[data-armory-weapon]')).toHaveCount(4);
  await page.locator('[data-preset="future_tech"]').click();

  await page.locator('#start-battle').click();
  await expect(page.locator('#viewport')).toHaveAttribute('data-state', 'playing');
  await expect(page.locator('#mode-label')).toHaveText('거점 점령전');
  await expect(page.locator('#era-badge')).toHaveText('FUTURE');
  await expect(page.locator('#domination-bar')).toBeVisible();
  await expect(page.locator('.dom-point')).toHaveCount(3);
  await expect(page.locator('#throwable-label')).toHaveText('EMP 수류탄');
  await expect(page.locator('#weapon-name')).toHaveText('플라즈마 라이플');

  const fits = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
  expect(fits).toBe(true);
});

test('웨이브 디펜스 모드에서 상점, HQ HP, 분대 명령이 정상 동작한다', async ({
  page,
  isMobile,
}) => {
  await page.locator('[data-mode="defense"]').click();
  await page.locator('#start-battle').click();
  await expect(page.locator('#viewport')).toHaveAttribute('data-state', 'playing');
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

test('잠입 암살(SPEC-OPS) 모드는 단독 고정 키트, GHOST 상태, 암살 버튼으로 출격한다', async ({
  page,
}) => {
  await page.locator('[data-mode="stealth"]').click();
  await page.locator('[data-era="modern"]').click();
  await expect(page.locator('.kit-badge')).toHaveText('SPEC-OPS KIT');

  await page.locator('#start-battle').click();
  await expect(page.locator('#viewport')).toHaveAttribute('data-state', 'playing');
  await expect(page.locator('#mode-label')).toHaveText('잠입 암살');
  await expect(page.locator('#stealth-status')).toBeVisible();
  await expect(page.locator('#stealth-status')).toHaveText('GHOST');
  await expect(page.locator('#allies-alive')).toHaveText('1');
  await expect(page.locator('#weapon-name')).toHaveText('소음 권총');
  await expect(page.locator('#melee-btn')).toBeVisible();

  const fits = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
  expect(fits).toBe(true);
});

test('일시정지, 브리핑 복귀, 반복 재시작 및 저장소 차단 폴백이 정상 동작한다', async ({
  page,
  isMobile,
}) => {
  await page.locator('#start-battle').click();
  await expect(page.locator('#viewport')).toHaveAttribute('data-state', 'playing');

  if (isMobile) await page.locator('#pause').tap();
  else await page.keyboard.press('KeyP');
  await expect(page.locator('#viewport')).toHaveAttribute('data-state', 'paused');
  await page.locator('#message-action').click();
  await expect(page.locator('#viewport')).toHaveAttribute('data-state', 'playing');

  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  await expect(page.locator('#viewport')).toHaveAttribute('data-state', 'paused');
  await page.locator('#message-briefing').click();
  await expect(page.locator('#shell')).toHaveAttribute('data-state', 'briefing');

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
