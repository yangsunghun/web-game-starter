import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#shell')).toHaveAttribute('data-state', 'briefing');
});

test('브리핑 화면이 가로 스크롤 없이 표시되고 전선 돌파 모드로 출격한다', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));

  const briefingFits = await page.evaluate(
    () => document.documentElement.scrollWidth <= window.innerWidth,
  );
  expect(briefingFits).toBe(true);

  await page.locator('[data-preset="precision"]').click();
  await page.locator('#start-battle').click();
  await expect(page.locator('#viewport')).toHaveAttribute('data-state', 'playing');
  await expect(page.locator('#game canvas')).toHaveCount(1);
  await expect(page.locator('#mode-label')).toHaveText('전선 돌파');
  await expect(page.locator('#weapon-name')).toHaveText('저격소총');
  await expect(page.locator('#defense-shop')).toBeHidden();

  const battleFits = await page.evaluate(() => {
    const canvas = document.querySelector('canvas')!.getBoundingClientRect();
    const viewport = document.querySelector('#viewport')!.getBoundingClientRect();
    return (
      document.documentElement.scrollWidth <= window.innerWidth &&
      canvas.width > 0 &&
      canvas.height > 0 &&
      canvas.left >= viewport.left - 1 &&
      canvas.right <= viewport.right + 1 &&
      canvas.top >= viewport.top - 1 &&
      canvas.bottom <= viewport.bottom + 1
    );
  });
  expect(battleFits).toBe(true);
  expect(errors).toEqual([]);
});

test('4슬롯 무기 교체, 사격, 재장전, 수류탄 투척이 정상 동작한다', async ({ page }) => {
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
  await expect(page.locator('#ammo')).toHaveText('4 / 4', { timeout: 8000 });

  await expect(page.locator('#grenade-count')).toHaveText('4');
  await page.keyboard.press('KeyG');
  await expect(page.locator('#grenade-count')).toHaveText('3');
});

test('웨이브 디펜스 모드에서 상점, HQ HP, 분대 명령이 정상 동작한다', async ({
  page,
  isMobile,
}) => {
  await page.locator('[data-mode="defense"]').click();
  await page.locator('#start-battle').click();
  await expect(page.locator('#viewport')).toHaveAttribute('data-state', 'playing');
  await expect(page.locator('#mode-label')).toHaveText('웨이브 디펜스');
  await expect(page.locator('#wave')).toHaveText('1 / 5');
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

  // Buy supply or reinforce with starting 120 gold
  await page.locator('[data-upgrade="reinforce"]').click();
  await expect(page.locator('#gold')).toHaveText('30');
});

test('일시정지, 브리핑 복귀, 반복 재시작이 정상 동작한다', async ({ page, isMobile }) => {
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

  await page.locator('[data-mode="defense"]').click();
  await page.locator('#start-battle').click();
  await expect(page.locator('#viewport')).toHaveAttribute('data-state', 'playing');
  await expect(page.locator('#mode-label')).toHaveText('웨이브 디펜스');
  await expect(page.locator('#game canvas')).toHaveCount(1);

  for (let i = 0; i < 2; i += 1) {
    await page.locator('#pause').click();
    await page.locator('#restart').click();
    await expect(page.locator('#viewport')).toHaveAttribute('data-state', 'playing');
    await expect(page.locator('#grenade-count')).toHaveText('4');
  }
});

test('저장소가 차단되어도 안내와 함께 정상 플레이가 가능하다', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new Error('blocked');
      },
    });
  });
  await page.reload();
  await expect(page.locator('#briefing-storage-status')).toContainText('이번 접속 동안만');
  await page.locator('#start-battle').click();
  await expect(page.locator('#viewport')).toHaveAttribute('data-state', 'playing');
  await expect(page.locator('#storage-status')).toContainText('이번 접속 동안만');
});
