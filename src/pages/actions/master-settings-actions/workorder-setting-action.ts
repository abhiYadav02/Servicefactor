import { Page } from "@playwright/test";
import { WebActionUtil } from "../../../utils/WebActionUtil";
import { WorkOrderSettingsLocator } from "../../locators/master-settings-locator/workorder-settings-locator";
import { CommonPageLocator } from "../../locators/common-page-locator";

/**
 * Actions for the Work Order Settings page, including navigation to the Problem Codes page and retrieval of problem code details.
 */
export class WorkOrderSettingsPageAction {
    private actions: WebActionUtil;
    private locators: WorkOrderSettingsLocator;
    private commonPageLocator: CommonPageLocator;

    /**
     * Initializes the WorkOrderSettingsPageAction with the provided Playwright Page object, setting up the necessary locators and utilities for interacting with the Work Order Settings page.
     * @param page The Playwright Page object used for interacting with the web page.
     */
    constructor(page: Page) {
        this.actions = WebActionUtil.getInstance();
        this.locators = new WorkOrderSettingsLocator(page);
        this.commonPageLocator = new CommonPageLocator(page);
    }

    /**
     * Waits for the Problem Codes page to load by checking the presence of the page title and verifying the URL contains 'master/workorder/problemcode'.
     */
    public async waitForProblemCodesPage(): Promise<void> {
        await this.actions.waitForElementVisible(this.commonPageLocator.h1titleLocator('Problem Code'));
        await this.actions.expectUrlContains('master/workorder/problemcode');
    }

    /**
     * Navigates to the Problem Codes page by clicking on the Master menu and selecting Problem Code.
     */
    public async navigateToWorkOrderProblemCodes(): Promise<void> {
        await this.actions.waitForElementReady(this.commonPageLocator.masterMenu('Problem Code'));
        await this.actions.click(this.commonPageLocator.masterMenu('Problem Code'));
        await this.waitForProblemCodesPage();
    }

    /**
     * Clicks on the Edit button for an active problem code based on the provided index.
     * @param index The index of the active problem code to edit (0-based index).
     */
    public async clickOnActiveEditButton(index: number): Promise<void> {
        await this.actions.waitForElementReady(this.locators.activeEditButton.nth(index));
        await this.actions.click(this.locators.activeEditButton.nth(index));
        await this.actions.waitForPageLoad();
    }

    /**
     * Retrieves all details of the problem code from the Work Order Settings page, including problem code name, selected skills, dispatch priority, duration, and class.
     * @returns An object containing the problem code details: problemCode, skills, dispatchPriority, duration, and class.
     */
    public async getAllDetailsOfProblemCode(): Promise<{
        problemCode: string;
        skills: string;
        dispatchPriority: string;
        duration: string;
        class: string;
        problemReported: string;
    }> {
        return {
            problemCode: await this.actions.getInputValue(this.locators.problemCodeNameInput),
            skills: await this.actions.getSelectedOptionText(this.locators.skillsDropdownSelected),
            dispatchPriority: await this.actions.getSelectedOptionText(this.locators.dispatchPriorityDropdownSelected),
            duration: await this.actions.getInputValue(this.locators.durationInput),
            class: await this.actions.getSelectedOptionText(this.locators.classDropdownSelected),
            problemReported: await this.actions.getTextAreaInputValue(this.locators.descriptionInput)
        }
    }
}
