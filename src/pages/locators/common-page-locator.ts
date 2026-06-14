import { Locator, Page } from "@playwright/test";
import { locatorUtils } from "../../utils/LocatorUtils";

/**
 * Common Page Locators
 */
export class CommonPageLocator {
    public readonly titleLocator: (title: string) => Locator;
    public readonly linkTextLocator: (linkText: string) => Locator;
    public readonly linkTitleLocator: (linkTitle: string) => Locator;
    public readonly containsTextLocator: (text: string) => Locator;
    public readonly buttonLocator: (buttonText: string) => Locator;
    public readonly divTextLocator: (divText: string) => Locator;
    public readonly divTitleLocator: (title: string) => Locator;
    public readonly spanTextLocator: (spanText: string) => Locator;
    public readonly spanNormalizeTextLocator: (spanText: string) => Locator;
    public readonly h1titleLocator: (title: string) => Locator;
    public readonly backButton: Locator;
    public readonly labelLocator: (labelText: string) => Locator;
    public readonly confirmationYesButton: Locator;
    public readonly confirmationNoButton: Locator;
    public readonly editButton: Locator;
    public readonly closeButton: Locator;
    public readonly sidebarMenu: (sidebarMenu: string) => Locator;
    public readonly masterMenu: (masterMenu: string) => Locator;
    public readonly editCustomerLink: Locator;
    public readonly buttonContainsTextLocator: (buttonText: string) => Locator;
    public readonly h1TextLocator: (text: string) => Locator;
    public readonly h2TextLocator: (text: string) => Locator;
    public readonly h3TextLocator: (text: string) => Locator;
    public readonly h4TextLocator: (text: string) => Locator;
    public readonly h5TextLocator: (text: string) => Locator;
    public readonly dayOfMonth: (day: string) => Locator;
    public readonly successToastMessage: Locator;
    public readonly successToastCloseButton: Locator;
    public readonly tdNormalizeTextLocator: (text: string) => Locator;
    public readonly inputPlaceholderLocator: (text: string) => Locator;
    public readonly toastDetailLocator: Locator;
    public readonly dropdownOptionLocator: Locator;
    public readonly confirmationMessageLocator: Locator;
    public readonly viewDetailsIcon: Locator;
    public readonly listItemLocator: (text: string) => Locator;
    public readonly labelContainsLocator: (text: string) => Locator;
    public readonly tableActionLink: Locator;
    public readonly editButtonLocator: Locator;
    public readonly dialogHeaderCloseButton: Locator;
    public readonly saveButtonLocator: Locator;
    public readonly minimizeChatButton: Locator;
    public readonly searchInput: Locator;
    public readonly editTableActionLink: Locator;

    /**
     * Initializes common locators used across multiple pages.
     * @param page The Playwright Page object.
     */
    constructor(page: Page) {
        this.titleLocator = (title: string) => locatorUtils.getElementByTitle(page, title);
        this.linkTextLocator = (linkText: string) => locatorUtils.getLocator(page, `//a[contains(text(),"${linkText}")]`);
        this.linkTitleLocator = (linkTitle: string) => locatorUtils.getLocator(page, `//a[@title="${linkTitle}"]`);
        this.containsTextLocator = (text: string) => locatorUtils.getElementByTextContains(page, text);
        this.buttonLocator = (buttonText: string) => locatorUtils.getElementByRole(page, 'button', buttonText);
        this.divTextLocator = (divText: string) => locatorUtils.getLocator(page, `//div[text()="${divText}"]`);
        this.divTitleLocator = (title: string) => locatorUtils.getLocator(page, `//div[@title="${title}"]`);
        this.spanTextLocator = (spanText: string) => locatorUtils.getLocator(page, `//span[text()="${spanText}"]`);
        this.spanNormalizeTextLocator = (spanText: string) => locatorUtils.getLocator(page, `//span[normalize-space()="${spanText}"]`);
        this.backButton = locatorUtils.getLocator(page, '//i[contains(@class,"icon icon-arrow")]/parent::a[normalize-space()="Back"]');
        this.labelLocator = (labelText: string) => locatorUtils.getLocator(page, `//label[text()="${labelText}"]`);
        this.confirmationYesButton = locatorUtils.getLocator(page, '//span[text()="Yes"]/parent::button');
        this.confirmationNoButton = locatorUtils.getLocator(page, '//span[text()="No"]/parent::button');
        this.editButton = locatorUtils.getLocator(page, '//button[contains(@class,"edit-cstr-btn")]');
        this.closeButton = locatorUtils.getLocator(page, '//button[@aria-label="Close"]');
        this.h1titleLocator = (title: string) => locatorUtils.getLocator(page, `//h1[contains(text(),"${title}")]`);
        this.sidebarMenu = (sidebarMenu: string) => locatorUtils.getLocator(page, `//div[@class="sidebar-wrapper"]/descendant::a[contains(text(),"${sidebarMenu}")]`);
        this.masterMenu = (masterMenu: string) => locatorUtils.getLocator(page, `//div[@class="master-menu"]/descendant::a[text()="${masterMenu}"]`);
        this.editCustomerLink = page.locator('a[title="Edit customer"]');
        this.buttonContainsTextLocator = (buttonText: string) => locatorUtils.getLocator(page, `//button[normalize-space()="${buttonText}"]`);
        this.h1TextLocator = (text: string) => locatorUtils.getLocator(page, `//h1[normalize-space()="${text}"]`);
        this.h2TextLocator = (text: string) => locatorUtils.getLocator(page, `//h2[normalize-space()="${text}"]`);
        this.h3TextLocator = (text: string) => locatorUtils.getLocator(page, `//h3[normalize-space()="${text}"]`);
        this.h4TextLocator = (text: string) => locatorUtils.getLocator(page, `//h4[normalize-space()="${text}"]`);
        this.h5TextLocator = (text: string) => locatorUtils.getLocator(page, `//h5[normalize-space()="${text}"]`);
        this.dayOfMonth = (day: string) => locatorUtils.getLocator(page, `//table[contains(@class,'p-datepicker-calendar')]//td[@aria-label='${day}' and not(contains(@class,'other-month'))]`);
        this.successToastMessage = locatorUtils.getLocator(page, '//div[text()="Success"]/following-sibling::div[text()="Saved successfully"]');
        this.successToastCloseButton = locatorUtils.getLocator(page, '//div[text()="Success"]/ancestor::div[contains(@class,"p-toast-message")]//button');
        this.tdNormalizeTextLocator = (text: string) => locatorUtils.getLocator(page, `//td[normalize-space()="${text}"]`);
        this.inputPlaceholderLocator = (text: string) => locatorUtils.getLocator(page, `//label[contains(text(),"${text}")]/parent::*//input`);
        this.toastDetailLocator = locatorUtils.getLocator(page, '//div[contains(@class,"p-toast-detail")]');
        this.dropdownOptionLocator = locatorUtils.getLocator(page, '//ul[@role="listbox"]/li[@role="option"]');
        this.confirmationMessageLocator = locatorUtils.getLocator(page, '//span[contains(@class,"p-confirm-dialog-message")]');
        this.viewDetailsIcon = locatorUtils.getLocator(page, '//span[normalize-space()="Active"]/following::span[@class="icon icon-eye"]');
        this.listItemLocator = (text: string) => locatorUtils.getLocator(page, `//li[@aria-label="${text}"]`);
        this.labelContainsLocator = (text: string) => locatorUtils.getLocator(page, `//label[contains(text(),"${text}")]`);
        this.tableActionLink = locatorUtils.getLocator(page, '//a[@class="table-action-link row-link"]');
        this.editButtonLocator = locatorUtils.getLocator(page, '//input[@value="Edit"]');
        this.dialogHeaderCloseButton = locatorUtils.getLocator(page, '//button[contains(@class, "dialog-header-close")]');
        this.saveButtonLocator = locatorUtils.getLocator(page, '//input[@value="Save"]');
        this.minimizeChatButton = page.frameLocator('//iframe[@title="SalesIQ Chatwindow"]').locator('//div[@aria-label="Minimize live chat window"]');
        this.searchInput = locatorUtils.getLocator(page, '//input[@name="search"]');
        this.editTableActionLink = locatorUtils.getLocator(page, '//a[@title="Edit"]');
    }
}