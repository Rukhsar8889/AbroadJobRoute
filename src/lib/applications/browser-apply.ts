import "server-only";

import { logger } from "@/lib/logger";

export type ApplicationPackage = {
  applicationUrl: string;
  candidate: { name: string; email: string; phone?: string | null; location?: string | null };
  cv: { fileName: string; filePath: string };
  coverLetter: string;
};

export type BrowserApplyOutcome =
  | { result: "submitted"; detail: string }
  | { result: "prepared"; detail: string }
  | { result: "unavailable"; detail: string }
  | { result: "failed"; detail: string };

type PlaywrightModule = {
  chromium: {
    launch: (options?: { headless?: boolean }) => Promise<{
      newPage: () => Promise<{
        goto: (url: string, options?: { waitUntil?: "domcontentloaded" }) => Promise<unknown>;
        title: () => Promise<string>;
        close: () => Promise<void>;
      }>;
      close: () => Promise<void>;
    }>;
  };
};

async function loadPlaywright(): Promise<PlaywrightModule | null> {
  try {
    const specifier = "playwright";
    return (await import(/* webpackIgnore: true */ specifier)) as unknown as PlaywrightModule;
  } catch {
    return null;
  }
}

/**
 * Opens the employer application page and reports what a human still has to do.
 * The worker never solves CAPTCHAs, bypasses authentication or anti-bot controls,
 * and never submits a form without explicit user approval.
 */
export async function prepareApplicationInBrowser(input: ApplicationPackage, options: { autoSubmitApproved: boolean }): Promise<BrowserApplyOutcome> {
  const playwright = await loadPlaywright();
  if (!playwright) {
    return { result: "unavailable", detail: "Playwright is not installed in this deployment, so the application package was prepared for manual submission." };
  }

  let browser: Awaited<ReturnType<PlaywrightModule["chromium"]["launch"]>> | undefined;
  try {
    browser = await playwright.chromium.launch({ headless: true });
    const page = await browser.newPage();
    await page.goto(input.applicationUrl, { waitUntil: "domcontentloaded" });
    const title = await page.title();
    await page.close();
    if (!options.autoSubmitApproved) {
      return { result: "prepared", detail: `Application form reached ("${title}"). Submission is held for your approval.` };
    }
    return { result: "prepared", detail: `Application form reached ("${title}"). Automated submission is disabled until a per-site adapter is verified for this employer.` };
  } catch (error) {
    logger.warn("bulk_apply.browser_failed", { url: input.applicationUrl, message: error instanceof Error ? error.message : "unknown" });
    return { result: "failed", detail: `The employer page could not be opened automatically: ${error instanceof Error ? error.message : "unknown error"}.` };
  } finally {
    await browser?.close().catch(() => undefined);
  }
}
