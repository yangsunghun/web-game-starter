import { expect, test, type Page } from '@playwright/test';

const CAMPAIGN_KEY = 'web-game:endless-war:campaign:v1';

async function openTheater(page: Page, theater: 'ww2' | 'modern' | 'future' | 'event') {
  await page.locator('#menu-campaign').click();
  await expect(page.locator('#briefing')).toHaveAttribute('data-briefing-view', 'theater');
  await page.locator(`[data-theater="${theater}"]`).click();
  await expect(page.locator('#briefing')).toHaveAttribute('data-briefing-view', 'campaign');
}

async function deployFromLoadout(page: Page) {
  await page.locator('#start-battle').click();
  await expect(page.locator('#dialogue-overlay')).toBeVisible();
  await expect(page.locator('#dialogue-skip-btn')).toHaveText('즉시 출격');
  await page.locator('#dialogue-skip-btn').click();
  await expect(page.locator('#dialogue-overlay')).toBeHidden();
}

const ALL_MAIN_STAGES = [
  'ww2-1',
  'ww2-2',
  'ww2-3',
  'ww2-4',
  'ww2-5',
  'ww2-6',
  'ww2-7',
  'ww2-8',
  'ww2-9',
  'ww2-10',
  'mod-1',
  'mod-2',
  'mod-3',
  'mod-4',
  'mod-5',
  'mod-6',
  'mod-7',
  'mod-8',
  'mod-9',
  'mod-10',
  'fut-1',
  'fut-2',
  'fut-3',
  'fut-4',
  'fut-5',
  'fut-6',
  'fut-7',
  'fut-8',
  'fut-9',
  'fut-10',
];

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#shell')).toHaveAttribute('data-state', 'briefing');
  await expect(page.locator('#briefing')).toHaveAttribute('data-briefing-view', 'title');
});

test('설정 메뉴에서 사운드와 게임 옵션을 바꾸고 새로고침 후에도 유지한다', async ({ page }) => {
  await page.locator('#menu-settings').click();
  await expect(page.locator('#settings-overlay')).toBeVisible();
  await expect(page.locator('#settings-title')).toHaveText('SETTINGS 설정');

  await page.locator('#settings-master-volume').fill('40');
  await page.locator('#settings-sfx-muted').check();
  await page.locator('#settings-screen-shake').uncheck();
  await page.locator('input[name="dialogue-speed"][value="fast"]').check();
  await page.locator('#settings-close').click();
  await expect(page.locator('#settings-overlay')).toBeHidden();
  await expect(page.locator('#mute')).toHaveAttribute('aria-pressed', 'true');

  await page.reload();
  await page.locator('#open-settings').click();
  await expect(page.locator('#settings-master-volume')).toHaveValue('40');
  await expect(page.locator('#settings-sfx-muted')).toBeChecked();
  await expect(page.locator('#settings-screen-shake')).not.toBeChecked();
  await expect(page.locator('input[name="dialogue-speed"][value="fast"]')).toBeChecked();
  await page.keyboard.press('Escape');
  await expect(page.locator('#settings-overlay')).toBeHidden();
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

  await expect(page.locator('#title-progress-stamp')).toHaveText('CAMPAIGN 0/30 | ARSENAL 2/16');
  await expect(page.locator('#menu-deploy')).toHaveCount(0);
  await expect(page.locator('#menu-campaign')).toBeVisible();
  await expect(page.locator('#menu-armory')).toBeVisible();
  await expect(page.locator('#menu-lounge')).toBeVisible();
  await expect(page.locator('#menu-records')).toBeVisible();
  await expect(page.locator('#menu-settings')).toBeVisible();
  await expect(page.locator('.title-camp-card')).toHaveCount(0);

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
        return Boolean(cover && cover.complete && cover.naturalWidth > 0);
      }),
    )
    .toBe(true);

  // Verify theater selection intermediate step (WWII & EVENT unlocked, Modern & Future locked)
  await page.locator('#menu-campaign').click();
  await expect(page.locator('#briefing')).toHaveAttribute('data-briefing-view', 'theater');
  await expect(page.locator('[data-theater="ww2"]')).toBeEnabled();
  await expect(page.locator('[data-theater="event"]')).toBeEnabled();
  await expect(page.locator('[data-theater="modern"]')).toBeDisabled();
  await expect(page.locator('[data-theater="future"]')).toBeDisabled();
  const theaterFits = await page.evaluate(
    () => document.documentElement.scrollWidth <= window.innerWidth,
  );
  expect(theaterFits).toBe(true);
  await page.locator('#theater-back').click();
  await expect(page.locator('#briefing')).toHaveAttribute('data-briefing-view', 'title');

  // Verify armory shows all 16 weapons
  await page.locator('#menu-armory').click();
  await expect(page.locator('#briefing')).toHaveAttribute('data-briefing-view', 'armory');
  await expect(page.locator('#armory-grid [data-armory-weapon]')).toHaveCount(16);

  expect(errors).toEqual([]);
});

test('신규 플레이어는 1-1에서 WWII 무기만 표시되고 스테이지 카드 설명 텍스트가 제거된 상태로 출격한다', async ({
  page,
  isMobile,
}) => {
  await openTheater(page, 'ww2');
  await expect(page.locator('[data-stage="ww2-1"]')).toBeEnabled();
  await expect(page.locator('[data-stage="ww2-2"]')).toBeDisabled();
  // Stage title cards have no subtitle <small> description
  await expect(page.locator('.stage-title-block small')).toHaveCount(0);
  await expect(page.locator('#stage-grid [data-stage]')).toHaveCount(10);

  await page.locator('[data-stage="ww2-1"]').click();
  await expect(page.locator('#briefing')).toHaveAttribute('data-briefing-view', 'campaign');
  await expect(page.locator('#stage-detail-panel')).toHaveAttribute('data-stage-preview', 'ww2-1');
  await expect(page.locator('#preview-map-box .map-preview-canvas')).toBeVisible();
  await expect(page.locator('#preview-desc')).not.toBeEmpty();
  await expect(page.locator('#campaign-start-btn')).toBeVisible();
  await page.locator('#campaign-loadout-btn').click();
  await expect(page.locator('#briefing')).toHaveAttribute('data-briefing-view', 'loadout');
  // Era-restricted: WWII loadout shows ONLY the 8 WWII weapons (2 unlocked, 6 locked)
  await expect(page.locator('#armory-count')).toHaveText('WWII 전용 2 / 8');
  await expect(page.locator('#armory-grid [data-armory-weapon]')).toHaveCount(8);
  await expect(page.locator('#armory-grid [data-armory-weapon]:not([disabled])')).toHaveCount(2);
  await expect(page.locator('#armory-grid [data-armory-weapon][disabled]')).toHaveCount(6);
  await expect(page.locator('#armory-grid img.weapon-art')).toHaveCount(8);

  const loadoutFits = await page.evaluate(
    () => document.documentElement.scrollWidth <= window.innerWidth,
  );
  expect(loadoutFits).toBe(true);

  await deployFromLoadout(page);
  await expect(page.locator('#viewport')).toHaveAttribute('data-state', 'countdown');
  await expect(page.locator('#viewport')).toHaveAttribute('data-state', 'playing', {
    timeout: 10000,
  });
  await expect(page.locator('#game canvas')).toHaveCount(1);
  const canvasDims = await page.locator('#game canvas').evaluate((el) => {
    const c = el as HTMLCanvasElement;
    return { w: c.width, h: c.height };
  });
  expect(canvasDims).toEqual(isMobile ? { w: 960, h: 580 } : { w: 1440, h: 870 });
  await expect(page.locator('#mode-badge')).toContainText('1-1');
  await expect(page.locator('#mode-label')).toHaveText('잠입 암살');
  await expect(page.locator('#stealth-status')).toHaveText('GHOST');
  await expect(page.locator('#allies-alive')).toHaveText('1');
  await expect(page.locator('.weapon-bar [data-weapon-slot]:visible')).toHaveCount(2);
  await expect(page.locator('#weapon-name')).toHaveText('Welrod Mk.II');
  await expect(page.locator('#weapon-icon img.weapon-art')).toBeVisible();

  const battleFits = await page.evaluate(
    () => document.documentElement.scrollWidth <= window.innerWidth,
  );
  expect(battleFits).toBe(true);

  const canvas = page.locator('#game canvas');
  const box = await canvas.boundingBox();
  expect(box).not.toBeNull();
  await canvas.click({ position: { x: box!.width * 0.72, y: box!.height * 0.5 } });
  await expect(page.locator('#ammo')).toHaveText('9 / 40');

  await page.keyboard.press('KeyR');
  await expect(page.locator('#ammo')).toContainText('재장전');
  await expect(page.locator('#ammo')).toHaveText('10 / 39', { timeout: 15000 });

  await page.keyboard.press('KeyQ');
  await expect(page.locator('#weapon-name')).toHaveText('맨손');

  await page.keyboard.press('Digit2');
  await expect(page.locator('#weapon-name')).toHaveText('M1 Garand');

  await expect(page.locator('#grenade-count')).toHaveText('4');
  await page.keyboard.press('KeyG');
  await expect(page.locator('#grenade-count')).toHaveText('3');
});

test('신규 저장 상태에서도 EVENT OPS 10종이 상시 개방되고 정상 동작한다', async ({
  page,
  isMobile,
}) => {
  await openTheater(page, 'event');
  for (const id of [
    'ev-beach',
    'ev-defense',
    'ev-shrine',
    'ev-metro',
    'ev-convoy',
    'ev-omega',
    'ev-rhine',
    'ev-airfield',
    'ev-canyon',
    'ev-outbreak',
  ]) {
    await expect(page.locator(`[data-stage="${id}"]`)).toBeEnabled();
  }

  await page.locator('[data-stage="ev-defense"]').click();
  await expect(page.locator('#stage-detail-panel')).toHaveAttribute(
    'data-stage-preview',
    'ev-defense',
  );
  await expect(page.locator('#preview-map-box .map-preview-canvas')).toBeVisible();
  await page.locator('#campaign-start-btn').click();
  await expect(page.locator('#dialogue-overlay')).toBeVisible();
  await expect(page.locator('#dialogue-skip-btn')).toHaveText('즉시 출격');
  await page.locator('#dialogue-skip-btn').click();
  await expect(page.locator('#dialogue-overlay')).toBeHidden();
  await expect(page.locator('#viewport')).toHaveAttribute('data-state', 'playing', {
    timeout: 10000,
  });
  await expect(page.locator('#mode-label')).toHaveText('웨이브 디펜스');
  await expect(page.locator('#wave')).toHaveText('1/10');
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

test('전체 캠페인 해금 시 현대 고정 키트(MP5SD)와 근미래 점령전(3-10)이 시대 제한 무기로 동작한다', async ({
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
  await expect(page.locator('#title-progress-stamp')).toHaveText('CAMPAIGN 30/30 | ARSENAL 16/16');

  // Modern 2-2 Fixed-Kit Stealth Spec-Ops (strictly Modern weapons: HK MP5SD + Mk14 EBR)
  await openTheater(page, 'modern');
  await page.locator('[data-stage="mod-2"]').click();
  await page.locator('#campaign-loadout-btn').click();
  await expect(page.locator('.kit-badge')).toHaveText('SPEC-OPS KIT');
  await expect(page.locator('#armory-grid [data-armory-weapon]')).toHaveCount(4);
  await deployFromLoadout(page);
  await expect(page.locator('#viewport')).toHaveAttribute('data-state', 'playing', {
    timeout: 10000,
  });
  await expect(page.locator('#mode-label')).toHaveText('잠입 암살');
  await expect(page.locator('#stealth-status')).toHaveText('GHOST');
  await expect(page.locator('#allies-alive')).toHaveText('1');
  await expect(page.locator('#weapon-name')).toHaveText('HK MP5SD');
  await expect(page.locator('#melee-btn')).toBeVisible();

  // Future 3-10 Domination (strictly Future weapons)
  await page.locator('#open-briefing').click();
  await page.locator('[data-campaign-tab="future"]').click();
  await expect(page.locator('#stage-grid [data-stage]')).toHaveCount(10);
  await page.locator('[data-stage="fut-10"]').click();
  await page.locator('#campaign-loadout-btn').click();
  await expect(page.locator('#shell')).toHaveAttribute('data-era', 'future');
  await expect(page.locator('#armory-count')).toHaveText('SF 전용 4 / 4');
  await expect(page.locator('#armory-grid [data-armory-weapon]')).toHaveCount(4);
  await page.locator('[data-throwable="emp"]').click();

  await deployFromLoadout(page);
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
  await openTheater(page, 'ww2');
  await page.locator('[data-stage="ww2-1"]').click();
  await page.locator('#campaign-loadout-btn').click();
  await deployFromLoadout(page);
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
  await openTheater(page, 'ww2');
  await page.locator('[data-stage="ww2-1"]').click();
  await page.locator('#campaign-loadout-btn').click();
  await deployFromLoadout(page);
  await expect(page.locator('#viewport')).toHaveAttribute('data-state', 'playing', {
    timeout: 10000,
  });

  await page.locator('#open-briefing').click();
  await expect(page.locator('#shell')).toHaveAttribute('data-state', 'briefing');
  await page.waitForTimeout(800);

  await page.locator('[data-stage="ww2-1"]').click();
  await page.locator('#campaign-loadout-btn').click();
  await deployFromLoadout(page);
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

  await page.locator('#open-briefing').click();
  await expect(page.locator('#shell')).toHaveAttribute('data-state', 'briefing');
  await page.waitForTimeout(800);
  await page.locator('[data-stage="ww2-1"]').click();
  await page.locator('#campaign-loadout-btn').click();
  await deployFromLoadout(page);
  await expect(page.locator('#viewport')).toHaveAttribute('data-state', 'countdown');
  await page.locator('#open-briefing').click();
  await expect(page.locator('#shell')).toHaveAttribute('data-state', 'briefing');
  await page.waitForTimeout(1600);
  await expect(page.locator('#shell')).toHaveAttribute('data-state', 'briefing');
});

test('작전실 비주얼 노벨 대화, 선택지 분기, 로그, 신뢰도 및 훈장 영속화가 정상 동작한다', async ({
  page,
}) => {
  await page.locator('#menu-lounge').click();
  await expect(page.locator('#briefing')).toHaveAttribute('data-briefing-view', 'lounge');
  await expect(page.locator('#lounge-roster [data-npc-card]')).toHaveCount(5);

  const loungeFits = await page.evaluate(
    () => document.documentElement.scrollWidth <= window.innerWidth,
  );
  expect(loungeFits).toBe(true);

  await expect(page.locator('[data-dialogue-scene="trust-elena-2"]')).toBeDisabled();
  await page.locator('[data-dialogue-scene="lounge-elena-1"]').click();
  await expect(page.locator('#dialogue-overlay')).toBeVisible();
  const portraitImg = page.locator('#dialogue-portrait-left .npc-portrait-img');
  await expect(portraitImg).toBeVisible();
  const loaded = await portraitImg.evaluate(
    (el) => el instanceof HTMLImageElement && el.complete && el.naturalWidth > 0,
  );
  expect(loaded).toBe(true);

  // Finish typing node 1, advance to node 2, then reveal choices
  await page.locator('#dialogue-box').click();
  await page.locator('#dialogue-box').click();
  await page.locator('#dialogue-box').click();
  await expect(page.locator('#dialogue-choices')).toBeVisible();
  await page.locator('[data-choice-id="c2"]').click();

  // Open communication log and verify chosen response is recorded
  await page.locator('#dialogue-log-btn').click();
  await expect(page.locator('#dialogue-log-modal')).toBeVisible();
  await expect(page.locator('#dialogue-log-list')).toContainText('생환');
  await page.locator('#dialogue-log-close').click();
  await expect(page.locator('#dialogue-log-modal')).toBeHidden();

  // Finish dialogue (typing already completed when LOG opened, so one click advances past final line)
  await expect(page.locator('#dialogue-portrait-left .npc-portrait-card')).toHaveAttribute(
    'data-expr',
    'smile',
  );
  await page.locator('#dialogue-box').click();
  await expect(page.locator('#dialogue-overlay')).toBeHidden();
  await expect(page.locator('#lounge-trust-level')).toContainText('Lv.2');
  await expect(page.locator('[data-dialogue-scene="trust-elena-2"]')).toBeEnabled();

  // Verify persistence across reload
  await page.reload();
  await page.locator('#menu-lounge').click();
  await expect(page.locator('#lounge-trust-level')).toContainText('Lv.2');

  await page.locator('#lounge-back').click();
  await page.locator('#menu-records').click();
  await expect(page.locator('[data-achievement="command_briefing"]')).toHaveClass(/unlocked/);
});

test('임무 및 훈장 갤러리 필터링과 출격 준비 브리핑 오버레이가 정상 동작한다', async ({ page }) => {
  await page.locator('#menu-records').click();
  await expect(page.locator('#briefing')).toHaveAttribute('data-briefing-view', 'records');
  await expect(page.locator('#records-grid [data-achievement]')).toHaveCount(20);

  const recordsFits = await page.evaluate(
    () => document.documentElement.scrollWidth <= window.innerWidth,
  );
  expect(recordsFits).toBe(true);

  await page.locator('[data-records-filter="command"]').click();
  await expect(page.locator('#records-grid [data-achievement]')).toHaveCount(2);

  await page.locator('#records-to-campaign').click();
  await expect(page.locator('#briefing')).toHaveAttribute('data-briefing-view', 'theater');
  await page.locator('[data-theater="event"]').click();
  await expect(page.locator('#briefing')).toHaveAttribute('data-briefing-view', 'campaign');

  // Verify era-matched zero-choice briefings on Modern & Future event stages
  await page.locator('[data-stage="ev-metro"]').click();
  await page.locator('#campaign-loadout-btn').click();
  await page.locator('#loadout-briefing-btn').click();
  await expect(page.locator('#dialogue-overlay')).toBeVisible();
  await expect(page.locator('#dialogue-portrait-left .npc-portrait-card')).toHaveAttribute(
    'data-npc',
    'vera',
  );
  await expect(page.locator('#dialogue-choices')).toBeHidden();
  await page.locator('#dialogue-skip-btn').click();
  await page.locator('#loadout-back').click();

  await page.locator('[data-stage="ev-omega"]').click();
  await page.locator('#campaign-loadout-btn').click();
  await page.locator('#loadout-briefing-btn').click();
  await expect(page.locator('#dialogue-overlay')).toBeVisible();
  await expect(page.locator('#dialogue-portrait-left .npc-portrait-card')).toHaveAttribute(
    'data-npc',
    'aria',
  );
  await expect(page.locator('#dialogue-choices')).toBeHidden();
  await page.locator('#dialogue-skip-btn').click();
  await page.locator('#loadout-back').click();

  await page.locator('[data-campaign-tab="ww2"]').click();
  await page.locator('[data-stage="ww2-1"]').click();
  await page.locator('#campaign-loadout-btn').click();
  await expect(page.locator('#briefing')).toHaveAttribute('data-briefing-view', 'loadout');
  await expect(page.locator('#dossier-missions .mission-chip')).toHaveCount(3);

  await page.locator('#loadout-briefing-btn').click();
  await expect(page.locator('#dialogue-overlay')).toBeVisible();
  await expect(page.locator('#dialogue-scene-title')).toContainText('1-1 참호 벙커');
  await expect(page.locator('#dialogue-skip-btn')).toHaveText('SKIP');
  await page.locator('#dialogue-skip-btn').click();
  await expect(page.locator('#dialogue-overlay')).toBeHidden();
  await expect(page.locator('#briefing')).toHaveAttribute('data-briefing-view', 'loadout');

  // Mandatory zero-choice briefing opens on Deploy and advances linearly into countdown/battle
  await page.locator('#start-battle').click();
  await expect(page.locator('#dialogue-overlay')).toBeVisible();
  await expect(page.locator('#dialogue-skip-btn')).toHaveText('즉시 출격');
  await expect(page.locator('#dialogue-portrait-left .npc-portrait-card')).toHaveAttribute(
    'data-npc',
    'elena',
  );
  await expect(page.locator('#dialogue-choices')).toBeHidden();
  await page.locator('#dialogue-box').click();
  await page.locator('#dialogue-box').click();
  await expect(page.locator('#dialogue-choices')).toBeHidden();
  await page.locator('#dialogue-box').click();
  await page.locator('#dialogue-box').click();
  await expect(page.locator('#dialogue-choices')).toBeHidden();
  await expect(page.locator('#dialogue-portrait-left .npc-portrait-card')).toHaveAttribute(
    'data-expr',
    'smile',
  );
  await page.locator('#dialogue-box').click();
  await page.locator('#dialogue-box').click();
  await expect(page.locator('#dialogue-overlay')).toBeHidden();
  await expect(page.locator('#viewport')).toHaveAttribute('data-state', 'countdown', {
    timeout: 10000,
  });
});
