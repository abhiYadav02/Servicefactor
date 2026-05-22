import { Page } from "@playwright/test";
import { WebActionUtil } from "../../../utils/WebActionUtil";
import { CommonPageLocator } from "../../locators/common-page-locator";
import { AgreementTypesPageLocator } from "../../locators/master-settings-locator/agreement-types-page-locator";

export class AgreementTypesPageAction {
    private action: WebActionUtil;
    private locators: AgreementTypesPageLocator;
    private commonLocator: CommonPageLocator;

    constructor(page: Page) {
        this.action = WebActionUtil.getInstance();
        this.locators = new AgreementTypesPageLocator(page);
        this.commonLocator = new CommonPageLocator(page);
    }

    /**
     * Waits for the Agreement Types page to load by checking the presence of the page title and verifying the URL contains 'master/customer/customerAgreementPlan'.
     */
    public async waitForAgreementTypesPage(): Promise<void> {
        await this.action.waitForElementVisible(this.commonLocator.h1titleLocator('Agreement Types'));
        await this.action.expectUrlContains('master/customer/customerAgreementPlan');
    }

    /**
     * Navigates to the Agreement Types page by clicking on the Master menu and selecting Agreement Types.
     */
    public async navigateToAgreementTypesPage(): Promise<void> {
        await this.action.click(this.commonLocator.masterMenu('Agreement Types'));
        await this.waitForAgreementTypesPage();
    }

    /**
     * Retrieves the details of an agreement type, including the agreement type name, problem code, items name, and class name, from the input fields and dropdowns on the Agreement Types page.
     * @returns An object containing the agreement type name, problem code, items name, and class name retrieved from the Agreement Types page.
     */
    public async getDetailsOfAgreementType(): Promise<{
        agreementTypeName: string;
        problemCode: string;
        itemsName: string;
        className: string;
    }> {
        return {
        agreementTypeName: await this.action.getInputValue(this.commonLocator.inputPlaceholderLocator('Agreement Type Name')),
        problemCode: await this.action.getSelectedOptionText(this.locators.problemCodeSelect),
        itemsName: await this.action.getInputValue(this.commonLocator.inputPlaceholderLocator('Items')),
        className: await this.action.getSelectedOptionText(this.locators.classSelect)
        };
    }

    /**
     * Verifies that the details of an agreement type displayed on the Add Agreement page match the expected agreement details provided as an argument.
     * @param agreementDetails An object containing the expected agreement type name, problem code, items name, and class name to be verified against the values displayed on the Add Agreement page.
     */
    public async verifyDetailsOfAgreementTypeOnAddAgreementPage(
            agreementDetails: { agreementTypeName: string; problemCode: string; itemsName: string; className: string; }
    ): Promise<void> {
        await this.action.expectInputValueEquals(this.commonLocator.inputPlaceholderLocator('Agreement Plan'), agreementDetails.agreementTypeName);
        await this.action.expectInputValueEquals(this.commonLocator.inputPlaceholderLocator('Problem Code'), agreementDetails.problemCode);
        await this.action.expectInputValueEquals(this.commonLocator.inputPlaceholderLocator('Items'), agreementDetails.itemsName);
        await this.action.expectInputValueEquals(this.commonLocator.inputPlaceholderLocator('Class'), agreementDetails.className);
    }
}
