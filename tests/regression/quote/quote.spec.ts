import { ConfigUtil } from "../../../src/config/config";
import { TEXT_CONFIG } from "../../../src/config/text-config";
import { test } from "../../../src/fixtures/testFixtures";
import { createCustomerData, CustomerData } from "../../../src/test-data/customer.data";
import { FakerUtil } from "../../../src/utils/FakerUtil";
import { readExcelFile } from "../../../src/utils/ReadExcelFile";

let testData: Record<string, any>[];
let customerData: CustomerData;
let quoteNumber: string;

test.describe("Quote Page Regression Tests", { tag: ['@regression', '@web'] }, () => {

    test("Verify New Quote Creation with Lead Source in Single Tab with Line Items and Save Functionality",
        async ({ loginPage, homePage, commonPage, customerDetailsPage, quotePageAction, addCustomerPage, dispatchBoardPage }) => {

            customerData = createCustomerData();
            testData = await readExcelFile('src/test-data/Add Customer Data.xlsx', 'Add Customer');

            await loginPage.navigateToLoginPage();
            await loginPage.performLogin(ConfigUtil.getEnvVar('USER'), ConfigUtil.getEnvVar('PASSWORD'));
            await loginPage.verifyErrorMessageDisplayed();
            await homePage.verifyHomePageLoaded();

            await homePage.navigateToCustomersSection();
            await addCustomerPage.verifyCustomersPageLoaded();
            await addCustomerPage.clickAddCustomerButton();
            await addCustomerPage.fillFirstAndLastName(customerData.firstName!, customerData.lastName!);
            await addCustomerPage.fillCompanyName(customerData.companyName!);
            await addCustomerPage.fillCustomerType(testData[0]["Customer_Type"]);
            await addCustomerPage.fillSiteInformationSection(
                customerData.addressLine1!,
                customerData.addressLine2!,
                customerData.city!,
                customerData.stateName!,
                customerData.zipCode!,
                testData[0]["Zone"],
                FakerUtil.getSiteNote(),
                testData[0]["Lead_Source"],
                testData[0]["Tax_Group"],
                testData[0]["Markup"],
                testData[0]["Labor_Rate_Type"],
                testData[0]["Sales_Rep"]
            );
            await addCustomerPage.clickOnPurchaseOrderRequiredToggle();
            await addCustomerPage.checkContactTypeOptions();
            await addCustomerPage.fillPrimaryContactInformation(
                FakerUtil.getNameOrDescription(),
                customerData.mobileNumber!,
                customerData.phoneNumber!,
                customerData.email!
            );
            await addCustomerPage.clickSaveButton();
            await addCustomerPage.verifyDataSavedSuccessfullyMessageDisplayed();
            await customerDetailsPage.verifyCustomerDetailsPageLoaded(customerData.addressLine1!);

            await test.step("TC001: Verify a new quote is created after selecting a valid Lead Source.", async () => {
                await customerDetailsPage.clickOnTab('Quotes');
                await quotePageAction.waitForQuotesPage();
                await quotePageAction.clickNewQuoteButton();
                await quotePageAction.verifyQuoteCreationPage();
                await quotePageAction.fillQuoteDetails(testData[0]["Lead_Source"], customerData.poNumber!);
                await quotePageAction.clickOnCreateQuoteButton();
                await quotePageAction.verifyQuoteCreationSuccess();
                quoteNumber = await quotePageAction.getQuoteNumber();
                await quotePageAction.verifyCreatedQuote();
            });

            await test.step("TC002: Verify Single Tab mode is opened (no multiple tabs or duplication).", async () => {
                await quotePageAction.verifySingleTabMode();
            });

            await test.step("TC003: Verify all required fields in the quote header are validated.", async () => {
                await quotePageAction.verifyRequiredFieldValidation(
                    'Bill To',
                    customerData.companyName!,
                    customerData.addressLine1!,
                    'Markup',
                    testData[0]["Markup"]
                );
                await quotePageAction.selectFirstItem(' ');
                await commonPage.verifySuccessToastMessage(TEXT_CONFIG.en.item_added_to_quote_text);
            });

            await test.step("TC004: Verify the Primary quote should be in a different colour.)", async () => {
                await quotePageAction.verifyPrimaryQuoteColor();
            });

            await test.step("TC005: Verify user can create multiple quotes for the same customer.", async () => {
                await quotePageAction.addQuoteTab('Proposal 2');
                await quotePageAction.verifyMultipleQuoteTabs();
                await quotePageAction.selectFirstItem(' ');
                await commonPage.verifySuccessToastMessage(TEXT_CONFIG.en.item_added_to_quote_text);
            });

            await test.step("TC006: Verify user can switch between multiple quote tabs.", async () => {
                await quotePageAction.selectQuoteTab('Proposal 1');
                await quotePageAction.verifyQuoteTabSelected('Proposal 1');
                await quotePageAction.selectQuoteTab('Proposal 2');
                await quotePageAction.verifyQuoteTabSelected('Proposal 2');

            });

            await test.step("TC007: Verify user can set a quote as Primary ensuring visibility of ‘Make Primary’ option and enforcing only one Primary quote at a time.", async () => {
                await quotePageAction.makeTabPrimary('Proposal 2');
                await quotePageAction.verifyQuoteTabSelected('Proposal 2');
                await quotePageAction.verifyPrimaryQuoteColor();
            });

            await test.step("TC008: Verify the previously Primary quote is automatically unmarked when a new one is set.", async () => {
                await quotePageAction.verifyPreviousPrimaryQuoteUnmarked('Proposal 1');
            });

            await test.step("TC009: Verify the cloned tab has the same data as the first tab.", async () => {
                await quotePageAction.cloneQuoteTab('Proposal 2', 'Proposal 3');
                await quotePageAction.verifyQuoteTabSelected('Proposal 3');
                await quotePageAction.verifyClonedQuoteData();
            });

            await test.step("TC010: Verify Copy From Quote functionality with valid quote and overwrite options.", async () => { 
                await quotePageAction.verifyCopyFromQuoteButton();
                await quotePageAction.clickCopyFromQuoteButton();
                await quotePageAction.searchExistingQuote('11');
                await quotePageAction.verifyOverwriteOption();
            });

            await test.step("TC011: Verify Overwrite option replaces and clears existing quote tab.", async () => {
                await quotePageAction.verifyOverwriteReplacesAndClearsQuoteTab();
            });

            await test.step("TC012: Verify Without Overwrite appends data without removing existing items.", async () => {
                await quotePageAction.verifyCopyFromQuoteButton();
                await quotePageAction.clickCopyFromQuoteButton();
                await quotePageAction.searchExistingQuote('11');
                await quotePageAction.verifyWithoutOverwriteAppendsData();
                await quotePageAction.addItemIfNotPresent(' ');
            });

            await test.step("TC013: Verify Quote defaults to Pending, Status dropdown is visible, and the Quote remains editable in Pending state.", async () => {
                await quotePageAction.verifyStatusDropdownVisible();
                await quotePageAction.verifyQuoteDefaultsToPending();
                await quotePageAction.verifyQuoteEditableInPendingState();
            });

            await test.step("TC014: Verify user can successfully change Quote status to Pending, Accepted, Lost, Void, and Manually Handled.", async () => {
                await quotePageAction.verifyAllQuoteStatuses('Pending, Lost, Void, Manually Handled');
            });

            await test.step("TC015: Verify that the 'Create Work Order' button is visible when the status is changed to 'Accepted'.", async () => {
                await quotePageAction.changeQuoteStatus('Accepted');
                await quotePageAction.verifyCreateWorkOrderButtonVisible();
            });

            await test.step("TC016: Verify that clicking the 'Create Work Order' button opens the Create Work Order popup.", async () => {
                await quotePageAction.verifyCreateWorkOrderButtonVisible();
                await quotePageAction.clickOnCreateWorkOrderButton();
                await quotePageAction.verifyCreateWorkOrderPopup();
            });

            await test.step("TC017: Verify Schedule button visibility, Quote Number display, and successful Work Order creation on Accept", async () => {
                await quotePageAction.verifyQuoteNumberInWorkOrder(quoteNumber);
                await quotePageAction.fillWorkOrderDetails(' ');
                await quotePageAction.verifyScheduleNowButtonVisible();
                await quotePageAction.scheduleWorkOrder();
                await dispatchBoardPage.assignedTechnician(customerData.companyName!);
                await dispatchBoardPage.changeWorkOrderStatusToCompleted(customerData.companyName!);
            });
        });
});
