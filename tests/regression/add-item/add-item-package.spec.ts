import { ConfigUtil } from "../../../src/config/config";
import { test } from "../../../src/fixtures/testFixtures";
import { addItemData, ItemData } from "../../../src/test-data/customer.data";

let itemData: ItemData;

test.describe("Add Package Item Regression Tests", { tag: ['@regression', '@web'] }, () => {
    test('Add New Package Items and Click Save button', async ({ loginPage, homePage, itemsListPageAction, inventoryPageAction, packageItemPageAction, commonPage }) => {

        itemData = addItemData();
        await loginPage.navigateToLoginPage();
        await loginPage.performLogin(ConfigUtil.getEnvVar('USER'), ConfigUtil.getEnvVar('PASSWORD'));
        await loginPage.verifyErrorMessageDisplayed();
        await homePage.verifyHomePageLoaded();
        await homePage.navigateToItemSection();
        await itemsListPageAction.clickAddNewItemButton();
        await itemsListPageAction.selectItemFromList('Package Item');
        await packageItemPageAction.fillPackageItemInformationsSection(
            'Description', 'sales_description', itemData.description,
            'Package Name', itemData.itemName,
            'Category', ' '
        );
        await packageItemPageAction.addPakageItem('Search All Items', ' ');
        await inventoryPageAction.clickSaveButton();
        await commonPage.backButtonClick();
        await itemsListPageAction.searchItemByName(itemData.itemName);
        await itemsListPageAction.verifyItemPresentInList(itemData.itemName);
    });
});
