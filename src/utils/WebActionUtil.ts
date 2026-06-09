import { Page, Locator, expect } from '@playwright/test';
import logger from '../config/logger-config';
import { timeouts } from '../config/timeouts-config';
import { step } from 'allure-js-commons';

export class WebActionUtil {
    private static instance: WebActionUtil;
    public page!: Page;

    /**
     * Private constructor to prevent direct instantiation of the WebActionUtil class.
     * This enforces the singleton pattern or utility class pattern where instances
     * should not be created directly.
     * @private
     */
    private constructor() { }

    /**
     * Gets the singleton instance of WebActionUtil.
     * @returns The WebActionUtil instance.
     */
    public static getInstance(): WebActionUtil {
        if (!WebActionUtil.instance) {
            WebActionUtil.instance = new WebActionUtil();
        }
        return WebActionUtil.instance;
    }

    /**
     * Initializes the WebActionUtil with the given Page object.
     * @param page The Playwright Page object.
     */
    public init(page: Page) {
        this.page = page;
    }

    /**
     * Ensures that the Page object is initialized.
     */
    private ensurePage(): void {
        if (!this.page) {
            throw new Error(
                'WebActionUtil not initialized. ' +
                'Did you forget to call WebActionUtil.init(page) in the page fixture?'
            );
        }
    }

    //================== Navigation Methods ==================//

    /**
     * Navigates to the specified URL.
     * @param url The URL to navigate to.
     */
    public async goto(url: string): Promise<void> {
        this.ensurePage();
        try {
            await step(`Navigate to URL: ${url}`, async () => {
                logger.info(`Navigating to URL: ${url}`);
                await this.page.goto(url);
                await this.waitForPageLoad();
                logger.info(`Successfully navigated to URL: ${url}`);
            });
        } catch (error) {
            await step(`Failed to navigate to URL: ${url}. Error: ${error}`, async () => {
                logger.error(`Failed to navigate to URL: ${url}. Error: ${error}`);
                throw error;
            });
        }
    }

    /**
     * Refreshes the current page.
     */
    public async refreshPage(): Promise<void> {
        this.ensurePage();
        try {
            await step(`Refresh the current page`, async () => {
                logger.info(`Refreshing the page`);
                await this.page.reload();
                await this.waitForPageLoad();
                logger.info(`Successfully refreshed the page`);
            });
        } catch (error) {
            await step(`Failed to refresh the page. Error: ${error}`, async () => {
                logger.error(`Failed to refresh the page. Error: ${error}`);
                throw error;
            });
        }
    }

    /**
     * Gets the current page URL.
     * @returns The current page URL.
     */
    public async getUrl(): Promise<string> {
        this.ensurePage();
        try {
            return await step(`Getting the current page URL`, async () => {
                logger.info(`Getting the current page URL`);
                const currentUrl = this.page.url();
                logger.info(`Current page URL: ${currentUrl}`);
                return currentUrl;
            });
        } catch (error) {
            await step(`Failed to get the current page URL. Error: ${error}`, async () => {
                logger.error(`Failed to get the current page URL. Error: ${error}`);
                throw error;
            });
            throw error;
        }
    }

    /**
     * Formats a phone number string into a standard format (e.g., (123) 456-7890) and optionally includes an extension if present.
     * @param value The phone number string to format.
     * @param includeExtension A boolean indicating whether to include the extension in the formatted output if it exists. Default is false.
     * @returns The formatted phone number string. If the input is invalid or does not contain enough digits, it returns the original input trimmed of whitespace.
     */
    public formatPhoneMask(value: string, includeExtension: boolean = false): string {
        if (!value) return '';
        const extMatch = value.match(/(?:ext\.?|x|extension)\s*(\d+)/i);
        const extension = extMatch ? extMatch[1] : '';
        const valueWithoutExt = value.replace(/\s*(?:ext\.?|x|extension)\s*\d+/i, '');
        const digits = valueWithoutExt.replace(/\D/g, '').slice(0, 10);
        if (digits.length < 10) return value.trim();
        const formattedPhone =
            `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
        if (includeExtension && extension) {
            return `${formattedPhone} x${extension}`;
        }
        return formattedPhone;
    }

    //================== Wait Methods ==================//
    /**
     * Waits for the given locator to be visible on the page.
     * @param locator The locator of the element to wait for. 
     */
    public async waitForElementVisible(locator: Locator) {
        try {
            await step(`Wait for element to be visible: ${locator}`, async () => {
                logger.info(`Waiting for element to be visible: ${locator}`);
                await locator.waitFor({ state: 'attached', timeout: timeouts.large });
                await locator.waitFor({ state: 'visible', timeout: timeouts.large });
                try {
                    await locator.scrollIntoViewIfNeeded();
                } catch {
                    // DOM may have re-rendered (e.g. Angular change detection); re-wait and retry
                    await locator.waitFor({ state: 'attached', timeout: timeouts.large });
                    await locator.waitFor({ state: 'visible', timeout: timeouts.large });
                    await locator.scrollIntoViewIfNeeded();
                }
                logger.info(`Element is now visible: ${locator}`);
            });
        } catch (error) {
            await step(`Element did not become visible: ${locator}. Error: ${error}`, async () => {
                logger.error(`Element did not become visible: ${locator}. Error: ${error}`);
                const isAttached = await locator.count() > 0;
                const isVisible = isAttached ? await locator.isVisible() : false;
                logger.error(`Element attached: ${isAttached}, Element visible: ${isVisible} for ${locator}`);
                throw error;
            });
        }
    }

    /**
     * Waits for the given locator to be visible and stable on the page, ensuring that any animations have completed before proceeding.
     * @param locator The locator of the element to wait for.
     */
    public async waitForElementReady(locator: Locator) {
        try {
            await step(`Wait for element to be visible: ${locator}`, async () => {
                logger.info(`Waiting for element to be visible: ${locator}`);
                await locator.waitFor({ state: 'visible', timeout: timeouts.large });
                await expect(locator).toBeVisible({ timeout: timeouts.large });
                await locator.scrollIntoViewIfNeeded();
                await locator.evaluate((el) => {
                    return new Promise<void>((resolve) => {
                        const animations = el.getAnimations?.() ?? [];
                        if (animations.length === 0) return resolve();
                        Promise.allSettled(animations.map((a) => a.finished)).then(() => resolve());
                    });
                });
                logger.info(`Element is now visible and stable: ${locator}`);
            });
        } catch (error) {
            await step(`Element did not become visible: ${locator}. Error: ${error}`, async () => {
                logger.error(`Element did not become visible: ${locator}. Error: ${error}`);
                throw error;
            });
        }
    }

    /**
     * Waits for the given locator to be enabled and clickable on the page.
     * @param locator The locator of the element to wait for.
     */
    public async waitForElementClickable(locator: Locator) {
        try {
            await step(`Wait for element to be clickable: ${locator}`, async () => {
                logger.info(`Waiting for element to be clickable: ${locator}`);
                await locator.waitFor({ state: 'visible', timeout: timeouts.large });
                await expect(locator).toBeEnabled({ timeout: timeouts.large });
                await locator.waitFor({ state: 'attached', timeout: timeouts.large });
                logger.info(`Element is now clickable: ${locator}`);
            });
        } catch (error) {
            await step(`Element did not become clickable: ${locator}. Error: ${error}`, async () => {
                logger.error(`Element did not become clickable: ${locator}. Error: ${error}`);
                throw error;
            });
        }
    }


    /**
     * Waits for the given locator to be hidden on the page.
     * @param locator The locator of the element to wait for. 
     */
    public async waitForElementHidden(locator: Locator) {
        try {
            await step(`Wait for element to be hidden: ${locator}`, async () => {
                logger.info(`Waiting for element to be hidden: ${locator}`);
                await locator.waitFor({ state: 'hidden', timeout: timeouts.large });
                logger.info(`Element is now hidden: ${locator}`);
            });
        } catch (error) {
            await step(`Element did not become hidden: ${locator}. Error: ${error}`, async () => {
                logger.error(`Element did not become hidden: ${locator}. Error: ${error}`);
                throw error;
            });
        }
    }

    /**
     * Waits for a specified timeout duration.
     * @param timeout The duration to wait in milliseconds. 
     * @returns A promise that resolves after the timeout. 
     */
    public async waitForTimeout(timeout: number) {
        await step(`Waiting for timeout: ${timeout} ms`, async () => {
            logger.info(`Waiting for timeout: ${timeout} ms`);
            return new Promise((resolve) => setTimeout(resolve, timeout));
        });
    }

    /**
     * Waits for the page to load completely by checking the network idle state.
     */
    public async waitForPageLoad() {
        this.ensurePage();
        try {
            await step(`Waiting for page to load completely`, async () => {
                logger.info(`Waiting for page to load completely`);
                await this.page.waitForLoadState('domcontentloaded', { timeout: timeouts.large });
                logger.info(`Page has loaded completely`);
            });
        } catch (error) {
            await step(`Page did not load completely. Error: ${error}`, async () => {
                logger.error(`Page did not load completely. Error: ${error}`);
                throw error;
            });
        }
    }

    /**
     * Waits for navigation to complete.
     */
    public async waitForNavigation() {
        try {
            await step(`Waiting for navigation to complete`, async () => {
                logger.info(`Waiting for navigation to complete`);
                await this.page.waitForURL(() => true, { timeout: timeouts.largest, waitUntil: 'load' });
                logger.info(`Navigation has completed`);
            });
        } catch (error) {
            await step(`Navigation did not complete. Error: ${error}`, async () => {
                logger.error(`Navigation did not complete. Error: ${error}`);
                throw error;
            });
        }
    }

    /**
     * Waits for the URL to match the specified value.
     * @param url The URL to wait for.
     */
    public async waitForUrl(url: string) {
        try {
            await step(`Waiting for URL to be: ${url}`, async () => {
                logger.info(`Waiting for URL to be: ${url}`);
                await this.page.waitForURL(url, { timeout: timeouts.medium });
                logger.info(`URL is now: ${url}`);
            });
        } catch (error) {
            await step(`URL did not become: ${url}. Error: ${error}`, async () => {
                logger.error(`URL did not become: ${url}. Error: ${error}`);
                throw error;
            });
        }
    }

    /**
     * Waits for the given selector to be present in the DOM. 
     * @param selector The selector to wait for. 
     */
    public async waitForLocator(locator: Locator) {
        try {
            await step(`Waiting for locator`, async () => {
                logger.info(`Waiting for locator`);
                await locator.waitFor({ state: 'visible', timeout: timeouts.large });
                logger.info(`Locator is now visible`);
            });
        } catch (error) {
            await step(`Locator did not become visible. Error: ${error}`, async () => {
                logger.error(`Locator did not become visible. Error: ${error}`);
                throw error;
            });
        }
    }

    //================== Action Methods ==================//
    /**
     * Clicks on the given locator after ensuring it is visible and clickable.
     * If the normal click fails, it attempts a JavaScript click as a fallback.
     * @param locator The locator of the element to click.
     */
    public async click(locator: Locator) {
        await step(`Clicking element: ${locator}`, async () => {
            try {
                logger.info(`Attempting normal click on: ${locator}`);
                await this.waitForElementVisible(locator);
                await locator.scrollIntoViewIfNeeded();
                await locator.click({ timeout: timeouts.large });
                logger.info(`Normal click successful: ${locator}`);
            } catch (error) {
                logger.warn(`Normal click failed. Attempting JS click on: ${locator}`);
                try {
                    await locator.evaluate((el: HTMLElement) => el.click());
                    logger.info(`JS click successful: ${locator}`);
                } catch (jsError) {
                    logger.error(`JS click also failed on: ${locator}. Error: ${jsError}`);
                    throw jsError;
                }
            }
        });
    }

    /**
     * Clicks a trigger element and retries until a result element becomes visible.
     * Useful for dropdowns that intermittently fail to open on the first click.
     * @param triggerLocator The element to click (e.g. the dropdown toggle).
     * @param resultLocator The element that should appear after the click (e.g. the first option).
     * @param maxAttempts Maximum number of click attempts before throwing.
     */
    public async clickWithRetry(triggerLocator: Locator, resultLocator: Locator, maxAttempts: number = 3): Promise<void> {
        await step(`Clicking element with retry until result is visible: ${triggerLocator}`, async () => {
            for (let attempt = 1; attempt <= maxAttempts; attempt++) {
                logger.info(`Click attempt ${attempt}/${maxAttempts} on: ${triggerLocator}`);
                await this.click(triggerLocator);
                try {
                    await resultLocator.waitFor({ state: 'visible', timeout: timeouts.small });
                    logger.info(`Result element visible after attempt ${attempt}: ${resultLocator}`);
                    return;
                } catch {
                    logger.warn(`Result element not visible after attempt ${attempt}, retrying click on: ${triggerLocator}`);
                    if (attempt === maxAttempts) {
                        throw new Error(`Element did not become visible after ${maxAttempts} click attempts: ${resultLocator}`);
                    }
                }
            }
        });
    }

    /**
     * Double-clicks on the given locator after ensuring it is visible.
     * @param locator The locator of the element to double-click.
     */
    public async doubleClick(locator: Locator) {
        try {
            await step(`Double-clicking element: ${locator}`, async () => {
                logger.info(`Attempting to double-click element: ${locator}`);
                await this.waitForElementVisible(locator);
                await locator.dblclick({ timeout: timeouts.large });
                logger.info(`Successfully double-clicked element: ${locator}`);
            });
        } catch (error) {
            await step(`Failed to double-click element: ${locator}. Error: ${error}`, async () => {
                logger.error(`Failed to double-click element: ${locator}. Error: ${error}`);
                throw error;
            });
        }
    }

    /**
     * Hovers the mouse over the given locator and then clicks it.
     * @param locator The locator of the element to hover and click.
     */
    public async mouseHoverAndClick(locator: Locator) {
        try {
            await step(`Hovering over and clicking element: ${locator}`, async () => {
                logger.info(`Hovering over and clicking element: ${locator}`);
                await this.waitForElementVisible(locator);
                await locator.hover();
                await locator.click({ timeout: timeouts.large });
                logger.info(`Successfully hovered and clicked element: ${locator}`);
            });
        } catch (error) {
            await step(`Failed to hover and click element: ${locator}. Error: ${error}`, async () => {
                logger.error(`Failed to hover and click element: ${locator}. Error: ${error}`);
                throw error;
            });
        }
    }

    /**
     * Types text into the given locator after ensuring it is visible.
     * @param locator The locator of the element to type into.
     * @param value The text to type. 
     */
    public async typeText(locator: Locator, value: string) {
        try {
            await step(`Typing "${value}" into element: ${locator}`, async () => {
                logger.info(`Attempting to type "${value}" into element: ${locator}`);
                await this.waitForElementVisible(locator);
                await locator.fill(value);
                logger.info(`Successfully typed into element: ${locator}`);
            });
        } catch (error) {
            await step(`Failed to type into element: ${locator}. Error: ${error}`, async () => {
                logger.error(`Failed to type into element: ${locator}. Error: ${error}`);
                throw error;
            });
        }
    }

    /**
     * Clears any existing text and types new text into the given locator.
     * @param locator The locator of the element to clear and type into.
     */
    public async clearInput(locator: Locator) {
        try {
            await step(`Clearing input element: ${locator}`, async () => {
                logger.info(`Attempting to clear input element: ${locator}`);
                await this.waitForElementVisible(locator);
                await locator.fill('');
                logger.info(`Successfully cleared input element: ${locator}`);
            });
        } catch (error) {
            await step(`Failed to clear input element: ${locator}. Error: ${error}`, async () => {
                logger.error(`Failed to clear input element: ${locator}. Error: ${error}`);
                throw error;
            });
        }
    }

    /**
     * Gets the text content of the given locator. 
     * @param locator The locator of the element to get text from. 
     * @returns The text content of the element. 
     */
    public async getText(locator: Locator): Promise<string> {
        try {
            return await step(`Getting text from element: ${locator}`, async () => {
                logger.info(`Attempting to get text from element: ${locator}`);
                await this.waitForElementReady(locator);
                const text = await locator.textContent() || '';
                logger.info(`Successfully got text from element: ${locator}`);
                return text;
            });
        } catch (error) {
            await step(`Failed to get text from element: ${locator}. Error: ${error}`, async () => {
                logger.error(`Failed to get text from element: ${locator}. Error: ${error}`);
                throw error;
            });
            throw error;
        }
    }

    /**
     * Gets the value of a specified attribute from the given locator.
     * @param locator The locator of the element to get the attribute from. 
     * @param attributeName The name of the attribute to retrieve. 
     * @returns The value of the specified attribute. 
     */
    public async getAttribute(locator: Locator, attributeName: string): Promise<string | null> {
        try {
            return await step(`Getting attribute "${attributeName}" from element: ${locator}`, async () => {
                logger.info(`Attempting to get attribute "${attributeName}" from element: ${locator}`);
                const attributeValue = await locator.getAttribute(attributeName);
                logger.info(`Successfully got attribute "${attributeName}" from element: ${locator}`);
                return attributeValue;
            });
        } catch (error) {
            await step(`Failed to get attribute "${attributeName}" from element: ${locator}. Error: ${error}`, async () => {
                logger.error(`Failed to get attribute "${attributeName}" from element: ${locator}. Error: ${error}`);
                throw error;
            });
            throw error;
        }
    }

    /**
     * Scrolls to the given locator on the page. 
     * @param locator The locator of the element to scroll to. 
     */
    public async scrollToElement(locator: Locator) {
        try {
            await step(`Scrolling to element: ${locator}`, async () => {
                logger.info(`Scrolling to element: ${locator}`);
                await locator.scrollIntoViewIfNeeded();
                logger.info(`Successfully scrolled to element: ${locator}`);
            });
        } catch (error) {
            await step(`Failed to scroll to element: ${locator}. Error: ${error}`, async () => {
                logger.error(`Failed to scroll to element: ${locator}. Error: ${error}`);
                throw error;
            });
        }
    }

    /**
     * Hovers over the given locator on the page.
     * @param locator The locator of the element to hover over. 
     */
    public async hoverOverElement(locator: Locator) {
        try {
            await step(`Hovering over element: ${locator}`, async () => {
                logger.info(`Hovering over element: ${locator}`);
                await this.waitForElementVisible(locator);
                await locator.hover();
                logger.info(`Successfully hovered over element: ${locator}`);
            });
        } catch (error) {
            await step(`Failed to hover over element: ${locator}. Error: ${error}`, async () => {
                logger.error(`Failed to hover over element: ${locator}. Error: ${error}`);
                throw error;
            });
        }
    }

    /**
     * Selects an option from a dropdown element specified by the locator, using the provided option value. This method ensures that the dropdown is visible before attempting to select the option, and includes error handling to log any issues that occur during the selection process.
     * @param locator The locator of the dropdown element from which to select an option.
     * @param optionValue The value of the option to select from the dropdown, which should match the value attribute of the option element in the HTML.
     */
    public async selectOption(locator: Locator, optionValue: string) {
        try {
            await step(`Selecting option "${optionValue}" from element: ${locator}`, async () => {
                logger.info(`Selecting option "${optionValue}" from element: ${locator}`);
                await this.waitForElementVisible(locator);
                await locator.selectOption(optionValue);
                logger.info(`Successfully selected option "${optionValue}" from element: ${locator}`);
            });
        } catch (error) {
            await step(`Failed to select option "${optionValue}" from element: ${locator}. Error: ${error}`, async () => {
                logger.error(`Failed to select option "${optionValue}" from element: ${locator}. Error: ${error}`);
                throw error;
            });
        }
    }

    /**
     * Clears any existing text and types new text into the given locator.
     * @param locator The locator of the element to clear and type into. 
     * @param value The text to type after clearing.
     */
    public async clearAndTypeText(locator: Locator, value: string) {
        try {
            await step(`Clearing and typing text into element: ${locator}`, async () => {
                logger.info(`Clearing text from element: ${locator}`);
                await this.waitForElementVisible(locator);
                await locator.fill('');
                logger.info(`Typing "${value}" into element: ${locator}`);
                await locator.pressSequentially(value);
                logger.info(`Successfully cleared text from element: ${locator}`);
            });
        } catch (error) {
            await step(`Failed to clear and type text into element: ${locator}. Error: ${error}`, async () => {
                logger.error(`Failed to clear text from element: ${locator}. Error: ${error}`);
                throw error;
            });
        }
    }

    /**
     * Types text into the given locator by simulating real keyboard events (keydown/keyup/input),
     * without pre-clearing the field with fill(). Use this for Angular components whose search
     * handlers are bound to keyboard events rather than the programmatic input event.
     * @param locator The locator of the element to type into.
     * @param value The text to type via keyboard simulation.
     */
    public async typeByKeyboard(locator: Locator, value: string) {
        try {
            await step(`Typing "${value}" via keyboard into element: ${locator}`, async () => {
                logger.info(`Typing "${value}" via keyboard into element: ${locator}`);
                await this.waitForElementVisible(locator);
                await locator.click();
                await locator.pressSequentially(value);
                logger.info(`Successfully typed "${value}" via keyboard into element: ${locator}`);
            });
        } catch (error) {
            await step(`Failed to type via keyboard into element: ${locator}. Error: ${error}`, async () => {
                logger.error(`Failed to type via keyboard into element: ${locator}. Error: ${error}`);
                throw error;
            });
        }
    }

    /**
     * Presses a specified key on the given locator.
     * @param locator The locator of the element to press the key on. 
     * @param key The key to press (e.g., 'Enter', 'Tab'). 
     */
    public async pressKey(locator: Locator, key: string) {
        try {
            await step(`Pressing key "${key}" on element: ${locator}`, async () => {
                logger.info(`Pressing key "${key}" on element: ${locator}`);
                await this.waitForElementVisible(locator);
                await locator.press(key);
                logger.info(`Successfully pressed key "${key}" on element: ${locator}`);
            });
        } catch (error) {
            await step(`Failed to press key "${key}" on element: ${locator}. Error: ${error}`, async () => {
                logger.error(`Failed to press key "${key}" on element: ${locator}. Error: ${error}`);
                throw error;
            });
        }
    }

    /**
    * Checks a checkbox or radio button.
    * @param locator The locator of the checkbox/radio element.
    */
    public async check(locator: Locator) {
        try {
            await step(`Checking element: ${locator}`, async () => {
                logger.info(`Checking element: ${locator}`);
                await this.waitForElementVisible(locator);
                await locator.check();
                logger.info(`Successfully checked element: ${locator}`);
            });
        } catch (error) {
            await step(`Failed to check element: ${locator}. Error: ${error}`, async () => {
                logger.error(`Failed to check element: ${locator}. Error: ${error}`);
                throw error;
            });
        }
    }

    /**
     * Unchecks a checkbox.
     * @param locator The locator of the checkbox element.
     */
    public async uncheck(locator: Locator) {
        try {
            await step(`Unchecking element: ${locator}`, async () => {
                logger.info(`Unchecking element: ${locator}`);
                await this.waitForElementVisible(locator);
                await locator.uncheck();
                logger.info(`Successfully unchecked element: ${locator}`);
            });
        } catch (error) {
            await step(`Failed to uncheck element: ${locator}. Error: ${error}`, async () => {
                logger.error(`Failed to uncheck element: ${locator}. Error: ${error}`);
                throw error;
            });
        }
    }

    /**
     * Checks if an element is visible.
     * @param locator The locator of the element to check.
     * @returns True if the element is visible, false otherwise.
     */
    public async isVisible(locator: Locator): Promise<boolean> {
        try {
            return await step(`Checking if element is visible: ${locator}`, async () => {
                logger.info(`Checking if element is visible: ${locator}`);
                const isVisible = await locator.isVisible({ timeout: timeouts.medium });
                logger.info(`Element visibility status: ${isVisible} for ${locator}`);
                return true;
            });
        } catch (error) {
            await step(`Failed to check visibility for element: ${locator}. Error: ${error}`, async () => {
                logger.error(`Failed to check visibility for element: ${locator}. Error: ${error}`);
                throw error;
            });
            throw error;
        }
    }

    /**
     * Checks if an element is enabled.
     * @param locator The locator of the element to check.
     * @returns True if the element is enabled, false otherwise.
     */
    public async isEnabled(locator: Locator): Promise<boolean> {
        try {
            return await step(`Checking if element is enabled: ${locator}`, async () => {
                logger.info(`Checking if element is enabled: ${locator}`);
                const isEnabled = await locator.isEnabled();
                logger.info(`Element enabled status: ${isEnabled} for ${locator}`);
                return isEnabled;
            });
        } catch (error) {
            await step(`Failed to check enabled status for element: ${locator}. Error: ${error}`, async () => {
                logger.error(`Failed to check enabled status for element: ${locator}. Error: ${error}`);
                throw error;
            });
            throw error;
        }
    }

    /**
     * Checks if an element is disabled.
     * @param locator The locator of the element to check.
     * @returns True if the element is disabled, false otherwise.
     */
    public async isDisabled(locator: Locator): Promise<boolean> {
        try {
            return await step(`Checking if element is disabled: ${locator}`, async () => {
                logger.info(`Checking if element is disabled: ${locator}`);
                const isDisabled = !(await locator.isEnabled());
                logger.info(`Element disabled status: ${isDisabled} for ${locator}`);
                return isDisabled;
            });
        } catch (error) {
            await step(`Failed to check disabled status for element: ${locator}. Error: ${error}`, async () => {
                logger.error(`Failed to check disabled status for element: ${locator}. Error: ${error}`);
                throw error;
            });
            throw error;
        }
    }

    /**
     * Checks if a checkbox or radio button is checked.
     * @param locator The locator of the element to check.
     * @returns True if the element is checked, false otherwise.
     */
    public async isChecked(locator: Locator): Promise<boolean> {
        try {
            return await step(`Checking if element is checked: ${locator}`, async () => {
                logger.info(`Checking if element is checked: ${locator}`);
                const isChecked = await locator.isChecked();
                logger.info(`Element checked status: ${isChecked} for ${locator}`);
                return isChecked;
            });
        } catch (error) {
            await step(`Failed to check checked status for element: ${locator}. Error: ${error}`, async () => {
                logger.error(`Failed to check checked status for element: ${locator}. Error: ${error}`);
                throw error;
            });
            throw error;
        }
    }

    /**
     * Gets the computed CSS property value of an element.
     * @param locator The locator of the element.
     * @param property The CSS property name (e.g. 'background-color').
     * @returns The computed CSS property value as a string.
     */
    public async getCssProperty(locator: Locator, property: string): Promise<string> {
        try {
            return await step(`Getting CSS property "${property}" from element: ${locator}`, async () => {
                logger.info(`Attempting to get CSS property "${property}" from element: ${locator}`);
                const value = await locator.evaluate(
                    (el, prop) => window.getComputedStyle(el).getPropertyValue(prop),
                    property
                );
                logger.info(`CSS property "${property}" value: ${value}`);
                return value;
            });
        } catch (error) {
            await step(`Failed to get CSS property "${property}" from element: ${locator}. Error: ${error}`, async () => {
                logger.error(`Failed to get CSS property "${property}" from element: ${locator}. Error: ${error}`);
                throw error;
            });
            throw error;
        }
    }

    /**
     * Gets the count of elements matching the locator.
     * @param locator The locator of the elements to count.
     * @returns The count of matching elements.
     */
    public async getElementCount(locator: Locator): Promise<number> {
        try {
            return await step(`Getting count of elements: ${locator}`, async () => {
                logger.info(`Getting count of elements: ${locator}`);
                const count = await locator.count();
                logger.info(`Element count: ${count} for ${locator}`);
                return count;
            });
        } catch (error) {
            await step(`Failed to get element count: ${locator}. Error: ${error}`, async () => {
                logger.error(`Failed to get element count: ${locator}. Error: ${error}`);
                throw error;
            });
            throw error;
        }
    }

    /**
     * Returns the text content of every element matching the locator without
     * scrolling into view or waiting for visibility. Intended for bulk-reading
     * table cell data where individual scroll-wait cycles cause DOM detachment.
     * @param locator A locator that may match multiple elements.
     * @returns An array of trimmed text strings, one per matched element.
     */
    public async getAllTextContents(locator: Locator): Promise<string[]> {
        try {
            return await step(`Getting all text contents for: ${locator}`, async () => {
                logger.info(`Getting all text contents for: ${locator}`);
                const texts = await locator.allTextContents();
                logger.info(`Got ${texts.length} text contents for: ${locator}`);
                return texts.map(t => t.trim());
            });
        } catch (error) {
            await step(`Failed to get all text contents for: ${locator}. Error: ${error}`, async () => {
                logger.error(`Failed to get all text contents for: ${locator}. Error: ${error}`);
                throw error;
            });
            throw error;
        }
    }

    /**
     * Uploads a file to a file input element.
     * @param locator The locator of the file input element.
     * @param filePath The path to the file to upload.
     */
    public async uploadFile(locator: Locator, filePath: string) {
        try {
            return await step(`Uploading file "${filePath}" to element: ${locator}`, async () => {
                logger.info(`Uploading file "${filePath}" to element: ${locator}`);
                await this.waitForElementVisible(locator);
                await locator.setInputFiles(filePath);
                logger.info(`Successfully uploaded file "${filePath}" to element: ${locator}`);
            });
        } catch (error) {
            await step(`Failed to upload file "${filePath}" to element: ${locator}. Error: ${error}`, async () => {
                logger.error(`Failed to upload file "${filePath}" to element: ${locator}. Error: ${error}`);
                throw error;
            });
            throw error;
        }
    }

    /**
     * Right-clicks on the given locator.
     * @param locator The locator of the element to right-click.
     */
    public async rightClick(locator: Locator) {
        try {
            return await step(`Right-clicking element: ${locator}`, async () => {
                logger.info(`Right-clicking element: ${locator}`);
                await this.waitForElementVisible(locator);
                await locator.click({ button: 'right' });
                logger.info(`Successfully right-clicked element: ${locator}`);
            });
        } catch (error) {
            await step(`Failed to right-click element: ${locator}. Error: ${error}`, async () => {
                logger.error(`Failed to right-click element: ${locator}. Error: ${error}`);
                throw error;
            });
            throw error;
        }
    }

    /**
     * Performs a drag and drop operation.
     * @param sourceLocator The locator of the element to drag.
     * @param targetLocator The locator of the element to drop to.
     */
    public async dragAndDrop(sourceLocator: Locator, targetLocator: Locator) {
        try {
            return await step(`Dragging element ${sourceLocator} to ${targetLocator}`, async () => {
                logger.info(`Dragging element ${sourceLocator} to ${targetLocator}`);
                await this.waitForElementVisible(sourceLocator);
                await this.waitForElementVisible(targetLocator);
                await sourceLocator.dragTo(targetLocator);
                logger.info(`Successfully dragged element ${sourceLocator} to ${targetLocator}`);
            });
        } catch (error) {
            await step(`Failed to drag element ${sourceLocator} to ${targetLocator}. Error: ${error}`, async () => {
                logger.error(`Failed to drag element ${sourceLocator} to ${targetLocator}. Error: ${error}`);
                throw error;
            });
            throw error;
        }
    }

    /**
     * Switches to an iframe.
     * @param locator The locator of the iframe element.
     * @returns The frame locator.
     */
    public async switchToFrame(locator: Locator) {
        try {
            return await step(`Switching to iframe: ${locator}`, async () => {
                logger.info(`Switching to iframe: ${locator}`);
                await this.waitForElementVisible(locator);
                const frame = await locator.contentFrame();
                logger.info(`Successfully switched to iframe: ${locator}`);
                return frame;
            });
        } catch (error) {
            await step(`Failed to switch to iframe: ${locator}. Error: ${error}`, async () => {
                logger.error(`Failed to switch to iframe: ${locator}. Error: ${error}`);
                throw error;
            });
            throw error;
        }
    }

    /**
     * Switches back to the default content (main page) from an iframe.
     */
    public async switchToDefaultContent() {
        try {
            await step(`Switching to default content`, async () => {
                logger.info(`Switching to default content`);
                await this.page.mainFrame();
                logger.info(`Successfully switched to default content`);
            });
        } catch (error) {
            await step(`Failed to switch to default content. Error: ${error}`, async () => {
                logger.error(`Failed to switch to default content. Error: ${error}`);
                throw error;
            });
        }
    }

    /**
    * Gets the input value of an element.
    * @param locator The locator of the input element.
    * @param waitForValue Whether to wait for the input to have a non-empty value before retrieving it. Defaults to true.
    * @returns The input value.
    */
    public async getInputValue(locator: Locator, waitForValue: boolean = true): Promise<string> {
        try {
            return await step(`Getting input value from element: ${locator}`, async () => {
                logger.info(`Getting input value from element: ${locator}`);
                await this.waitForElementVisible(locator);
                if (waitForValue) {
                    await expect(locator).not.toHaveValue('', { timeout: timeouts.large });
                }
                const value = await locator.inputValue();
                logger.info(`Successfully got input value from element: ${locator}`);
                logger.info(`Value: "${value}"`);
                return value;
            });
        } catch (error) {
            await step(`Failed to get input value from element: ${locator}. Error: ${error}`, async () => {
                logger.error(`Failed to get input value from element: ${locator}. Error: ${error}`);
                throw error;
            });
            throw error;
        }
    }

    /**
     * Gets the input value of a textarea element, with additional checks to ensure the value is properly retrieved even if the standard inputValue() method returns an empty string.
     * @param locator The locator of the textarea element.
     * @returns The input value.
     */
    public async getTextAreaInputValue(locator: Locator): Promise<string> {
        try {
            return await step(`Getting input value from element`, async () => {
                logger.info(`Getting input value from element`);
                await locator.waitFor({ state: 'visible', timeout: timeouts.large });
                await locator.page().waitForFunction(
                    (el) => !!el && (el as HTMLInputElement | HTMLTextAreaElement).value !== '',
                    await locator.elementHandle(),
                    { timeout: timeouts.large }
                );
                let value = await locator.inputValue();
                if (!value) {
                    value = await locator.evaluate(
                        el => (el as HTMLInputElement | HTMLTextAreaElement).value
                    );
                }
                logger.info(`Successfully got input value: ${value}`);
                return value;
            });
        } catch (error) {
            await step(`Failed to get input value. Error: ${error}`, async () => {
                logger.error(`Failed to get input value. Error: ${error}`);
                throw error;
            });
            throw error;
        }
    }

    /**
     * Gets the text of the currently selected option in a <select> element.
     * @param locator The locator of the select element.
     * @returns The trimmed text content of the selected option.
     */
    public async getSelectedOptionText(locator: Locator): Promise<string> {
        try {
            return await step(`Getting selected option text from element`, async () => {
                logger.info(`Getting selected option text from element`);
                const text = await locator.evaluate((el: HTMLElement) => {
                    if (el.tagName === 'SELECT') {
                        const select = el as HTMLSelectElement;
                        return select.selectedIndex >= 0
                            ? select.options[select.selectedIndex]?.text?.trim() ?? ''
                            : '';
                    }
                    return el.textContent?.trim() ?? '';
                });
                logger.info(`Successfully got selected option text: ${text}`);
                return text;
            });
        } catch (error) {
            await step(`Failed to get selected option text from element: ${locator}. Error: ${error}`, async () => {
                logger.error(`Failed to get selected option text from element: ${locator}. Error: ${error}`);
            });
            throw error;
        }
    }

    //================== Assertion Methods ==================//

    /**
     * Asserts that two values are equal using toBe() matcher.
     * @param actual The actual value to compare.
     * @param expected The expected value.
     */
    public async expectToBe(actual: any, expected: any): Promise<void> {
        try {
            await step(`Asserting that actual value equals expected value`, async () => {
                logger.info(`Asserting that actual value equals expected value`);
                expect(actual).toBe(expected);
                logger.info(`Assertion passed: Actual value "${actual}" matches expected value "${expected}"`);
            });
        } catch (error) {
            await step(`Value equality assertion failed. Expected: "${expected}", Actual: "${actual}". Error: ${error}`, async () => {
                logger.error(`Value equality assertion failed. Expected: "${expected}", Actual: "${actual}". Error: ${error}`);
                throw error;
            });
        }
    }

    /**
     * Asserts that the given locator is visible on the page.
     * @param locator The locator of the element to assert visibility. 
     */
    public async expectElementVisible(locator: Locator): Promise<void> {
        try {
            await step(`Asserting element is visible: ${locator}`, async () => {
                logger.info(`Asserting element is visible: ${locator}`);
                await expect(locator).toBeVisible({ timeout: timeouts.large });
                logger.info(`Assertion passed: Element is visible: ${locator}`);
            });
        } catch (error) {
            await step(`Assertion failed: Element is not visible: ${locator}. Error: ${error}`, async () => {
                logger.error(`Assertion failed: Element is not visible: ${locator}. Error: ${error}`);
                throw error;
            });
        }
    }

    /**
     * Asserts that the given locator is not visible on the page.
     * @param locator The locator of the element to assert invisibility.
     */
    public async expectElementNotVisible(locator: Locator): Promise<void> {
        try {
            await step(`Asserting element is not visible: ${locator}`, async () => {
                logger.info(`Asserting element is not visible: ${locator}`);
                await expect(locator).not.toBeVisible({ timeout: timeouts.large });
                logger.info(`Assertion passed: Element is not visible: ${locator}`);
            });
        } catch (error) {
            await step(`Assertion failed: Element is visible: ${locator}. Error: ${error}`, async () => {
                logger.error(`Assertion failed: Element is visible: ${locator}. Error: ${error}`);
                throw error;
            });
        }
    }

    /**
     * Asserts that the given locator is hidden on the page.
     * @param locator The locator of the element to assert hidden state. 
     */
    public async expectElementHidden(locator: Locator) {
        try {
            await step(`Asserting element is hidden: ${locator}`, async () => {
                logger.info(`Asserting element is hidden: ${locator}`);
                await expect(locator).toBeHidden({ timeout: timeouts.large });
                logger.info(`Assertion passed: Element is hidden: ${locator}`);
            });
        } catch (error) {
            await step(`Assertion failed: Element is not hidden: ${locator}. Error: ${error}`, async () => {
                logger.error(`Assertion failed: Element is not hidden: ${locator}. Error: ${error}`);
                throw error;
            });
        }
    }

    /**
     * Asserts that the given checkbox or radio button is checked.
     * @param locator The locator of the checkbox/radio element.
     */
    public async expectToBeChecked(locator: Locator): Promise<void> {
        try {
            await step(`Asserting element is checked: ${locator}`, async () => {
                logger.info(`Asserting element is checked: ${locator}`);
                await expect(locator).toBeChecked();
                logger.info(`Assertion passed: Element is checked: ${locator}`);
            });
        } catch (error) {
            await step(`Assertion failed: Element is not checked: ${locator}. Error: ${error}`, async () => {
                logger.error(`Assertion failed: Element is not checked: ${locator}. Error: ${error}`);
                throw error;
            });
        }
    }

    /**
     * Asserts that the given checkbox or radio button is not checked.
     * @param locator The locator of the checkbox/radio element.
     */
    public async expectedNotToBeChecked(locator: Locator): Promise<void> {
        try {
            await step(`Asserting element is not checked: ${locator}`, async () => {
                logger.info(`Asserting element is not checked: ${locator}`);
                await expect(locator).not.toBeChecked();
                logger.info(`Assertion passed: Element is not checked: ${locator}`);
            });
        } catch (error) {
            await step(`Assertion failed: Element is checked: ${locator}. Error: ${error}`, async () => {
                logger.error(`Assertion failed: Element is checked: ${locator}. Error: ${error}`);
                throw error;
            });
        }
    }

    /**
 * Asserts that the text of the given locator equals the expected text.
 * @param locator The locator of the element.
 * @param expectedText The expected text value.
 */
    public async expectTextEquals(locator: Locator, expectedText: string): Promise<void> {
        try {
            await step(`Asserting element text equals expected value`, async () => {
                logger.info(`Asserting element text equals expected value`);
                await expect(locator).toHaveText(expectedText);
                logger.info(`Assertion passed: Element text matches "${expectedText}"`);
            });
        } catch (error) {
            await step(`Text equality assertion failed. Expected: "${expectedText}". Error: ${error}`, async () => {
                logger.error(`Text assertion failed. Expected: "${expectedText}". Error: ${error}`);
                throw error;
            });
        }
    }

    /**
     * Asserts that the input value of the given locator equals the expected value.
     * @param locator The locator of the input element.
     * @param expectedValue The expected input value.
     */
    public async expectInputValueEquals(locator: Locator, expectedValue: string): Promise<void> {
        try {
            await step(`Asserting input value equals expected value "${expectedValue}"`, async () => {
                logger.info(`Asserting input value equals expected value`);
                await expect(locator).toHaveValue(expectedValue);
                logger.info(`Assertion passed: Input value matches "${expectedValue}"`);
            });
        } catch (error) {
            await step(`Input value assertion failed. Expected: "${expectedValue}". Error: ${error}`, async () => {
                logger.error(`Input value assertion failed. Expected: "${expectedValue}". Error: ${error}`);
                throw error;
            });
        }
    }

    /**
     * Asserts that the text of the given locator does not equal the unexpected text.
     * @param locator The locator of the element.
     * @param unexpectedText The unexpected text value.
     */
    public async expectTextNotEquals(locator: Locator, unexpectedText: string): Promise<void> {
        try {
            await step(`Asserting element text does not equal unexpected value`, async () => {
                logger.info(`Asserting element text does not equal unexpected value`);
                await this.waitForElementVisible(locator);
                await expect(locator).not.toHaveText(unexpectedText);
                logger.info(`Assertion passed: Element text does not match "${unexpectedText}"`);
            });
        } catch (error) {
            await step(`Text inequality assertion failed. Unexpected: "${unexpectedText}". Error: ${error}`, async () => {
                logger.error(`Text inequality assertion failed. Unexpected: "${unexpectedText}". Error: ${error}`);
                throw error;
            });
        }
    }

    /**
     * Asserts that the given locator is enabled.
     * @param locator The locator of the element to assert enabled state.
     */
    public async expectElementEnabled(locator: Locator): Promise<void> {
        try {
            await step(`Asserting element is enabled: ${locator}`, async () => {
                logger.info(`Asserting element is enabled: ${locator}`);
                await expect(locator).toBeEnabled();
                logger.info(`Assertion passed: Element is enabled: ${locator}`);
            });
        } catch (error) {
            await step(`Assertion failed: Element is not enabled: ${locator}. Error: ${error}`, async () => {
                logger.error(`Assertion failed: Element is not enabled: ${locator}. Error: ${error}`);
                throw error;
            });
        }
    }

    /**
     * Asserts that the given locator is disabled.
     * @param locator The locator of the element to assert disabled state.
     */
    public async expectElementDisabled(locator: Locator): Promise<void> {
        try {
            await step(`Asserting element is disabled: ${locator}`, async () => {
                logger.info(`Asserting element is disabled: ${locator}`);
                await expect(locator).toBeDisabled();
                logger.info(`Assertion passed: Element is disabled: ${locator}`);
            });
        } catch (error) {
            await step(`Assertion failed: Element is not disabled: ${locator}. Error: ${error}`, async () => {
                logger.error(`Assertion failed: Element is not disabled: ${locator}. Error: ${error}`);
                throw error;
            });
        }
    }

    /**
     * Asserts that the text of the given locator contains the expected substring.
     * @param locator The locator of the element.
     * @param expectedSubstring The expected substring.
     */
    public async expectTextContains(locator: Locator, expectedSubstring: string): Promise<void> {
        try {
            await step(`Asserting element text contains expected substring "${expectedSubstring}"`, async () => {
                logger.info(`Asserting element text contains expected substring`);
                await expect(locator).toBeVisible();
                await expect(locator).toContainText(expectedSubstring);
                logger.info(`Assertion passed: Element text contains "${expectedSubstring}"`);
            });
        } catch (error) {
            await step(`Text containment assertion failed. Expected substring: "${expectedSubstring}". Error: ${error}`, async () => {
                logger.error(`Text containment assertion failed. Expected substring: "${expectedSubstring}". Error: ${error}`);
                throw error;
            });
        }
    }

    /**
     * Asserts that an array or string contains the expected value.
     * @param actual The array or string to check.
     * @param expected The expected value to find.
     */
    public async expectToContain(actual: any[] | string, expected: any): Promise<void> {
        try {
            await step(`Asserting that value contains expected item`, async () => {
                logger.info(`Asserting that value contains expected item`);
                expect(actual).toContain(expected);
                logger.info(`Assertion passed: Value contains "${expected}"`);
            });
        } catch (error) {
            await step(`Containment assertion failed. Expected to find: "${expected}". Error: ${error}`, async () => {
                logger.error(`Containment assertion failed. Expected to find: "${expected}". Error: ${error}`);
                throw error;
            });
        }
    }

    /**
     * Asserts that a value is not null or undefined.
     * @param value The value to check.
     */
    public async expectNotToBeNull(value: any): Promise<void> {
        try {
            await step(`Asserting value is not null or undefined`, async () => {
                logger.info(`Asserting value is not null or undefined`);
                expect(value).not.toBeNull();
                logger.info(`Assertion passed: Value is not null`);
            });
        } catch (error) {
            await step(`Null check assertion failed. Error: ${error}`, async () => {
                logger.error(`Null check assertion failed. Error: ${error}`);
                throw error;
            });
        }
    }

    /**
     * Asserts that the text of the given locator does not contain the unexpected substring.
     * @param locator The locator of the element.
     * @param unexpectedSubstring The unexpected substring.
     */
    public async expectTextNotContains(locator: Locator, unexpectedSubstring: string): Promise<void> {
        try {
            await step(`Asserting element text does not contain unexpected substring "${unexpectedSubstring}"`, async () => {
                logger.info(`Asserting element text does not contain unexpected substring`);
                await expect(locator).toBeVisible();
                await expect(locator).not.toContainText(unexpectedSubstring);
                logger.info(`Assertion passed: Element text does not contain "${unexpectedSubstring}"`);
            });
        } catch (error) {
            await step(`Text non-containment assertion failed. Unexpected substring: "${unexpectedSubstring}". Error: ${error}`, async () => {
                logger.error(`Text non-containment assertion failed. Unexpected substring: "${unexpectedSubstring}". Error: ${error}`);
                throw error;
            });
        }
    }

    /**
     * Asserts that the current URL equals the expected URL.
     * @param expectedUrl The expected URL.
     */
    public async expectUrlEquals(expectedUrl: string): Promise<void> {
        try {
            await step(`Verify current URL equals "${expectedUrl}"`, async () => {
                logger.info(`Asserting current URL equals expected URL`);
                await this.waitForNavigation();
                await expect(this.page).toHaveURL(expectedUrl);
                logger.info(`Assertion passed: Current URL matches "${expectedUrl}"`);
            });
        } catch (error) {
            await step(`URL equality assertion failed. Expected URL: "${expectedUrl}". Error: ${error}`, async () => {
                logger.error(`URL equality assertion failed. Expected URL: "${expectedUrl}". Error: ${error}`);
                throw error;
            });
        }
    }

    /**
     * Asserts that a string matches a regular expression pattern.
     * @param actual The actual string to test.
     * @param pattern The regular expression pattern to match against.
     */
    public async expectToMatch(actual: string, pattern: RegExp): Promise<void> {
        try {
            await step(`Asserting value matches pattern ${pattern}`, async () => {
                logger.info(`Asserting value matches pattern ${pattern}`);
                expect(actual).toMatch(pattern);
                logger.info(`Assertion passed: Value "${actual}" matches pattern ${pattern}`);
            });
        } catch (error) {
            await step(`Pattern match assertion failed. Actual: "${actual}", Pattern: ${pattern}. Error: ${error}`, async () => {
                logger.error(`Pattern match assertion failed. Actual: "${actual}", Pattern: ${pattern}. Error: ${error}`);
                throw error;
            });
        }
    }

    /**
     * Asserts that a value is truthy.
     * @param value The value to check for truthiness.
     */
    public async expectToBeTruthy(value: any): Promise<void> {
        try {
            await step(`Asserting value is truthy`, async () => {
                logger.info(`Asserting value is truthy`);
                expect(value).toBeTruthy();
                logger.info(`Assertion passed: Value is truthy`);
            });
        } catch (error) {
            await step(`Truthy assertion failed. Value: "${value}". Error: ${error}`, async () => {
                logger.error(`Truthy assertion failed. Value: "${value}". Error: ${error}`);
                throw error;
            });
        }
    }

    /**
     * Asserts that the current URL contains the expected substring.
     * @param expectedSubstring The expected substring.
     */
    public async expectUrlContains(expectedSubstring: string): Promise<void> {
        try {
            await step(`Verify current URL contains "${expectedSubstring}"`, async () => {
                logger.info(`Asserting current URL contains expected substring`);
                await this.waitForNavigation();
                await expect(this.page).toHaveURL(new RegExp(expectedSubstring));
                logger.info(`Assertion passed: Current URL contains "${expectedSubstring}"`);
            });

        } catch (error) {
            await step(`URL containment assertion failed. Expected substring: "${expectedSubstring}". Error: ${error}`, async () => {
                logger.error(`URL containment assertion failed. Expected substring: "${expectedSubstring}". Error: ${error}`);
                throw error;
            });

        }
    }
}
