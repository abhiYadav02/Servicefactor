import { ConfigUtil } from "../../../src/config/config";
import { test } from "../../../src/fixtures/testFixtures";
import { addItemData, ItemData } from "../../../src/test-data/customer.data";

let itemData: ItemData;

test.describe("Add Item Utility Buttons Regression Tests", { tag: ['@regression', '@web'] }, () => {
    test('Verify Utility Buttons on Item List Page', async ({ loginPage, homePage, customerListPage, itemsListPageAction, commonPage }) => {
        await loginPage.navigateToLoginPage();
        await loginPage.performLogin(ConfigUtil.getEnvVar('USER'), ConfigUtil.getEnvVar('PASSWORD'));
        await loginPage.verifyErrorMessageDisplayed();
        await homePage.verifyHomePageLoaded();
        await homePage.navigateToItemSection();

        await test.step('TC001: Verify Print button click triggers print action on the Item List page', async () => {
            await customerListPage.verifyPrintFunctionality();
        });

        await test.step('TC002: Verify Export button click triggers export action on the Item List page', async () => {
            await customerListPage.verifyExportFunctionality();
        });

        await test.step('TC003: Verify Utility Toggle Functionality and Section Visibility (Price, Cost, Last Cost)', async () => {
            await commonPage.clickButtonByText('Toggle');
            await itemsListPageAction.clickToggleColumnButton('Price');
            await itemsListPageAction.verifyToggleFunctionality('Price');
            await commonPage.clickButtonByText('Toggle');
            await itemsListPageAction.clickToggleColumnButton('Cost');
            await itemsListPageAction.verifyToggleFunctionality('Cost');
            await commonPage.clickButtonByText('Toggle');
            await itemsListPageAction.clickToggleColumnButton('Last Cost');
            await itemsListPageAction.verifyToggleFunctionality('Last Cost');
        });

        await test.step('TC004: Verify Toggle Functionality for Show Mfg Part # Instead of Category and Show Purchase Info Instead of Sales Info', async () => {
            await commonPage.clickButtonByText('Toggle');
            await itemsListPageAction.clickToggleColumnButton('Show Mfg Part # Instead of Category');
            await itemsListPageAction.verifyColumnToggleVisibility('Mfg Part #', 'Category');
            await commonPage.clickButtonByText('Toggle');
            await itemsListPageAction.clickToggleColumnButton('Show Purchase Info Instead of Sales Info');
            await itemsListPageAction.verifyColumnToggleVisibility('Purchase Description', 'Sales Info');
        });
    });

    test("Verify Edit and View buttons on Item List Page", async ({ loginPage, homePage, utilityButtonsActions, inventoryPageAction }) => {

        itemData = addItemData();
        await loginPage.navigateToLoginPage();
        await loginPage.performLogin(ConfigUtil.getEnvVar('USER'), ConfigUtil.getEnvVar('PASSWORD'));
        await loginPage.verifyErrorMessageDisplayed();
        await homePage.verifyHomePageLoaded();
        await homePage.navigateToItemSection();
        await utilityButtonsActions.clickFirstEyeButton();
        await utilityButtonsActions.clickEditButton();
        await utilityButtonsActions.updateFieldsInEditMode(itemData.cost, itemData.serviceCharge, itemData.description);
        await inventoryPageAction.clickSaveButton();
        await utilityButtonsActions.verifyFieldsUpdated(itemData.cost, itemData.serviceCharge, itemData.description);
    });

    test("Verify Cost Utility Functionality on Item List Page",
        async ({ loginPage, homePage, itemsListPageAction, commonPage, utilityButtonsActions, utilityUpdateAction }) => {

            itemData = addItemData();
            await loginPage.navigateToLoginPage();
            await loginPage.performLogin(ConfigUtil.getEnvVar('USER'), ConfigUtil.getEnvVar('PASSWORD'));
            await loginPage.verifyErrorMessageDisplayed();
            await homePage.verifyHomePageLoaded();
            await homePage.navigateToItemSection();

            await test.step('TC001: Verify that the cost for the Inventory item is updated correctly', async () => {
                await itemsListPageAction.navigateToTabOnListPage('Inventory');
                await commonPage.clickButtonByText('Cost Utility');
                await utilityButtonsActions.searchAndSelectFirstInDropdown('Category', ' ');
                await commonPage.clickButtonByText('GO');
                const itemName = await utilityButtonsActions.getFirstDataRowItemName();
                await utilityButtonsActions.verifyLastCostGreaterThanOrEqualToCost();
                await utilityButtonsActions.updateNewCostValue(itemData.cost);
                await utilityUpdateAction.clickProcessButton();
                await commonPage.backButtonClick();
                await itemsListPageAction.searchItemByName(itemName);
                await itemsListPageAction.verifyItemPresentInList(itemName);
                await itemsListPageAction.clickItemNameLink();
                await utilityButtonsActions.verifyNewCostValue(itemData.cost);
            });

            await test.step('TC002: Verify that the bulk edit operation is performed successfully', async () => {
                await commonPage.backButtonClick();
                await commonPage.clickButtonByText('Cost Utility');
                await utilityButtonsActions.searchAndSelectFirstInDropdown('Category', ' ');
                await utilityButtonsActions.searchAndSelectFirstInDropdown('Vendor', ' ');
                await commonPage.clickButtonByText('GO');
                const allItemNames = await utilityButtonsActions.getAllItemNameCellText();
                const bulkCount = parseInt(ConfigUtil.getEnvVar('BULK_COST_COUNT', '1'));
                const itemNames = allItemNames.slice(0, bulkCount);
                await utilityButtonsActions.verifyLastCostGreaterThanOrEqualToCost();
                await utilityButtonsActions.updateBulkCostValue(bulkCount, itemData.cost);
                await utilityUpdateAction.clickProcessButton();
                await commonPage.backButtonClick();
                for (const itemName of itemNames) {
                    await itemsListPageAction.searchItemByName(itemName);
                    await itemsListPageAction.verifyItemPresentInList(itemName);
                    await itemsListPageAction.clickItemNameLink();
                    await utilityButtonsActions.verifyNewCostValue(itemData.cost);
                    await commonPage.backButtonClick();
                }
            });
        });
});
