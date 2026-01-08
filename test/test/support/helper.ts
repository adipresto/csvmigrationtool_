import { Before, After } from '@cucumber/cucumber';
import { chromium, Browser } from '@playwright/test';
import { ApiWorld } from '../types/cucumber';

let browser: Browser;

Before(async function (this: ApiWorld) {
  browser = await chromium.launch({ headless: true });
  this.context = await browser.newContext();
  this.page = await this.context.newPage();
  this.browser = browser;
  this.pages = {};
});

After(async function (this: ApiWorld) {
  await this.page?.close();
  await this.context?.close();
  await browser?.close();
  this.resetRequest();
});
