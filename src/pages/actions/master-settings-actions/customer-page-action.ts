import { Page } from "@playwright/test";
import { SettingsPageLocators } from "../../locators/master-settings-locator/settings-page-locator";
import { WebActionUtil } from "../../../utils/WebActionUtil";
import { CommonPageLocator } from "../../locators/common-page-locator";

export class CustomerPageAction {

    private actions: WebActionUtil;
    private locators: SettingsPageLocators;
    private commonPageLocator: CommonPageLocator;

    /**
     * Initializes the CustomerPageAction class with the provided Playwright Page object.
     * @param page The Playwright Page object used for interacting with the web page.
     */
    constructor(page: Page) {
        this.actions = WebActionUtil.getInstance();
        this.locators = new SettingsPageLocators(page);
        this.commonPageLocator = new CommonPageLocator(page);
    }

    /**
     * Waits for the Customer Types heading to be visible and verifies that the URL contains 'master/customer/customertypes'.
     */
    public async waitForCustomerTypes(): Promise<void> {
        await this.actions.waitForElementVisible(this.locators.customerTypesHeading);
        await this.actions.expectUrlContains('master/customer/customertypes');
    }

    /**
     * Navigates to the Customer Types page by clicking on the Master menu and selecting Customer Types.
     * Waits for the Customer Types heading to be visible to ensure the page has loaded.
     */
    public async navigateToCustomerTypes(): Promise<void> {
        await this.actions.click(this.commonPageLocator.masterMenu('Customer Types'));
        await this.waitForCustomerTypes();
        await this.actions.waitForElementVisible(this.locators.customerTypesHeading);
    }

    /**
     * Clicks on the Edit icon for a specific customer type based on the provided index.
     * @param index The index of the customer type to edit (0-based index).
     */
    public async clickOnEditIconOnCustomerType(index: number): Promise<void> {
        await this.actions.click(this.locators.pencilIcon.nth(index));
    }

    /**
     * Retrieves the values of all input fields for a customer type, including Customer Type, Markup, Labor Rate Type, Active status, and Lead Source.
     * @returns An object containing the values of the customer type input fields.
     */
    public async getAllCustomerTypeInputValue(): Promise<{
        customerType: string;
        markup: string;
        laborRateType: string;
        active: boolean;
        leadSource: string;
        billFromOffice: boolean;
    }> {
        return {
            customerType: await this.actions.getInputValue(this.locators.customerTypeInput),
            markup: await this.actions.getSelectedOptionText(this.locators.markupSelect),
            laborRateType: await this.actions.getInputValue(this.locators.laborRateTypeAutocomplete.first(), false),
            active: await this.actions.isChecked(this.locators.activeCheckbox),
            leadSource: await this.actions.getInputValue(this.locators.leadSourceInput, false),
            billFromOffice: await this.actions.isChecked(this.locators.billFromOfficeCheckbox)
        };
    }
}
