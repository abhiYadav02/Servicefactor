import { Page } from "@playwright/test";
import { WebActionUtil } from "../../../utils/WebActionUtil";
import { ItemsListPageLocator } from "../../locators/item-page-locator/items-list-page-locator";
import { CommonPageLocator } from "../../locators/common-page-locator";
import { timeouts } from "../../../config/timeouts-config";
import { InventoryPageLocator } from "../../locators/item-page-locator/add-items-page-locator";

/**
 * Actions for the Items List page.
 */
export class ItemsListPageAction {
    private readonly actions: WebActionUtil;
    private readonly locators: ItemsListPageLocator;
    private readonly commonPageLocators: CommonPageLocator;
    private readonly inventoryPageLocator: InventoryPageLocator;

    /**
     * Constructor for ItemsListPageAction
     * @param page The Playwright Page object
     */
    constructor(page: Page) {
        this.actions = WebActionUtil.getInstance();
        this.locators = new ItemsListPageLocator(page);
        this.commonPageLocators = new CommonPageLocator(page);
        this.inventoryPageLocator = new InventoryPageLocator(page);
    }

    /**
     * Waits for the Items List page to load by checking the URL and the presence of the page title.
     */
    public async waitForItemsListPageLoad(): Promise<void> {
        await this.actions.waitForPageLoad();
        await this.actions.waitForElementVisible(this.locators.pageTitle);
        await this.actions.expectUrlContains('items/list');
    }

    /**
     * Clicks the "Add New Item" button on the Items List page.
     */
    public async clickAddNewItemButton(): Promise<void> {
        await this.waitForItemsListPageLoad();
        await this.actions.waitForElementVisible(this.locators.addNewItemButton);
        await this.actions.click(this.locators.addNewItemButton);
    }

    /**
     * Waits for the Add/Edit Item page to load by checking the presence of the "Add Item" title.
     */
    public async waitForAddEditItemPageLoad(): Promise<void> {
        await this.actions.waitForPageLoad();
        await this.actions.waitForElementVisible(this.commonPageLocators.spanNormalizeTextLocator('Add Item'));
    }

    /**
     * Selects an item from the items list using the filter dropdown.
     * @param itemName The name of the item to select from the list.
     */
    public async selectItemFromList(itemName: string): Promise<void> {
        await this.waitForAddEditItemPageLoad();
        await this.actions.selectOption(this.locators.itemsFilterDropdown, itemName);
        await this.actions.waitForPageLoad();
    }

    /**
     * Searches for an item by name using the search input on the Items List page.
     * @param itemName The name of the item to search for in the items list.
     */
    public async searchItemByName(itemName: string): Promise<void> {
        await this.waitForItemsListPageLoad();
        await this.actions.typeText(this.locators.searchInput, itemName);
        await this.actions.waitForTimeout(timeouts.medium);
    }

    /**
     * Verifies that the specified item is present in the items list by checking the text of the item name link.
     * @param expectedItemName The expected name of the item to verify in the items list.
     */
    public async verifyItemPresentInList(expectedItemName: string): Promise<void> {
        const itemLocator = this.locators.itemNameLink;
        await this.actions.waitForElementVisible(itemLocator);
        const actualItemName = await this.actions.getText(itemLocator);
        await this.actions.expectToBe(actualItemName.trim(), expectedItemName);
    }

    /**
     * Navigates to a specific tab on the items list page by clicking on the corresponding navigation link.
     * @param tabName The name of the tab to navigate to on the items list page (e.g., "Inventory", "Non-Inventory", etc.).
     */
    public async navigateToTabOnListPage(tabName: string): Promise<void> {
        const tabLocator = this.locators.navLink(tabName);
        await this.actions.waitForElementVisible(tabLocator);
        await this.actions.click(tabLocator);
    }

    /**
     * Verifies that the specified item is present on the current tab of the items list page by searching for the item and checking the text of the item name link.
     * @param expectedItemName The expected name of the item to verify on the current tab of the items list page.
     */
    public async verifyItemOnTab(expectedItemName: string): Promise<void> {
        await this.searchItemByName('');
        await this.searchItemByName(expectedItemName);
        const itemLocator = this.locators.itemNameLink;
        await this.actions.waitForElementVisible(itemLocator);
        const actualItemName = await this.actions.getText(itemLocator);
        await this.actions.expectToBe(actualItemName.trim(), expectedItemName);
    }

    /**
     * Uploads an image for the item by interacting with the file upload input on the page.
     * @param imagePath The file path of the image to be uploaded for the item.
     */
    public async uploadImage(imagePath: string): Promise<void> {
        await this.actions.uploadFile(this.locators.fileUploadInput, imagePath);
    }

    /**
     * Applies a search filter on the items list page by clicking the filter button, entering the filter value in the search input, and clicking the apply filter button.
     * @param filterValue The value to filter the items list by.
     */
    public async applySearchFilter(filterValue: string): Promise<void> {
        await this.actions.click(this.locators.itemsFilterButton);
        await this.actions.typeText(this.locators.searchFilterInput, filterValue);
        await this.actions.click(this.locators.applyFilterButton);
    }

    /**
     * Applies a category filter on the items list page by clicking the filter button, selecting the category from the search and select input, and clicking the apply filter button.
     * @param category The category to filter the items list by.
     */
    public async applyFilterByCategory(category: string): Promise<void> {
        await this.actions.click(this.locators.itemsFilterButton);
        await this.actions.typeText(this.locators.searchAndSelectInput, category);
        await this.actions.click(this.commonPageLocators.spanNormalizeTextLocator(category));
        await this.actions.click(this.locators.applyFilterButton);
    }

    /**
     * Clears all applied filters on the items list page by clicking the filter button and then clicking the "Clear All" link to remove all filters.
     */
    public async clearFilters(): Promise<void> {
        const isPanelOpen = await this.actions.isVisible(this.locators.applyFilterButton);
        if (!isPanelOpen) {
            await this.actions.click(this.locators.itemsFilterButton);
        }
        await this.actions.waitForElementVisible(this.locators.clearAllFiltersLink);
        await this.actions.click(this.locators.clearAllFiltersLink);
    }

    /**
     * Verifies that the specified filter has been applied on the items list page by checking for the presence of the "Filters Applied" section and verifying that the applied filter data contains the expected filter name.
     * @param filterName The name of the filter to verify as applied on the items list page.
     */
    public async verifyFiltersApplied(filterName: string): Promise<void> {
        await this.actions.waitForElementVisible(this.locators.filtersApplied);
        const filtersText = await this.actions.getText(this.locators.filterAppliedData);
        await this.actions.expectToContain(filtersText, filterName);
    }

    /**
     * Verifies that the data displayed in the items list matches the expected filter data by locating all elements that match the filter data and asserting that their text content matches the expected filter data.
     * @param filterData The specific filter data to verify as present in the items list (e.g., a specific category name, search term, etc.).
     */
    public async verifyFilterData(filterData: string): Promise<void> {
        const elements = this.commonPageLocators.tdNormalizeTextLocator(filterData);
        const count = await elements.count();
        for (let i = 0; i < count; i++) {
            const text = await elements.nth(i).textContent();
            await this.actions.expectToBe(text?.trim(), filterData);
        }
    }

    /**
     * Clicks the toggle column button for the specified column name on the items list page to show or hide the column, and then confirms the action by clicking the "Okay" button in the confirmation dialog.
     * @param columnName The name of the column to toggle visibility for on the items list page (e.g., "Price", "Cost", "Last Cost", etc.).
     */
    public async clickToggleColumnButton(columnName: string): Promise<void> {
        await this.actions.waitForElementVisible(this.commonPageLocators.spanNormalizeTextLocator('Toggle'));
        await this.actions.waitForElementClickable(this.commonPageLocators.spanNormalizeTextLocator(columnName));
        await this.actions.click(this.commonPageLocators.spanNormalizeTextLocator(columnName));
        await this.actions.click(this.commonPageLocators.buttonContainsTextLocator('Okay'));
    }

    /**
     * Verifies the toggle functionality on the items list page by clicking the "Toggle" button and then checking that the specified column is visible on the page, 
     * indicating that the toggle functionality is working correctly to show or hide columns as expected.
     * @param columnName The name of the column to verify as visible after toggling the visibility on the items list page (e.g., "Price", "Cost", "Last Cost", etc.).
     */
    public async verifyToggleFunctionality(columnName: string): Promise<void> {
        const columnHeader = this.locators.itemHeaderLocator(columnName);
        await this.actions.waitForElementVisible(columnHeader);
        await this.actions.expectElementVisible(columnHeader);
    }

    /**
    * Verifies column toggle behavior by ensuring one column is visible
    * while the other column is hidden.
    * @param visibleColumn - The column expected to be visible
    * @param hiddenColumn - The column expected to be hidden
    */
    public async verifyColumnToggleVisibility(visibleColumn: string, hiddenColumn: string): Promise<void> {
        const visibleHeader = this.locators.itemHeaderLocator(visibleColumn);
        const hiddenHeader = this.locators.itemHeaderLocator(hiddenColumn);
        await this.actions.waitForElementVisible(visibleHeader);
        await this.actions.expectElementVisible(visibleHeader);
        await this.actions.expectElementHidden(hiddenHeader);
    }

    /**
     * Clicks on the item name link in the items list to navigate to the item details page, and waits for the item details page to load by checking for the presence of the item name header text.
     */
    public async clickItemNameLink(): Promise<void> {
        await this.actions.waitForElementReady(this.locators.itemNameLink);
        await this.actions.click(this.locators.itemNameLink);
    }

    /**
     * Clicks on the specified item name link in the items list to navigate to the item details page, and waits for the item details page to load by checking for the presence of the item name header text that matches the specified item name.
     * @param itemName The name of the item to click on in the items list to navigate to its details page.
     */
    public async clickItemName(itemName: string): Promise<void> {
        await this.actions.waitForElementReady(this.locators.itemName(itemName).first());
        await this.actions.click(this.locators.itemName(itemName).first());
    }

    /**
     * Verifies that the updated percentage value is correctly reflected in the item list after performing an update action on an item, by clicking on the item to navigate to its details page, retrieving the actual percentage value from the specified cost label input field, and asserting that it matches the expected percentage value.
     * @param costLabel The label of the cost field to retrieve the updated percentage value from (e.g., "Cost").
     * @param percentageValue The expected percentage value that should be reflected in the item list after the update action is performed.
     * @param percentage The percentage increase to apply.
     * @param increaseOrDecrease Whether the percentage is an increase or decrease.
     */
    public async verifyUpdatedPercentageValue(costLabel: string, percentageValue: string, percentage: string, increaseOrDecrease: string): Promise<void> {
        switch (increaseOrDecrease.toLowerCase()) {
            case 'increase':
                const expectedIncreasePercentageValue = parseFloat(percentageValue) + parseFloat(percentageValue) * parseFloat(percentage) / 100;
                await this.actions.waitForTimeout(timeouts.medium);
                const actualPercentageIncreaseValue = await this.actions.getInputValue(this.inventoryPageLocator.getItemInputLocator(costLabel).first());
                await this.actions.expectToBe(parseFloat(actualPercentageIncreaseValue.trim()).toFixed(2), expectedIncreasePercentageValue.toFixed(2));
                break;
            case 'decrease':
                const expectedDecreasePercentageValue = parseFloat(percentageValue) - parseFloat(percentageValue) * parseFloat(percentage) / 100;
                await this.actions.waitForTimeout(timeouts.medium);
                const actualPercentageDecreaseValue = await this.actions.getInputValue(this.inventoryPageLocator.getItemInputLocator(costLabel).first());
                await this.actions.expectToBe(parseFloat(actualPercentageDecreaseValue.trim()).toFixed(2), expectedDecreasePercentageValue.toFixed(2));
                break;
            default:
                throw new Error(`Invalid increaseOrDecrease value: ${increaseOrDecrease}`);
        }
    }

    /**
     * Verifies that the updated flat amount value is correctly reflected in the item list after performing an update action on an item, 
     * by clicking on the item to navigate to its details page, retrieving the actual flat amount value from the specified cost label input field, 
     * and asserting that it matches the expected flat amount value.
     * @param costLabel The label of the cost field to retrieve the updated flat amount value from (e.g., "Cost").
     * @param dollarAmountValue The original dollar amount value before the update action is performed.
     * @param updatedDollerAmount The expected flat amount value that should be reflected in the item list after the update action is performed, calculated by adding the original dollar amount value and the flat amount increase.
     * @param increaseOrDecrease Whether the flat amount is an increase or decrease.
     */
    public async verifyUpdatedDollerAmountValue(costLabel: string, dollarAmountValue: string, updatedDollerAmount: string, increaseOrDecrease: string): Promise<void> {
        let expectedFlatAmountValue;
        switch (increaseOrDecrease.toLowerCase()) {
            case 'increase':
                expectedFlatAmountValue = parseFloat(updatedDollerAmount) + parseFloat(dollarAmountValue);
                break;
            case 'decrease':
                expectedFlatAmountValue = parseFloat(dollarAmountValue) - parseFloat(updatedDollerAmount);
                break;
            default:
                throw new Error(`Invalid increaseOrDecrease value: ${increaseOrDecrease}`);
        }
        await this.actions.waitForTimeout(timeouts.medium);
        const actualFlatAmountValue = await this.actions.getInputValue(this.inventoryPageLocator.getItemInputLocator(costLabel).first());
        await this.actions.expectToBe(parseFloat(actualFlatAmountValue.trim()).toFixed(2), expectedFlatAmountValue.toFixed(2));
    }
}
