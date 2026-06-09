import { test } from "../../../src/fixtures/testFixtures";
import { ConfigUtil } from "../../../src/config/config";
import { readExcelFile } from "../../../src/utils/ReadExcelFile";
import { addItemData, createCustomerData, CustomerData, ItemData } from "../../../src/test-data/customer.data";
import { getCurrentDate, getCurrentDayOfMonth, getCurrentYear, getNameOfCurrentMonth } from "../../../src/utils/DateUtil";

let testData: Record<string, any>[];
let customerData: CustomerData;
let agreementNumber: string;
let agreementDetails: { agreementTypeName: string; problemCode: string; itemsName: string; className: string; };
let invoiceNumber: string;
let itemPrice: string;
let itemName: string;
let itemData: ItemData;

test.describe("Service Agreement Test", { tag: ['@regression', '@web'] }, () => {
    test('Verify Service Agreement creation with Bill On Inspection configuration', async ({
        loginPage, homePage, addCustomerPage, customerDetailsPage, agreementTypesPageAction, dispatchBoardPage, commonPage, customerListPage, addAgreementPageAction
    }) => {
        customerData = createCustomerData();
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

        await test.step('TC-001: Verify navigation from Customer page to the Agreement tab.', async () => {
            await customerDetailsPage.clickOnTab('Agreements');
            await customerDetailsPage.clickNewAgreementButton();
            await addAgreementPageAction.navigateIntoAgreementDetailsPage('General');
        });

        await test.step('TC-002: Verify Auto Renewal updates the label to “Expiration Date” and auto-calculates it as 1 year from the Contract Start Date.', async () => {
            await addAgreementPageAction.enterAgreementPlanDetails(
                agreementDetails.agreementTypeName,
                await getCurrentDate(),
                await getCurrentDate(),
                customerData.poNumber!
            );
            await addAgreementPageAction.checkAgreementPeriod('Auto Renewal');
            await addAgreementPageAction.verifyExperitionOfAgreementPeriod(await getCurrentDate());
        });

        await test.step('TC-003: Verify plan items, problem code, and class auto-populate from selected agreement plan.', async () => {
            await agreementTypesPageAction.verifyDetailsOfAgreementTypeOnAddAgreementPage(agreementDetails);
        });

        await test.step('TC-004: Verify Service Agreement creation from Customer page with Bill On Inspection billing schedule.', async () => {
            await addAgreementPageAction.navigateIntoAgreementDetailsPage('Billing Schedule');
            await commonPage.clickSpanByText('Bill on Inspection');
        });

        await test.step('TC-005: Verify Maintenance Schedule restricts invalid dates and saves Confirmed Inspection successfully.', async () => {
            await addAgreementPageAction.navigateIntoAgreementDetailsPage('Maintenance Schedule');
            await addAgreementPageAction.verifyInspectionSchedule();
            await commonPage.clickSpanByText('Select/View Timetable');
            await addAgreementPageAction.enterChooseDate(await getCurrentDayOfMonth());
            await addAgreementPageAction.verifyInspectionMonth(await getCurrentYear(), await getNameOfCurrentMonth(), await getCurrentDayOfMonth());
            await addAgreementPageAction.enterChooseDate((Number(await getCurrentDayOfMonth()) - 1).toString());
            await addAgreementPageAction.verifyInspectionMonth(await getCurrentYear(), await getNameOfCurrentMonth(), (Number(await getCurrentDayOfMonth()) - 1).toString());
            await addAgreementPageAction.enterChooseDate((Number(await getCurrentDayOfMonth()) + 1).toString());
            await addAgreementPageAction.verifyInspectionMonth(await getCurrentYear(), await getNameOfCurrentMonth(), (Number(await getCurrentDayOfMonth()) + 1).toString());
        });

        await test.step('TC-006: Select 4 inspection months — 2 from current year and 2 from future year.', async () => {
            await addAgreementPageAction.selectFourInspectionMonths();
            await addAgreementPageAction.clickDialogSaveButton();
        });

        await test.step('TC-007: Convert Confirmed Inspection into a Work Order and verify Work Order is created. ', async () => {
            await addAgreementPageAction.verifyProblemCodeDisplayed();
            await addAgreementPageAction.addItemToWorkOrderForBillOnInspection(' ', 4);
            await addAgreementPageAction.clickConfirmationStatusInput(4);
            await addAgreementPageAction.clickSaveButton();
            agreementNumber = await addAgreementPageAction.getAgreementNumber();
            await addAgreementPageAction.navigateToCustomerDetailsPage(customerData.companyName!);
            await customerDetailsPage.clickOnTab('Agreements');
            await addAgreementPageAction.verifyAgreementNameDisplayed(agreementNumber);
            await addAgreementPageAction.clickWkoScheduleButton();
            await addAgreementPageAction.scheduleWorkOrder();
            await dispatchBoardPage.assignedTechnician(customerData.companyName!);
            await dispatchBoardPage.changeWorkOrderStatusToCompleted(customerData.companyName!);
            await commonPage.clickOnHomeMenu();
            await homePage.navigateToCustomersSection();
            await customerListPage.searchAndSelectCustomer(customerData.companyName!);
            await customerDetailsPage.clickOnTab('Agreements');
            await addAgreementPageAction.verifyAssignedStatus();
        });
    });

    test('Verify Service Agreement creation with  Bill from Office configuration', async ({
        loginPage, homePage, addCustomerPage, customerDetailsPage, agreementTypesPageAction, dispatchBoardPage, commonPage, customerListPage, addAgreementPageAction
    }) => {
        customerData = createCustomerData();
        testData = await readExcelFile('src/test-data/Add Customer Data.xlsx', 'Add Customer');
        let billingScheduleMonths: { year: string; month: string }[] = [];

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

        await test.step('TC-001: Verify navigation from Customer page to the Agreement tab.', async () => {
            await customerDetailsPage.clickOnTab('Agreements');
            await customerDetailsPage.clickNewAgreementButton();
            await addAgreementPageAction.navigateIntoAgreementDetailsPage('General');
        });

        await test.step('TC-002: Verify Auto Renewal updates the label to “Expiration Date” and auto-calculates it as 1 year from the Contract Start Date.', async () => {
            await addAgreementPageAction.enterAgreementPlanDetails(
                agreementDetails.agreementTypeName,
                await getCurrentDate(),
                await getCurrentDate(),
                customerData.poNumber!
            );
            await addAgreementPageAction.checkAgreementPeriod('Auto Renewal');
            await addAgreementPageAction.verifyExperitionOfAgreementPeriod(await getCurrentDate());
        });

        await test.step('TC-003: Verify plan items, problem code, and class auto-populate from selected agreement plan.', async () => {
            await agreementTypesPageAction.verifyDetailsOfAgreementTypeOnAddAgreementPage(agreementDetails);
        });

        await test.step('TC-004: Verify Service Agreement creation from Customer page with Bill On Inspection billing schedule.', async () => {
            await addAgreementPageAction.navigateIntoAgreementDetailsPage('Billing Schedule');
            await commonPage.clickSpanByText('Bill From Office');
        });

        await test.step('TC-005: Verify Maintenance Schedule restricts invalid dates and saves Confirmed Inspection successfully.', async () => {
            await addAgreementPageAction.verifySetTimetableTitleDisplayed();
            await addAgreementPageAction.clickSetViewTimetable();
            await addAgreementPageAction.enterChooseDate(await getCurrentDayOfMonth());
            await addAgreementPageAction.verifyCurrentInspectionMonthForBillFromOffice(await getCurrentYear(), await getNameOfCurrentMonth());
            await addAgreementPageAction.clickConfirmationMessageCloseButton();
            await addAgreementPageAction.clickConfirmationMessageCloseButton();
            await addAgreementPageAction.enterChooseDate((Number(await getCurrentDayOfMonth()) - 1).toString());
            await addAgreementPageAction.verifyInspectionMonth(await getCurrentYear(), await getNameOfCurrentMonth(), (Number(await getCurrentDayOfMonth()) - 1).toString());
            await addAgreementPageAction.enterChooseDate((Number(await getCurrentDayOfMonth()) + 1).toString());
            await addAgreementPageAction.verifyInspectionMonth(await getCurrentYear(), await getNameOfCurrentMonth(), (Number(await getCurrentDayOfMonth()) + 1).toString());
        });

        await test.step('TC-006: Select 4 inspection months — 2 from current year and 2 from future year.', async () => {
            billingScheduleMonths = await addAgreementPageAction.selectFourInspectionMonths();
            await addAgreementPageAction.clickDialogSaveButton();
        });

        await test.step('TC-007: Verify that the Confirmed Inspection is saved for the selected months for Bill From Office.', async () => {
            await addAgreementPageAction.verifyConfirmedInspection();
        });

        await test.step('TC-008: Add item to the inspection and verify its price.', async () => {
            await addAgreementPageAction.addItemToInspectionForBillFromOffice(' ');
            itemPrice = await addAgreementPageAction.getPriceForItemAddedToInspection();
            await commonPage.clickSpanByText('Save');
            await addAgreementPageAction.verifyPriceOfItemAddedToInspection('4', itemPrice);
        });

        await test.step('TC-009: Verify Maintenance Schedule restricts invalid dates and saves Confirmed Inspection successfully.', async () => {
            await addAgreementPageAction.navigateIntoAgreementDetailsPage('Maintenance Schedule');
            await addAgreementPageAction.verifyInspectionSchedule();
            await commonPage.clickSpanByText('Select/View Timetable');
            await addAgreementPageAction.enterChooseDate(await getCurrentDayOfMonth());
            await addAgreementPageAction.verifyInspectionMonth(await getCurrentYear(), await getNameOfCurrentMonth(), await getCurrentDayOfMonth());
            await addAgreementPageAction.enterChooseDate((Number(await getCurrentDayOfMonth()) - 1).toString());
            await addAgreementPageAction.verifyInspectionMonth(await getCurrentYear(), await getNameOfCurrentMonth(), (Number(await getCurrentDayOfMonth()) - 1).toString());
            await addAgreementPageAction.enterChooseDate((Number(await getCurrentDayOfMonth()) + 1).toString());
            await addAgreementPageAction.verifyInspectionMonth(await getCurrentYear(), await getNameOfCurrentMonth(), (Number(await getCurrentDayOfMonth()) + 1).toString());
        });

        await test.step('TC-010: Select 4 inspection months — 2 from current year and 2 from future year.', async () => {
            await addAgreementPageAction.selectFourInspectionMonths();
            await addAgreementPageAction.clickDialogSaveButton();
        });

        await test.step('TC-011: Convert Confirmed Inspection into a Work Order and verify Work Order is created. ', async () => {
            await addAgreementPageAction.verifyProblemCodeDisplayed();
            await addAgreementPageAction.addItemToWorkOrderForBillFromOffice(' ', 4);
            await addAgreementPageAction.clickConfirmationStatusInput(4);
            await addAgreementPageAction.clickSaveButton();
            agreementNumber = await addAgreementPageAction.getAgreementNumber();
            await addAgreementPageAction.navigateToCustomerDetailsPage(customerData.companyName!);
            await customerDetailsPage.clickOnTab('Agreements');
            await addAgreementPageAction.verifyAgreementNameDisplayed(agreementNumber);
            await addAgreementPageAction.clickWkoScheduleButton();
            await addAgreementPageAction.scheduleWorkOrder();
            await dispatchBoardPage.assignedTechnician(customerData.companyName!);
            await dispatchBoardPage.changeWorkOrderStatusToCompleted(customerData.companyName!);
            await commonPage.clickOnHomeMenu();
            await homePage.navigateToCustomersSection();
            await customerListPage.searchAndSelectCustomer(customerData.companyName!);
            await customerDetailsPage.clickOnTab('Agreements');
            await addAgreementPageAction.verifyAssignedStatus();
        });

        await test.step('TC-012: Verify other billing options (Bill on Inspection, Bill from Office) remain available.', async () => {
            await addAgreementPageAction.clickOnViewAgreementButton();
            await addAgreementPageAction.navigateIntoAgreementDetailsPage('Billing Schedule');
            await addAgreementPageAction.verifyInvoiceDateDisplayed(billingScheduleMonths);
            await addAgreementPageAction.createInvoiceForAgreement();
            invoiceNumber = await addAgreementPageAction.getCreatedInvoiceNumber();
            await addAgreementPageAction.verifyInvoiceDownloaded(invoiceNumber);
        });

        await test.step('TC-013: Verify that the invoice generated for the agreement displays the correct invoice number.', async () => {
            await addAgreementPageAction.navigateToCustomerDetailsPage(customerData.companyName!);
            await customerDetailsPage.clickOnTab('Invoice');
            await addAgreementPageAction.verifyInvoiceNumberOnWoAgreementPage(invoiceNumber);
        });
    });

    test.only('Verify Work Order creation and status reflection in Agreement tab for Service Agreement with Bill from Office, Maintenance Schedule, and Not Confirmed Inspection', async ({
        loginPage, homePage, addCustomerPage, customerDetailsPage, agreementTypesPageAction, dispatchBoardPage, commonPage, customerListPage, addAgreementPageAction
    }) => {
        customerData = createCustomerData();
        testData = await readExcelFile('src/test-data/Add Customer Data.xlsx', 'Add Customer');
        let billingScheduleMonths: { year: string; month: string }[] = [];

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

        await test.step('TC-001: Verify navigation from Customer page to the Agreement tab.', async () => {
            await customerDetailsPage.clickOnTab('Agreements');
            await customerDetailsPage.clickNewAgreementButton();
            await addAgreementPageAction.navigateIntoAgreementDetailsPage('General');
        });

        await test.step('TC-002: Verify Auto Renewal updates the label to “Expiration Date” and auto-calculates it as 1 year from the Contract Start Date.', async () => {
            await addAgreementPageAction.enterAgreementPlanDetails(
                agreementDetails.agreementTypeName,
                await getCurrentDate(),
                await getCurrentDate(),
                customerData.poNumber!
            );
            await addAgreementPageAction.checkAgreementPeriod('Auto Renewal');
            await addAgreementPageAction.verifyExperitionOfAgreementPeriod(await getCurrentDate());
        });

        await test.step('TC-003: Verify plan items, problem code, and class auto-populate from selected agreement plan.', async () => {
            await agreementTypesPageAction.verifyDetailsOfAgreementTypeOnAddAgreementPage(agreementDetails);
        });

        await test.step('TC-004: Verify Service Agreement creation from Customer page with Bill On Inspection billing schedule.', async () => {
            await addAgreementPageAction.navigateIntoAgreementDetailsPage('Billing Schedule');
            await commonPage.clickSpanByText('Bill From Office');
        });

        await test.step('TC-005: Verify Maintenance Schedule restricts invalid dates and saves Confirmed Inspection successfully.', async () => {
            await addAgreementPageAction.verifySetTimetableTitleDisplayed();
            await addAgreementPageAction.clickSetViewTimetable();
            await addAgreementPageAction.enterChooseDate(await getCurrentDayOfMonth());
            await addAgreementPageAction.verifyCurrentInspectionMonthForBillFromOffice(await getCurrentYear(), await getNameOfCurrentMonth());
            await addAgreementPageAction.clickConfirmationMessageCloseButton();
            await addAgreementPageAction.clickConfirmationMessageCloseButton();
            await addAgreementPageAction.enterChooseDate((Number(await getCurrentDayOfMonth()) - 1).toString());
            await addAgreementPageAction.verifyInspectionMonth(await getCurrentYear(), await getNameOfCurrentMonth(), (Number(await getCurrentDayOfMonth()) - 1).toString());
            await addAgreementPageAction.enterChooseDate((Number(await getCurrentDayOfMonth()) + 1).toString());
            await addAgreementPageAction.verifyInspectionMonth(await getCurrentYear(), await getNameOfCurrentMonth(), (Number(await getCurrentDayOfMonth()) + 1).toString());
        });

        await test.step('TC-006: Select 4 inspection months — 2 from current year and 2 from future year.', async () => {
            billingScheduleMonths = await addAgreementPageAction.selectFourInspectionMonths();
            await addAgreementPageAction.clickDialogSaveButton();
        });

        await test.step('TC-007: Verify that the Confirmed Inspection is saved for the selected months for Bill From Office.', async () => {
            await addAgreementPageAction.verifyConfirmedInspection();
        });

        await test.step('TC-008: Add item to the inspection and verify its price.', async () => {
            await addAgreementPageAction.addItemToInspectionForBillFromOffice(' ');
            itemPrice = await addAgreementPageAction.getPriceForItemAddedToInspection();
            await commonPage.clickSpanByText('Save');
            await addAgreementPageAction.verifyPriceOfItemAddedToInspection('4', itemPrice);
        });

        await test.step('TC-009: Verify Maintenance Schedule restricts invalid dates and saves Confirmed Inspection successfully.', async () => {
            await addAgreementPageAction.navigateIntoAgreementDetailsPage('Maintenance Schedule');
            await addAgreementPageAction.verifyInspectionSchedule();
            await commonPage.clickSpanByText('Select/View Timetable');
            await addAgreementPageAction.enterChooseDate(await getCurrentDayOfMonth());
            await addAgreementPageAction.verifyInspectionMonth(await getCurrentYear(), await getNameOfCurrentMonth(), await getCurrentDayOfMonth());
            await addAgreementPageAction.enterChooseDate((Number(await getCurrentDayOfMonth()) - 1).toString());
            await addAgreementPageAction.verifyInspectionMonth(await getCurrentYear(), await getNameOfCurrentMonth(), (Number(await getCurrentDayOfMonth()) - 1).toString());
            await addAgreementPageAction.enterChooseDate((Number(await getCurrentDayOfMonth()) + 1).toString());
            await addAgreementPageAction.verifyInspectionMonth(await getCurrentYear(), await getNameOfCurrentMonth(), (Number(await getCurrentDayOfMonth()) + 1).toString());
        });

        await test.step('TC-010: Select 4 inspection months — 2 from current year and 2 from future year.', async () => {
            await addAgreementPageAction.selectFourInspectionMonths();
            await addAgreementPageAction.clickDialogSaveButton();
        });

        await test.step('TC-011: Convert not Confirmed Inspection into a Work Order and verify Work Order is created. ', async () => {
            await addAgreementPageAction.verifyProblemCodeDisplayed();
            await addAgreementPageAction.addItemToWorkOrderForBillFromOffice(' ', 4);
            await addAgreementPageAction.clickSaveButton();
            agreementNumber = await addAgreementPageAction.getAgreementNumber();
            await addAgreementPageAction.navigateToCustomerDetailsPage(customerData.companyName!);
            await customerDetailsPage.clickOnTab('Agreements');
            await addAgreementPageAction.verifyAgreementNameDisplayed(agreementNumber);
            await addAgreementPageAction.verifyConfirmationIconNotDisplayed();
            await addAgreementPageAction.clickWkoScheduleButton();
            await addAgreementPageAction.scheduleWorkOrder();
            await dispatchBoardPage.assignedTechnician(customerData.companyName!);
            await dispatchBoardPage.changeWorkOrderStatusToCompleted(customerData.companyName!);
            await commonPage.clickOnHomeMenu();
            await homePage.navigateToCustomersSection();
            await customerListPage.searchAndSelectCustomer(customerData.companyName!);
            await customerDetailsPage.clickOnTab('Agreements');
            await addAgreementPageAction.verifyAssignedStatus();
        });

        await test.step('TC-012: Verify other billing options (Bill on Inspection, Bill from Office) remain available.', async () => {
            await addAgreementPageAction.clickOnViewAgreementButton();
            await addAgreementPageAction.navigateIntoAgreementDetailsPage('Billing Schedule');
            await addAgreementPageAction.verifyInvoiceDateDisplayed(billingScheduleMonths);
            await addAgreementPageAction.createInvoiceForAgreement();
            invoiceNumber = await addAgreementPageAction.getCreatedInvoiceNumber();
            await addAgreementPageAction.verifyInvoiceDownloaded(invoiceNumber);
        });

        await test.step('TC-013: Verify that the invoice generated for the agreement displays the correct invoice number.', async () => {
            await addAgreementPageAction.navigateToCustomerDetailsPage(customerData.companyName!);
            await customerDetailsPage.clickOnTab('Invoice');
            await addAgreementPageAction.verifyInvoiceNumberOnWoAgreementPage(invoiceNumber);
        });
    });

    test('Verify that the Renewal Price Type', async ({
        loginPage, homePage, addCustomerPage, customerDetailsPage, agreementTypesPageAction, dispatchBoardPage, commonPage, customerListPage, addAgreementPageAction, itemsListPageAction,
        utilityButtonsActions, inventoryPageAction
    }) => {
        itemData = addItemData();
        customerData = createCustomerData();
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

        await test.step('TC-001: Verify navigation from Customer page to the Agreement tab.', async () => {
            await customerDetailsPage.clickOnTab('Agreements');
            await customerDetailsPage.clickNewAgreementButton();
            await addAgreementPageAction.navigateIntoAgreementDetailsPage('General');
        });

        await test.step('TC-002: Verify Auto Renewal updates the label to “Expiration Date” and auto-calculates it as 1 year from the Contract Start Date.', async () => {
            await addAgreementPageAction.enterAgreementPlanDetails(
                agreementDetails.agreementTypeName,
                await getCurrentDate(),
                await getCurrentDate(),
                customerData.poNumber!
            );
            await addAgreementPageAction.checkAgreementPeriod('Auto Renewal');
            await addAgreementPageAction.checkRenewalPriceTypeOption('Contract Price');
            await addAgreementPageAction.verifyExperitionOfAgreementPeriod(await getCurrentDate());
        });

        await test.step('TC-003: Verify plan items, problem code, and class auto-populate from selected agreement plan.', async () => {
            await agreementTypesPageAction.verifyDetailsOfAgreementTypeOnAddAgreementPage(agreementDetails);
        });

        await test.step('TC-004: Verify Service Agreement creation from Customer page with Bill On Inspection billing schedule.', async () => {
            await addAgreementPageAction.navigateIntoAgreementDetailsPage('Billing Schedule');
            await commonPage.clickSpanByText('Bill From Office');
        });

        await test.step('TC-005: Verify Maintenance Schedule restricts invalid dates and saves Confirmed Inspection successfully.', async () => {
            await addAgreementPageAction.verifySetTimetableTitleDisplayed();
            await addAgreementPageAction.clickSetViewTimetable();
            await addAgreementPageAction.enterChooseDate(await getCurrentDayOfMonth());
            await addAgreementPageAction.verifyCurrentInspectionMonthForBillFromOffice(await getCurrentYear(), await getNameOfCurrentMonth());
            await addAgreementPageAction.clickConfirmationMessageCloseButton();
            await addAgreementPageAction.clickConfirmationMessageCloseButton();
            await addAgreementPageAction.enterChooseDate((Number(await getCurrentDayOfMonth()) - 1).toString());
            await addAgreementPageAction.verifyInspectionMonth(await getCurrentYear(), await getNameOfCurrentMonth(), (Number(await getCurrentDayOfMonth()) - 1).toString());
            await addAgreementPageAction.enterChooseDate((Number(await getCurrentDayOfMonth()) + 1).toString());
            await addAgreementPageAction.verifyInspectionMonth(await getCurrentYear(), await getNameOfCurrentMonth(), (Number(await getCurrentDayOfMonth()) + 1).toString());
        });

        await test.step('TC-006: Select 4 inspection months — 2 from current year and 2 from future year.', async () => {
            await addAgreementPageAction.selectFourInspectionMonths();
            await addAgreementPageAction.clickDialogSaveButton();
        });

        await test.step('TC-007: Verify that the Confirmed Inspection is saved for the selected months for Bill From Office.', async () => {
            await addAgreementPageAction.verifyConfirmedInspection();
        });

        await test.step('TC-008: Add item to the inspection and verify its price.', async () => {
            await addAgreementPageAction.addItemToInspectionForBillFromOffice('Inve');
            itemPrice = await addAgreementPageAction.getPriceForItemAddedToInspection();
            itemName = await addAgreementPageAction.getNameOfItemAddedToInspection();
            await commonPage.clickSpanByText('Save');
            await addAgreementPageAction.verifyPriceOfItemAddedToInspection('4', itemPrice);
        });

        await test.step('TC-009: Verify Maintenance Schedule restricts invalid dates and saves Confirmed Inspection successfully.', async () => {
            await addAgreementPageAction.navigateIntoAgreementDetailsPage('Maintenance Schedule');
            await addAgreementPageAction.verifyInspectionSchedule();
            await commonPage.clickSpanByText('Select/View Timetable');
            await addAgreementPageAction.enterChooseDate(await getCurrentDayOfMonth());
            await addAgreementPageAction.verifyInspectionMonth(await getCurrentYear(), await getNameOfCurrentMonth(), await getCurrentDayOfMonth());
            await addAgreementPageAction.enterChooseDate((Number(await getCurrentDayOfMonth()) - 1).toString());
            await addAgreementPageAction.verifyInspectionMonth(await getCurrentYear(), await getNameOfCurrentMonth(), (Number(await getCurrentDayOfMonth()) - 1).toString());
            await addAgreementPageAction.enterChooseDate((Number(await getCurrentDayOfMonth()) + 1).toString());
            await addAgreementPageAction.verifyInspectionMonth(await getCurrentYear(), await getNameOfCurrentMonth(), (Number(await getCurrentDayOfMonth()) + 1).toString());
        });

        await test.step('TC-010: Select 4 inspection months — 2 from current year and 2 from future year.', async () => {
            await addAgreementPageAction.selectFourInspectionMonths();
            await addAgreementPageAction.clickDialogSaveButton();
        });

        await test.step('TC-011: Convert not Confirmed Inspection into a Work Order and verify Work Order is created. ', async () => {
            await addAgreementPageAction.verifyProblemCodeDisplayed();
            await addAgreementPageAction.addItemToWorkOrderForBillFromOffice('Inven', 4);
            await addAgreementPageAction.clickSaveButton();
            agreementNumber = await addAgreementPageAction.getAgreementNumber();
            await addAgreementPageAction.navigateToCustomerDetailsPage(customerData.companyName!);
            await customerDetailsPage.clickOnTab('Agreements');
            await addAgreementPageAction.verifyAgreementNameDisplayed(agreementNumber);
            await addAgreementPageAction.verifyConfirmationIconNotDisplayed();
            await addAgreementPageAction.clickWkoScheduleButton();
            await addAgreementPageAction.scheduleWorkOrder();
            await dispatchBoardPage.assignedTechnician(customerData.companyName!);
            await dispatchBoardPage.changeWorkOrderStatusToCompleted(customerData.companyName!);
            await commonPage.clickOnHomeMenu();
            await homePage.navigateToCustomersSection();
            await customerListPage.searchAndSelectCustomer(customerData.companyName!);
            await customerDetailsPage.clickOnTab('Agreements');
            await addAgreementPageAction.verifyAssignedStatus();
        });

        await test.step('TC-012: Verify the Contract Price displayed after successful renewal.', async () => {
            await addAgreementPageAction.navigateToCustomerDetailsPage(customerData.companyName!);
            await customerDetailsPage.clickOnTab('Agreements');
            await addAgreementPageAction.renewAgreementAndVerify();
            await addAgreementPageAction.verifyAgreementRenewedDisplayed(agreementNumber, 1);
            await addAgreementPageAction.clickOnViewAgreementButton();
            await addAgreementPageAction.navigateIntoAgreementDetailsPage('Billing Schedule');
            await addAgreementPageAction.verifyContractPriceAfterRenewal(itemPrice);
        });

        await test.step('TC-013: Update the item price for the renewed agreement.', async () => {
            await commonPage.clickOnHomeMenu();
            await homePage.navigateToItemSection();
            await itemsListPageAction.searchItemByName(itemName);
            await itemsListPageAction.clickItemName(itemName);
            await utilityButtonsActions.clickEditButton();
            await utilityButtonsActions.updateSellingPrice(itemData.cost);
            await inventoryPageAction.clickSaveButton();
            await commonPage.backButtonClick();
            await commonPage.clickOnHomeMenu();
            await homePage.navigateToCustomersSection();
            await customerListPage.searchAndSelectCustomer(customerData.companyName!);
            await customerDetailsPage.clickOnTab('Agreements');
            await addAgreementPageAction.clickOnViewAgreementButton();
        });

        await test.step('TC-014: Verify the current Price displayed after successful renewal.', async () => {
            await commonPage.clickEditButtonInTable();
            await addAgreementPageAction.navigateIntoAgreementDetailsPage('General');
            await addAgreementPageAction.checkRenewalPriceTypeOption('Current Price');
            await commonPage.clickSaveButton();
            await addAgreementPageAction.renewAgreementAndVerify();
            await addAgreementPageAction.verifyAgreementRenewedDisplayed(agreementNumber, 2);
            await addAgreementPageAction.clickOnViewAgreementButton();
            await addAgreementPageAction.navigateIntoAgreementDetailsPage('Billing Schedule');
            await addAgreementPageAction.verifyCurrentPriceAfterRenewal(itemData.cost);
        });
    });
});
