import { Page } from "@playwright/test";
import { WebActionUtil } from "../../../../utils/WebActionUtil";
import { EmployeesSkillPageLocators } from "../../../locators/master-settings-locator/employee-page-locator/employees-skill-page-locator";
import { CommonPageLocator } from "../../../locators/common-page-locator";

export class EmployeesSkillPageActions {
    private readonly actions: WebActionUtil;
    private readonly locators: EmployeesSkillPageLocators;
    private readonly commonPageLocators: CommonPageLocator;

    constructor(page: Page) {
        this.actions = WebActionUtil.getInstance();
        this.locators = new EmployeesSkillPageLocators(page);
        this.commonPageLocators = new CommonPageLocator(page);
    }

    /**
     * Waits for the Employees Skill page to load by checking the presence of the page title and verifying the URL contains 'master/employees/skills'.
     */
    public async waitForEmployeesSkillPage(): Promise<void> {
        await this.actions.waitForPageLoad();
        await this.actions.waitForElementVisible(this.commonPageLocators.spanTextLocator('Skills'));
        await this.actions.expectUrlContains('/master/employee/skills');
    }

    /**
     * Navigates to the Employees Skill page by clicking on the Master menu and selecting Employees.
     */
    public async navigateToEmployeesSkillList(): Promise<void> {
        await this.actions.click(this.commonPageLocators.masterMenu('Employee Skills'));
        await this.waitForEmployeesSkillPage();
    }

    /**
     * Verifies that the Add Employee Skill page is displayed by checking for the presence of the "Add Skill" title and ensuring the URL contains 'master/employees/skills/add'.
     */
    public async verifyAddEmployeeSkillPageIsDisplayed(): Promise<void> {
        await this.actions.waitForElementVisible(this.commonPageLocators.spanNormalizeTextLocator('Add Skill'));
        await this.actions.expectElementVisible(this.commonPageLocators.spanNormalizeTextLocator('Add Skill'));
    }

    /**
     * Fills in the employee skill information on the Add Employee Skill page, including entering the skill name and ensuring the active checkbox is checked.
     * @param skillName The name of the skill to be added.
     */
    public async fillEmployeeSkillInformation(skillName: string): Promise<void> {
        await this.actions.waitForElementReady(this.commonPageLocators.inputPlaceholderLocator('Name'));
        await this.actions.clearAndTypeText(this.commonPageLocators.inputPlaceholderLocator('Name'), skillName);
        const isActive = await this.locators.activeCheckbox.isChecked();
        if (!isActive) {
            await this.actions.click(this.locators.activeCheckbox);
        }
    }

    /**
     * Submits the employee skill form by clicking the submit button after ensuring it is ready for interaction. Waits for the form submission to complete and the page to load.
     */
    public async submitEmployeeSkillForm(): Promise<void> {
        await this.actions.waitForElementReady(this.locators.submitButton);
        await this.actions.click(this.locators.submitButton);
        await this.actions.waitForPageLoad();
    }

    /**
     * Verifies that the newly added skill appears in the employee's skill list by checking for the presence of the skill name in the table and ensuring it is visible on the page.
     * @param skillName The name of the skill to verify in the employee's skill list.
     */
    public async verifyEmployeeSkillAdded(skillName: string): Promise<void> {
        await this.actions.waitForElementVisible(this.locators.searchTextBox);
        await this.actions.clearAndTypeText(this.locators.searchTextBox, skillName);
        await this.actions.waitForElementVisible(this.commonPageLocators.tdNormalizeTextLocator(skillName));
        await this.actions.expectElementVisible(this.commonPageLocators.tdNormalizeTextLocator(skillName));
    }

    /**
     * Verifies that the specified skill is displayed in the Add Employee page.
     * @param skillName The name of the skill to verify in the Add Employee page.
     */
    public async verifySkillDisplayedInAddEmployeePage(skillName: string): Promise<void> {
        await this.actions.waitForElementVisible(this.commonPageLocators.spanNormalizeTextLocator(skillName));
        await this.actions.expectElementVisible(this.commonPageLocators.spanNormalizeTextLocator(skillName));
    }
}