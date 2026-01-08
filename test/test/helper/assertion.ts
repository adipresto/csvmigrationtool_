import { expect } from '@playwright/test';

export const assertions = {
  assertEquals: (actual: any, expected: any) => {
    expect(actual).toBe(expected);
  },
  assertIsTrue: (value: boolean) => {
    expect(value).toBe(true);
  },
  assertIsFalse: (value: boolean) => {
    expect(value).toBe(false);
  },
  assertContains: (actual: string, expected: string) => {
    expect(actual).toContain(expected);
  },
};
