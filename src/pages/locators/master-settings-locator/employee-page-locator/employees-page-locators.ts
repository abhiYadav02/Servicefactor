import { Locator, Page } from "@playwright/test";
import { locatorUtils } from "../../../../utils/LocatorUtils";

/**
 * Employees Page Locators
 */
export class EmployeePageLocators {
    public readonly createEmployeeTitleLocator: Locator;
    public readonly textareaLocator: (labelText: string) => Locator;
    public readonly richTextParagraphLocator: Locator;
    public readonly defaultClassSelectLocator: Locator;
    public readonly preferredWeatherLocationSelectLocator: Locator;
    public readonly officeAccessLabelLocator: Locator;
    public readonly defaultDispatchBoardSelectLocator: Locator;
    public readonly selectLocator: (labelText: string) => Locator;
    public readonly startingLocationCheckboxLocator: Locator;
    public readonly gpsColorPickerGradientLocator: Locator;
    public readonly gpsColorPickerTriggerLocator: Locator;
    public readonly fileUploadHiddenInputLocator: Locator;
    public readonly activeStatusLabelLocator: Locator;
    public readonly loginAccessStatusLabelLocator: Locator;
    public readonly employeeNameLocator: (employeeName: string) => Locator;
    public readonly dispatchBoardSelectLocator: Locator;
    public readonly confirmDialogAcceptButton: Locator;
    public readonly officeAccessLabel: Locator;
    public readonly duplicateEmailErrorMessageLocator: Locator;

    /**
     * Initializes locators for the Employees page.
     * @param page  The Playwright Page object.
     */
    constructor(page: Page) {
        this.createEmployeeTitleLocator = locatorUtils.getLocator(page, '//h1[contains(text(),"Employee")]/child::span[text()="Create"]');
        this.textareaLocator = (labelText: string) => locatorUtils.getLocator(page, `//label[contains(text(),"${labelText}")]/parent::*//textarea`);
        this.richTextParagraphLocator = locatorUtils.getLocator(page, '//div[@role="textbox"]/p');
        this.defaultClassSelectLocator = locatorUtils.getLocator(page, '//select[@formcontrolname="default_class"]');
        this.preferredWeatherLocationSelectLocator = locatorUtils.getLocator(page, '//select[@formcontrolname="preferred_weather_location_id"]');
        this.defaultDispatchBoardSelectLocator = locatorUtils.getLocator(page, '//div[@formgroupname="default_dispatch_board"]/select');
        this.selectLocator = (labelText: string) => locatorUtils.getLocator(page, `//label[contains(text(),"${labelText}")]/parent::*//select`);
        this.startingLocationCheckboxLocator = locatorUtils.getLocator(page, '//input[@formcontrolname="starting_location" and @type="checkbox"]');
        this.gpsColorPickerGradientLocator = locatorUtils.getLocator(page, '//div[contains(@class,"p-colorpicker-content")]/div[contains(@class,"p-colorpicker-hue")]/div');
        this.gpsColorPickerTriggerLocator = locatorUtils.getLocator(page, '//label[contains(text(),"GPS Marker Color")]/parent::*//input[contains(@class,"p-colorpicker-preview")]');
        this.fileUploadHiddenInputLocator = locatorUtils.getLocator(page, '//input[@class="file-upload-hidden"]');
        this.activeStatusLabelLocator = locatorUtils.getLocator(page, '//input[@formcontrolname="active"]/following-sibling::label[@class="onoffswitch-label"]');
        this.loginAccessStatusLabelLocator = locatorUtils.getLocator(page, '//input[@id="loginaccessswitch"]/following-sibling::label[@class="onoffswitch-label"]');
        this.officeAccessLabelLocator = locatorUtils.getLocator(page, '//input[@id="officeAccess"]/following-sibling::label[@class="onoffswitch-label"]');
        this.employeeNameLocator = (employeeName: string) => locatorUtils.getLocator(page, `//div[@class="tech-name-wrap"]/h2[@title="${employeeName}"]`);
        this.dispatchBoardSelectLocator = locatorUtils.getLocator(page, '//h1[contains(text(),"Dispatch Board")]/parent::*//select');
        this.confirmDialogAcceptButton = locatorUtils.getLocator(page, '//button[contains(@class,"confirm-dialog-accept")]');
        this.officeAccessLabel = locatorUtils.getLocator(page, '//input[contains(@id,"office") and @type="checkbox"]/parent::*/label');
        this.duplicateEmailErrorMessageLocator = locatorUtils.getLocator(page, '//div[contains(@class,"error validation-msg")]');
    }
}
