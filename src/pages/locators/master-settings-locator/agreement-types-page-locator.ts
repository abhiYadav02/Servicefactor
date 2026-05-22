import { Locator, Page } from "@playwright/test";
import { locatorUtils } from "../../../utils/LocatorUtils";


export class AgreementTypesPageLocator {
    public readonly problemCodeSelect: Locator;
    public readonly classSelect: Locator;
    
    constructor(page: Page) {
        this.problemCodeSelect = locatorUtils.getLocator(page, '[formcontrolname="problem_code"] option:checked');
        this.classSelect = locatorUtils.getLocator(page, '[formcontrolname="class"] option:checked');
    }
}
