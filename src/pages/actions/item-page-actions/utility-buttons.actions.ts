import { Page } from "@playwright/test";
import { UtilityButtonsLocators } from "../../locators/item-page-locator/utility-buttons.locators";
import { WebActionUtil } from "../../../utils/WebActionUtil";
import { InventoryPageLocator } from "../../locators/item-page-locator/add-items-page-locator";
import { timeouts } from "../../../config/timeouts-config";

export class UtilityButtonsActions {
    private actions: WebActionUtil;
    private utilityButtonsLocators: UtilityButtonsLocators;
    private inventoryPageLocator: InventoryPageLocator;

    /**
     * Initializes the UtilityButtonsActions class with the provided Playwright Page object.
     * @param page The Playwright Page object used to initialize locators and actions.
     */
    constructor(page: Page) {
        this.actions = WebActionUtil.getInstance();
        this.utilityButtonsLocators = new UtilityButtonsLocators(page);
        this.inventoryPageLocator = new InventoryPageLocator(page);
    }

    /**
     * Clicks the first eye button on the item page after ensuring it is visible.
     */
    public async clickFirstEyeButton(): Promise<void> {
        await this.actions.waitForElementVisible(this.utilityButtonsLocators.eyeButton.first());
        await this.actions.click(this.utilityButtonsLocators.eyeButton.first());
    }

    /**
     * Clicks the edit button on the item page after ensuring it is visible.
     */
    public async clickEditButton(): Promise<void> {
        await this.actions.waitForElementVisible(this.utilityButtonsLocators.editButton);
        await this.actions.click(this.utilityButtonsLocators.editButton);
    }

    /**
     * Gets the text of the item name header after ensuring it is visible.
     * @returns A promise resolving to the text of the item name header.
     */
    public async getItemNameHeaderText(): Promise<string> {
        await this.actions.waitForElementVisible(this.utilityButtonsLocators.itemNameHeader);
        return await this.actions.getText(this.utilityButtonsLocators.itemNameHeader);
    }

    /**
     * Updates the value of an input field on the item page.
     * @param fieldName The name of the field to update.
     * @param value The new value for the field.
     */
    public async updateInputField(fieldName: string, value: string): Promise<void> {
        const inputLocator = this.inventoryPageLocator.getItemInputLocator(fieldName).first();
        await this.actions.waitForElementVisible(inputLocator);
        await this.actions.waitForTimeout(timeouts.medium);
        await this.actions.clearInput(inputLocator);
        await this.actions.typeText(inputLocator, value);
        await this.actions.waitForTimeout(timeouts.medium);
    }

    /**
     * Updates the value of a text area field on the item page.
     * @param textAreaLabel The label of the text area to update.
     * @param formControlName The form control name associated with the text area.
     * @param value The new value for the text area field.
     */
    public async updateTextAreaField(textAreaLabel: string, formControlName: string, value: string): Promise<void> {
        const textAreaLocator = this.inventoryPageLocator.textAreaLocator(textAreaLabel, formControlName);
        await this.actions.waitForElementVisible(textAreaLocator);
        await this.actions.waitForTimeout(timeouts.medium);
        await this.actions.clearAndTypeText(textAreaLocator, value);
        await this.actions.waitForTimeout(timeouts.medium);
    }

    /**
     * Updates fields on the item page based on the item type determined from the header text. It updates the cost for inventory and non-inventory items, service charge for service items, and description for flat rate, package, assembly, discount, and subtotal items.
     * @param cost The new cost value for inventory and non-inventory items.
     * @param serviceCharge The new service charge value for service items.
     * @param description The new description value for flat rate, package, assembly, discount, and subtotal items.
     */
    public async updateFieldsInEditMode(cost: string, serviceCharge: string, description: string): Promise<void> {
        const normalizedHeader = await this.getNormalizedHeader();
        switch (normalizedHeader) {
            case "Inventory":
                await this.actions.waitForPageLoad();
                await this.updateInputField('Cost', cost);
                break;
            case "Non Inventory":
                await this.actions.waitForPageLoad();
                await this.updateInputField('Cost', cost);
                break;
            case "service":
                await this.actions.waitForPageLoad();
                await this.updateInputField('Service Charge', serviceCharge);
                break;
            case "Flat Rate":
                await this.actions.waitForPageLoad();
                await this.updateTextAreaField('Description on Sales Form', 'sales_description', description);
                break;
            case "Package":
                await this.actions.waitForPageLoad();
                await this.updateTextAreaField('Description', 'sales_description', description);
                break;
            case "Assembly":
                await this.actions.waitForPageLoad();
                await this.updateTextAreaField('Description on Sales Form', 'sales_description', description);
                break;
            case "Discount":
                await this.actions.waitForPageLoad();
                await this.updateTextAreaField('Purchase Information', 'purchase_description', description);
                break;
            case "subtotal":
                await this.actions.waitForPageLoad();
                await this.updateTextAreaField('Description', 'sales_description', description);
                break;
            default:
                throw new Error(`Unsupported header name: ${normalizedHeader}`);
        }
    }

    /**
     * Retrieves and normalizes the item type from the header text by splitting it on " - " and trimming whitespace. This is used to determine which fields to verify based on the item type.
     * @returns A promise resolving to the normalized header text representing the item type.
     */
    private async getNormalizedHeader(): Promise<string> {
        const headerName = (await this.getItemNameHeaderText()).trim();
        return headerName.replace(/^(View|Edit)\s+Item\s*-?\s*/i, '').trim();
    }

    /**
     * Verifies that the fields on the item page have been updated with the expected values based on the item type determined from the header text.
     * @param cost The expected cost value for inventory and non-inventory items.
     * @param serviceCharge The expected service charge value for service items.
     * @param description The expected description value for flat rate, package, assembly, discount, and subtotal items.
     */
    public async verifyFieldsUpdated(cost: string, serviceCharge: string, description: string): Promise<void> {
        const normalizedHeader = await this.getNormalizedHeader();
        switch (normalizedHeader) {
            case "Inventory":
                await this.actions.waitForTimeout(timeouts.medium);
                const actualCost = await this.actions.getInputValue(this.inventoryPageLocator.getItemInputLocator('Cost').first());
                await this.actions.expectToBe(actualCost, `${cost}00`);
                break;
            case "Non Inventory":
                await this.actions.waitForTimeout(timeouts.medium);
                const actualNonInventoryCost = await this.actions.getInputValue(this.inventoryPageLocator.getItemInputLocator('Cost').first());
                await this.actions.expectToBe(actualNonInventoryCost, `${cost}00`);
                break;
            case "service":
                await this.actions.waitForTimeout(timeouts.medium);
                const actualServiceCharge = await this.actions.getInputValue(this.inventoryPageLocator.getItemInputLocator('Service Charge').first());
                await this.actions.expectToBe(`${actualServiceCharge}00`, `${serviceCharge}00`);
                break;
            case "Flat Rate":
                await this.actions.waitForPageLoad();
                const actualFlatRateDescription = await this.actions.getInputValue(this.inventoryPageLocator.textAreaLocator('Description on Sales Form', 'sales_description'));
                await this.actions.expectToBe(actualFlatRateDescription, description);
                break;
            case "Package":
                await this.actions.waitForPageLoad();
                const actualPackageDescription = await this.actions.getInputValue(this.inventoryPageLocator.textAreaLocator('Description', 'sales_description'));
                await this.actions.expectToBe(actualPackageDescription, description);
                break;
            case "Assembly":
                await this.actions.waitForPageLoad();
                const actualAssemblyDescription = await this.actions.getInputValue(this.inventoryPageLocator.textAreaLocator('Description on Sales Form', 'sales_description'));
                await this.actions.expectToBe(actualAssemblyDescription, description);
                break;
            case "Discount":
                await this.actions.waitForPageLoad();
                const actualDiscountDescription = await this.actions.getInputValue(this.inventoryPageLocator.textAreaLocator('Purchase Information', 'purchase_description'));
                await this.actions.expectToBe(actualDiscountDescription, description);
                break;
            case "subtotal":
                await this.actions.waitForPageLoad();
                const actualSubtotalDescription = await this.actions.getInputValue(this.inventoryPageLocator.textAreaLocator('Description', 'sales_description'));
                await this.actions.expectToBe(actualSubtotalDescription, description);
                break;
            default:
                throw new Error(`Unsupported header name: ${normalizedHeader}`);
        }
    }

    /**
     * Returns the item name of the first data row in the table (column 2).
     * Skips group-header rows and rows where column 2 is absent or empty.
     * @throws Error if no data row with a non-empty item name is found.
     */
    public async getFirstDataRowItemName(): Promise<string> {
        await this.actions.waitForTimeout(timeouts.medium);
        await this.actions.waitForElementReady(this.utilityButtonsLocators.tableRows.first());
        const rowCount = await this.actions.getElementCount(this.utilityButtonsLocators.tableRows);
        for (let i = 1; i <= rowCount; i++) {
            const cellLocator = this.utilityButtonsLocators.itemNameCell(i, 2);
            if ((await this.actions.getElementCount(cellLocator)) === 0) continue;
            const text = (await this.actions.getText(cellLocator)).trim();
            if (text) return text;
        }
        throw new Error('No data row with a non-empty item name found in the table');
    }

    /**
     * Retrieves item name text (column 2) for all data rows via a single bulk read.
     * @returns Non-empty item name strings from every matching cell.
     */
    public async getAllItemNameCellText(): Promise<string[]> {
        await this.actions.waitForTimeout(timeouts.medium);
        await this.actions.waitForElementReady(this.utilityButtonsLocators.tableRows.first());
        const texts = await this.actions.getAllTextContents(this.utilityButtonsLocators.itemNameColumn);
        return texts.filter(t => t.length > 0);
    }

    /**
     * Retrieves last cost text (column 4) for all data rows via a single bulk read.
     * @returns Text strings from every last-cost cell.
     */
    public async getAllLastCostCellText(): Promise<string[]> {
        await this.actions.waitForElementReady(this.utilityButtonsLocators.tableRows.first());
        return await this.actions.getAllTextContents(this.utilityButtonsLocators.lastCostColumn);
    }

    /**
     * Retrieves cost text (column 5) for all data rows via a single bulk read.
     * @returns Text strings from every cost cell.
     */
    public async getAllCostCellText(): Promise<string[]> {
        await this.actions.waitForElementReady(this.utilityButtonsLocators.tableRows.first());
        return await this.actions.getAllTextContents(this.utilityButtonsLocators.costColumn);
    }

    /**
     * Extracts a number from a text string by matching a numeric pattern, removing commas, and parsing it as a float.
     * @param text The text string to extract the number from.
     * @returns  Returns null if no valid number is found.
     */
    private extractNumber(text: string): number | null {
        const match = text.match(/-?[\d,]*\.?\d+/);
        if (!match) return null;
        const num = parseFloat(match[0].replace(/,/g, ''));
        return isNaN(num) ? null : num;
    }

    /**
     * Verifies that the last cost value (column 4) is greater than or equal to the cost value (column 5) for each data row in the table. 
     * It retrieves all last cost and cost texts, extracts numeric values, and asserts the condition for each row while skipping rows with invalid or missing numbers.
     */
    public async verifyLastCostGreaterThanOrEqualToCost(): Promise<void> {
        await this.actions.waitForElementReady(this.utilityButtonsLocators.tableRows.first());
        const lastCostTexts = await this.actions.getAllTextContents(this.utilityButtonsLocators.lastCostColumn);
        const costTexts = await this.actions.getAllTextContents(this.utilityButtonsLocators.costColumn);
        const len = Math.min(lastCostTexts.length, costTexts.length);
        for (let i = 0; i < len; i++) {
            const lastCost = this.extractNumber(lastCostTexts[i]);
            const cost = this.extractNumber(costTexts[i]);
            if (lastCost === null || cost === null) continue;
            await this.actions.expectToBeTruthy(lastCost >= cost);
        }
    }

    /**
     * Updates the value of the new cost input field on the item page. 
     * It waits for the input to be visible before clearing it and typing the new cost value.
     * @param newCost The new cost value to be entered into the new cost input field.
     */
    public async updateNewCostValue(newCost: string): Promise<void> {
        await this.actions.waitForElementReady(this.utilityButtonsLocators.checkboxColumn.first());
        await this.actions.click(this.utilityButtonsLocators.checkboxColumn.first());
        const costInputLocator = this.utilityButtonsLocators.newCostInput.first();
        await this.actions.waitForElementVisible(costInputLocator);
        await this.actions.clearInput(costInputLocator);
        await this.actions.typeText(costInputLocator, newCost);
    }

    /**
     * Updates the cost values for all data rows in the table by clearing and typing the new cost value into each cost input field (column 5) for every row.
     * @param newCost The new cost value to be entered into each cost input field for all data rows in the table.
     */
    public async updateBulkCostValue(tableRows: number, newCost: string): Promise<void> {
        for (let index = 0; index < tableRows; index++) {
            await this.actions.waitForElementReady(this.utilityButtonsLocators.checkboxColumn.nth(index));
            await this.actions.click(this.utilityButtonsLocators.checkboxColumn.nth(index));
            const costInputLocator = this.utilityButtonsLocators.newCostInput.nth(index);
            await this.actions.waitForElementVisible(costInputLocator);
            await this.actions.clearInput(costInputLocator);
            await this.actions.typeText(costInputLocator, newCost);
        }
    }

    /**
     * Verifies that the new cost value in the input field matches the expected new cost value. It waits for the input to be visible before retrieving its value and comparing it to the expected value.
     * @param newCost The expected new cost value to be verified against the value in the input field.
     */
    public async verifyNewCostValue(newCost: string): Promise<void> {
        await this.actions.waitForElementReady(this.inventoryPageLocator.getItemInputLocator('Cost').first());
        const costInputLocator = this.inventoryPageLocator.getItemInputLocator('Cost').first();
        const costValue = await this.actions.getInputValue(costInputLocator);
        const normalizedCostValue = parseFloat(costValue).toFixed(2);
        await this.actions.expectToBe(normalizedCostValue, newCost);
        //Need to Clear with QA to esure will check this here or not.
        // const lastCostInputLocator = this.inventoryPageLocator.getItemInputLocator('Last Cost').first();
        // const lastCostValue = await this.actions.getInputValue(lastCostInputLocator);
        // await this.actions.expectToBeTruthy(lastCostValue >= normalizedCostValue);
    }

    /**
     * Searches for an option in a dropdown associated with a specific label and selects the first matching option. 
     * It types the option value into the dropdown's input field, waits for the dropdown options to be visible, and clicks the first option that appears.
     * @param dropdownLabel The label associated with the dropdown to search within. This is used to locate the correct input field for typing the option value.
     * @param option The option value to be typed into the dropdown's input field for searching. The method will select the first option that matches this value from the dropdown options that appear after typing.
     */
    public async searchAndSelectFirstInDropdown(dropdownLabel: string, option: string): Promise<void> {
        await this.actions.typeText(this.inventoryPageLocator.getItemInputLocator(dropdownLabel).first(), option);
        const dropdownOptionLocator = this.inventoryPageLocator.dropdownOptions.first();
        await this.actions.waitForElementReady(dropdownOptionLocator);
        await this.actions.click(dropdownOptionLocator);
    }

    /**
     * Updates the selling price of an item by clicking the edit button, waiting for the selling price input field to be visible, clearing its current value, and typing the new selling price.
     * @param newSellingPrice The new selling price value to be entered into the selling price input field.
     */
    public async updateSellingPrice(newSellingPrice: string): Promise<void> {
        const sellingPriceInputLocator = this.inventoryPageLocator.getItemInputLocator('Price/Rate').first();
        await this.actions.waitForElementVisible(sellingPriceInputLocator);
        await this.actions.clearInput(sellingPriceInputLocator);
        await this.actions.typeText(sellingPriceInputLocator, newSellingPrice);
    }
}
