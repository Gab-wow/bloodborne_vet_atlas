const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  // Keep the smoke tests independent of the public CDN while preserving the
  // utility classes that control panel and modal visibility.
  await page.route(/cdn\.tailwindcss\.com/, route => route.fulfill({
    contentType: 'application/javascript',
    body: "window.tailwind = window.tailwind || {}; const style = document.createElement('style'); style.textContent = '.hidden { display: none !important; } .flex { display: flex !important; }'; document.head.append(style);",
  }));
  await page.route(/fonts\.googleapis\.com|fonts\.gstatic\.com/, route => route.abort());
});

test('every navigation button opens its matching populated panel', async ({ page }) => {
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));

  await page.goto('/');
  const navButtons = page.locator('.nav-btn');
  const tabIds = await navButtons.evaluateAll(buttons => buttons.map(button => button.dataset.tab).filter(Boolean));
  expect(tabIds.length).toBeGreaterThan(0);
  expect(new Set(tabIds).size).toBe(tabIds.length);

  for (const tabId of tabIds) {
    const button = page.locator(`.nav-btn[data-tab="${tabId}"]`);
    const panel = page.locator(`#tab-${tabId}`);
    await expect(button).toHaveCount(1);
    await expect(panel).toHaveCount(1);
    await button.click();
    await expect(button).toHaveClass(/active/);
    await expect(panel).toBeVisible();
    expect((await panel.innerText()).trim()).not.toBe('');
    for (const otherTab of tabIds.filter(id => id !== tabId)) {
      await expect(page.locator(`#tab-${otherTab}`)).toBeHidden();
    }
  }

  await page.locator('.nav-btn[data-tab="npcs"]').click();
  const npcCards = page.locator('#npcsGrid article');
  await expect(npcCards).not.toHaveCount(0);
  expect(await npcCards.evaluateAll(items => items.every(item => item.querySelector('h3')?.textContent.trim() && item.querySelector('p')?.textContent.trim()))).toBe(true);

  const image = page.locator('.amygdala-shadow');
  await expect.poll(() => image.evaluate(element => element.complete && element.naturalWidth > 0)).toBe(true);
  expect(pageErrors).toEqual([]);
});

test('timeline entries contain details and expand or collapse together', async ({ page }) => {
  await page.goto('/');
  const entries = page.locator('#tab-timeline .timeline-toggle');
  const details = page.locator('#tab-timeline .timeline-body');
  await expect(entries).not.toHaveCount(0);
  await expect(details).toHaveCount(await entries.count());
  expect(await entries.evaluateAll(nodes => nodes.every(node => node.querySelector('h3')?.textContent.trim() && node.querySelector('p')?.textContent.trim()))).toBe(true);
  expect(await details.evaluateAll(nodes => nodes.every(node => node.querySelector('p')?.textContent.trim()))).toBe(true);

  await page.locator('#expandAllTimeline').click();
  await expect.poll(() => details.evaluateAll(nodes => nodes.every(node => !node.classList.contains('hidden')))).toBe(true);
  await page.locator('#collapseAllTimeline').click();
  await expect.poll(() => details.evaluateAll(nodes => nodes.every(node => node.classList.contains('hidden')))).toBe(true);
});

test('every journey node opens and closes its detail modal', async ({ page }) => {
  await page.goto('/');
  await page.locator('.nav-btn[data-tab="map"]').click();

  const nodes = page.locator('#mapJourneyContainer .node-trigger');
  const modal = page.locator('#nodeModal');
  const nodeCount = await nodes.count();
  expect(nodeCount).toBeGreaterThan(0);
  expect(await nodes.evaluateAll(items => items.every(item => item.querySelector('span')?.textContent.trim() && item.querySelector('h4')?.textContent.trim() && item.querySelector('p')?.textContent.trim()))).toBe(true);

  for (let index = 0; index < nodeCount; index += 1) {
    const node = nodes.nth(index);
    const title = await node.locator('h4').innerText();
    await node.click();
    await expect(modal).toBeVisible();
    await expect(page.locator('#nodeModalTitle')).toHaveText(title);
    await expect(page.locator('#nodeModalFacts')).not.toBeEmpty();
    await page.locator('#closeNodeModal').click();
    await expect(modal).toBeHidden();
  }

  const cainhurstNode = nodes.filter({ hasText: 'Prime sale del Castello di Cainhurst' });
  await expect(cainhurstNode).toHaveCount(1);
  await cainhurstNode.click();
  const cainhurstFacts = page.locator('#nodeModalFacts');
  for (const observation of ['fantasmi', 'drappo', 'cerbottana', 'runa', 'set dei Giustizieri', 'Guanto del Giustiziere', 'scorciatoia']) {
    await expect(cainhurstFacts).toContainText(observation);
  }
});

test('certainty filters show rows matching each available category', async ({ page }) => {
  await page.goto('/');
  await page.locator('.nav-btn[data-tab="certainties"]').click();

  const rows = page.locator('#certaintiesBody tr');
  await expect(rows).not.toHaveCount(0);
  expect(await rows.evaluateAll(items => items.every(row => row.cells.length >= 3 && Array.from(row.cells).every(cell => cell.textContent.trim())))).toBe(true);
  const initialCount = await rows.count();
  const filters = await page.locator('.cert-filter').evaluateAll(buttons => buttons.map(button => button.dataset.cert).filter(Boolean));
  expect(filters).toContain('all');

  for (const category of filters.filter(value => value !== 'all')) {
    await page.locator(`.cert-filter[data-cert="${category}"]`).click();
    const displayedLevels = await rows.locator('td:nth-child(2)').allTextContents();
    expect(displayedLevels.every(level => level.trim() === category)).toBe(true);
  }

  await page.locator('.cert-filter[data-cert="all"]').click();
  await expect(rows).toHaveCount(initialCount);
});

test('notes, dialogue filters, and source modal work with all current entries', async ({ page }) => {
  await page.goto('/');
  const modal = page.locator('#glossaryModal');
  await page.locator('#openGlossaryBtn').click();
  await expect(modal).toBeVisible();

  const notes = page.locator('#sourceNotesPanel > div');
  await expect(notes).not.toHaveCount(0);
  expect(await notes.evaluateAll(items => items.every(item => item.querySelector('span')?.textContent.trim() && item.querySelector('h4')?.textContent.trim() && item.querySelector('p')?.textContent.trim()))).toBe(true);

  await page.locator('#sourceDialoguesTab').click();
  const dialoguesPanel = page.locator('#sourceDialoguesPanel');
  await expect(dialoguesPanel).toBeVisible();
  const dialogues = page.locator('#dialoguesGrid article');
  await expect(dialogues).not.toHaveCount(0);
  expect(await dialogues.evaluateAll(items => items.every(item => item.querySelectorAll('div > span').length >= 2 && Array.from(item.querySelectorAll('div > span')).every(span => span.textContent.trim()) && item.querySelectorAll('p').length >= 3 && Array.from(item.querySelectorAll('p')).every(paragraph => paragraph.textContent.trim())))).toBe(true);

  const characterFilter = page.locator('#dialogueCharacterFilter');
  const characters = await characterFilter.locator('option').evaluateAll(options => options.map(option => option.value).filter(value => value && value !== 'all'));
  expect(characters.length).toBeGreaterThan(0);
  for (const character of characters) {
    await characterFilter.selectOption(character);
    const displayedCharacters = await page.locator('#dialoguesGrid article > div > span:first-child').allTextContents();
    expect(displayedCharacters.length).toBeGreaterThan(0);
    expect(displayedCharacters.every(value => value.trim() === character)).toBe(true);
  }

  await characterFilter.selectOption('all');
  const themeFilter = page.locator('#dialogueThemeFilter');
  const themes = await themeFilter.locator('option').evaluateAll(options => options.map(option => option.value).filter(value => value && value !== 'all'));
  expect(themes.length).toBeGreaterThan(0);
  for (const theme of themes) {
    await themeFilter.selectOption(theme);
    const displayedThemes = await page.locator('#dialoguesGrid article > div > span:nth-child(2)').allTextContents();
    expect(displayedThemes.length).toBeGreaterThan(0);
    expect(displayedThemes.every(value => value.trim() === theme)).toBe(true);
  }

  await page.locator('#sourceNotesTab').click();
  await expect(page.locator('#sourceNotesPanel')).toBeVisible();
  await page.locator('#closeGlossaryModal').click();
  await expect(modal).toBeHidden();
});

test('every question has a prompt and hint; a card flips both ways', async ({ page }) => {
  await page.goto('/');
  await page.locator('.nav-btn[data-tab="questions"]').click();

  const cards = page.locator('#questionsGrid .flip-card');
  const cardCount = await cards.count();
  expect(cardCount).toBeGreaterThan(0);
  expect(await cards.evaluateAll(items => items.every(item => item.querySelector('.flip-front span')?.textContent.trim() && item.querySelector('.flip-front h3')?.textContent.trim() && item.querySelector('.flip-back p')?.textContent.trim()))).toBe(true);

  for (const topic of ['Che cosa sono i fantasmi di Cainhurst?', 'il segno apparso dopo il colpo della cerbottana', 'Dove abbiamo già visto il drappo di Cainhurst?']) {
    await expect(cards.filter({ hasText: topic })).toHaveCount(1);
  }
  const draperyQuestion = cards.filter({ hasText: 'Dove abbiamo già visto il drappo di Cainhurst?' });
  await expect(draperyQuestion).not.toContainText('Yharnam Centrale');

  const card = cards.first();
  const inner = card.locator('.flip-inner');
  const transitionDurationMs = await inner.evaluate(element => getComputedStyle(element).transitionDuration.split(',').map(value => {
    const duration = value.trim();
    return parseFloat(duration) * (duration.endsWith('ms') ? 1 : 1000);
  }).reduce((longest, duration) => Math.max(longest, duration), 0));
  expect(transitionDurationMs).toBeGreaterThan(0);

  await card.click();
  await expect(card).toHaveClass(/flipped/);
  await expect.poll(() => inner.evaluate(element => getComputedStyle(element).transform)).not.toBe('none');
  await card.click();
  await expect(card).not.toHaveClass(/flipped/);
  await expect.poll(() => inner.evaluate(element => getComputedStyle(element).transform)).toBe('none');
});

test('moon toggle changes theme and animates', async ({ page }) => {
  await page.goto('/');
  const body = page.locator('body');
  const toggle = page.locator('#moonToggle');
  const moon = page.locator('.moon-disc');

  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  const initialWidth = await moon.evaluate(element => element.getBoundingClientRect().width);
  const transitionDurationMs = await moon.evaluate(element => getComputedStyle(element).transitionDuration.split(',').map(value => {
    const duration = value.trim();
    return parseFloat(duration) * (duration.endsWith('ms') ? 1 : 1000);
  }).reduce((longest, duration) => Math.max(longest, duration), 0));
  expect(transitionDurationMs).toBeGreaterThan(0);

  await toggle.click();
  await expect(body).toHaveClass(/red-moon/);
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(() => moon.evaluate(element => element.getBoundingClientRect().width)).not.toBe(initialWidth);

  await toggle.click();
  await expect(body).not.toHaveClass(/red-moon/);
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
});
