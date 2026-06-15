import { Page } from "@playwright/test";
import { WebActionUtil } from "../../../utils/WebActionUtil";
import { AddCustomerPageLocators } from "../../locators/customer-page-locator/add-customer-page-locator";
import { CommonPageAction } from "../common-page-action";
import { CommonPageLocator } from "../../locators/common-page-locator";
import { TEXT_CONFIG } from "../../../config/text-config";

/**
 * Actions for the Add Customer page.
 */
export class AddCustomerPageAction {
    private actions: WebActionUtil;
    private locators: AddCustomerPageLocators;
    private commonPageAction: CommonPageAction;
    private commonPageLocators: CommonPageLocator;

    /**
     * Constructor for AddCustomerPageAction
     * @param page The Playwright Page object
     */
    constructor(page: Page) {
        this.actions = WebActionUtil.getInstance();
        this.locators = new AddCustomerPageLocators(page);
        this.commonPageAction = new CommonPageAction(page);
        this.commonPageLocators = new CommonPageLocator(page);
    }

    /**
     * Verifies that the Customers page is loaded by checking the URL.
     */
    public async verifyCustomersPageLoaded(): Promise<void> {
        await this.actions.expectUrlContains('customer/list');
        await this.actions.expectElementHidden(this.locators.saveButton);
    }

    /**
     * Waits for the Add Customer page to load by checking the URL and the presence of the Save button.
     */
    public async waitForAddCustomerPageLoad(): Promise<void> {
        await this.actions.waitForPageLoad();
        await this.actions.expectUrlContains('customer/add');
    }

    /**
     * Clicks the "Add Customer" button and verifies navigation to the add customer page.
     */
    public async clickAddCustomerButton(): Promise<void> {
        await this.commonPageAction.clickButtonByText('Add');
        await this.waitForAddCustomerPageLoad();
    }

    /**
     * Verifies that the display name is auto-populated correctly.
     * @param expectedDisplayName The expected display name format (e.g., "LastName, FirstName", company name).
     */
    public async verifyDisplayNameAutoPopulated(expectedDisplayName: string): Promise<void> {
        const actualDisplayNameEl = await this.locators.displayNameInput;
        await this.actions.expectInputValueEquals(actualDisplayNameEl, expectedDisplayName);
    }

    /**
     * Fills the first name and last name fields and verifies the display name auto-population.
     * @param firstName The first name of the customer.
     * @param lastName The last name of the customer.
     */
    public async fillFirstAndLastName(firstName: string, lastName: string): Promise<void> {
        await this.actions.typeText(this.locators.firstNameInput, firstName);
        await this.actions.typeText(this.locators.lastNameInput, lastName);
        await this.verifyDisplayNameAutoPopulated(`${lastName}, ${firstName}`);
    }

    /**
     * Fills the company name field and verifies the display name auto-population.
     * @param companyName The company name of the customer.
     */
    public async fillCompanyName(companyName: string): Promise<void> {
        await this.actions.typeText(this.locators.companyNameInput, companyName);
        await this.verifyDisplayNameAutoPopulated(companyName);
    }

    /**
     * Fills the customer type field.
     * @param customerType The customer type to select.
     */
    public async fillCustomerType(customerType: string): Promise<void> {
        await this.actions.waitForElementReady(this.locators.customerTypeInput);
        await this.actions.typeText(this.locators.customerTypeInput, customerType);
        await this.commonPageAction.clickSpanByText(customerType);
    }

    /**
     * Fills the "Is Sub-Customer" field.
     * @param isSubCustomer The value to select for the "Is Sub-Customer" field with active user.
     */
    public async fillIsSubCustomer(isSubCustomer: string): Promise<void> {
        await this.actions.typeText(this.locators.isSubCustomerInput, isSubCustomer);
        await this.commonPageAction.clickSpanByText(isSubCustomer);
    }

    /**
     * Removes the selection from the "Is Sub-Customer" field and confirms the action in the confirmation dialog.
     */
    public async removeIsSubCustomerSelection(): Promise<void> {
        await this.actions.clearInput(this.locators.isSubCustomerInput);
        await this.commonPageAction.clickLabelByText('Is a Sub Customer of');
        await this.commonPageAction.clickConfirmationYesButton();
        await this.fillPrimaryContactInformation('', '', '', '');
    }

    /**
     * Fills the Site Information section with the provided details.
     * @param addressLine1 The first line of the address.
     * @param addressLine2 The second line of the address.
     * @param city The city of the site.
     * @param state The state code of the site.
     * @param zip The ZIP code of the site.
     * @param siteText Additional site notes or information.
     * @param zone The zone of the site.
     * @param leadSource The lead source for the customer.
     * @param taxGroup The tax group for the customer.
     * @param markup The markup value for the customer.
     * @param laborRateType The labor rate type for the customer.
     * @param salesRep The sales representative for the customer.
     */
    public async fillSiteInformationSection(
        addressLine1: string,
        addressLine2: string,
        city: string,
        state: string,
        zip: string,
        zone: string,
        siteText: string,
        leadSource: string,
        taxGroup: string,
        markup: string,
        laborRateType: string,
        salesRep: string
    ): Promise<void> {
        await this.actions.waitForElementReady(this.locators.addressLine1Input);
        await this.actions.typeText(this.locators.addressLine1Input, addressLine1);
        await this.actions.waitForElementReady(this.locators.addressLine2Input);
        await this.actions.typeText(this.locators.addressLine2Input, addressLine2);
        await this.actions.waitForElementReady(this.locators.cityInput);
        await this.actions.typeText(this.locators.cityInput, city);
        await this.actions.waitForElementReady(this.locators.stateCodeInput);
        await this.actions.typeText(this.locators.stateCodeInput, state);
        await this.actions.waitForElementReady(this.locators.zipInput);
        await this.actions.typeText(this.locators.zipInput, zip);
        await this.actions.waitForElementReady(this.locators.zoneInput.nth(0));
        await this.actions.typeText(this.locators.zoneInput.nth(0), zone);
        await this.commonPageAction.clickSpanByText(zone);
        await this.actions.waitForElementReady(this.locators.siteNoteTextarea);
        await this.actions.typeText(this.locators.siteNoteTextarea, siteText);
        await this.actions.waitForElementReady(this.locators.leadSourceInput);
        await this.actions.typeText(this.locators.leadSourceInput, leadSource);
        await this.commonPageAction.clickSpanByText(leadSource);
        await this.actions.waitForElementReady(this.locators.taxGroupInput);
        await this.actions.typeText(this.locators.taxGroupInput, taxGroup);
        await this.commonPageAction.clickSpanByText(taxGroup);
        await this.actions.waitForElementReady(this.locators.markupInput);
        await this.actions.typeText(this.locators.markupInput, markup);
        await this.commonPageAction.clickSpanByText(markup);
        await this.actions.waitForElementReady(this.locators.laborRateTypeInput);
        await this.actions.typeText(this.locators.laborRateTypeInput, laborRateType);
        await this.commonPageAction.clickSpanByText(laborRateType);
        await this.actions.waitForElementReady(this.locators.salesRepInput);
        await this.actions.typeText(this.locators.salesRepInput, salesRep);
        await this.commonPageAction.clickSpanByText(salesRep);
    }

    /**
     * Verifies that the "Same as Billing Address" toggle is set to "Yes" and that billing address fields are populated correctly.
     */
    public async verifySameAsBillingAddressToggleYes(): Promise<void> {
        if (!await this.actions.isChecked(this.locators.sameAsBillingAddressToggle)) {
            await this.actions.waitForElementReady(this.locators.sameAsBillingAddressToggle);
            await this.actions.click(this.locators.sameAsBillingAddressLabel);
        }
        await this.actions.click(this.locators.billingAddressSection);
        await this.actions.expectInputValueEquals(this.locators.billingAddressLine1Input, await this.actions.getInputValue(this.locators.addressLine1Input));
        await this.actions.expectInputValueEquals(this.locators.billingAddressLine2Input, await this.actions.getInputValue(this.locators.addressLine2Input));
        await this.actions.expectInputValueEquals(this.locators.billingCityInput, await this.actions.getInputValue(this.locators.cityInput));
        await this.actions.expectInputValueEquals(this.locators.billingStateCodeInput, await this.actions.getInputValue(this.locators.stateCodeInput));
        await this.actions.expectInputValueEquals(this.locators.billingZipInput, await this.actions.getInputValue(this.locators.zipInput));
    }

    /**
     * Verifies that the "Same as Billing Address" toggle is set to "No" and that billing address fields can be edited independently of the site information address.
     */
    public async verifySameAsBillingAddressToggleNo(): Promise<void> {
        await this.actions.expectElementHidden(this.locators.sameAsBillingAddressToggle);
    }

    /**
     * Verifies that the billing address fields are populated with the correct values for a sub-customer when the "Same as Billing Address" toggle is set to "No".
     * @param billingAddressLine1 The expected value for the billing address line 1 field.
     * @param billingAddressLine2 The expected value for the billing address line 2 field.
     * @param billingCity The expected value for the billing city field.
     * @param billingZip The expected value for the billing ZIP code field.
     */
    public async verifySubCustomerBillingAddress(
        nameOrDescription: string,
        billingAddressLine1: string,
        billingAddressLine2: string,
        billingCity: string,
        billingZip: string
    ): Promise<void> {
        await this.actions.typeText(this.locators.nameOrDescriptionInput, nameOrDescription);
        await this.actions.expectInputValueEquals(this.locators.billingAddressLine1Input, billingAddressLine1);
        await this.actions.expectInputValueEquals(this.locators.billingAddressLine2Input, billingAddressLine2);
        await this.actions.expectInputValueEquals(this.locators.billingCityInput, billingCity);
        await this.actions.expectInputValueEquals(this.locators.billingZipInput, billingZip);
    }

    /**
     * Checks the contact type options (SMS, Phone, Email) and verifies that the corresponding primary contact fields are marked as required.
     */
    public async checkContactTypeOptions(): Promise<void> {
        if (!await this.actions.isChecked(this.locators.contactTypeSmsCheckbox)) {
            await this.actions.waitForElementReady(this.locators.contactTypeSmsCheckbox);
            await this.actions.click(this.locators.contactTypeSmsCheckbox);
        }
        await this.actions.expectElementVisible(this.locators.primaryMobileLabelRequired);
        if (!await this.actions.isChecked(this.locators.contactTypePhoneCheckbox)) {
            await this.actions.waitForElementReady(this.locators.contactTypePhoneCheckbox);
            await this.actions.click(this.locators.contactTypePhoneCheckbox);
        }
        await this.actions.expectElementVisible(this.locators.primaryPhoneLabelRequired);
        if (!await this.actions.isChecked(this.locators.contactTypeEmailCheckbox)) {
            await this.actions.waitForElementReady(this.locators.contactTypeEmailCheckbox);
            await this.actions.click(this.locators.contactTypeEmailCheckbox);
        }
        await this.actions.expectElementVisible(this.locators.primaryEmailLabelRequired);
    }

    /**
     * Fills the Primary Contact Information section.
     * @param nameOrDescription The name or description for the primary contact.
     * @param primaryMobile The primary mobile number.
     * @param primaryPhone The primary phone number.
     * @param primaryEmail The primary email address.
     */
    public async fillPrimaryContactInformation(
        nameOrDescription: string,
        primaryMobile: string,
        primaryPhone: string,
        primaryEmail: string
    ): Promise<void> {
        await this.actions.waitForElementReady(this.locators.nameOrDescriptionInput);
        await this.actions.click(this.locators.nameOrDescriptionInput);
        await this.actions.typeText(this.locators.nameOrDescriptionInput, nameOrDescription);

        await this.actions.waitForElementReady(this.locators.primaryMobileInput);
        await this.actions.click(this.locators.primaryMobileInput);
        await this.actions.clearAndTypeText(this.locators.primaryMobileInput, primaryMobile);

        await this.actions.waitForElementReady(this.locators.primaryPhoneInput);
        await this.actions.click(this.locators.primaryPhoneInput);
        await this.actions.clearAndTypeText(this.locators.primaryPhoneInput, primaryPhone);

        await this.actions.waitForElementReady(this.locators.primaryEmailInput);
        await this.actions.click(this.locators.primaryEmailInput);
        await this.actions.typeText(this.locators.primaryEmailInput, primaryEmail);
    }

    /**
     * Clicks the "Add" button to add additional contact information fields for a secondary contact.
     */
    public async clickAdditionalContactButton(): Promise<void> {
        await this.actions.click(this.locators.addAdditionalContactButton);
        await this.actions.waitForPageLoad();
    }

    /**
     * Fills the Secondary Contact Information section.
     * @param secondNameOrDescription The name or description for the secondary contact.
     * @param secondPrimaryMobile The secondary primary mobile number.
     * @param secondPrimaryPhone The secondary primary phone number.
     * @param secondPrimaryEmail The secondary primary email address.
     */
    public async fillSecondaryContactInformation(
        secondNameOrDescription: string,
        secondPrimaryMobile: string,
        secondPrimaryPhone: string,
        secondPrimaryEmail: string
    ): Promise<void> {
        await this.actions.waitForElementVisible(this.locators.nameOrDescriptionInput.nth(1));
        await this.actions.typeText(this.locators.nameOrDescriptionInput.nth(1), secondNameOrDescription);
        await this.actions.waitForElementVisible(this.locators.primaryMobileInput.nth(1));
        await this.actions.typeText(this.locators.primaryMobileInput.nth(1), secondPrimaryMobile);
        await this.actions.waitForElementVisible(this.locators.primaryPhoneInput.nth(1));
        await this.actions.typeText(this.locators.primaryPhoneInput.nth(1), secondPrimaryPhone);
        await this.actions.waitForElementVisible(this.locators.primaryEmailInput.nth(1));
        await this.actions.typeText(this.locators.primaryEmailInput.nth(1), secondPrimaryEmail);
    }

    /**
     * Verifies that the Primary Contact fields are auto-filled from the Billing Address fields.
     */
    public async verifyPrimaryContactAutoFilledFromBillingAddress(): Promise<void> {
        await this.actions.expectInputValueEquals(this.locators.primaryMobileInput, await this.actions.getInputValue(this.locators.billingMobileInput));
        await this.actions.expectInputValueEquals(this.locators.primaryPhoneInput, await this.actions.getInputValue(this.locators.billingPhoneInput));
        await this.actions.expectInputValueEquals(this.locators.primaryEmailInput, await this.actions.getInputValue(this.locators.billingEmailInput));
    }

    /**
     * Clicks the Save button to save the new customer.
     */
    public async clickSaveButton(): Promise<void> {
        await this.actions.waitForElementClickable(this.locators.saveButton);
        await this.actions.click(this.locators.saveButton);
        await this.actions.waitForPageLoad();
    }

    /**
     * Clicks the Cancel button to cancel adding a new customer.
     */
    public async clickCancelButton(): Promise<void> {
        await this.actions.click(this.locators.cancelButton);
        await this.actions.waitForPageLoad();
    }

    /**
     * Verifies that validation messages for primary contact information are displayed.
     */
    public async verifyPrimaryContactErrorMessagesDisplayed(): Promise<void> {
        if (await this.actions.isVisible(this.locators.primaryContactRequiredError)) {
            await this.actions.expectElementVisible(this.locators.primaryContactRequiredError);
            await this.actions.waitForElementHidden(this.locators.primaryContactRequiredError);
        } else {
            await this.actions.expectElementVisible(this.locators.primaryContactRequiredErrors);
            await this.actions.waitForElementHidden(this.locators.primaryContactRequiredErrors);
        }
    }

    /**
     * Verifies that the "Data saved successfully" message is displayed.
     */
    public async verifyDataSavedSuccessfullyMessageDisplayed(): Promise<void> {
        const expectedMessage = TEXT_CONFIG.en.data_saved_successfully_text;
        const actualMessage = await this.commonPageAction.getToastMessage();
        await this.actions.expectToBe(actualMessage.trim(), expectedMessage);
        await this.actions.click(this.commonPageLocators.successToastCloseButton);
        await this.actions.waitForPageLoad();
    }

    /**
     * Verifies that the newly created customer is marked as "Active" on the customer details page after saving.
     */
    public async verifyActiveCustomer() {
        await this.actions.waitForElementVisible(this.commonPageLocators.spanTextLocator('Active'));
        await this.actions.expectElementVisible(this.commonPageLocators.spanTextLocator('Active'));
    }

    /**
     * Verifies that the suggested customer details are populated correctly after selecting a suggested customer.
     * @param suggestedInput The input value used to find the suggested customer.
     * @param fieldType The type of field used to find the suggested customer (e.g., 'lastName', 'addressLine1', 'companyName', 'firstName').
     */
    public async verifySuggestedCustomer(
        suggestedInput: string,
        fieldType: 'lastName' | 'addressLine1' | 'companyName' | 'firstName'
    ): Promise<void> {
        const fieldLocatorMap = {
            lastName: this.locators.lastNameInput,
            addressLine1: this.locators.addressLine1Input,
            companyName: this.locators.companyNameInput,
            firstName: this.locators.firstNameInput
        };
        await this.actions.typeText(fieldLocatorMap[fieldType], suggestedInput);
        await this.actions.waitForElementReady(this.locators.suggestedCustomers.first());
        await this.actions.click(this.locators.suggestedCustomers.first());
        await this.commonPageAction.clickConfirmationYesButton();
        await this.actions.waitForPageLoad();
        await this.verifyActiveCustomer();
        await this.commonPageAction.clickEditButton();
        await this.actions.expectInputValueEquals(fieldLocatorMap[fieldType], suggestedInput);
    }

    /**
     * Verifies that the suggested customer details are populated correctly after selecting a suggested customer based on the Address Line 1 input.
     * @param addressLine1 The address line 1 input value used to find the suggested customer.
     * @param fieldType The type of field used to find the suggested customer (e.g., 'addressLine1').
     */
    public async verifySuggestedCustomerByAddressLine(input: string, fieldType: 'lastName' | 'addressLine1' | 'companyName' | 'firstName'): Promise<void> {
        await this.commonPageAction.backButtonClick();
        await this.actions.waitForPageLoad();
        await this.commonPageAction.backButtonClick();
        await this.clickAddCustomerButton();
        await this.verifySuggestedCustomer(input, fieldType);
    }

    /**
     * Clicks the "Purchase Order Required" toggle to change its state.
     */
    public async clickOnPurchaseOrderRequiredToggle(): Promise<void> {
        await this.actions.click(this.locators.purchaseOrderRequiredToggle);
    }

    /**
     * Verifies the auto-population of fields based on the selected customer type.
     * @param customerType The customer type that was selected.
     * @param expectedMarkup The expected markup value that should be auto-populated based on the selected customer type.
     * @param expectedLaborRateType The expected labor rate type that should be auto-populated based on the selected customer type.
     * @param expectedActiveStatus The expected active status (true/false) that should be auto-populated based on the selected customer type.
     * @param expectedLeadSource The expected lead source that should be auto-populated based on the selected customer type.
     */
    public async verifyAutoPopulationOfFields(
        customerType: string,
        expectedMarkup: string,
        expectedLaborRateType: string,
        expectedActiveStatus: boolean,
        expectedLeadSource: string
    ): Promise<void> {
        await this.actions.expectInputValueEquals(this.locators.customerTypeInput, customerType);
        await this.actions.expectInputValueEquals(this.locators.markupInput, expectedMarkup);
        await this.actions.expectInputValueEquals(this.locators.laborRateTypeInput, expectedLaborRateType);
        const isBillFromOfficeChecked = await this.actions.isChecked(this.locators.billFromOfficeToggle);
        await this.actions.expectToBe(isBillFromOfficeChecked, expectedActiveStatus);
        await this.actions.expectInputValueEquals(this.locators.leadSourceInput, expectedLeadSource);
    }
}
