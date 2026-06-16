import { Locator, Page } from "@playwright/test";
import { locatorUtils } from "../../../../utils/LocatorUtils";

/**
 * Locators for the Equipment Model page in the Master Settings section.
 */
export class EquipmentModelLocator {
    public readonly viewButton: Locator;
    public readonly editButton: Locator;
    public readonly labourWarrantyPeriodSelect: Locator;
    public readonly partsWarrantyPeriodSelect: Locator;
    public readonly urlLink: Locator;

    /**
     * Initializes locators for the Equipment Model page.
     * @param page The Playwright Page object.
     */
    constructor(page: Page) {
        this.viewButton = locatorUtils.getLocator(page, '//tr[@class="ng-star-inserted"]/descendant::span[@class="icon icon-eye"]');
        this.editButton = locatorUtils.getLocator(page, '//tr[@class="ng-star-inserted"]/descendant::span[@class="icon icon-pencil"]');
        this.labourWarrantyPeriodSelect = locatorUtils.getLocator(page, '//select[@formcontrolname="labour_warranty_period"]');
        this.partsWarrantyPeriodSelect = locatorUtils.getLocator(page, '//select[@formcontrolname="parts_warranty_period"]');
        this.urlLink = locatorUtils.getLocator(page, '//li[contains(@class,"block block-custom")]/a');
    }
}