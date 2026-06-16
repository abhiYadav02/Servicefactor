import { Page } from "@playwright/test";
import { WebActionUtil } from "../../../utils/WebActionUtil";
import { CustomerDetailsPageLocators } from "../../locators/customer-page-locator/customer-details-page-locator";
import { CommonPageAction } from "../common-page-action";
import { timeouts } from "../../../config/timeouts-config";
import { CommonPageLocator } from "../../locators/common-page-locator";

export class CustomerDetailsPageAction {
    private actions: WebActionUtil;
    private locators: CustomerDetailsPageLocators;
    private commonPageAction: CommonPageAction;
    private commonPageLocators: CommonPageLocator;

    constructor(page: Page) {
        this.actions = WebActionUtil.getInstance();
        this.locators = new CustomerDetailsPageLocators(page);
        this.commonPageAction = new CommonPageAction(page);
        this.commonPageLocators = new CommonPageLocator(page);
    }

    /**
     * Waits for the customer details page to load by checking the URL
     */
    public async waitForCustomerDetailsPageLoad(): Promise<void> {
        await this.actions.waitForPageLoad();
        await this.actions.expectUrlContains("detail");
    }

    /**
     * Verifies that the customer details page has loaded successfully.
     * @param displayTitle The display title to verify on the customer details page.
     */
    public async verifyCustomerDetailsPageLoaded(displayTitle: string): Promise<void> {
        await this.actions.expectUrlContains("detail");
        await this.actions.waitForElementReady(this.locators.newWorkOrderButton);
        await this.actions.expectElementVisible(this.locators.newWorkOrderButton);
        await this.actions.waitForLocator(this.locators.displayNameTitle(displayTitle));
        await this.actions.expectElementVisible(this.locators.displayNameTitle(displayTitle));
    }

    /**
     * Verifies that the customer's address is displayed correctly on the customer details page.
     * @param expectedAddress The expected address to compare against the displayed address on the customer details page.
     */
    public async verifyCustomerAddressOnDetailsPage(expectedAddress: string): Promise<void> {
        const displayedAddress = await this.actions.getText(this.locators.addressSpan);
        await this.actions.expectToBe(displayedAddress.trim(), expectedAddress);
    }

    /**
     * Clicks the "New Work Order" button on the customer details page to initiate the creation of a new work order for the customer.
     */
    public async clickNewWorkOrderButton(): Promise<void> {
        await this.actions.waitForElementClickable(this.locators.newWorkOrderButton);
        await this.actions.click(this.locators.newWorkOrderButton);
        await this.actions.waitForPageLoad();
    }

    /**
     * Toggles the active status of the customer by clicking the active toggle switch on the customer details page.
     */
    public async toggleCustomerActiveStatus(): Promise<void> {
        await this.actions.waitForElementClickable(this.locators.activeToggleLabel);
        await this.actions.click(this.locators.activeToggleLabel);
    }

    /**
     * Verifies that the "New Work Order" button is not visible on the customer details page and that the inactive status is displayed for the customer when the customer is marked as inactive.
     * @param displayTitle The display title of the customer to verify the inactive status for. 
     */
    public async verifyWorkOrderButtonDisabled(displayTitle: string): Promise<void> {
        await this.actions.expectElementVisible(this.locators.inactiveStatusSpan(displayTitle));
        await this.actions.expectElementHidden(this.locators.newWorkOrderButton);
    }

    /**
     * Reverts the active status of the customer back to its original state by toggling the active status again on the customer details page.
     */
    public async revertCustomerActiveStatus(): Promise<void> {
        await this.commonPageAction.clickEditButton();
        await this.toggleCustomerActiveStatus();
    }

    /**
     * Verifies that the Google Map is displayed correctly on the customer details page by clicking the "View Details" button, switching to the Google Maps iframe, and checking for the presence of the map element within the iframe.
     */
    public async verifyMapOnDetailsPage(): Promise<void> {
        await this.actions.click(this.locators.viewDetailsButton);
        await this.actions.waitForElementVisible(this.locators.customerDetailsTitle);
        await this.actions.click(this.locators.addressDiv);
        await this.actions.switchToFrame(this.locators.googleMapsIframe);
        await this.actions.waitForElementVisible(this.locators.googleMapsIframe);
        await this.actions.expectElementVisible(this.locators.googleMapsIframe);
        const src = await this.locators.googleMapsIframe.getAttribute('src');
        if (!src) throw new Error('Map iframe src not found');
        await this.actions.switchToDefaultContent();
        await this.commonPageAction.backButtonClick();
    }

    /**
     * Clicks on a specific tab on the customer details page based on the provided tab name.
     * @param tabName The name of the tab to click on (e.g., "Agreements", "Work Orders", etc.).
     *  This method will locate the tab based on its name and perform a click action to navigate to that tab's content on the customer details page.
     */
    public async clickOnTab(tabName: string): Promise<void> {
        await this.actions.waitForTimeout(timeouts.medium);
        await this.actions.waitForElementClickable(this.locators.tab(tabName));
        await this.actions.click(this.locators.tab(tabName));
    }

    /**
     * Clicks the "New Agreement" button on the customer details page to initiate the creation of a new agreement for the customer.
     */
    public async clickNewAgreementButton(): Promise<void> {
        await this.actions.waitForElementReady(this.locators.newAgreementButton);
        await this.actions.click(this.locators.newAgreementButton);
    }

    /**
     * Clicks on the created invoice link (identified by the "F-" prefix) in the agreements tab of the customer details page to view the details of the created invoice.
     */
    public async clickCreatedInvoice(): Promise<void> {
        await this.actions.click(this.locators.fActionLink);
    }

    /**
     * Clicks the "Payment Settings" button in the customer details page to navigate to the payment settings page for the customer. 
     * This allows users to manage payment methods and related settings for the customer.
     */
    public async clickPaymentSettingsButton(): Promise<void> {
        await this.actions.waitForElementReady(this.locators.paymentSettingsButton);
        await this.actions.click(this.locators.paymentSettingsButton);
        await this.actions.waitForPageLoad();
    }

    /**
     * Clicks the "Add Payment Method" button on the payment settings page to initiate the process of adding a new payment method for the customer.
     */
    public async clickAddPaymentMethodButton(): Promise<void> {
        await this.clickPaymentSettingsButton();
        await this.actions.waitForElementReady(this.commonPageLocators.buttonContainsTextLocator('Add Payment Method'));
        await this.actions.click(this.commonPageLocators.buttonContainsTextLocator('Add Payment Method'));
        await this.actions.waitForPageLoad();
    }

    /**
     * Switches the context to the payment element iframe on the payment settings page to allow interaction with the elements within the iframe, such as filling in payment details for adding a new payment method for the customer.
     */
    public async switchToPaymentElementIframe(): Promise<void> {
        await this.actions.waitForElementReady(this.locators.paymentElementIframe);
        await this.actions.switchToFrame(this.locators.paymentElementIframe);
    }

    /**
     * Verifies that the "Card" button is displayed on the payment settings page after clicking the "Add Payment Method" button, indicating that the user can proceed to add a card as a payment method for the customer.
     */
    public async verifyCardButtonDisplayed(): Promise<void> {
        await this.actions.waitForElementVisible(this.commonPageLocators.spanNormalizeTextLocator('Add Payment Method'));
        await this.actions.waitForTimeout(timeouts.medium);
        await this.actions.waitForElementReady(this.locators.cardButton);
        await this.actions.click(this.locators.cardButton);
    }

    /**
     * Fills in the card details form with the provided information and saves the new payment method for the customer. This includes entering the cardholder name, card number, expiration date, CVC, and postal code, and then clicking the "Save Card" button to save the new payment method.
     * @param cardholderNameLabel The label for the cardholder name input field.
     * @param cardholderNameValue The value to enter for the cardholder name.
     * @param cardNumberLabel The label for the card number input field.
     * @param cardNumberValue The value to enter for the card number.
     * @param expirationDateLabel The label for the expiration date input field.
     * @param expirationDateValue The value to enter for the expiration date.
     * @param cVCLabel The label for the CVC input field.
     * @param cVCValue The value to enter for the CVC.
     * @param postalCodeLabel The label for the postal code input field.
     * @param postalCodeValue The value to enter for the postal code.
     */
    public async fillCardDetailsAndSave(
        cardholderNameLabel: string,
        cardholderNameValue: string,
        cardNumberLabel: string,
        cardNumberValue: string,
        expirationDateLabel: string,
        expirationDateValue: string,
        cVCLabel: string,
        cVCValue: string,
        postalCodeLabel: string,
        postalCodeValue: string
    ): Promise<void> {
        await this.actions.switchToFrame(this.locators.inputPlaceholderLocator(cardholderNameLabel));
        await this.actions.clearAndTypeText(this.locators.inputPlaceholderLocator(cardholderNameLabel), cardholderNameValue);
        await this.actions.clearAndTypeText(this.locators.inputPlaceholderLocator(cardNumberLabel), cardNumberValue);
        await this.actions.clearAndTypeText(this.locators.inputPlaceholderLocator(expirationDateLabel), expirationDateValue);
        await this.actions.clearAndTypeText(this.locators.inputPlaceholderLocator(cVCLabel), cVCValue);
        await this.actions.clearAndTypeText(this.locators.inputPlaceholderLocator(postalCodeLabel), postalCodeValue);
        await this.actions.waitForElementReady(this.commonPageLocators.buttonContainsTextLocator('Save Card'));
        await this.actions.click(this.commonPageLocators.buttonContainsTextLocator('Save Card'));
        await this.actions.switchToDefaultContent();
    }

    public async fillBankDetailsAndSave(
        accountHolderNameLabel: string,
        accountHolderNameValue: string,
        routingNumberLabel: string,
        routingNumberValue: string,
        accountNumberLabel: string,
        accountNumberValue: string
    ): Promise<void> {
        await this.actions.switchToFrame(this.locators.inputPlaceholderLocator(accountHolderNameLabel));
        await this.actions.clearAndTypeText(this.locators.inputPlaceholderLocator(accountHolderNameLabel), accountHolderNameValue);
        await this.actions.clearAndTypeText(this.locators.inputPlaceholderLocator(routingNumberLabel), routingNumberValue);
        await this.actions.clearAndTypeText(this.locators.inputPlaceholderLocator(accountNumberLabel), accountNumberValue);
        await this.actions.waitForElementReady(this.commonPageLocators.buttonContainsTextLocator('Save Bank Account'));
        await this.actions.click(this.commonPageLocators.buttonContainsTextLocator('Save Bank Account'));
        await this.actions.switchToDefaultContent();
    }

    /**
     * Verifies that the card has been added successfully by checking for the presence of the card content div on the payment settings page, indicating that the new payment method has been saved and is now visible in the list of payment methods for the customer.
     */
    public async verifyCardAddedSuccessfully(): Promise<void> {
        await this.actions.waitForElementVisible(this.locators.cardContentDiv);
        await this.actions.expectElementVisible(this.locators.cardContentDiv);
    }

    /**
     * Clicks the "New Equipment" button on the customer details page to initiate the process of adding a new equipment record for the customer. This allows users to associate new equipment with the customer directly from their details page.
     * The method waits for the "New Equipment" button to be clickable before performing the click action, ensuring that the page is ready for interaction.
     */
    public async clickOnAddEquipmentButton(): Promise<void> {
        await this.actions.waitForElementClickable(this.locators.addEquipmentButton);
        await this.actions.click(this.locators.addEquipmentButton);
    }
}
