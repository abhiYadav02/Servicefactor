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
    public readonly woAddItemLinkForBillFromOffice: Locator;
    public readonly woAddItemLinkForBillOnInspection: Locator;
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
    public readonly confirmationIcon: Locator;
    public readonly arrowDownIcon: Locator;
    public readonly invoiceDate: Locator;
    public readonly downloadButton: Locator;
    public readonly continueConfirmationButton: Locator;
    public readonly invoiceNumber: Locator;
    public readonly plusButtonLocator: Locator;
    public readonly invoiceNumberOnWoAgreementPage: Locator;
    public readonly renewAgreementButton: Locator;
    public readonly agreementNameByText: (name: string) => Locator;
    public readonly itemLocator: Locator;
    public readonly confirmDialogAcceptButton: Locator;
    public readonly dropdownLocator: Locator;
    public readonly cardPaymentMethodOption: Locator;
    public readonly inspectionDateLocator: (index: number) => Locator;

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
        this.woAddItemLinkForBillFromOffice=locatorUtils.getLocator(page, `//td[@class='ng-untouched ng-pristine ng-valid']//a[@title='Add Item'][normalize-space()='Add Item']`);
        this.woAddItemLinkForBillOnInspection=locatorUtils.getLocator(page, `//td[@class='ng-untouched ng-pristine ng-valid ng-star-inserted']//a[@title='Add Item'][normalize-space()='Add Item']`);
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
        this.confirmationIcon = locatorUtils.getLocator(page, '//th[text()="Confirmation"]/following::span[contains(@class,"icon-checkmark")]');
        this.arrowDownIcon = locatorUtils.getLocator(page, '//span[@class="icon icon-arrow-down"]');
        this.invoiceDate = locatorUtils.getLocator(page, '//h3[@class="inv-date txt-bold"]');
        this.downloadButton = locatorUtils.getLocator(page, '//span[@class="download ng-star-inserted"]');
        this.continueConfirmationButton = locatorUtils.getLocator(page, '//span[text()="Continue Confirmation"]/following::span[text()="Yes"]');
        this.invoiceNumber = locatorUtils.getLocator(page, '//h3[@class="inv-date txt-bold"]/span');
        this.plusButtonLocator = locatorUtils.getLocator(page, '//span[@class="icon icon-plus"]');
        this.invoiceNumberOnWoAgreementPage = locatorUtils.getLocator(page, '//a[contains(@href,"cusinvoice/invoice")]');
        this.renewAgreementButton = locatorUtils.getLocator(page, '//button[contains(text(),"Renew")]');
        this.agreementNameByText = (name: string) => locatorUtils.getLocator(page, `//span[@class="agr-name" and contains(text(),"${name}")]`);
        this.itemLocator = locatorUtils.getLocator(page, '//span[contains(@clas,"drop-item pointer")]');
        this.confirmDialogAcceptButton = locatorUtils.getLocator(page, '//button[contains(@class,"confirm-dialog-accept")]');
        this.dropdownLocator = locatorUtils.getLocator(page, '//div[contains(@class,"dropdown p-component")]');
        this.cardPaymentMethodOption = locatorUtils.getLocator(page, '//li[contains(@aria-label,"Card ending in")]');
        this.inspectionDateLocator = (index: number) => locatorUtils.getLocator(page, `tbody tr:nth-child(${index}) td:nth-child(2)`);
    }
}
