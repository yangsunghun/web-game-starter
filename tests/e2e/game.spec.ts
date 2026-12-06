import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#viewport')).toHaveAttribute('data-state', 'playing');
});

test('게임이 로드되고 화면 안에 캔버스와 조작 버튼이 표시된다', async ({ page }) => {
  await expect(page.locator('#game canvas')).toHaveCount(1);
  await expect(page.locator('#collected')).toHaveText('0 / 5');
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
  for (const button of await page.locator('[data-move]').all()) {
    const box = await button.boundingBox();
    expect(box!.height).toBeGreaterThanOrEqual(44);
    expect(box!.width).toBeGreaterThanOrEqual(44);
  }
});

test('일시정지, 재개, 정지 중 재시작을 반복해도 정상 동작한다', async ({ page, isMobile }) => {
  if (isMobile) await page.locator('#pause').tap();
  else await page.keyboard.press('KeyP');
  await expect(page.locator('#viewport')).toHaveAttribute('data-state', 'paused');
  await expect(page.locator('[data-move="right"]')).toBeDisabled();
  await page.locator('#message-action').click();
  await expect(page.locator('#viewport')).toHaveAttribute('data-state', 'playing');
  for (let count = 0; count < 3; count += 1) {
    await page.locator('#pause').click();
    await page.locator('#restart').click();
    await expect(page.locator('#viewport')).toHaveAttribute('data-state', 'playing');
    await expect(page.locator('#collected')).toHaveText('0 / 5');
    await expect(page.locator('#game canvas')).toHaveCount(1);
  }
});

test('포커스를 잃으면 자동 정지하고 명시적으로 재개한다', async ({ page }) => {
  await page.keyboard.down('KeyD');
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  await page.keyboard.up('KeyD');
  await expect(page.locator('#viewport')).toHaveAttribute('data-state', 'paused');
  await page.locator('#message-action').click();
  await expect(page.locator('#viewport')).toHaveAttribute('data-state', 'playing');
});

test('신호를 회수해 출구로 탈출하고 기록을 저장한다', async ({ page }) => {
  async function move(key: string, milliseconds: number) {
    await page.keyboard.down(key);
    await page.waitForTimeout(milliseconds);
    await page.keyboard.up(key);
  }

  // 벽에 닿을 때까지 진행해 모서리 위치를 기준으로 방향을 바꾼다.
  await move('KeyS', 2100);
  await expect(page.locator('#viewport')).toHaveAttribute('data-state', 'playing');
  await expect(page.locator('#collected')).toHaveText('0 / 5');
  await page.locator('#restart').click();
  await expect(page.locator('#viewport')).toHaveAttribute('data-state', 'playing');
  await page.keyboard.down('KeyD');
  await expect(page.locator('#collected')).toHaveText('2 / 5');
  await page.waitForTimeout(850);
  await page.keyboard.up('KeyD');
  await page.keyboard.down('KeyS');
  await expect(page.locator('#collected')).toHaveText('4 / 5');
  await page.waitForTimeout(500);
  await page.keyboard.up('KeyS');
  await page.keyboard.down('KeyA');
  await expect(page.locator('#viewport')).toHaveAttribute('data-state', 'complete');
  await page.keyboard.up('KeyA');
  await expect(page.locator('#collected')).toHaveText('5 / 5');
  const score = (await page.locator('#score').textContent())!;
  expect(Number(score.replaceAll(',', ''))).toBeGreaterThan(500);
  await expect(page.locator('#message-action')).toHaveText('다음 구역');
  await page.locator('#message-action').click();
  await expect(page.locator('#viewport')).toHaveAttribute('data-state', 'playing');
  await expect(page.locator('#stage')).toHaveText('2');
  await expect(page.locator('#score')).toHaveText(score);
  await expect(page.locator('#time')).toHaveText('0:29');
  await expect(page.locator('#game canvas')).toHaveCount(1);
  await expect(page.locator('#collected')).toHaveText('0 / 5');
  const seed = await page.locator('#maze-seed').textContent();
  await page.reload();
  await expect(page.locator('#stage')).toHaveText('1');
  await expect(page.locator('#maze-seed')).toHaveText(seed!);
  await expect(page.locator('#best')).toHaveText(score);
  await expect(page.locator('#best-stage')).toHaveText('1');
});

test('최고 기록은 새로고침 후 복원된다', async ({ page }) => {
  await page.evaluate(() => localStorage.setItem('web-game:signal-run:best:v1', '900'));
  await page.reload();
  await expect(page.locator('#best')).toHaveText('900');
});

test('첫 이동부터 시간이 흐르고, 일시정지 중에는 멈추며, 잡힌 뒤 재도전할 수 있다', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, '같은 타이머 흐름은 데스크톱에서 한 번 검증합니다.');
  const timer = page.locator('#time');
  await page.waitForTimeout(1100);
  await expect(timer).toHaveText('0:20');
  await page.keyboard.down('KeyD');
  await expect(timer).toHaveText('0:19', { timeout: 3000 });
  // Stop at the wall so client frame timing cannot leave the player on a tile edge.
  await page.waitForTimeout(2200);
  await page.keyboard.up('KeyD');
  await page.locator('#pause').click();
  const pausedTime = await timer.textContent();
  await page.waitForTimeout(1100);
  await expect(timer).toHaveText(pausedTime!);
  await page.locator('#message-action').click();
  await expect(page.locator('#viewport')).toHaveAttribute('data-state', 'caught', {
    timeout: 12_000,
  });
  await expect(page.locator('#message-title')).toHaveText('드론에 잡혔습니다');
  await expect(page.locator('#best')).toHaveText('0');
  await page.locator('#message-action').click();
  await expect(page.locator('#viewport')).toHaveAttribute('data-state', 'playing');
  await expect(timer).toHaveText('0:20');
});

test('저장소가 차단되어도 플레이가 가능하다', async ({ page }) => {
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

test('에셋 로드 실패 시 복구할 수 있는 오류 화면을 표시한다', async ({ page }) => {
  await page.route('**/assets/*.png', (route) => route.abort());
  await page.reload();
  await expect(page.locator('#viewport')).toHaveAttribute('data-state', 'error');
  await expect(page.locator('#message-detail')).toContainText('이미지');
  await page.unroute('**/assets/*.png');
  await page.locator('#restart').click();
  await expect(page.locator('#viewport')).toHaveAttribute('data-state', 'playing');
});

test('플레이 중 브라우저 런타임 오류가 발생하지 않는다', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.reload();
  await expect(page.locator('#viewport')).toHaveAttribute('data-state', 'playing');
  await page.locator('#pause').click();
  await page.locator('#restart').click();
  await expect(page.locator('#viewport')).toHaveAttribute('data-state', 'playing');
  expect(errors).toEqual([]);
});
