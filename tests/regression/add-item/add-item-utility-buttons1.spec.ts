import { ConfigUtil } from "../../../src/config/config";
import { test } from "../../../src/fixtures/testFixtures";
import { addItemData, ItemData } from "../../../src/test-data/customer.data";
import { RandomImageUtil } from "../../../src/utils/RandomImageUtil";

let itemData: ItemData;
let image: string;

test.describe("Add Item Utility Buttons Regression Tests", { tag: ['@regression', '@web'] }, () => {
    test("Verify Update Utility functionality on Item List Page for Inventory Items with cost and sell prices", async ({ loginPage, homePage, inventoryPageAction, itemsListPageAction, utilityUpdateAction, commonPage }) => {

        itemData = addItemData();
        image = RandomImageUtil.generateRandomImage();
        await loginPage.navigateToLoginPage();
        await loginPage.performLogin(ConfigUtil.getEnvVar('USER'), ConfigUtil.getEnvVar('PASSWORD'));
        await loginPage.verifyErrorMessageDisplayed();
        await homePage.verifyHomePageLoaded();

        await homePage.navigateToItemSection();
        await itemsListPageAction.clickAddNewItemButton();
        await itemsListPageAction.selectItemFromList('Inventory');
        await inventoryPageAction.fillItemInformationSection(
            'Item Name/Number', itemData.itemName,
            'Category', ' ',
            'Manufacturer’s Part Number', itemData.partNumber
        );

        const categoryValue = await inventoryPageAction.getCategoryInputValue('Category');
        await itemsListPageAction.uploadImage(image);
        await inventoryPageAction.fillInventoryInformations(
            'Asset Account', ' ',
            'Total Quantity', itemData.quantity
        );
        await inventoryPageAction.verifyQtyAvailable(itemData.quantity);
        await inventoryPageAction.fillPurchasingInformations(
            'Cost', itemData.cost,
            'Cogs Account', ' ',
            'Prefered Vendor', ' ',
            'Material',
            'Weighted Average Cost', itemData.cost,
            'Last Cost', itemData.cost,
            'Fixed',
            'Purchase Information', 'purchase_description', itemData.purchaseInformation,
        );
        const costValue = await inventoryPageAction.getCategoryInputValue('Cost');
        await inventoryPageAction.fillSalesInformations(
            'Price/Rate', itemData.cost,
            'Income Account', ' ',
            'Apply S/A Discount',
            'Sales Information', 'sales_description', itemData.purchaseInformation
        );
        await inventoryPageAction.fillLinksSection(
            'URL', itemData.url,
            'Description', itemData.description,
            'Add'
        );
        await inventoryPageAction.clickSaveButton();
        await inventoryPageAction.verifyItemSavedSuccessfully();
        await itemsListPageAction.searchItemByName(itemData.itemName);
        await itemsListPageAction.verifyItemPresentInList(itemData.itemName);

        await itemsListPageAction.navigateToTabOnListPage('Inventory');
        await itemsListPageAction.verifyItemOnTab(itemData.itemName);

        await test.step('TC001: Verify that the data is updated, a success toast message is displayed, and the increased Percent cost is reflected correctly in the Inventory items.', async () => {
            await commonPage.clickButtonByText('Update Utility');
            await utilityUpdateAction.verifyUpdateUtilitySectionVisible();
            await utilityUpdateAction.checkItemCheckbox('Non inventory items');// Unchecking Non Inventory items as by default it is checked
            await utilityUpdateAction.updateItemWithPercentage('Inventory items', 'Increase', 'Cost', 'percent', itemData.percentage);
            await utilityUpdateAction.selectItemType('All');
            await utilityUpdateAction.selectVendor('All Vendors', ' ');
            await utilityUpdateAction.selectCategory(categoryValue);
            await utilityUpdateAction.verifyUpdatedValueInTable(categoryValue, 'percent', itemData.percentage);
            await utilityUpdateAction.clickProcessButton();
            await utilityUpdateAction.verifyItemUpdateSuccessfully();
            await commonPage.backButtonClick();
            await itemsListPageAction.searchItemByName(itemData.itemName);
            await itemsListPageAction.verifyItemPresentInList(itemData.itemName);
            await itemsListPageAction.clickItemNameLink();
            await itemsListPageAction.verifyUpdatedPercentageValue('Cost', costValue, itemData.percentage, 'Increase');
        });

        await test.step('TC002: Verify that the data is updated, a success toast message is displayed, and the increased dollar Amount cost is reflected correctly in the Inventory items.', async () => {
            const costValue = await inventoryPageAction.getCategoryInputValue('Cost');
            await commonPage.backButtonClick();
            await commonPage.clickButtonByText('Update Utility');
            await utilityUpdateAction.verifyUpdateUtilitySectionVisible();
            await utilityUpdateAction.checkItemCheckbox('Non inventory items');// Unchecking Non Inventory items as by default it is checked
            await utilityUpdateAction.updateItemWithFlatAmount('Inventory items', 'Increase', 'Cost', 'amount', itemData.cost);
            await utilityUpdateAction.selectItemType('All');
            await utilityUpdateAction.selectVendor('All Vendors', ' ');
            await utilityUpdateAction.selectCategory(categoryValue);
            await utilityUpdateAction.verifyUpdatedValueInTable(categoryValue, 'amount', itemData.cost);
            await utilityUpdateAction.clickProcessButton();
            await utilityUpdateAction.verifyItemUpdateSuccessfully();
            await commonPage.backButtonClick();
            await itemsListPageAction.searchItemByName(itemData.itemName);
            await itemsListPageAction.verifyItemPresentInList(itemData.itemName);
            await itemsListPageAction.clickItemNameLink();
            await itemsListPageAction.verifyUpdatedDollerAmountValue('Cost', costValue, itemData.cost, 'Increase');
        });

        await test.step('TC003: Verify that the data is updated, a success toast message is displayed, and the decreased Percent cost is reflected correctly in the Inventory items.', async () => {
            const costValue = await inventoryPageAction.getCategoryInputValue('Cost');
            await commonPage.backButtonClick();
            await commonPage.clickButtonByText('Update Utility');
            await utilityUpdateAction.verifyUpdateUtilitySectionVisible();
            await utilityUpdateAction.checkItemCheckbox('Non inventory items');// Unchecking Non Inventory items as by default it is checked
            await utilityUpdateAction.updateItemWithPercentage('Inventory items', 'Decrease', 'Cost', 'percent', itemData.percentage);
            await utilityUpdateAction.selectItemType('All');
            await utilityUpdateAction.selectVendor('All Vendors', ' ');
            await utilityUpdateAction.selectCategory(categoryValue);
            await utilityUpdateAction.verifyUpdatedValueInTable(categoryValue, 'percent', itemData.percentage);
            await utilityUpdateAction.clickProcessButton();
            await utilityUpdateAction.verifyItemUpdateSuccessfully();
            await commonPage.backButtonClick();
            await itemsListPageAction.searchItemByName(itemData.itemName);
            await itemsListPageAction.verifyItemPresentInList(itemData.itemName);
            await itemsListPageAction.clickItemNameLink();
            await itemsListPageAction.verifyUpdatedPercentageValue('Cost', costValue, itemData.percentage, 'Decrease');
        });

        await test.step('TC004: Verify that the data is updated, a success toast message is displayed, and the Decreased dollar Amount cost is reflected correctly in the Inventory items.', async () => {
            const costValue = await inventoryPageAction.getCategoryInputValue('Cost');
            await commonPage.backButtonClick();
            await commonPage.clickButtonByText('Update Utility');
            await utilityUpdateAction.verifyUpdateUtilitySectionVisible();
            await utilityUpdateAction.checkItemCheckbox('Non inventory items');// Unchecking Non Inventory items as by default it is checked
            await utilityUpdateAction.updateItemWithFlatAmount('Inventory items', 'Decrease', 'Cost', 'amount', itemData.cost);
            await utilityUpdateAction.selectItemType('All');
            await utilityUpdateAction.selectVendor('All Vendors', ' ');
            await utilityUpdateAction.selectCategory(categoryValue);
            await utilityUpdateAction.verifyUpdatedValueInTable(categoryValue, 'amount', itemData.cost);
            await utilityUpdateAction.clickProcessButton();
            await utilityUpdateAction.verifyItemUpdateSuccessfully();
            await commonPage.backButtonClick();
            await itemsListPageAction.searchItemByName(itemData.itemName);
            await itemsListPageAction.verifyItemPresentInList(itemData.itemName);
            await itemsListPageAction.clickItemNameLink();
            await itemsListPageAction.verifyUpdatedDollerAmountValue('Cost', costValue, itemData.cost, 'Decrease');
        });

        await test.step('TC005: Verify that the data is updated, a success toast message is displayed, and the increased Percent sell price is reflected correctly in the Inventory items.', async () => {
            const sellPrice = await inventoryPageAction.getCategoryInputValue('Price/Rate');
            await commonPage.backButtonClick();
            await commonPage.clickButtonByText('Update Utility');
            await utilityUpdateAction.verifyUpdateUtilitySectionVisible();
            await utilityUpdateAction.checkItemCheckbox('Non inventory items');// Unchecking Non Inventory items as by default it is checked
            await utilityUpdateAction.updateItemWithPercentage('Inventory items', 'Increase', 'Sell price', 'percent', itemData.percentage);
            await utilityUpdateAction.selectItemType('All');
            await utilityUpdateAction.selectVendor('All Vendors', ' ');
            await utilityUpdateAction.selectCategory(categoryValue);
            await utilityUpdateAction.verifyUpdatedValueInTable(categoryValue, 'percent', itemData.percentage);
            await utilityUpdateAction.clickProcessButton();
            await utilityUpdateAction.verifyItemUpdateSuccessfully();
            await commonPage.backButtonClick();
            await itemsListPageAction.searchItemByName(itemData.itemName);
            await itemsListPageAction.verifyItemPresentInList(itemData.itemName);
            await itemsListPageAction.clickItemNameLink();
            await itemsListPageAction.verifyUpdatedPercentageValue('Price/Rate', sellPrice, itemData.percentage, 'Increase');
        });

        await test.step('TC006: Verify that the data is updated, a success toast message is displayed, and the increased dollar Amount sell price is reflected correctly in the Inventory items.', async () => {
            const sellPrice = await inventoryPageAction.getCategoryInputValue('Price/Rate');
            await commonPage.backButtonClick();
            await commonPage.clickButtonByText('Update Utility');
            await utilityUpdateAction.verifyUpdateUtilitySectionVisible();
            await utilityUpdateAction.checkItemCheckbox('Non inventory items');// Unchecking Non Inventory items as by default it is checked
            await utilityUpdateAction.updateItemWithFlatAmount('Inventory items', 'Increase', 'Sell price', 'amount', itemData.cost);
            await utilityUpdateAction.selectItemType('All');
            await utilityUpdateAction.selectVendor('All Vendors', ' ');
            await utilityUpdateAction.selectCategory(categoryValue);
            await utilityUpdateAction.verifyUpdatedValueInTable(categoryValue, 'amount', itemData.cost);
            await utilityUpdateAction.clickProcessButton();
            await utilityUpdateAction.verifyItemUpdateSuccessfully();
            await commonPage.backButtonClick();
            await itemsListPageAction.searchItemByName(itemData.itemName);
            await itemsListPageAction.verifyItemPresentInList(itemData.itemName);
            await itemsListPageAction.clickItemNameLink();
            await itemsListPageAction.verifyUpdatedDollerAmountValue('Price/Rate', sellPrice, itemData.cost, 'Increase');
        });

        await test.step('TC007: Verify that the data is updated, a success toast message is displayed, and the decreased Percent sell price is reflected correctly in the Inventory items.', async () => {
            const sellPrice = await inventoryPageAction.getCategoryInputValue('Price/Rate');
            await commonPage.backButtonClick();
            await commonPage.clickButtonByText('Update Utility');
            await utilityUpdateAction.verifyUpdateUtilitySectionVisible();
            await utilityUpdateAction.checkItemCheckbox('Non inventory items');// Unchecking Non Inventory items as by default it is checked
            await utilityUpdateAction.updateItemWithPercentage('Inventory items', 'Decrease', 'Sell price', 'percent', itemData.percentage);
            await utilityUpdateAction.selectItemType('All');
            await utilityUpdateAction.selectVendor('All Vendors', ' ');
            await utilityUpdateAction.selectCategory(categoryValue);
            await utilityUpdateAction.verifyUpdatedValueInTable(categoryValue, 'percent', itemData.percentage);
            await utilityUpdateAction.clickProcessButton();
            await utilityUpdateAction.verifyItemUpdateSuccessfully();
            await commonPage.backButtonClick();
            await itemsListPageAction.searchItemByName(itemData.itemName);
            await itemsListPageAction.verifyItemPresentInList(itemData.itemName);
            await itemsListPageAction.clickItemNameLink();
            await itemsListPageAction.verifyUpdatedPercentageValue('Price/Rate', sellPrice, itemData.percentage, 'Decrease');
        });

        await test.step('TC008: Verify that the data is updated, a success toast message is displayed, and the Decreased dollar Amount sell price is reflected correctly in the Inventory items.', async () => {
            const sellPrice = await inventoryPageAction.getCategoryInputValue('Price/Rate');
            await commonPage.backButtonClick();
            await commonPage.clickButtonByText('Update Utility');
            await utilityUpdateAction.verifyUpdateUtilitySectionVisible();
            await utilityUpdateAction.checkItemCheckbox('Non inventory items');// Unchecking Non Inventory items as by default it is checked
            await utilityUpdateAction.updateItemWithFlatAmount('Inventory items', 'Decrease', 'Sell price', 'amount', itemData.cost);
            await utilityUpdateAction.selectItemType('All');
            await utilityUpdateAction.selectVendor('All Vendors', ' ');
            await utilityUpdateAction.selectCategory(categoryValue);
            await utilityUpdateAction.verifyUpdatedValueInTable(categoryValue, 'amount', itemData.cost);
            await utilityUpdateAction.clickProcessButton();
            await utilityUpdateAction.verifyItemUpdateSuccessfully();
            await commonPage.backButtonClick();
            await itemsListPageAction.searchItemByName(itemData.itemName);
            await itemsListPageAction.verifyItemPresentInList(itemData.itemName);
            await itemsListPageAction.clickItemNameLink();
            await itemsListPageAction.verifyUpdatedDollerAmountValue('Price/Rate', sellPrice, itemData.cost, 'Decrease');
        });
    });

    test("Verify Update Utility functionality on Item List Page for Non - Inventory Items with cost and sell price", async ({ loginPage, homePage, inventoryPageAction, nonInventoryPageAction, itemsListPageAction, utilityUpdateAction, commonPage }) => {

        itemData = addItemData();
        image = RandomImageUtil.generateRandomImage();
        await loginPage.navigateToLoginPage();
        await loginPage.performLogin(ConfigUtil.getEnvVar('USER'), ConfigUtil.getEnvVar('PASSWORD'));
        await loginPage.verifyErrorMessageDisplayed();
        await homePage.verifyHomePageLoaded();

        await homePage.navigateToItemSection();
        await itemsListPageAction.clickAddNewItemButton();
        await itemsListPageAction.selectItemFromList('Non-Inventory');

        await nonInventoryPageAction.fillItemInformationSection(
            'Item Name/Number', itemData.itemName,
            'Category', ' ',
            'Manufacturer’s Part Number', itemData.partNumber
        );
        const categoryValue = await inventoryPageAction.getCategoryInputValue('Category');
        await itemsListPageAction.uploadImage(image);
        await nonInventoryPageAction.fillNonInventoryPurchasingInformations(
            'Cost', itemData.cost,
            'Expense Account', ' ',
            'Prefered Vendor', ' ',
            'Material',
            'Fixed',
            'Purchase Information', 'purchase_description', itemData.purchaseInformation,
        );
        const costValue = await inventoryPageAction.getCategoryInputValue('Cost');
        await inventoryPageAction.fillSalesInformations(
            'Price/Rate', itemData.cost,
            'Income Account', ' ',
            'Apply S/A Discount',
            'Sales Information', 'sales_description', itemData.purchaseInformation
        );
        await inventoryPageAction.fillLinksSection(
            'URL', itemData.url,
            'Description', itemData.description,
            'Add'
        );
        await inventoryPageAction.clickSaveButton();
        await inventoryPageAction.verifyItemSavedSuccessfully();
        await itemsListPageAction.searchItemByName(itemData.itemName);
        await itemsListPageAction.verifyItemPresentInList(itemData.itemName);
        await itemsListPageAction.navigateToTabOnListPage('Non Inventory');
        await itemsListPageAction.verifyItemOnTab(itemData.itemName);

        await test.step('TC001: Verify that the data is updated, a success toast message is displayed, and the increased Percent cost is reflected correctly in the Non-Inventory items.', async () => {
            await commonPage.clickButtonByText('Update Utility');
            await utilityUpdateAction.verifyUpdateUtilitySectionVisible();
            await utilityUpdateAction.updateItemWithPercentage('Inventory items', 'Increase', 'Cost', 'percent', itemData.percentage);
            await utilityUpdateAction.checkItemCheckbox('Inventory items');
            await utilityUpdateAction.selectItemType('All');
            await utilityUpdateAction.selectVendor('All Vendors', ' ');
            await utilityUpdateAction.selectCategory(categoryValue);
            await utilityUpdateAction.verifyUpdatedValueInTable(categoryValue, 'percent', itemData.percentage);
            await utilityUpdateAction.clickProcessButton();
            await utilityUpdateAction.verifyItemUpdateSuccessfully();
            await commonPage.backButtonClick();
            await itemsListPageAction.searchItemByName(itemData.itemName);
            await itemsListPageAction.verifyItemPresentInList(itemData.itemName);
            await itemsListPageAction.clickItemNameLink();
            await itemsListPageAction.verifyUpdatedPercentageValue('Cost', costValue, itemData.percentage, 'Increase');
        });

        await test.step('TC002: Verify that the data is updated, a success toast message is displayed, and the increased dollar Amount cost is reflected correctly in the Non-Inventory items.', async () => {
            const costValue = await inventoryPageAction.getCategoryInputValue('Cost');
            await commonPage.backButtonClick();
            await commonPage.clickButtonByText('Update Utility');
            await utilityUpdateAction.verifyUpdateUtilitySectionVisible();
            await utilityUpdateAction.updateItemWithFlatAmount('Inventory items', 'Increase', 'Cost', 'amount', itemData.cost);
            await utilityUpdateAction.checkItemCheckbox('Inventory items');// Unchecking Inventory items as by default it is checked
            await utilityUpdateAction.selectItemType('All');
            await utilityUpdateAction.selectVendor('All Vendors', ' ');
            await utilityUpdateAction.selectCategory(categoryValue);
            await utilityUpdateAction.verifyUpdatedValueInTable(categoryValue, 'amount', itemData.cost);
            await utilityUpdateAction.clickProcessButton();
            await utilityUpdateAction.verifyItemUpdateSuccessfully();
            await commonPage.backButtonClick();
            await itemsListPageAction.searchItemByName(itemData.itemName);
            await itemsListPageAction.verifyItemPresentInList(itemData.itemName);
            await itemsListPageAction.clickItemNameLink();
            await itemsListPageAction.verifyUpdatedDollerAmountValue('Cost', costValue, itemData.cost, 'Increase');
        });

        await test.step('TC003: Verify that the data is updated, a success toast message is displayed, and the decreased Percent cost is reflected correctly in the Non-Inventory items.', async () => {
            const costValue = await inventoryPageAction.getCategoryInputValue('Cost');
            await commonPage.backButtonClick();
            await commonPage.clickButtonByText('Update Utility');
            await utilityUpdateAction.verifyUpdateUtilitySectionVisible();
            await utilityUpdateAction.updateItemWithPercentage('Inventory items', 'Decrease', 'Cost', 'percent', itemData.percentage);
            await utilityUpdateAction.checkItemCheckbox('Inventory items');// Unchecking Non Inventory items as by default it is checked
            await utilityUpdateAction.selectItemType('All');
            await utilityUpdateAction.selectVendor('All Vendors', ' ');
            await utilityUpdateAction.selectCategory(categoryValue);
            await utilityUpdateAction.verifyUpdatedValueInTable(categoryValue, 'percent', itemData.percentage);
            await utilityUpdateAction.clickProcessButton();
            await utilityUpdateAction.verifyItemUpdateSuccessfully();
            await commonPage.backButtonClick();
            await itemsListPageAction.searchItemByName(itemData.itemName);
            await itemsListPageAction.verifyItemPresentInList(itemData.itemName);
            await itemsListPageAction.clickItemNameLink();
            await itemsListPageAction.verifyUpdatedPercentageValue('Cost', costValue, itemData.percentage, 'Decrease');
        });

        await test.step('TC004: Verify that the data is updated, a success toast message is displayed, and the Decreased dollar Amount cost is reflected correctly in the Non-Inventory items.', async () => {
            const costValue = await inventoryPageAction.getCategoryInputValue('Cost');
            await commonPage.backButtonClick();
            await commonPage.clickButtonByText('Update Utility');
            await utilityUpdateAction.verifyUpdateUtilitySectionVisible();
            await utilityUpdateAction.updateItemWithFlatAmount('Inventory items', 'Decrease', 'Cost', 'amount', itemData.cost);
            await utilityUpdateAction.checkItemCheckbox('Inventory items');// Unchecking Inventory items as by default it is checked
            await utilityUpdateAction.selectItemType('All');
            await utilityUpdateAction.selectVendor('All Vendors', ' ');
            await utilityUpdateAction.selectCategory(categoryValue);
            await utilityUpdateAction.verifyUpdatedValueInTable(categoryValue, 'amount', itemData.cost);
            await utilityUpdateAction.clickProcessButton();
            await utilityUpdateAction.verifyItemUpdateSuccessfully();
            await commonPage.backButtonClick();
            await itemsListPageAction.searchItemByName(itemData.itemName);
            await itemsListPageAction.verifyItemPresentInList(itemData.itemName);
            await itemsListPageAction.clickItemNameLink();
            await itemsListPageAction.verifyUpdatedDollerAmountValue('Cost', costValue, itemData.cost, 'Decrease');
        });

        await test.step('TC005: Verify that the data is updated, a success toast message is displayed, and the increased Percent sell price is reflected correctly in the Non-Inventory items.', async () => {
            const sellPrice = await inventoryPageAction.getCategoryInputValue('Price/Rate');
            await commonPage.backButtonClick();
            await commonPage.clickButtonByText('Update Utility');
            await utilityUpdateAction.verifyUpdateUtilitySectionVisible();
            await utilityUpdateAction.updateItemWithPercentage('Inventory items', 'Increase', 'Sell price', 'percent', itemData.percentage);
            await utilityUpdateAction.checkItemCheckbox('Inventory items');
            await utilityUpdateAction.selectItemType('All');
            await utilityUpdateAction.selectVendor('All Vendors', ' ');
            await utilityUpdateAction.selectCategory(categoryValue);
            await utilityUpdateAction.verifyUpdatedValueInTable(categoryValue, 'percent', itemData.percentage);
            await utilityUpdateAction.clickProcessButton();
            await utilityUpdateAction.verifyItemUpdateSuccessfully();
            await commonPage.backButtonClick();
            await itemsListPageAction.searchItemByName(itemData.itemName);
            await itemsListPageAction.verifyItemPresentInList(itemData.itemName);
            await itemsListPageAction.clickItemNameLink();
            await itemsListPageAction.verifyUpdatedPercentageValue('Price/Rate', sellPrice, itemData.percentage, 'Increase');
        });

        await test.step('TC006: Verify that the data is updated, a success toast message is displayed, and the increased dollar Amount sell price is reflected correctly in the Non-Inventory items.', async () => {
            const sellPrice = await inventoryPageAction.getCategoryInputValue('Price/Rate');
            await commonPage.backButtonClick();
            await commonPage.clickButtonByText('Update Utility');
            await utilityUpdateAction.verifyUpdateUtilitySectionVisible();
            await utilityUpdateAction.updateItemWithFlatAmount('Inventory items', 'Increase', 'Sell price', 'amount', itemData.cost);
            await utilityUpdateAction.checkItemCheckbox('Inventory items');// Unchecking Inventory items as by default it is checked
            await utilityUpdateAction.selectItemType('All');
            await utilityUpdateAction.selectVendor('All Vendors', ' ');
            await utilityUpdateAction.selectCategory(categoryValue);
            await utilityUpdateAction.verifyUpdatedValueInTable(categoryValue, 'amount', itemData.cost);
            await utilityUpdateAction.clickProcessButton();
            await utilityUpdateAction.verifyItemUpdateSuccessfully();
            await commonPage.backButtonClick();
            await itemsListPageAction.searchItemByName(itemData.itemName);
            await itemsListPageAction.verifyItemPresentInList(itemData.itemName);
            await itemsListPageAction.clickItemNameLink();
            await itemsListPageAction.verifyUpdatedDollerAmountValue('Price/Rate', sellPrice, itemData.cost, 'Increase');
        });

        await test.step('TC007: Verify that the data is updated, a success toast message is displayed, and the decreased Percent sell price is reflected correctly in the Non-Inventory items.', async () => {
            const sellPrice = await inventoryPageAction.getCategoryInputValue('Price/Rate');
            await commonPage.backButtonClick();
            await commonPage.clickButtonByText('Update Utility');
            await utilityUpdateAction.verifyUpdateUtilitySectionVisible();
            await utilityUpdateAction.updateItemWithPercentage('Inventory items', 'Decrease', 'Sell price', 'percent', itemData.percentage);
            await utilityUpdateAction.checkItemCheckbox('Inventory items');// Unchecking Non Inventory items as by default it is checked
            await utilityUpdateAction.selectItemType('All');
            await utilityUpdateAction.selectVendor('All Vendors', ' ');
            await utilityUpdateAction.selectCategory(categoryValue);
            await utilityUpdateAction.verifyUpdatedValueInTable(categoryValue, 'percent', itemData.percentage);
            await utilityUpdateAction.clickProcessButton();
            await utilityUpdateAction.verifyItemUpdateSuccessfully();
            await commonPage.backButtonClick();
            await itemsListPageAction.searchItemByName(itemData.itemName);
            await itemsListPageAction.verifyItemPresentInList(itemData.itemName);
            await itemsListPageAction.clickItemNameLink();
            await itemsListPageAction.verifyUpdatedPercentageValue('Price/Rate', sellPrice, itemData.percentage, 'Decrease');
        });

        await test.step('TC008: Verify that the data is updated, a success toast message is displayed, and the Decreased dollar Amount sell price is reflected correctly in the Non-Inventory items.', async () => {
            const sellPrice = await inventoryPageAction.getCategoryInputValue('Price/Rate');
            await commonPage.backButtonClick();
            await commonPage.clickButtonByText('Update Utility');
            await utilityUpdateAction.verifyUpdateUtilitySectionVisible();
            await utilityUpdateAction.updateItemWithFlatAmount('Inventory items', 'Decrease', 'Sell price', 'amount', itemData.cost);
            await utilityUpdateAction.checkItemCheckbox('Inventory items');// Unchecking Inventory items as by default it is checked
            await utilityUpdateAction.selectItemType('All');
            await utilityUpdateAction.selectVendor('All Vendors', ' ');
            await utilityUpdateAction.selectCategory(categoryValue);
            await utilityUpdateAction.verifyUpdatedValueInTable(categoryValue, 'amount', itemData.cost);
            await utilityUpdateAction.clickProcessButton();
            await utilityUpdateAction.verifyItemUpdateSuccessfully();
            await commonPage.backButtonClick();
            await itemsListPageAction.searchItemByName(itemData.itemName);
            await itemsListPageAction.verifyItemPresentInList(itemData.itemName);
            await itemsListPageAction.clickItemNameLink();
            await itemsListPageAction.verifyUpdatedDollerAmountValue('Price/Rate', sellPrice, itemData.cost, 'Decrease');
        });
    });

    test('Verify that sell price/cost is updated correctly for Inventory and Non-Inventory items based on dollar or percentage changes, and a success message is displayed.',
        async ({ loginPage, homePage, inventoryPageAction, itemsListPageAction, utilityButtonsActions, utilityUpdateAction, commonPage }) => {
            itemData = addItemData();
            image = RandomImageUtil.generateRandomImage();
            await loginPage.navigateToLoginPage();
            await loginPage.performLogin(ConfigUtil.getEnvVar('USER'), ConfigUtil.getEnvVar('PASSWORD'));
            await loginPage.verifyErrorMessageDisplayed();
            await homePage.verifyHomePageLoaded();

            await homePage.navigateToItemSection();

            await itemsListPageAction.navigateToTabOnListPage('Inventory');
            await utilityButtonsActions.clickFirstEyeButton();
            const inventoryCostValue = await inventoryPageAction.getCategoryInputValue('Cost');
            const inventorySellPrice = await inventoryPageAction.getCategoryInputValue('Price/Rate');
            const costCategoryValue = await inventoryPageAction.getCategoryInputValue('Category');
            await commonPage.backButtonClick();
            await itemsListPageAction.navigateToTabOnListPage('Non Inventory');
            await utilityButtonsActions.clickFirstEyeButton();
            const nonInventoryCostValue = await inventoryPageAction.getCategoryInputValue('Cost');
            const nonInventorySellPrice = await inventoryPageAction.getCategoryInputValue('Price/Rate');
            const sellCategoryValue = await inventoryPageAction.getCategoryInputValue('Category');
            await commonPage.backButtonClick();
            await commonPage.clickButtonByText('Update Utility');
            await utilityUpdateAction.verifyUpdateUtilitySectionVisible();
            await utilityUpdateAction.updateItemWithPercentage('Inventory items', 'Decrease', 'Cost', 'percent', itemData.percentage);
            await utilityUpdateAction.selectItemType('All');
            await utilityUpdateAction.selectVendor('All Vendors', ' ');
            await utilityUpdateAction.selectCategory(costCategoryValue);
            await utilityUpdateAction.verifyUpdatedValueInTable(costCategoryValue, 'percent', itemData.percentage);
            await utilityUpdateAction.clickProcessButton();
            await utilityUpdateAction.verifyItemUpdateSuccessfully();

            await utilityUpdateAction.updateItemWithFlatAmount('Inventory items', 'Increase', 'Sell price', 'amount', itemData.cost);
            await utilityUpdateAction.checkItemCheckbox('Inventory items');
            await utilityUpdateAction.selectItemType('All');
            await utilityUpdateAction.selectVendor('All Vendors', ' ');
            await utilityUpdateAction.selectCategory(sellCategoryValue);
            await utilityUpdateAction.verifyUpdatedValueInTable(sellCategoryValue, 'amount', itemData.cost);
            await utilityUpdateAction.clickProcessButton();
            await utilityUpdateAction.verifyItemUpdateSuccessfully();
            await commonPage.backButtonClick();

            await itemsListPageAction.navigateToTabOnListPage('Inventory');
            await utilityButtonsActions.clickFirstEyeButton();
            await itemsListPageAction.verifyUpdatedDollerAmountValue('Price/Rate', inventorySellPrice, itemData.cost, 'Increase');
            await itemsListPageAction.verifyUpdatedPercentageValue('Cost', inventoryCostValue, itemData.percentage, 'Decrease');
            await commonPage.backButtonClick();
            await itemsListPageAction.navigateToTabOnListPage('Non Inventory');
            await utilityButtonsActions.clickFirstEyeButton();
            await itemsListPageAction.verifyUpdatedDollerAmountValue('Price/Rate', nonInventorySellPrice, itemData.cost, 'Increase');
            await itemsListPageAction.verifyUpdatedPercentageValue('Cost', nonInventoryCostValue, itemData.percentage, 'Decrease');
        });
});
