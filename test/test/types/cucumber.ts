import { setWorldConstructor } from "@cucumber/cucumber";
import { Page, Browser, BrowserContext } from "@playwright/test";
import dotenv from "dotenv";

/**
 * ApiWorld - Singleton World untuk menyimpan state test
 *
 * Fitur:
 * 1. Menyimpan halaman/page objects di `pages` object
 * 2. Menyimpan values yang diambil dari response/halaman di `savedPayload`
 * 3. Support untuk API testing (request, response, schema)
 * 4. Support untuk UI testing (page, browser, context)
 *
 * Cara menyimpan halaman:
 * - Di step: this.savePage('login', new LoginPage(this.page!))
 * - Ambil kembali: const loginPage = this.getPage('login') as LoginPage
 *
 * Cara menyimpan values:
 * - this.savedPayload['variableName'] = value
 * - Nanti bisa diakses di step lain dengan this.savedPayload['variableName']
 */

type DraftRequest = {
  url?: string;
  options: {
    method?: string;
    headers: Record<string, string>;
    body?: string | FormData;
  };
};

type ViolationResult = {
  status: number;
  body?: Record<string, unknown>;
};

export class ApiWorld {
  private static instance: ApiWorld;

  // ===== API Properties =====
  baseUrl: string;
  lastResponse?: Response;
  jsonBody?: Record<string, unknown>;
  request: DraftRequest;
  invalidPayloads?: unknown[];
  violationResponses: ViolationResult[];
  lastSchemaName?: string;

  // ===== UI/Playwright Properties =====
  page?: Page;
  browser?: Browser;
  context?: BrowserContext;

  /**
   * pages - Simpan halaman/page objects di sini
   * Contoh: { 'login': new LoginPage(page), 'dashboard': new DashboardPage(page) }
   */
  pages: Record<string, any> = {};

  /**
   * savedPayload - Simpan values yang diambil dari response atau halaman
   * Contoh: { 'emailFromRegister': 'user@example.com', 'tokenFromLogin': 'abc123' }
   */
  savedPayload: Record<string, unknown>;

  /**
   * testData - Test data untuk scenario (opsional)
   */
  testData: Record<string, any> = {};

  private constructor() {
    dotenv.config();

    this.baseUrl = process.env["API_URL"] || "https://example.com";
    this.request = { options: { headers: {} } };
    this.violationResponses = [];
    this.savedPayload = {};
  }

  // Singleton getter
  static getInstance() {
    if (!ApiWorld.instance) {
      ApiWorld.instance = new ApiWorld();
    }
    return ApiWorld.instance;
  }

  resetRequest() {
    this.request = { options: { headers: {} } };
    this.invalidPayloads = [];
    this.violationResponses = [];
    this.savedPayload = {};
    this.testData = {};
  }

  /**
   * Simpan halaman/page object
   * @param name - Nama unik untuk halaman
   * @param pageObject - Instance dari page object
   */
  savePage(name: string, pageObject: any) {
    this.pages[name] = pageObject;
  }

  /**
   * Ambil halaman yang sudah disimpan
   * @param name - Nama halaman
   * @returns Instance dari page object
   */
  getPage(name: string) {
    return this.pages[name];
  }
}

setWorldConstructor(() => ApiWorld.getInstance());
