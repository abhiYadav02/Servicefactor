import { ConfigUtil } from "../../../src/config/config";
import { test } from "../../../src/fixtures/testFixtures";
import { CardDetails, createCardDetails, createCustomerData, CustomerData } from "../../../src/test-data/customer.data";
import { getCurrentDate, getCurrentDayOfMonth, getCurrentYear, getNameOfCurrentMonth } from "../../../src/utils/DateUtil";
import { readExcelFile } from "../../../src/utils/ReadExcelFile";

let testData: Record<string, any>[];
let customerData: CustomerData;
let cardData: CardDetails;
let agreementDetails: { agreementTypeName: string; problemCode: string; itemsName: string; className: string; };

test.describe("Service Agreement Test for Recurring Agreement Period", { tag: ['@regression', '@web'] }, () => {
    test(" Verify that the user is able to create a service agreement with recurring agreement period", async ({
        loginPage,
        homePage,
        commonPage,
        agreementTypesPageAction,
        addCustomerPage,
        customerDetailsPage,
        customerListPage,
        addAgreementPageAction
    }) => {
        customerData = createCustomerData();
        cardData = createCardDetails();
        testData = await readExcelFile('src/test-data/Add Customer Data.xlsx', 'Add Customer');

        await loginPage.navigateToLoginPage();
        await loginPage.performLogin(ConfigUtil.getEnvVar('USER'), ConfigUtil.getEnvVar('PASSWORD'));
        await loginPage.verifyErrorMessageDisplayed();
        await homePage.verifyHomePageLoaded();

        await commonPage.clickOnMasterMenu();
        await agreementTypesPageAction.navigateToAgreementTypesPage();
        await commonPage.clickViewDetailsIcon(0);
        agreementDetails = await agreementTypesPageAction.getDetailsOfAgreementType();

        await commonPage.clickOnHomeMenu();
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
            customerData.siteNote!,
            testData[0]["Lead_Source"],
            testData[0]["Tax_Group"],
            testData[0]["Markup"],
            testData[0]["Labor_Rate_Type"],
            testData[0]["Sales_Rep"]
        );
        await addCustomerPage.clickOnPurchaseOrderRequiredToggle();
        await addCustomerPage.checkContactTypeOptions();
        await addCustomerPage.fillPrimaryContactInformation(
            customerData.contactDescription!,
            customerData.mobileNumber!,
            customerData.phoneNumber!,
            customerData.email!
        );
        await addCustomerPage.clickSaveButton();
        await addCustomerPage.verifyDataSavedSuccessfullyMessageDisplayed();
        await customerDetailsPage.verifyCustomerDetailsPageLoaded(customerData.addressLine1!);

        await test.step('TC-001: Add Payment Methods to the customer.', async () => {
            await commonPage.clickEditButton();
            await customerDetailsPage.clickAddPaymentMethodButton();
            await customerDetailsPage.verifyCardButtonDisplayed();
            await customerDetailsPage.fillCardDetailsAndSave(
                'Cardholder Name', cardData.nameOnCard,
                'Card Number', cardData.cardNumber,
                'Expiration', cardData.expiryDate,
                'CVC', cardData.cvv,
                'Postal Code', cardData.postalCode
            );
            await customerDetailsPage.verifyCardAddedSuccessfully();
        });

        await test.step('TC-002: Verify navigation from Customer page to the Agreement tab.', async () => {
            await commonPage.clickOnHomeMenu();
            await homePage.navigateToCustomersSection();
            await customerListPage.searchAndSelectCustomer(customerData.companyName!);
            await customerDetailsPage.clickOnTab('Agreements');
            await customerDetailsPage.clickNewAgreementButton();
            await addAgreementPageAction.navigateIntoAgreementDetailsPage('General');
        });

        await test.step('TC-003: Verify Recurring agreement period updates the label to “Renewal Date” and auto-calculates it as 1 year from the Contract Start Date.', async () => {
            await addAgreementPageAction.enterAgreementPlanDetails(
                agreementDetails.agreementTypeName,
                await getCurrentDate(),
                await getCurrentDate(),
                customerData.poNumber!
            );
            await addAgreementPageAction.checkAgreementPeriod('Recurring');
            await addAgreementPageAction.verifyRenewalDateOfAgreementPeriod(await getCurrentDate());
        });

        await test.step('TC-004: Verify plan items, problem code, and class auto-populate from selected agreement plan.', async () => {
            await agreementTypesPageAction.verifyDetailsOfAgreementTypeOnAddAgreementPage(agreementDetails);
        });

        await test.step('TC-005: Verify Service Agreement creation from Customer page with Bill On Inspection billing schedule.', async () => {
            await addAgreementPageAction.navigateIntoAgreementDetailsPage('Billing Schedule');
            await commonPage.clickSpanByText('Bill on Inspection');
        });

        await test.step('TC-006: Verify that the user is able to select card payment method for recurring agreement and the agreement gets created successfully.', async () => {
            await addAgreementPageAction.clickSaveButton();
            await addAgreementPageAction.verifyAutomaticPaymentMandatoryForRecurringAgreement();
            await commonPage.clickSpanByText('Bill From Office');
            await addAgreementPageAction.verifySetTimetableTitleDisplayed();
            await addAgreementPageAction.clickSetViewTimetable();
            await addAgreementPageAction.enterChooseDate((Number(await getCurrentDayOfMonth()) + 1).toString());
            await addAgreementPageAction.verifyInspectionMonth(await getCurrentYear(), await getNameOfCurrentMonth(), (Number(await getCurrentDayOfMonth()) + 1).toString());
            await addAgreementPageAction.selectFourInspectionMonths();
            await addAgreementPageAction.clickDialogSaveButton();
            await addAgreementPageAction.addItemToInspectionForBillFromOffice(' ');
            const itemPrice = await addAgreementPageAction.getPriceForItemAddedToInspection();
            await commonPage.clickSpanByText('Save');
            await addAgreementPageAction.clickSaveButton();
            await addAgreementPageAction.verifyAutomaticPaymentMandatoryForRecurringAgreement();

            await commonPage.clickSpanByText('Automatic Payment');
            await addAgreementPageAction.selectCardPaymentMethod();
            await addAgreementPageAction.verifyPriceOfItemAddedToInspection('4', itemPrice);
            await addAgreementPageAction.navigateIntoAgreementDetailsPage('Maintenance Schedule');
            await commonPage.clickSpanByText('Select/View Timetable');
            await addAgreementPageAction.verifyInspectionSchedule();
            await addAgreementPageAction.selectFourInspectionMonths();
            await addAgreementPageAction.clickDialogSaveButton();
            await addAgreementPageAction.verifyProblemCodeDisplayed();
            await addAgreementPageAction.addItemToWorkOrderForBillFromOffice(' ', 4);
            await addAgreementPageAction.clickConfirmationStatusInput(4);
            await addAgreementPageAction.clickSaveButton();
            const agreementNumber = await addAgreementPageAction.getAgreementNumber();
            await addAgreementPageAction.navigateToCustomerDetailsPage(customerData.companyName!);
            await customerDetailsPage.clickOnTab('Agreements');
            await addAgreementPageAction.verifyAgreementNameDisplayed(agreementNumber);
            const inspectionDates = await addAgreementPageAction.getInspectionDates(4);
            await addAgreementPageAction.renewAgreementAndVerify();
            await addAgreementPageAction.verifyRenewedInspectionDates(inspectionDates);
            await addAgreementPageAction.clickOnViewAgreementButton();
            await addAgreementPageAction.navigateIntoAgreementDetailsPage('Billing Schedule');
            await addAgreementPageAction.verifyRenewInvoiceSchedule(inspectionDates)
            await addAgreementPageAction.navigateIntoAgreementDetailsPage('Maintenance Schedule');
            await addAgreementPageAction.verifyConfirmationStatusCount(4)
        });
    });
});
