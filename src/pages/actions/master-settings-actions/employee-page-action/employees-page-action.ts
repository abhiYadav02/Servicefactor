import { Page } from "@playwright/test";
import { WebActionUtil } from "../../../../utils/WebActionUtil";
import { CommonPageAction } from "../../common-page-action";
import { CommonPageLocator } from "../../../locators/common-page-locator";
import { EmployeePageLocators } from "../../../locators/master-settings-locator/employee-page-locator/employees-page-locators";
import { TEXT_CONFIG } from "../../../../config/text-config";
import { timeouts } from "../../../../config/timeouts-config";

export class EmployeesPageActions {
    private readonly actions: WebActionUtil;
    private readonly locators: EmployeePageLocators;
    private readonly commonPageAction: CommonPageAction;
    private readonly commonPageLocators: CommonPageLocator;

    /**
     * Constructor for Employees page
     * @param page The Playwright Page object
     */
    constructor(page: Page) {
        this.actions = WebActionUtil.getInstance();
        this.locators = new EmployeePageLocators(page);
        this.commonPageAction = new CommonPageAction(page);
        this.commonPageLocators = new CommonPageLocator(page);
    }

    /**
     * Waits for the Employees List page to load by checking the presence of the page title and verifying the URL contains 'master/employees'.
     */
    public async waitForEmployeesListPage(): Promise<void> {
        await this.actions.waitForPageLoad();
        await this.actions.waitForElementVisible(this.commonPageLocators.spanTextLocator('Employees'));
        await this.actions.expectUrlContains('master/employee/emp-list');
    }

    /**
     * Navigates to the Employees List page by clicking on the Master menu and selecting Employees.
     */
    public async navigateToEmployeesList(): Promise<void> {
        await this.actions.click(this.commonPageLocators.masterMenu('Employee List'));
        await this.waitForEmployeesListPage();
    }

    /**
     * Clicks on the Add Employee button to navigate to the Add Employee page, waiting for the page to load after the click action.
     */
    public async clickOnAddEmployeeButton(): Promise<void> {
        await this.actions.waitForElementReady(this.commonPageLocators.buttonContainsTextLocator('Add'));
        await this.actions.click(this.commonPageLocators.buttonContainsTextLocator('Add'));
        await this.actions.waitForPageLoad();
    }

    /**
     * Verifies that the Create Employee page is displayed by checking for the presence of the page title and confirming that the URL contains 'master/employee/create'.
     */
    public async verifyCreateEmployeePageIsDisplayed(): Promise<void> {
        await this.actions.waitForElementVisible(this.locators.createEmployeeTitleLocator);
        await this.actions.expectUrlContains('master/employee/create');
    }

    /**
     * Navigates to a specific tab on the Employees page by clicking on the tab with the given name, waiting for the tab to be ready before clicking and ensuring the page loads after the click action.
     * @param tabName The name of the tab to navigate to (e.g., "Details", "Skills", etc.)
     */
    public async navigateToEmployeeTab(tabName: string): Promise<void> {
        await this.actions.waitForElementReady(this.commonPageLocators.spanNormalizeTextLocator(tabName));
        await this.actions.click(this.commonPageLocators.spanNormalizeTextLocator(tabName));
    }

    /**
     * Fills in the employee information form with the provided data. The method iterates through the key-value pairs in the employeeData object, identifies the corresponding form fields based on the keys, and performs the appropriate actions to fill in the data (e.g., typing text, selecting options, clicking checkboxes). It also includes specific handling for certain fields like 'GPS Marker Color' and 'Inventory Location' to ensure they are filled correctly.
     * @param employeeData An object containing key-value pairs of employee information, where the key is the field name and the value is the data to be entered into that field.
     */
    public async fillEmployeeInformation(employeeData: { [key: string]: string }): Promise<void> {
        for (const [field, value] of Object.entries(employeeData)) {
            if (field === 'Address' || field === 'Review Link') {
                await this.actions.waitForElementReady(this.locators.textareaLocator(field));
                await this.actions.clearAndTypeText(this.locators.textareaLocator(field), value);
            } else if (
                field === 'Name' || field === 'Hire Date' || field === 'Release Date' || field === 'Phone' || field === 'Mobile'
                || field === 'Email' || field === 'Display Name' || field === 'Review Text' || field === 'Department'
            ) {
                await this.actions.waitForElementReady(this.commonPageLocators.inputPlaceholderLocator(field).first());
                await this.actions.clearAndTypeText(this.commonPageLocators.inputPlaceholderLocator(field).first(), value);
            } else if (field === 'GPS Marker Color') {
                await this.actions.clickWithRetry(this.locators.gpsColorPickerTriggerLocator, this.locators.gpsColorPickerGradientLocator);
                await this.actions.mouseHoverAndClick(this.locators.gpsColorPickerGradientLocator);
            } else if (field === 'Inventory Location') {
                await this.actions.waitForElementReady(this.commonPageLocators.inputPlaceholderLocator(field).first());
                await this.actions.clearAndTypeText(this.commonPageLocators.inputPlaceholderLocator(field).first(), value);
                await this.actions.waitForTimeout(timeouts.medium);
                await this.actions.click(this.commonPageLocators.dropdownOptionLocator.first());
            } else if (field === 'Default Class') {
                const option: any = !isNaN(Number(value)) ? { index: Number(value) } : value;
                await this.actions.selectOption(this.locators.defaultClassSelectLocator, option);
            } else if (field === 'Weather Location') {
                const option: any = !isNaN(Number(value)) ? { index: Number(value) } : value;
                await this.actions.selectOption(this.locators.preferredWeatherLocationSelectLocator, option);
            } else if (field === 'Employee Bio') {
                await this.actions.waitForElementReady(this.locators.richTextParagraphLocator);
                await this.actions.typeText(this.locators.richTextParagraphLocator, value);
            } else if (field === 'Starting Location') {
                await this.actions.click(this.locators.startingLocationCheckboxLocator);
            }
        }
    }

    /**
     * Fills in the login ID information for an employee, including the username, password, role selection, and file upload for the employee's profile picture. The method types the username and password into their respective input fields, selects the role from a dropdown based on the provided value, and uploads a file using a hidden file input element.
     * @param username The username to be entered in the Login ID field.
     * @param password The password to be entered in the Password field.
     * @param value The value to be selected in the Role dropdown (can be an index or a visible text).
     * @param fileValue The file path to be uploaded for the employee's profile picture.
     */
    public async fillLoginIdInformation(username: string, password: string, selectValue: string | number, fileValue: string): Promise<void> {
        await this.actions.typeText(this.commonPageLocators.inputPlaceholderLocator('Login ID'), username);
        await this.actions.typeText(this.commonPageLocators.inputPlaceholderLocator('Password'), password);
        const option: any = !isNaN(Number(selectValue)) ? { index: Number(selectValue) } : selectValue;
        await this.actions.selectOption(this.locators.selectLocator('Role'), option);
        await this.actions.uploadFile(this.locators.fileUploadHiddenInputLocator, fileValue);
    }

    /**
     * Toggles the employee's active status by clicking on the corresponding label. 
     * The method waits for the active status label to be ready before performing the click action to ensure that the toggle is successful.
     */
    public async toggleEmployeeActiveStatus(): Promise<void> {
        await this.actions.waitForElementReady(this.locators.activeStatusLabelLocator);
        await this.actions.click(this.locators.activeStatusLabelLocator);
    }

    /**
     * Toggles the employee's login access status by clicking on the corresponding label. 
     * The method waits for the login access status label to be ready before performing the click action to ensure that the toggle is successful.
     */
    public async toggleEmployeeLoginAccess(): Promise<void> {
        await this.actions.waitForElementReady(this.locators.loginAccessStatusLabelLocator);
        await this.actions.click(this.locators.loginAccessStatusLabelLocator);
    }

    /**
     * Verifies that the Save button is enabled on the Create Employee page, indicating that all mandatory fields have been filled in correctly. 
     * The method waits for the Save button to be ready and then checks if it is enabled, allowing the test to confirm that the form is valid and can be submitted.
     */
    public async verifySaveButtonEnabled(): Promise<void> {
        await this.actions.waitForElementReady(this.commonPageLocators.saveButtonLocator);
        await this.actions.expectElementEnabled(this.commonPageLocators.saveButtonLocator);
    }

    /**
     * Verifies that a new employee has been created successfully by searching for the employee's name in the employee list and checking for its presence.
     * The method types the employee's name into the search input, waits for the search results to be visible, and then asserts that the employee's name appears in the list, confirming that the employee was created and is displayed correctly.
     * @param employeeName The name of the employee to be verified in the employee list.
     */
    public async verifyEmployeeCreated(employeeName: string): Promise<void> {
        await this.actions.waitForElementReady(this.commonPageLocators.searchInput);
        await this.actions.clearAndTypeText(this.commonPageLocators.searchInput, employeeName);
        await this.actions.waitForElementVisible(this.commonPageLocators.spanNormalizeTextLocator(employeeName));
        await this.actions.expectElementVisible(this.commonPageLocators.spanNormalizeTextLocator(employeeName));
    }

    /**
     * Searches for an employee by name in the employee list and selects it from the search results. The method types the employee's name into the search input, waits for the search results to be visible, and then clicks on the employee's name to select it, allowing further actions to be performed on that employee's details.
     * @param employeeName The name of the employee to be searched and selected in the employee list.
     */
    public async searchAndSelectEmployee(employeeName: string): Promise<void> {
        await this.actions.clearAndTypeText(this.commonPageLocators.searchInput, employeeName);
        await this.actions.waitForElementVisible(this.commonPageLocators.spanNormalizeTextLocator(employeeName));
        await this.commonPageAction.clickOnEditTableActionLink();
    }

    /**
     * Verifies that the confirmation dialog for missing pay rates is displayed with the correct message and clicks the "Yes" button to proceed.
     */
    public async verifyPayRatesConfirmationDialog(): Promise<void> {
        const expectedMessage = TEXT_CONFIG.en.pay_rates_not_entered_text;
        const actualMessage = await this.commonPageAction.getConfirmationMessage();
        await this.actions.expectToBe(actualMessage.trim(), expectedMessage);
        await this.commonPageAction.clickConfirmationNoButton();
    }

    /**
     * Retrieves the currently selected default dispatch board for the employee by accessing the default dispatch board select element, waiting for it to be visible, and then getting the text of the selected option. This method allows tests to verify that the correct default dispatch board is set for an employee after making changes or during validation.
      * @returns A promise that resolves to the text of the currently selected default dispatch board option.
     */
    public async getDefaultDispatchBoardOptions(): Promise<string> {
        await this.actions.waitForElementVisible(this.locators.defaultDispatchBoardSelectLocator);
        const selectedOption = await this.actions.getSelectedOptionText(this.locators.defaultDispatchBoardSelectLocator);
        return selectedOption;
    }

    /**
     * Clicks on the office accessibility toggle to change the employee's office access status. The method waits for the office access label to be ready before performing the click action to ensure that the toggle is successful.
     */
    public async clickOnOfficeAccessibility(): Promise<void> {
        await this.actions.waitForElementReady(this.locators.officeAccessLabelLocator);
        await this.actions.click(this.locators.officeAccessLabelLocator);
    }

    /**
     * Selects the default class for the employee from a dropdown menu by using the provided value, which can be either an index or visible text. The method waits for the default class select element to be ready before performing the selection action to ensure that the dropdown is interactable.
     * @param defaultClass The value to be selected in the Default Class dropdown (can be an index or visible text).
     */
    public async selectDefaultClass(defaultClass: string,): Promise<void> {
        const option: any = !isNaN(Number(defaultClass)) ? { index: Number(defaultClass) } : defaultClass;
        await this.actions.selectOption(this.locators.defaultDispatchBoardSelectLocator, option);
    }

    /**
     * Selects the default dispatch board for the employee by typing the dispatch board name into the input field and selecting it from the dropdown options. The method waits for the input field to be ready, types the dispatch board name, clicks on the corresponding option in the dropdown, and verifies that the selected option is visible, ensuring that the default dispatch board is set correctly for the employee.
      * @param dispatchBoard The name of the dispatch board to be selected as the default for the employee.
     */
    public async selectDefaultDispatchBoard(dispatchBoard: string): Promise<void> {
        await this.actions.typeText(this.commonPageLocators.inputPlaceholderLocator('Dispatch Board').first(), dispatchBoard);
        await this.actions.click(this.commonPageLocators.spanNormalizeTextLocator(dispatchBoard));
    }

    /**
     * Verifies that the newly created employee is visible in the dispatch board by checking for the presence of the employee's name on the dispatch board page. The method waits for the employee's name to be visible and then asserts that it is indeed displayed, confirming that the employee appears correctly in the dispatch board based on the default dispatch board settings.
     * @param employeeName The name of the employee to be verified on the dispatch board.
     * @param option The option to be selected in the dispatch board dropdown.
     */
    public async verifyEmployeeVisibleInDispatchBoard(employeeName: string, option: string): Promise<void> {
        await this.actions.selectOption(this.locators.dispatchBoardSelectLocator, option);
        await this.actions.waitForElementVisible(this.locators.employeeNameLocator(employeeName));
        await this.actions.expectElementVisible(this.locators.employeeNameLocator(employeeName));
    }

    /**
     * Verifies that the confirmation dialog for adding an additional cost for an office user is displayed with the correct message and clicks the "Yes" button to proceed.
     */
    public async verifyAdditionalCostConfirmationDialog(): Promise<void> {
        const expectedMessage = TEXT_CONFIG.en.office_user_additional_cost_text;
        const actualMessage = await this.commonPageAction.getConfirmationMessage();
        await this.actions.expectToBe(actualMessage.trim(), expectedMessage);
        await this.commonPageAction.clickConfirmationYesButton();
    }

    /**
     * Verifies that the employee's information has been updated successfully by checking for a toast message indicating the update, accepting the confirmation dialog, and then searching for the employee's name in the employee list to confirm that the changes have been saved. The method also checks that the office access toggle is not checked, ensuring that the employee's office access status is updated correctly.
     * @param employeeName The name of the employee whose information was updated, used to verify that the employee appears in the list after the update.
     */
    public async verifyEmployeeUpdated(employeeName: string): Promise<void> {
        await this.actions.waitForElementVisible(this.commonPageLocators.spanNormalizeTextLocator('License Status Updated'));
        await this.actions.expectElementVisible(this.commonPageLocators.spanNormalizeTextLocator('License Status Updated'));
        await this.actions.click(this.locators.confirmDialogAcceptButton);
        await this.actions.waitForPageLoad();
        await this.actions.clearAndTypeText(this.commonPageLocators.searchInput, employeeName);
        await this.actions.waitForPageLoad();
        await this.actions.expectedNotToBeChecked(this.locators.officeAccessLabel.first());
    }

    /**
     * Verifies that the Login ID and Password fields are hidden on the Create Employee page when the 'Login Required' option is set to 'No'. 
     * The method checks for the absence of these fields by asserting that they are not visible, ensuring that the form behaves correctly based on the login requirements for the employee.
     */
    public async verifyLoginIdAndPasswordFieldsHidden(): Promise<void> {
        await this.toggleEmployeeLoginAccess();
        await this.actions.expectElementHidden(this.commonPageLocators.inputPlaceholderLocator('Login ID'));
        await this.actions.expectElementHidden(this.commonPageLocators.inputPlaceholderLocator('Password'));
        await this.actions.expectElementHidden(this.locators.selectLocator('Role'));
        await this.toggleEmployeeLoginAccess();
    }

    /**
     * Verifies that the appropriate error message is displayed when attempting to create an employee with a duplicate email address. 
     * The method waits for the error message element to be visible, retrieves its text, and asserts that it matches the expected duplicate email error message defined in the text configuration, ensuring that the application correctly handles attempts to create employees with existing email addresses.
     */
    public async verifyDuplicateEmailErrorMessage(): Promise<void> {
        const expectedMessage = TEXT_CONFIG.en.duplicate_email_text;
        await this.actions.waitForElementVisible(this.locators.duplicateEmailErrorMessageLocator);
        const actualMessage = await this.actions.getText(this.locators.duplicateEmailErrorMessageLocator);
        await this.actions.expectToBe(actualMessage.trim(), expectedMessage);
    }

    /**
     * Adds a skill to the employee by clicking on the skill name in the employee's skill list. The method waits for the skill name to be visible in the list, asserts that it is displayed, and then clicks on it to add the skill to the employee's profile, allowing further actions to be performed on that skill (e.g., editing or removing it).
     * @param skillName The name of the skill to be added to the employee.
     */
    public async addSkillToEmployee(skillName: string): Promise<void> {
        await this.actions.waitForElementVisible(this.commonPageLocators.spanNormalizeTextLocator(skillName));
        await this.actions.expectElementVisible(this.commonPageLocators.spanNormalizeTextLocator(skillName));
        await this.actions.click(this.commonPageLocators.spanNormalizeTextLocator(skillName));
    }
}
