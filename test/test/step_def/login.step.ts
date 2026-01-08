import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { ApiWorld } from '../types/cucumber';
import { LoginPage } from '../pages/login.page';

Given('user is on login page', async function(this: ApiWorld) {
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

When('user submits invalid credentials', async function(this: ApiWorld) {
  const loginPage = this.getPage('login') as LoginPage;
  await loginPage.submitCredentials('invalid@example.com', 'wrong');
});

Then('user should see dashboard', async function(this: ApiWorld) {
  const loginPage = this.getPage('login') as LoginPage;
  const isDashboardVisible = await loginPage.isDashboardVisible();
  expect(isDashboardVisible).toBe(true);
});

Then('user should see error message', async function(this: ApiWorld) {
  const loginPage = this.getPage('login') as LoginPage;
  const isErrorVisible = await loginPage.isErrorDisplayed();
  expect(isErrorVisible).toBe(true);
});

Then('save login page title as {word}', async function(this: ApiWorld, name: string) {
  const title = await this.page!.title();
  this.savedPayload[name] = title;
});
