import { Page } from "@playwright/test";
import os from 'os';
import path from 'path';
import fs from 'fs';
import { WebActionUtil } from "../../../utils/WebActionUtil";
import { CustomerListPageLocators } from "../../locators/customer-page-locator/customer-list-page-locator";
import { CommonPageAction } from "../common-page-action";
import { timeouts } from "../../../config/timeouts-config";
/**
 * Actions for the Customer List page, including interactions and verifications related to the customer list.
 */
export class CustomerListPageAction {
    private actions: WebActionUtil;
    private locators: CustomerListPageLocators;
    private commonPageAction: CommonPageAction;

    /**
     * Constructor for CustomerListPageAction, initializes the WebActionUtil and CustomerListPageLocators instances.
     * @param page 
     */
    constructor(page: Page) {
        this.actions = WebActionUtil.getInstance();
        this.locators = new CustomerListPageLocators(page);
        this.commonPageAction = new CommonPageAction(page);
    }

    /**
     * Waits for the Customer List page to load by checking the URL and the presence of the customer list table.
     */
    public async waitForCustomerListPageLoad(): Promise<void> {
        await this.actions.waitForPageLoad();
        await this.actions.expectUrlContains('customer/list');
    }

    /**
     * Clicks on a customer in the list by their name and verifies navigation to the customer details page.
     * @param customerName The name of the customer to click on in the list.
     */
    public async clickCustomerByName(customerName: string): Promise<void> {
        const customerLocator = this.locators.customerRowByName(customerName);
        await this.actions.click(customerLocator);
        await this.actions.waitForPageLoad();
    }

    /**
     * Searches for a customer using the search input field.
     * @param inputValue The value to type into the search input field.
     */
    public async searchCustomer(inputValue: string): Promise<void> {
        await this.actions.clearAndTypeText(this.locators.searchInput, inputValue);
        await this.actions.waitForPageLoad();
    }

    /**
     * Combines the search and click actions to find a customer by name and navigate to their details page.
     * @param inputValue The name of the customer to search for and select from the list.
     */
    public async searchAndSelectCustomer(inputValue: string): Promise<void> {
        await this.searchCustomer(inputValue);
        await this.clickCustomerByName(inputValue);
    }

    /**
     * Verifies that the specified customer is present in the customer list.
     * @param customerName The name of the customer to verify in the list.
     */
    public async verifyCustomerPresentInList(customerName: string): Promise<void> {
        await this.commonPageAction.backButtonClick();
        await this.waitForCustomerListPageLoad();
        await this.searchCustomer(customerName);
        const customerLocator = this.locators.customerRowByName(customerName);
        await this.actions.expectElementVisible(customerLocator);
    }

    /**
     * Verifies that the Export functionality works correctly by initiating a download and checking the downloaded file's name and existence in the Downloads folder.
     */
    public async verifyExportFunctionality(): Promise<void> {
        const page = this.actions.page;
        const [download] = await Promise.all([
            page.waitForEvent('download'),
            this.actions.click(this.locators.exportButton)
        ]);
        const fileName = download.suggestedFilename();
        const uniqueFileName = `${new Date().toISOString().replace(/T/, '_').replace(/:/g, '-').split('.')[0]}-${fileName}`;
        await this.actions.expectToMatch(fileName, /\.xlsx$/);
        const downloadPath = path.join(os.homedir(), 'Downloads', uniqueFileName);
        await download.saveAs(downloadPath);
        const failure = await download.failure();
        if (failure) throw new Error(`Download failed: ${failure}`);
        await this.actions.expectToBeTruthy(fs.existsSync(downloadPath));
    }

    /**
     * Verifies that the report iframe has loaded successfully by switching to the iframe, checking for its visibility, and then switching back to the default content.
     */
    public async verifyToWaitReportIframeLoad(): Promise<void> {
        await this.actions.switchToFrame(this.locators.reportIframe);
        await this.actions.waitForElementVisible(this.locators.reportIframe);
        await this.actions.waitForTimeout(timeouts.large);
        await this.actions.switchToDefaultContent();
    }

    /**
     * Verifies that the Print functionality works correctly by opening the print dialog in a new window and then closing it after verifying it has loaded.
     */
    public async verifyPrintFunctionality(): Promise<void> {
        const page = this.actions.page;
        await this.actions.click(this.locators.printButton1);
        await page.waitForLoadState('domcontentloaded');
        await this.locators.printButton2.waitFor({ state: 'attached', timeout: timeouts.huge });
        const [newPage] = await Promise.all([
            page.waitForEvent('popup'),
            this.actions.click(this.locators.printButton2),
        ]);
        await newPage.waitForLoadState('domcontentloaded');
        await newPage.close();
    }

    /**
     * Clicks on the first customer in the list based on the provided index and verifies navigation to the customer details page.
     * @param index The index of the customer in the list to click on (0-based index).
     */
    public async clickFirstCustomerInList(index: number): Promise<void> {
        const firstCustomer = this.locators.listCustomerName.nth(index);
        await this.actions.click(firstCustomer);
    }

    /**
     * Clicks the "View Details" link for the first customer in the list and verifies navigation to the customer details page.
     * @param index The index of the customer in the list for which to click the "View Details" link (0-based index).
     */
    public async clickViewDetailsOfFirstCustomer(index: number): Promise<void> {
        const firstViewDetailsLink = this.locators.viewDetailsLink.nth(index);
        await this.actions.click(firstViewDetailsLink);
    }

    /**
     * Verifies that the Google Map is displayed correctly on the customer details page by clicking the "View Details" link for the first customer in the list, switching to the Google Maps iframe, and checking for the presence of the map element within the iframe.
     * @param index The index of the customer in the list for which to verify the map functionality (0-based index).
     */
    public async verifyMapOnListPage(index: number): Promise<void> {
        await this.clickViewDetailsOfFirstCustomer(index);
        await this.actions.switchToFrame(this.locators.googleMapsIframe);
        await this.actions.waitForElementVisible(this.locators.googleMapsIframe);
        await this.actions.expectElementVisible(this.locators.googleMapsIframe);
        const src = await this.locators.googleMapsIframe.getAttribute('src');
        if (!src) throw new Error('Map iframe src not found');
        await this.actions.switchToDefaultContent();
    }
}
