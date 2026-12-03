import { test, expect, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadModule } from './helpers.jsx'

// The .gitignore of this project (next to package.json) - found from this test file,
// so the test works no matter from which folder Vitest was started (terminal, VS Code extension...).
const GITIGNORE = resolve(dirname(fileURLToPath(import.meta.url)), '..', '.gitignore')

test('Step 1 - API key: .gitignore ignores the .env file', () => {
  const bytes = readFileSync(GITIGNORE)
  expect(
    bytes.includes(0),
    '.gitignore has a line saved in UTF-16 (this happens with "echo .env >> .gitignore" in PowerShell) - git cannot read that line. Open .gitignore in VS Code, delete the broken line and type .env yourself',
  ).toBe(false)

  const lines = bytes
    .toString('utf8')
    .replace(/^﻿/, '')
    .split(/\r?\n/)
    .map((line) => line.trim())
  const ignored = lines.some(
    (line) => /^\/?\.env(\*|\.\*|\.local)?$/.test(line) || line === '*.env',
  )
  expect(
    ignored,
    'add a line ".env" to .gitignore (and save the file), so git never pushes your API key',
  ).toBe(true)
})

test('Step 1 - API key: config.js builds NEWS_URL with the key from import.meta.env.VITE_NEWS_API_KEY', async () => {
  vi.stubEnv('VITE_NEWS_API_KEY', 'test-key-123')
  vi.resetModules()
  const { NEWS_URL } = await loadModule('config')
  expect(typeof NEWS_URL, 'src/config.js should export NEWS_URL (a string)').toBe('string')
  expect(NEWS_URL, 'NEWS_URL should be an address of newsapi.org').toMatch(/newsapi\.org/)
  expect(
    NEWS_URL,
    'NEWS_URL should contain the key from import.meta.env.VITE_NEWS_API_KEY (do not write the key itself in the code)',
  ).toContain('test-key-123')
})
