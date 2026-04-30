import { ConfigUtil } from "../../../src/config/config";
import { test } from "../../../src/fixtures/testFixtures";
import { addItemData, ItemData } from "../../../src/test-data/customer.data";

let itemData: ItemData;

test.describe("Add Discount Item Regression Tests", { tag: ['@regression', '@web'] }, () => {
    test('Add New Discount Items and Click Save button', async ({ loginPage, homePage, itemsListPageAction, inventoryPageAction, discountPageAction }) => {

        itemData = addItemData();
        await loginPage.navigateToLoginPage();
        await loginPage.performLogin(ConfigUtil.getEnvVar('USER'), ConfigUtil.getEnvVar('PASSWORD'));
        await loginPage.verifyErrorMessageDisplayed();
        await homePage.verifyHomePageLoaded();
        await homePage.navigateToItemSection();
        await itemsListPageAction.clickAddNewItemButton();
        await itemsListPageAction.selectItemFromList('Discount');
        await discountPageAction.fillDiscountItemInformationSection(
            'Item Name/Number', itemData.itemName,
            'Category', ' '
        );
        await discountPageAction.fillDiscountInformationsSection(
            'Purchase Information', 'purchase_description', itemData.description,
            'Discount', itemData.percentage,
            'Percentage',
            'Account', ' ',
            'Labor',
        );

        await inventoryPageAction.clickSaveButton();
        await inventoryPageAction.verifyItemSavedSuccessfully();
        await itemsListPageAction.searchItemByName(itemData.itemName);
        await itemsListPageAction.verifyItemPresentInList(itemData.itemName);
    });
});
