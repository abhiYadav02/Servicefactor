import { Locator, Page } from "@playwright/test";
import { locatorUtils } from "../../../utils/LocatorUtils";

/**
 * Locators for the Items List page.
 */
export class ItemsListPageLocator {
    public readonly addNewItemButton: Locator;
    public readonly pageTitle: Locator;
    public readonly itemsFilterDropdown: Locator;
    public readonly searchInput: Locator;
    public readonly itemNameLink: Locator;
    public readonly itemName: (itemName: string) => Locator;
    public readonly navLink: (tabName: string) => Locator;
    public readonly fileUploadInput: Locator;
    public readonly itemsFilterButton: Locator;
    public readonly searchFilterInput: Locator;
    public readonly applyFilterButton: Locator;
    public readonly filtersApplied: Locator;
    public readonly filterAppliedData: Locator;
    public readonly searchAndSelectInput: Locator;
    public readonly clearAllFiltersLink: Locator;
    public readonly itemHeaderLocator: (headerName: string) => Locator;

    /**
     * Initializes locators for the Items List page.
     * @param page The Playwright Page object.
     */
    constructor(page: Page) {
        this.pageTitle = locatorUtils.getLocator(page, '//h1[contains(text(),"Items")]');
        this.addNewItemButton = locatorUtils.getLocator(page, '//span[@class="icon-plus"]/parent::button[ normalize-space()="Add"]');
        this.itemsFilterDropdown = locatorUtils.getLocator(page, '//select[contains(@class,"form-control custom-form-control")]');
        this.searchInput = locatorUtils.getLocator(page, '//input[@name="search"]');
        this.itemNameLink = locatorUtils.getLocator(page, '//a[@class="table-action-link item-name"]');
        this.itemName= (itemName: string) =>locatorUtils.getLocator(page, `//a[contains(text(),"${itemName}")]`);
        this.navLink = (tabName: string) => locatorUtils.getLocator(page, `//a[contains(@class,"nav-link") and normalize-space()="${tabName}"]`);
        this.fileUploadInput = locatorUtils.getLocator(page, '//input[@class="file-upload ng-star-inserted"]');
        this.itemsFilterButton = locatorUtils.getLocator(page, '//span[@class="icon icon-filter"]');
        this.searchFilterInput = locatorUtils.getLocator(page, '//div[@class="search-box"]/input');
        this.applyFilterButton = locatorUtils.getLocator(page, '//button[contains(@class,"btn apply-filter") and text()="GO"]');
        this.filtersApplied = locatorUtils.getLocator(page, '//div[contains(text(),"Filters Applied")]');
        this.filterAppliedData = locatorUtils.getLocator(page, '//div[contains(@class,"filter-applied-data")]');
        this.searchAndSelectInput = locatorUtils.getLocator(page, '//input[@placeholder="Search and select"]');
        this.clearAllFiltersLink = locatorUtils.getLocator(page, '//div[@class="filter-head"]/descendant::a[contains(text(),"Clear All")]');
        this.itemHeaderLocator = (headerName: string) => locatorUtils.getLocator(page, `//tr[@class="ng-star-inserted"]/th[normalize-space()="${headerName}"]`);
    }
}