# Gherkin + Playwright BDD QA Automation

## Struktur Project

```
test/
├─ features/           # Feature files (Gherkin)
├─ step_def/           # Step definitions (Given/When/Then)
├─ pages/              # Page Objects
├─ support/            # Hooks & helper
├─ helper/             # Utility functions
├─ types/              # TypeScript types
├─ schemas/            # JSON schemas
├─ payloads/           # Static test data
├─ index.ts            # Entry point
├─ cucumber.js         # Cucumber config
└─ playwright.config.ts
```

## Menyimpan Halaman di ApiWorld

### Cara Kerja Singleton Pattern

ApiWorld menggunakan **Singleton Pattern** - hanya ada 1 instance yang dibagikan ke semua step.

**Property penting:**
- `page` - Playwright Page object (untuk navigasi & interaksi)
- `browser` - Browser instance
- `context` - Browser context
- `pages` - Object untuk menyimpan halaman/page objects
- `savedPayload` - Object untuk menyimpan values dari response/halaman

### Contoh: Simpan & Ambil Halaman

**Step Definition (login.step.ts):**

```typescript
import { Given } from '@cucumber/cucumber';
import { ApiWorld } from '../types/cucumber';
import { LoginPage } from '../pages/login.page';

Given('user is on login page', async function(this: ApiWorld) {
  // Simpan halaman jika belum ada
  if (!this.pages['login']) {
    this.savePage('login', new LoginPage(this.page!));
  }
  
  // Ambil halaman yang sudah disimpan
  const loginPage = this.getPage('login') as LoginPage;
  await loginPage.navigate();
});

When('user submits credentials', async function(this: ApiWorld) {
  // Ambil halaman dari savedPages
  const loginPage = this.getPage('login') as LoginPage;
  await loginPage.submitCredentials('user@example.com', 'password');
});
```

### Contoh: Simpan Values dari Halaman

```typescript
Then('save login page title as {word}', async function(this: ApiWorld, varName: string) {
  // Ambil value dari halaman
  const title = await this.page!.title();
  
  // Simpan ke savedPayload
  this.savedPayload[varName] = title;
});

Then('verify saved {word} is equal to {string}', async function(this: ApiWorld, varName: string, expected: string) {
  // Akses value yang sudah disimpan
  const saved = this.savedPayload[varName];
  expect(saved).toBe(expected);
});
```

### Mengakses Halaman Antar Step

Karena ApiWorld Singleton, halaman yang disimpan bisa diakses dari step manapun dalam scenario yang sama:

```gherkin
Scenario: Login dan verify dashboard
  Given user is on login page          # savePage('login', new LoginPage(page))
  When user submits credentials        # getPage('login')
  Then user should see dashboard       # getPage('login')
  And save dashboard title as pageTitle
  When user navigates to profile       # savePage('profile', new ProfilePage(page))
  Then verify profile page loaded      # getPage('profile')
```

### API yang Tersedia di ApiWorld

```typescript
// Singleton instance
static getInstance(): ApiWorld

// Simpan halaman
savePage(name: string, pageObject: any): void
// Contoh: this.savePage('login', new LoginPage(this.page!))

// Ambil halaman
getPage(name: string): any
// Contoh: const loginPage = this.getPage('login') as LoginPage

// Reset state (dipanggil otomatis di After hook)
resetRequest(): void

// Properties yang bisa diakses
this.page        // Playwright Page
this.browser     // Playwright Browser
this.context     // Browser context
this.pages       // Object halaman: { 'login': LoginPage, 'dashboard': DashboardPage }
this.savedPayload // Object values: { 'email': 'user@example.com', 'token': 'abc123' }
this.testData    // Test data
```

## Setup & Run

```bash
cd test
npm install
npm test
```

## File Naming

- Feature: `*.feature`
- Steps: `*.step.ts`
- Pages: `*.page.ts`
- Helpers: `*.ts` in `helper/`

## Key Points

✅ ApiWorld adalah Singleton - hanya 1 instance untuk 1 scenario
✅ Simpan halaman dengan `savePage(name, pageObject)`
✅ Ambil dengan `getPage(name)` atau langsung akses `this.pages['name']`
✅ Simpan values dengan `this.savedPayload[varName] = value`
✅ Pages di-reset otomatis di After hook
✅ savedPayload di-reset di After hook
