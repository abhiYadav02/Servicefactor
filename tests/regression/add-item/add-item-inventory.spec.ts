import { ConfigUtil } from "../../../src/config/config";
import { test } from "../../../src/fixtures/testFixtures";
import { addItemData, ItemData } from "../../../src/test-data/customer.data";
import { RandomImageUtil } from "../../../src/utils/RandomImageUtil";

let itemData: ItemData;
let image: string;

test.describe("Add Inventory Item Regression Tests", { tag: ['@regression', '@web'] }, () => {
    test('Add new Inventory Items and verify in items list', async ({ loginPage, homePage, itemsListPageAction, inventoryPageAction }) => {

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
    });

    test('Add new non-Inventory Items and verify in items list', async ({ loginPage, homePage, itemsListPageAction, inventoryPageAction, nonInventoryPageAction }) => {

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
        await itemsListPageAction.uploadImage(image);
        await nonInventoryPageAction.fillNonInventoryPurchasingInformations(
            'Cost', itemData.cost,
            'Expense Account', ' ',
            'Prefered Vendor', ' ',
            'Material',
            'Fixed',
            'Purchase Information', 'purchase_description', itemData.purchaseInformation,
        );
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
    });


    test('Verify filter functionality on Items List page', async ({ loginPage, homePage, inventoryPageAction, itemsListPageAction }) => {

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

        await itemsListPageAction.applySearchFilter(itemData.itemName);
        await itemsListPageAction.verifyFiltersApplied(itemData.itemName);
        await itemsListPageAction.clearFilters();
        await itemsListPageAction.applyFilterByCategory(categoryValue);
        await itemsListPageAction.verifyFiltersApplied(categoryValue);
        await itemsListPageAction.verifyFilterData(categoryValue);
    });
});
