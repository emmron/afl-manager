import { test, expect } from '@playwright/test'

test.describe('AFL Football Manager', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('loads the app and displays team name', async ({ page }) => {
    await expect(page.locator('h1')).toContainText('Melbourne Demons')
  })

  test('displays squad tab by default', async ({ page }) => {
    await expect(page.locator('.tab-btn.active')).toContainText('Squad')
  })

  test('shows player list in squad tab', async ({ page }) => {
    const players = page.locator('.player-card, .player-row')
    await expect(players.first()).toBeVisible()
  })

  test('can switch between tabs', async ({ page }) => {
    // Click Match tab
    await page.click('button:has-text("Match")')
    await expect(page.locator('.tab-btn.active')).toContainText('Match')

    // Click Standings tab
    await page.click('button:has-text("Standings")')
    await expect(page.locator('.tab-btn.active')).toContainText('Standings')

    // Click Stats tab
    await page.click('button:has-text("Stats")')
    await expect(page.locator('.tab-btn.active')).toContainText('Stats')

    // Click Inbox tab
    await page.click('button:has-text("Inbox")')
    await expect(page.locator('.tab-btn.active')).toContainText('Inbox')
  })

  test('displays standings table', async ({ page }) => {
    await page.click('button:has-text("Standings")')
    const standingsTable = page.locator('.standings-table')
    await expect(standingsTable).toBeVisible()
    // Check Melbourne Demons is in standings
    await expect(page.locator('.standings-table')).toContainText('Melbourne Demons')
  })

  test('can start a random match', async ({ page }) => {
    await page.click('button:has-text("Match")')
    await page.click('button:has-text("Random Match")')
    // Match should start and show scoreboard
    await expect(page.locator('.scoreboard')).toBeVisible()
  })

  test('displays inbox messages', async ({ page }) => {
    await page.click('button:has-text("Inbox")')
    await expect(page.locator('.inbox-list-new')).toBeVisible()
    // Should have at least the welcome message
    await expect(page.locator('.message-row').first()).toBeVisible()
  })

  test('displays staff members', async ({ page }) => {
    await page.click('button:has-text("Staff")')
    await expect(page.locator('.staff-grid')).toBeVisible()
    await expect(page.locator('.staff-card').first()).toBeVisible()
  })

  test('displays finances overview', async ({ page }) => {
    await page.click('button:has-text("Finances")')
    await expect(page.locator('.finance-summary')).toBeVisible()
  })

  test('displays team stats overview', async ({ page }) => {
    await page.click('button:has-text("Stats")')
    await expect(page.locator('.stats-section')).toBeVisible()
    await expect(page.locator('.squad-overview')).toBeVisible()
  })

  test('topbar shows date, round and continue button', async ({ page }) => {
    await expect(page.locator('.fm-date')).toContainText('2025')
    await expect(page.locator('.fm-date')).toContainText('Round 1')
    await expect(page.locator('.fm-continue')).toBeVisible()
  })

  test('continue simulates days and stops on match day', async ({ page }) => {
    await page.click('.fm-continue')
    // From day 1 the engine should stop at the first fixture day (day 7 = Sun 9 Feb 2025)
    await expect(page.locator('.tab-btn.active')).toContainText('Match', { timeout: 15000 })
    await expect(page.locator('.fm-date')).toContainText('9 Feb 2025')
  })

  test('match day generates inbox message', async ({ page }) => {
    await page.click('.fm-continue')
    await expect(page.locator('.tab-btn.active')).toContainText('Match', { timeout: 15000 })
    await page.click('button:has-text("Inbox")')
    await expect(page.locator('.inbox-list-new')).toContainText('Match Day')
  })

  test('match day team selection flow starts the match', async ({ page }) => {
    // Continue to the first match day - lands on the pre-match selection screen
    await page.click('.fm-continue')
    await expect(page.locator('.tab-btn.active')).toContainText('Match', { timeout: 15000 })

    // Auto-select the best team, then confirm it
    await page.click('button:has-text("Auto Select Best Team")')
    const confirmButton = page.locator('button:has-text("Confirm Team")')
    await expect(confirmButton).toBeEnabled()
    await confirmButton.click()

    // Captain's address - pick the first pre-match message to start the match
    await page.locator('.address-option').first().click()

    // The live scoreboard should appear once the match begins
    await expect(page.locator('.scoreboard')).toBeVisible({ timeout: 10000 })
  })
})
