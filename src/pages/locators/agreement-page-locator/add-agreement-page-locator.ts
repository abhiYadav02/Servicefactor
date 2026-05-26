import { Locator, Page } from "@playwright/test";
import { locatorUtils } from "../../../utils/LocatorUtils";

/**
 * Locators for the Add Agreement page.
 */
export class AddAgreementPageLocator {
    public readonly addAgreementTitle: Locator;
    public readonly dateInput: (label: string) => Locator;
    public readonly addAgreementInput: (agreementLabel: string) => Locator;
    public readonly saveButton: Locator;
    public readonly agreementPeriodCheckbox: (agreementPeriod: string) => Locator;
    public readonly chooseDateInput: Locator;
    public readonly yearMonthLocator: (year: string, month: string) => Locator;
    public readonly woProblemCode: Locator;
    public readonly woAddItemLink: Locator;
    public readonly dialogSaveButton: Locator;
    public readonly confirmationStatusInput: Locator;
    public readonly agreementName: Locator;
    public readonly wkoScheduleButton: Locator;
    public readonly bookingAvilability: Locator;
    public readonly scheduleButton: Locator;
    public readonly scheduleNowButton: Locator;
    public readonly assignedStatus: Locator;
    public readonly scheduleDialogButton: Locator;
    public readonly viewTimetableTitle: Locator;
    public readonly confirmationMessageCloseLocator: Locator;
    public readonly confirmationMessageLocator: Locator;
    public readonly addItemLink: Locator;
    public readonly totalAmount: Locator;
    public readonly itemPriceInput: Locator;

    /**
     * Initializes locators for the Add Agreement page.
     * @param page The Playwright Page object.
     */
    constructor(page: Page) {
        this.addAgreementTitle = locatorUtils.getLocator(page, '//span[contains(text(),"Add New")]/parent::h1[contains(text(),"Agreement")]');
        this.dateInput = (label: string) => locatorUtils.getLocator(page, `//input[@placeholder="${label}"]`);
        this.addAgreementInput = (agreementLabel: string) => locatorUtils.getLocator(page, `//label[contains(text(),"${agreementLabel}")]/parent::*//input`);
        this.saveButton = locatorUtils.getLocator(page, '//input[@value="Save"]');
        this.agreementPeriodCheckbox = (agreementPeriod: string) => locatorUtils.getLocator(page, `//span[@class="check-label" and text()="${agreementPeriod}"]/preceding-sibling::input[@type="checkbox"]`);
        this.chooseDateInput = locatorUtils.getLocator(page, '//span[contains(text(),"Choose")]/following::input[@type="number"]');
        this.yearMonthLocator = (year: string, month: string) => locatorUtils.getLocator(page, `//span[text()='${year}']/parent::*/parent::*/child::div[normalize-space()='${month}']`);
        this.woProblemCode=page.getByRole('columnheader', { name: 'Problem Code' });
        this.woAddItemLink=locatorUtils.getLocator(page, `//td[@class='ng-untouched ng-pristine ng-valid']//a[@title='Add Item'][normalize-space()='Add Item']`);
        this.dialogSaveButton=locatorUtils.getLocator(page, '//button[contains(text(),"Save")]');
        this.confirmationStatusInput=locatorUtils.getLocator(page, '//input[@formcontrolname="confirmation_status"]');
        this.agreementName=locatorUtils.getLocator(page, '//span[@class="agr-name"]');
        this.wkoScheduleButton=locatorUtils.getLocator(page, '//button[@class="btn medium-btn ng-star-inserted"]');
        this.bookingAvilability = locatorUtils.getLocator(page, '//div[@class="fc-event-title-container"]/preceding::a[@style="background-color: rgb(114, 176, 222);"]');
        this.scheduleButton = locatorUtils.getLocator(page, '//button[normalize-space()="Cancel"]/preceding-sibling::button[normalize-space()="Schedule"]');
        this.scheduleNowButton = locatorUtils.getLocator(page, '//button[normalize-space()="Schedule"]');
        this.assignedStatus = locatorUtils.getLocator(page, '//span[@class="assigned status"]');
        this.scheduleDialogButton = locatorUtils.getLocator(page, '//div[@role="dialog"]//button[text()="Schedule"]');
        this.viewTimetableTitle = locatorUtils.getLocator(page, '//span[contains(text(),"Set/View Timetable")]');
        this.confirmationMessageCloseLocator = locatorUtils.getLocator(page, '//*[name()="svg"][@class="p-icon"]/ancestor::button[1]');
        this.confirmationMessageLocator = locatorUtils.getLocator(page, '//ul[@class="ng-star-inserted"]');
        this.addItemLink = locatorUtils.getLocator(page, '//a[@title="Add Item"]');
        this.totalAmount = locatorUtils.getLocator(page, '//span[contains(@class, "total-amount")]');
        this.itemPriceInput = locatorUtils.getLocator(page, '//span[text()="Customize Item"]/following::label[contains(text(),"Price")]/parent::*//input');
    }
}
