import { ConfigUtil } from "../../../src/config/config";
import { test } from "../../../src/fixtures/testFixtures";
import { addItemData, ItemData } from "../../../src/test-data/customer.data";
import { RandomImageUtil } from "../../../src/utils/RandomImageUtil";

let itemData: ItemData;
let image: string;

test.describe("Add Flat Rate Item Regression Tests", { tag: ['@regression', '@web'] }, () => {
    test('Add New Flat Rate Items and Click Save button', async ({ loginPage, homePage, itemsListPageAction, inventoryPageAction, flatRatePageAction }) => {

        itemData = addItemData();
        image = RandomImageUtil.generateRandomImage();
        await loginPage.navigateToLoginPage();
        await loginPage.performLogin(ConfigUtil.getEnvVar('USER'), ConfigUtil.getEnvVar('PASSWORD'));
        await loginPage.verifyErrorMessageDisplayed();
        await homePage.verifyHomePageLoaded();
        await homePage.navigateToItemSection();
        await itemsListPageAction.clickAddNewItemButton();
        await itemsListPageAction.selectItemFromList('Flat Rate');
        await flatRatePageAction.fillFlatRateItemInformationSection(
            'Repair Name/Number', itemData.itemName,
            'Category', ' '
        );
        await itemsListPageAction.uploadImage(image);
        await flatRatePageAction.fillSalesInformationsSection(
            'Description on Sales Form', 'sales_description', itemData.description
        );
        await flatRatePageAction.fillAddFlatRateItemsSection('Item');
        await inventoryPageAction.fillLinksSection(
            'URL', itemData.url,
            'Description', itemData.description,
            'Add'
        );
        await inventoryPageAction.clickSaveButton();
        await inventoryPageAction.verifyItemSavedSuccessfully();
        await itemsListPageAction.searchItemByName(itemData.itemName);
        await itemsListPageAction.verifyItemPresentInList(itemData.itemName);
        await itemsListPageAction.navigateToTabOnListPage('Flat Rate');
        await itemsListPageAction.verifyItemOnTab(itemData.itemName);
    });
});
