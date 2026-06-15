import { Locator, Page } from "@playwright/test";
import { locatorUtils } from "../../../utils/LocatorUtils";

/**
 * Locators for the Customer List page.
 */
export class CustomerListPageLocators {
    public readonly customerRowByName: (customerName: string) => Locator;
    public readonly searchInput: Locator;
    public readonly printButton1: Locator;
    public readonly printButton2: Locator;
    public readonly exportButton: Locator;
    public readonly listCustomerName: Locator;
    public readonly viewDetailsLink: Locator;
    public readonly reportIframe: Locator;
    public readonly googleMapsIframe: Locator;

    /**
     * Initializes locators for the Customer List page.
     * @param page The Playwright Page object.
     */
    constructor(page: Page) {
        this.customerRowByName = (customerName: string) => page.locator('a.customer-name').filter({ hasText: customerName });
        this.searchInput = locatorUtils.getLocator(page, 'input[placeholder="Search By Name, Address"]');
        this.printButton2 = locatorUtils.getLocator(page, '//button[@icon="pi pi-print"]');
        this.printButton1 = locatorUtils.getLocator(page, '//button[contains(@class,"btn medium-btn print-export") and contains(text(),"Print")]');
        this.exportButton = locatorUtils.getLocator(page, '//button[contains(@class,"btn medium-btn print-export") and contains(text(),"Export")]');
        this.listCustomerName = locatorUtils.getLocator(page, '//a[contains(@class,"customer-name")]//span');
        this.viewDetailsLink = locatorUtils.getLocator(page, '//a[@title="View Details"]');
        this.reportIframe = locatorUtils.getLocator(page, 'iframe[title="report"]');
         this.googleMapsIframe = locatorUtils.getLocator(page, 'iframe[src*="google.com/maps"]');
    }
}
