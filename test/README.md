# Gherkin + Playwright BDD QA Automation

Automation testing framework untuk QA dengan Behavior-Driven Development (BDD) menggunakan Gherkin + Playwright.

## Quick Start

```bash
cd test
npm install
npm test
```

## Project Structure

```
test/
├─ test/                      # Test code
│  ├─ features/               # Gherkin feature files (.feature)
│  │  └─ login.feature        # Login scenarios
│  │
│  ├─ step_def/               # Step definitions (*.step.ts)
│  │  └─ login.step.ts        # Login Given/When/Then steps
│  │
│  ├─ pages/                  # Page Object Model (*.page.ts)
│  │  └─ login.page.ts        # LoginPage (selectors + actions)
│  │
│  ├─ support/                # Test lifecycle
│  │  └─ helper.ts            # Before/After hooks
│  │
│  ├─ helper/                 # Utilities
│  │  ├─ assertion.ts         # Common assertions
│  │  └─ generator.ts         # Test data with faker
│  │
│  ├─ types/
│  │  └─ cucumber.ts          # ApiWorld (Singleton)
│  │
│  ├─ schemas/                # JSON schemas
│  │  └─ user.schema.ts
│  │
│  ├─ payloads/               # Static test data
│  │  └─ index.ts
│  │
│  ├─ index.ts                # Entry point
│  ├─ cucumber.js             # Cucumber config
│  ├─ playwright.config.ts     # Playwright config
│  ├─ tsconfig.json
│  └─ README.md
│
├─ package.json
├─ .env
└─ .gitignore
```

## How It Works

### 1. Write Feature (Gherkin)

File: `test/features/login.feature`

```gherkin
Feature: User Authentication

  Scenario: User logs in with valid credentials
    Given user is on login page
    When user submits valid credentials
    Then user should see dashboard
```

### 2. Create Page Object

File: `test/pages/login.page.ts`

```typescript
import { Page } from '@playwright/test';

export class LoginPage {
  constructor(private page: Page) {}

  async navigate() {
    await this.page.goto('https://example.com/login');
  }

  async submitCredentials(username: string, password: string) {
    await this.page.fill('input[name="username"]', username);
    await this.page.fill('input[name="password"]', password);
    await this.page.click('button[type="submit"]');
  }

  async isDashboardVisible(): Promise<boolean> {
    return await this.page.locator('[data-testid="dashboard"]').isVisible();
  }
}
```

### 3. Implement Steps

File: `test/step_def/login.step.ts`

```typescript
import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { ApiWorld } from '../types/cucumber';
import { LoginPage } from '../pages/login.page';

Given('user is on login page', async function(this: ApiWorld) {
  // Simpan halaman sekali, reuse di step lain
  if (!this.pages['login']) {
    this.savePage('login', new LoginPage(this.page!));
  }
  const loginPage = this.getPage('login') as LoginPage;
  await loginPage.navigate();
});

When('user submits valid credentials', async function(this: ApiWorld) {
  const loginPage = this.getPage('login') as LoginPage;
  await loginPage.submitCredentials('testuser@example.com', 'Password123');
});

Then('user should see dashboard', async function(this: ApiWorld) {
  const loginPage = this.getPage('login') as LoginPage;
  const isDashboardVisible = await loginPage.isDashboardVisible();
  expect(isDashboardVisible).toBe(true);
});
```

## Key Features

### 1. ApiWorld - Singleton Pattern

1 instance untuk 1 scenario, state dibagikan ke semua steps:

```typescript
// Simpan halaman
this.savePage('login', new LoginPage(this.page!))

// Ambil halaman
const loginPage = this.getPage('login') as LoginPage

// Simpan values
this.savedPayload['userEmail'] = 'user@example.com'

// Akses values di step lain
const email = this.savedPayload['userEmail']
```

### 2. Page Object Model

Semua selector & action ada di page object, steps hanya call page methods:

```typescript
// ❌ WRONG - Direct selector in step
Given('user fills email', async function(this: ApiWorld) {
  await this.page!.fill('input[type="email"]', 'user@example.com')
})

// ✅ RIGHT - Call page object
Given('user fills email', async function(this: ApiWorld) {
  const loginPage = this.getPage('login') as LoginPage
  await loginPage.fillEmail('user@example.com')
})
```

### 3. Test Data Management

**Static data** (`test/payloads/index.ts`):
```typescript
export const loginPayload = {
  validCredentials: {
    email: 'testuser@example.com',
    password: 'Password123',
  },
}
```

**Dynamic data** (`test/helper/generator.ts`):
```typescript
import { DataGenerator } from './helper/generator'

const randomEmail = DataGenerator.generateEmail()
const randomUser = DataGenerator.generateUserData()
```

### 4. Assertions

Assertions hanya di **Then** steps menggunakan Playwright `expect()`:

```typescript
Then('verify email is correct', async function(this: ApiWorld) {
  const email = this.savedPayload['userEmail']
  expect(email).toContain('@example.com')
})
```

## Commands

```bash
# Install dependencies
npm install

# Run all tests
npm test

# Run in headless mode
npm run test:headless

# Debug mode with inspector
npm run test:debug

# Run specific feature
npm test test/features/login.feature
```

## File Naming

Follow consistent naming:

- Features: `*.feature`
- Steps: `*.step.ts`
- Pages: `*.page.ts`
- Schemas: `*.schema.ts`
- Helpers: `*.ts` (dalam folder helper/)

## BDD Best Practices

✅ **Feature files** - Describe BUSINESS behavior, not technical details

```gherkin
# ✅ GOOD - Business behavior
Given user is on login page
When user submits valid credentials
Then user should see dashboard

# ❌ BAD - Technical details
Given browser is on url /login
When user clicks #login-btn
Then element #dashboard is visible
```

✅ **Steps** - One intent per step

```typescript
// ✅ GOOD
When('user submits valid credentials', async function(this: ApiWorld) {
  const loginPage = this.getPage('login') as LoginPage
  await loginPage.submitCredentials('user@example.com', 'password')
})

// ❌ BAD - Multiple intents
When('user fills form and submits', async function(this: ApiWorld) {
  await this.page!.fill('input[name="email"]', 'user@example.com')
  await this.page!.fill('input[name="password"]', 'password')
  await this.page!.click('button[type="submit"]')
})
```

✅ **Page objects** - No assertions, only actions

```typescript
// ✅ GOOD
export class LoginPage {
  async isErrorDisplayed(): Promise<boolean> {
    return await this.page.locator('.error-message').isVisible()
  }
}

// ❌ BAD
export class LoginPage {
  async isErrorDisplayed() {
    expect(await this.page.locator('.error-message').isVisible()).toBe(true)
  }
}
```

✅ **Assertions** - Only in Then steps

```typescript
// ✅ GOOD
Then('user should see error', async function(this: ApiWorld) {
  const loginPage = this.getPage('login') as LoginPage
  const isError = await loginPage.isErrorDisplayed()
  expect(isError).toBe(true)
})

// ❌ BAD - Assertion in When step
When('user submits invalid password', async function(this: ApiWorld) {
  const loginPage = this.getPage('login') as LoginPage
  await loginPage.submitCredentials('user@example.com', 'wrong')
  expect(await loginPage.isErrorDisplayed()).toBe(true) // NO!
})
```

## Adding New Tests

### 1. Add Feature File

Create `test/features/register.feature`:

```gherkin
Feature: User Registration

  Scenario: User registers with valid data
    Given user is on register page
    When user fills registration form with valid data
    Then user should see success message
```

### 2. Add Page Object

Create `test/pages/register.page.ts`:

```typescript
import { Page } from '@playwright/test'

export class RegisterPage {
  constructor(private page: Page) {}

  async navigate() {
    await this.page.goto('https://example.com/register')
  }

  async fillForm(email: string, password: string) {
    await this.page.fill('input[name="email"]', email)
    await this.page.fill('input[name="password"]', password)
    await this.page.click('button[type="submit"]')
  }

  async isSuccessShown(): Promise<boolean> {
    return await this.page.locator('.success-message').isVisible()
  }
}
```

### 3. Add Step Definitions

Create `test/step_def/register.step.ts`:

```typescript
import { Given, When, Then } from '@cucumber/cucumber'
import { expect } from '@playwright/test'
import { ApiWorld } from '../types/cucumber'
import { RegisterPage } from '../pages/register.page'

Given('user is on register page', async function(this: ApiWorld) {
  if (!this.pages['register']) {
    this.savePage('register', new RegisterPage(this.page!))
  }
  await this.getPage('register').navigate()
})

When('user fills registration form with valid data', async function(this: ApiWorld) {
  const registerPage = this.getPage('register') as RegisterPage
  await registerPage.fillForm('newuser@example.com', 'SecurePassword123')
})

Then('user should see success message', async function(this: ApiWorld) {
  const registerPage = this.getPage('register') as RegisterPage
  const isSuccess = await registerPage.isSuccessShown()
  expect(isSuccess).toBe(true)
})
```

### 4. Run Tests

```bash
npm test
```

## Troubleshooting

### Test fails with "Step not found"

Check:
- Step name di feature file **exactly matches** step definition
- Cucumber config requires correct step files

### Element not found errors

- Verify selector di page object dengan browser DevTools
- Use Playwright Inspector: `npm run test:debug`
- Try different locator strategies (getByText, getByRole, etc)

### Timeout errors

- Increase timeout di playwright.config.ts
- Check if element exists pada halaman
- Use Playwright's `waitForNavigation()` jika ada navigation

### State issues across steps

- Use `this.savedPayload` untuk share data antar steps
- Ensure `ApiWorld.getInstance()` return same instance dalam scenario

## Resources

- [Gherkin Syntax](https://cucumber.io/docs/gherkin/)
- [Playwright Documentation](https://playwright.dev/)
- [Cucumber.js](https://github.com/cucumber/cucumber-js)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

## Support

Untuk pertanyaan atau issue, check:
1. Feature file syntax dengan cucumber.io docs
2. Selectors dengan Playwright Inspector
3. Step definitions export di index.ts
4. Types di ApiWorld class

---

**Happy Testing! 🚀**
