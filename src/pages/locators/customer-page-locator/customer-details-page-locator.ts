import { Locator, Page } from "@playwright/test";
import { locatorUtils } from "../../../utils/LocatorUtils";

/**
 * Locators for the Customer Details page.
 */
export class CustomerDetailsPageLocators {
    public readonly newWorkOrderButton: Locator;
    public readonly displayNameTitle: (displayTitle: string) => Locator;
    public readonly addressSpan: Locator;
    public readonly activeToggleLabel: Locator;
    public readonly inactiveStatusSpan: (displayTitle: string) => Locator;
    public readonly viewDetailsButton: Locator;
    public readonly addressDiv: Locator;
    public readonly googleMapsIframe: Locator;
    public readonly customerDetailsTitle: Locator;
    public readonly agreementName: Locator;
    public readonly listAgreementName: Locator;
    public readonly tab: (tabName: string) => Locator;
    public readonly newAgreementButton: Locator;
    public readonly fActionLink: Locator;
    public readonly paymentSettingsButton: Locator;
    public readonly cardButton: Locator;
    public readonly paymentElementIframe: Locator;
    public readonly inputPlaceholderLocator: (text: string) => Locator;
    public readonly cardContentDiv: Locator;
    public readonly invalidCardNumberError: Locator;
    public readonly bankButton: Locator;
    public readonly bankAccountHolderNameInput: Locator;
    public readonly bankAccountTypeSelect: Locator;
    public readonly bankInstantPaymentCheckbox: (checkBoxtext: string) => Locator;
    public readonly addEquipmentButton: Locator;

    /**
     * Initializes locators for the Customer Details page.
     * @param page The Playwright Page object.
     */
    constructor(page: Page) {
        this.customerDetailsTitle = locatorUtils.getLocator(page, '//span[text()="Customer Details"]');
        this.newWorkOrderButton = locatorUtils.getLocator(page, '//button[contains(text(),"New Work Order")]');
        this.displayNameTitle = (displayTitle: string) => locatorUtils.getLocator(page, `//div[contains(@class,"customer-profile")]/preceding::span[contains(normalize-space(),"${displayTitle}")]`);
        this.addressSpan = locatorUtils.getLocator(page, '//div[contains(@class,"pointer address")]/descendant::span');
        this.activeToggleLabel = locatorUtils.getLocator(page, '//input[@formcontrolname="active" and @id="myonoffswitch"]/following-sibling::label');
        this.inactiveStatusSpan = (displayTitle: string) => locatorUtils.getLocator(page, `//span[text()="${displayTitle}"]/following-sibling::span[contains(text(),"Inactive")]`);
        this.viewDetailsButton = locatorUtils.getLocator(page, '//div[contains(@class,"p-overlaypanel-content")]/descendant::button');
        this.addressDiv = locatorUtils.getLocator(page, '//div[contains(@class,"pointer address")]');
        this.googleMapsIframe = locatorUtils.getLocator(page, 'iframe[src*="google.com/maps"]');
        this.agreementName = locatorUtils.getLocator(page, '//label[text()="Agreement"]/following::div[contains(@class,"agreemnt-name")]');
        this.listAgreementName = locatorUtils.getLocator(page, '//label[text()="Agreement"]/following::span[contains(@class,"agr-name")]');
        this.tab = (tabName: string) => page.locator(`//div[contains(@class,"tab-item")]/descendant::h2[text()="${tabName}"]`);
        this.newAgreementButton = page.locator('//button[contains(text(),"New Agreement")]');
        this.fActionLink = locatorUtils.getLocator(page, '//a[@class="table-action-link ng-star-inserted" and contains(text(),"F-")]');
        this.paymentSettingsButton = locatorUtils.getLocator(page, '//li[@class="ng-star-inserted"]//a[contains(text(),"Payment Settings")]');
        this.cardButton = page.frameLocator('iframe[src*="payment-element"]').locator('button[icon="card"]');
        this.paymentElementIframe = locatorUtils.getLocator(page, '//iframe[contains(@src,"payment-element")]');
        this.inputPlaceholderLocator = (text: string) => page.frameLocator('iframe[src*="payment-element"]').locator(`//label[contains(text(),"${text}")]/parent::*//input`);
        this.cardContentDiv = locatorUtils.getLocator(page, '//div[@class="card-content"]');
        this.invalidCardNumberError = page.frameLocator('iframe[src*="payment-element"]').locator('//p[text()="Invalid card number"]');
        this.bankButton = page.frameLocator('iframe[src*="payment-element"]').locator('//button[@icon="bank"]');
        this.bankAccountHolderNameInput = page.frameLocator('iframe[src*="payment-element"]').locator('//input[@name="fullName"]');
        this.bankAccountTypeSelect = page.frameLocator('iframe[src*="payment-element"]').locator('//select[@name="accountType"]');
        this.bankInstantPaymentCheckbox = (checkBoxtext: string) => page.frameLocator('iframe[src*="payment-element"]').locator(`//input[@id="${checkBoxtext}"]`);
        this.addEquipmentButton = page.locator('//a[contains(text(),"New Equipment")]');
    }
}
