import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#viewport')).toHaveAttribute('data-state', 'playing');
});

test('게임이 로드되고 캔버스 및 레이아웃이 화면 안에 맞는다', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));

  await expect(page.locator('#game canvas')).toHaveCount(1);
  await expect(page.locator('#weapon-name')).toHaveText('볼트액션 소총');
  await expect(page.locator('#ammo')).toHaveText('5 / 5');
  await expect(page.locator('#wave')).toHaveText('1 / 2');

  const fits = await page.evaluate(() => {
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
  expect(fits).toBe(true);
  expect(errors).toEqual([]);
});

test('키와 슬롯 클릭으로 6종 무기를 교체할 수 있다', async ({ page }) => {
  await page.keyboard.press('Digit2');
  await expect(page.locator('#weapon-name')).toHaveText('기관단총');
  await expect(page.locator('#ammo')).toHaveText('32 / 32');

  await page.locator('[data-weapon-slot="3"]').click();
  await expect(page.locator('#weapon-name')).toHaveText('화염방사기');
  await expect(page.locator('#ammo')).toHaveText('80 / 80');

  await page.keyboard.press('Digit6');
  await expect(page.locator('#weapon-name')).toHaveText('레일건');
  await expect(page.locator('#ammo')).toContainText('열기');
});

test('사격, 재장전, 수류탄 투척이 탄약과 수량을 갱신한다', async ({ page }) => {
  const canvas = page.locator('#game canvas');
  const box = await canvas.boundingBox();
  expect(box).not.toBeNull();

  await page.mouse.click(box!.x + box!.width * 0.72, box!.y + box!.height * 0.5);
  await expect(page.locator('#ammo')).toHaveText('4 / 5');

  await page.keyboard.press('KeyR');
  await expect(page.locator('#ammo')).toContainText('재장전');
  await expect(page.locator('#ammo')).toHaveText('5 / 5', { timeout: 8000 });

  await expect(page.locator('#grenade-count')).toHaveText('4');
  await page.keyboard.press('KeyG');
  await expect(page.locator('#grenade-count')).toHaveText('3');
});

test('분대 명령 단축키와 버튼이 정상 동작한다', async ({ page, isMobile }) => {
  if (isMobile) {
    await page.locator('[data-order="charge"]').tap();
    await expect(page.locator('#squad-order')).toHaveText('돌격');
    await page.locator('[data-order="hold"]').tap();
    await expect(page.locator('#squad-order')).toHaveText('위치 사수');
    await page.locator('[data-order="follow"]').tap();
    await expect(page.locator('#squad-order')).toHaveText('따라와');
  } else {
    await page.keyboard.press('KeyX');
    await expect(page.locator('#squad-order')).toHaveText('돌격');
    await page.keyboard.press('KeyC');
    await expect(page.locator('#squad-order')).toHaveText('위치 사수');
    await page.keyboard.press('KeyZ');
    await expect(page.locator('#squad-order')).toHaveText('따라와');
  }
});

test('일시정지, 포커스 이탈 자동정지, 반복 재시작이 정상 동작한다', async ({ page, isMobile }) => {
  if (isMobile) await page.locator('#pause').tap();
  else await page.keyboard.press('KeyP');
  await expect(page.locator('#viewport')).toHaveAttribute('data-state', 'paused');
  await page.locator('#message-action').click();
  await expect(page.locator('#viewport')).toHaveAttribute('data-state', 'playing');

  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  await expect(page.locator('#viewport')).toHaveAttribute('data-state', 'paused');
  await page.locator('#message-action').click();
  await expect(page.locator('#viewport')).toHaveAttribute('data-state', 'playing');

  for (let i = 0; i < 3; i += 1) {
    await page.locator('#pause').click();
    await page.locator('#restart').click();
    await expect(page.locator('#viewport')).toHaveAttribute('data-state', 'playing');
    await expect(page.locator('#grenade-count')).toHaveText('4');
    await expect(page.locator('#game canvas')).toHaveCount(1);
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
  await expect(page.locator('#viewport')).toHaveAttribute('data-state', 'playing');
  await expect(page.locator('#storage-status')).toContainText('이번 접속 동안만');
});
