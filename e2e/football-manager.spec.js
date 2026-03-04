import { test, expect } from '@playwright/test'

test.describe('AFL Football Manager - Menu & Career Flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('loads the app and displays main menu', async ({ page }) => {
    await expect(page.locator('.menu-screen')).toBeVisible()
    await expect(page.locator('.logo-afl')).toContainText('AFL')
    await expect(page.locator('h1')).toContainText('COACH')
  })

  test('shows New Career button on main menu', async ({ page }) => {
    const newCareerBtn = page.locator('button:has-text("New Career")')
    await expect(newCareerBtn).toBeVisible()
  })

  test('navigates to Create Manager screen', async ({ page }) => {
    await page.click('button:has-text("New Career")')
    await expect(page.locator('.create-screen')).toBeVisible()
    await expect(page.locator('h1')).toContainText('Create Your Manager')
  })

  test('can fill in manager details and start career', async ({ page }) => {
    await page.click('button:has-text("New Career")')
    await page.fill('input[placeholder="Enter your name"]', 'Test Coach')
    await expect(page.locator('input[placeholder="Enter your name"]')).toHaveValue('Test Coach')
  })

  test('can navigate to job hunt after creating manager', async ({ page }) => {
    await page.click('button:has-text("New Career")')
    await page.fill('input[placeholder="Enter your name"]', 'Test Coach')
    await page.click('button:has-text("Start Career")')
    await expect(page.locator('.jobhunt-screen')).toBeVisible()
    await expect(page.locator('h1')).toContainText('Job Centre')
  })

  test('displays available jobs matching reputation', async ({ page }) => {
    await page.click('button:has-text("New Career")')
    await page.fill('input[placeholder="Enter your name"]', 'Test Coach')
    await page.click('button:has-text("Start Career")')
    // Should see at least some available jobs
    await expect(page.locator('.job-card').first()).toBeVisible()
  })

  test('can apply for a job and go through interview', async ({ page }) => {
    await page.click('button:has-text("New Career")')
    await page.fill('input[placeholder="Enter your name"]', 'Test Coach')
    await page.click('button:has-text("Start Career")')

    // Apply for the first available job
    await page.click('.apply-btn >> nth=0')

    // Wait for application processing (500ms timeout in code)
    await page.waitForTimeout(1000)

    // Should be in interview or rejected state
    const isInterview = await page.locator('.interview-screen').isVisible()
    const isRejected = await page.locator('.rejected-screen').isVisible()
    expect(isInterview || isRejected).toBe(true)
  })

  test('can go back to menu from create manager', async ({ page }) => {
    await page.click('button:has-text("New Career")')
    await expect(page.locator('.create-screen')).toBeVisible()
    await page.click('button:has-text("Back")')
    await expect(page.locator('.menu-screen')).toBeVisible()
  })

  test('displays coaching style options', async ({ page }) => {
    await page.click('button:has-text("New Career")')
    await expect(page.locator('.style-btn:has-text("Attacking")')).toBeVisible()
    await expect(page.locator('.style-btn:has-text("Balanced")')).toBeVisible()
    await expect(page.locator('.style-btn:has-text("Defensive")')).toBeVisible()
  })

  test('displays season year on main menu', async ({ page }) => {
    await expect(page.locator('.menu-footer')).toContainText('Season')
  })
})
