import { Locator, Page } from "@playwright/test";
import { locatorUtils } from "../../../../utils/LocatorUtils";

export class TechPayRatesTabLocators {
    public readonly inputByLabelLocator: (labelText: string) => Locator;
    public readonly burdenAmountTextLocator: (burdenLabelText: string) => Locator;

    constructor(page: Page) {
        this.inputByLabelLocator = (labelText: string) => locatorUtils.getLocator(page, `//label[contains(text(),"${labelText}")]/parent::*//input`);
        this.burdenAmountTextLocator = (burdenLabelText: string) => locatorUtils.getLocator(page, `//label[contains(text(),"${burdenLabelText}")]/ancestor::*[contains(@class,"row")][1]//*[starts-with(normalize-space(.),"$")]`);
    }
}
