import { ConfigUtil } from "../../../src/config/config";
import { test } from "../../../src/fixtures/testFixtures";
import { addItemData, ItemData } from "../../../src/test-data/customer.data";

let itemData: ItemData;

test.describe("Add Subtotal Item Regression Tests", { tag: ['@regression', '@web'] }, () => {
    test('Add New Subtotal Items and Click Save button', async ({ loginPage, homePage, itemsListPageAction, inventoryPageAction, subtotalPageAction }) => {

        itemData = addItemData();
        await loginPage.navigateToLoginPage();
        await loginPage.performLogin(ConfigUtil.getEnvVar('USER'), ConfigUtil.getEnvVar('PASSWORD'));
        await loginPage.verifyErrorMessageDisplayed();
        await homePage.verifyHomePageLoaded();
        await homePage.navigateToItemSection();
        await itemsListPageAction.clickAddNewItemButton();
        await itemsListPageAction.selectItemFromList('Subtotal');
        await subtotalPageAction.fillSubtotalItemInformationSection('Item Name/Number', itemData.itemName);
        await subtotalPageAction.fillSubtotalInformationsSection(
            'Description', 'sales_description', itemData.description
        );
        await inventoryPageAction.clickSaveButton();
        await inventoryPageAction.verifyItemSavedSuccessfully();
        await itemsListPageAction.searchItemByName(itemData.itemName);
        await itemsListPageAction.verifyItemPresentInList(itemData.itemName);
    });
});
