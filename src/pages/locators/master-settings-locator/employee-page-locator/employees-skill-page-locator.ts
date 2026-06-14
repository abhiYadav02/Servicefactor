import { Page } from "@playwright/test";
import { Locator } from "playwright";
import { locatorUtils } from "../../../../utils/LocatorUtils";

/**
 * Locators for the Employees Skill page within the Employee section of Master Settings.
 */
export class EmployeesSkillPageLocators {
    public readonly activeCheckbox: Locator;
    public readonly submitButton: Locator;
    public readonly searchTextBox: Locator;

    /**
     * Initializes locators for the Employees Skill page.
     * @param page The Playwright Page object.
     */
    constructor(page: Page) {
        this.activeCheckbox = locatorUtils.getLocator(page, '//input[@formcontrolname="active" and @type="checkbox"]');
        this.submitButton = locatorUtils.getLocator(page, '//button[@type="submit"]');
        this.searchTextBox = locatorUtils.getLocator(page, '//input[contains(@class,"search-text-box")]');
    }
}