import { ConfigUtil } from "../../../src/config/config";
import { test } from "../../../src/fixtures/testFixtures";
import { FakerUtil } from "../../../src/utils/FakerUtil";
import { readExcelFile } from "../../../src/utils/ReadExcelFile";
import { createCustomerData, CustomerData } from "../../../src/test-data/customer.data";
import { CustomerJsonStore } from "../../../src/test-data/CustomerJsonStore";

let testData: Record<string, any>[];
let customerData: CustomerData;
let value: any;
test.describe("Add Customer Regression Tests", { tag: ['@regression', '@web'] }, () => {
    test('Add Customer Flow - Create Customer with Validation, Auto-Population, and Verification in Listing & Details Page', async ({ loginPage, homePage, addCustomerPage, customerDetailsPage, customerListPage, masterSettingsPage, commonPage }) => {

        customerData = createCustomerData();
        testData = await readExcelFile('src/test-data/Add Customer Data.xlsx', 'Add Customer');
        const customer = CustomerJsonStore.getLatestCustomer();

        await test.step('TC-001 - Verify Login and Error Message', async () => {
            await loginPage.navigateToLoginPage();
            await loginPage.performLogin(ConfigUtil.getEnvVar('USER'), ConfigUtil.getEnvVar('PASSWORD'));
            await loginPage.verifyErrorMessageDisplayed();
            await homePage.verifyHomePageLoaded();
        });

        await test.step('TC-002 - Verify Display name with First Name and Last Name', async () => {
            await commonPage.clickOnMasterMenu();
            await masterSettingsPage.navigateToCustomerTypes();
            await masterSettingsPage.clickOnEditIconOnCustomerType(0);
            value = await masterSettingsPage.getAllCustomerTypeInputValue();
            await commonPage.clickOnCloseButton();
            await commonPage.clickOnHomeMenu();

            await homePage.navigateToCustomersSection();
            await addCustomerPage.verifyCustomersPageLoaded();
            await addCustomerPage.clickAddCustomerButton();
            await addCustomerPage.fillFirstAndLastName(
                customerData.firstName!,
                customerData.lastName!
            );
        });

        await test.step('TC-003 - Verify Display name with Company Name', async () => {
            await addCustomerPage.fillCompanyName(customerData.companyName!);
        });

        await test.step('TC-004 - Verify Sub Customer Creation and Display Based on Selection', async () => {
            await addCustomerPage.fillIsSubCustomer(customer.companyName!);
            await addCustomerPage.verifySameAsBillingAddressToggleNo();
            await addCustomerPage.verifySubCustomerBillingAddress(
                FakerUtil.getNameOrDescription(),
                customer.addressLine1!,
                customer.addressLine2!,
                customer.city!,
                customer.zipCode!
            );
            await addCustomerPage.removeIsSubCustomerSelection();
        });

        await test.step(
            'TC-005 - Verify auto-population of Markup, Labor Rate Type, Bill from Office toggle, and Lead Source based on selected Customer Type',
            async () => {
                await addCustomerPage.fillCustomerType(value.customerType);
                await addCustomerPage.verifyAutoPopulationOfFields(
                    value.customerType,
                    value.markup,
                    value.laborRateType,
                    value.billFromOffice,
                    value.leadSource
                );
            });

        await test.step('TC-006 - Verify Address of Billing Address Section is same as Site Information Address if Yes', async () => {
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
            await addCustomerPage.verifySameAsBillingAddressToggleYes();
        });

        await test.step('TC-007 - Verify Mandatory Contact Information When Contact on Primary Options Are Selected', async () => {
            await addCustomerPage.checkContactTypeOptions();
            await addCustomerPage.clickSaveButton();
            await addCustomerPage.verifyPrimaryContactErrorMessagesDisplayed();
        });

        await test.step('TC-008 - Verify Primary Contact Is Auto Filled From Billing Address Fields', async () => {
            await addCustomerPage.checkContactTypeOptions();
            await addCustomerPage.fillPrimaryContactInformation(
                FakerUtil.getNameOrDescription(),
                customerData.mobileNumber!,
                customerData.phoneNumber!,
                customerData.email!
            );
            await addCustomerPage.verifyPrimaryContactAutoFilledFromBillingAddress();
        });

        await test.step('TC-009 - Verify Successful Customer Creation and Navigation to customer details page', async () => {
            await addCustomerPage.clickSaveButton();
            await addCustomerPage.verifyDataSavedSuccessfullyMessageDisplayed();
            await customerDetailsPage.verifyCustomerDetailsPageLoaded(customerData.addressLine1!);
        });

        await test.step('TC-010 - Verify Newly Created Customers Are Listed on the Customer Listing Page', async () => {
            await customerListPage.verifyCustomerPresentInList(customerData.companyName!);
        });

        await test.step('TC-011 - Verify User Can View Customer Address on Customer Details Page', async () => {
            await test.step('TC-012 - Verify user is able to navigate through Customer Details page by selecting the Customer Name', async () => {
                await customerListPage.clickCustomerByName(customerData.companyName!);
                await customerDetailsPage.waitForCustomerDetailsPageLoad();
                await customerDetailsPage.verifyCustomerAddressOnDetailsPage(
                    customerData.addressLine1! +
                    ", " + customerData.addressLine2! +
                    ", " + customerData.city! +
                    ", " + customerData.stateName! +
                    ", " + customerData.zipCode!
                );
                await CustomerJsonStore.save(customerData);
            });
        });
    });

    test('Add Customer Flow - Customer List: Verify Print, Export, Map, and Customer Suggestion Features', async ({ loginPage, homePage, addCustomerPage, customerListPage, customerDetailsPage }) => {

        const customer = CustomerJsonStore.getLatestCustomer();

        await test.step('TC-013 - Verify Print and Export functionality', async () => {
            await loginPage.navigateToLoginPage();
            await loginPage.performLogin(ConfigUtil.getEnvVar('USER'), ConfigUtil.getEnvVar('PASSWORD'));
            await loginPage.verifyErrorMessageDisplayed();
            await homePage.verifyHomePageLoaded();
            await homePage.navigateToCustomersSection();
            await addCustomerPage.verifyCustomersPageLoaded();
            //await customerListPage.verifyPrintFunctionality();
            await customerListPage.verifyExportFunctionality();
        });

        await test.step('TC-014 - Verify Map functionality in List and Details page of customer', async () => {
            await customerListPage.verifyMapOnListPage(0);
            await customerDetailsPage.verifyMapOnDetailsPage();
        });

        await test.step('TC-015 - Verify customer suggestions on Last Name and Address Line 1 input', async () => {
            await addCustomerPage.clickAddCustomerButton();
            await addCustomerPage.verifySuggestedCustomer(customer.lastName!, 'lastName');
            await addCustomerPage.verifySuggestedCustomerByAddressLine(customer.addressLine1!, 'addressLine1');
        });
    });

    test('Add Customer Flow - Work Order Rules: Validate PO Number Requirement and Inactive Customer Restrictions', async ({ loginPage, homePage, addCustomerPage, customerDetailsPage, workorderPage }) => {

        customerData = createCustomerData();
        testData = await readExcelFile('src/test-data/Add Customer Data.xlsx', 'Add Customer');

        await test.step('TC-016 - Verify that “PO Number” is mandatory for work order creation when “Purchase Order Required” is set to “Yes”',
            async () => {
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
                await customerDetailsPage.clickNewWorkOrderButton();
                await workorderPage.verifyMandatoryPONumber();
            });

        await test.step('TC-017 - Verify that an inactive customer cannot view the link to create a Work Order', async () => {
            await workorderPage.goBackToCustomerDetailsPage();
            await customerDetailsPage.toggleCustomerActiveStatus();
            await addCustomerPage.clickSaveButton();
            await addCustomerPage.verifyDataSavedSuccessfullyMessageDisplayed();
            await customerDetailsPage.waitForCustomerDetailsPageLoad();
            await customerDetailsPage.verifyWorkOrderButtonDisabled(customerData.companyName!);
            await customerDetailsPage.revertCustomerActiveStatus();
            await addCustomerPage.clickSaveButton();
        });
    });

});
