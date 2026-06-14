import { ConfigUtil } from "../../../src/config/config";
import { TEXT_CONFIG } from "../../../src/config/text-config";
import { test } from "../../../src/fixtures/testFixtures";
import { createEmployeeData } from "../../../src/test-data/customer.data";
import { getPastDate } from "../../../src/utils/DateUtil";

let dispatchBoardOptions: string;

test.describe("Add Employee Regression Tests", { tag: ['@regression', '@web'] }, () => {
    test("Verify that a new employee can be created successfully with all valid details", async ({
        loginPage, homePage, commonPage, employeesPage, quotePageAction, payRatesTabAction
    }) => {
        const employeeData = createEmployeeData();

        await loginPage.navigateToLoginPage();
        await loginPage.performLogin(ConfigUtil.getEnvVar('USER'), ConfigUtil.getEnvVar('PASSWORD'));
        await loginPage.verifyErrorMessageDisplayed();
        await homePage.verifyHomePageLoaded();
        await commonPage.clickOnMasterMenu();

        await test.step("TC-001: Verify that the Save button is enabled after all mandatory fields are filled and Verify that Login ID and Password fields are hidden when 'Login Required' is set to 'No'.", async () => {
            await employeesPage.navigateToEmployeesList();
            await employeesPage.clickOnAddEmployeeButton();
            await employeesPage.verifyCreateEmployeePageIsDisplayed();
            await employeesPage.fillEmployeeInformation({
                'Name': employeeData.name,
                'Address': employeeData.address,
                'Email': employeeData.email,
                'Phone': employeeData.phone,
                'Mobile': employeeData.mobile,
                'Display Name': employeeData.displayName,
                'Review Link': employeeData.reviewLink,
                'Review Text': employeeData.reviewText,
                'Department': employeeData.department,
                'GPS Marker Color': employeeData.gpsMarkerColor,
                'Hire Date': await getPastDate(30),
                'Default Class': '1',
                'Weather Location': '1',
                'Employee Bio': employeeData.employeeBio,
                'Inventory Location': ' ',
                'Starting Location': 'true'
            });
            await employeesPage.verifyLoginIdAndPasswordFieldsHidden();
            await employeesPage.fillLoginIdInformation(employeeData.email, ConfigUtil.getEnvVar('PASSWORD'), '2', employeeData.profilePicture);
            await employeesPage.clickOnOfficeAccessibility();
            await employeesPage.selectDefaultClass('2');
            dispatchBoardOptions = await employeesPage.getDefaultDispatchBoardOptions();
            await employeesPage.selectDefaultDispatchBoard(dispatchBoardOptions);
            await employeesPage.verifySaveButtonEnabled();
        });

        await test.step("TC-002: Verify that the  Pay Rates for the employee confirmation.", async () => {
            await commonPage.clickSaveButton();
            await employeesPage.verifyPayRatesConfirmationDialog();
        });

        await test.step("TC-003: Verify that the new employee appears in the employee list after saving.", async () => {
            await employeesPage.navigateToEmployeeTab('Tech Pay Rates / Costs');
            await payRatesTabAction.enterAndVerifyPayRates('regular', employeeData.employeePayRates.regularPay, employeeData.employeePayRates.regularBurden);
            await payRatesTabAction.enterAndVerifyPayRates('overtime', employeeData.employeePayRates.overtimePay, employeeData.employeePayRates.overtimeBurden);
            await payRatesTabAction.enterAndVerifyPayRates('doubleTime', employeeData.employeePayRates.doubleTimePay, employeeData.employeePayRates.doubleTimeBurden);
            await commonPage.clickSaveButton();
            await employeesPage.verifyAdditionalCostConfirmationDialog();
            await quotePageAction.verifyUpdatedQuoteToastMessage();
            await employeesPage.verifyEmployeeCreated(employeeData.displayName);
        });

        await test.step("TC-004: Verify that the newly created emplayee is visible in the dispatch board based on the default dispatch board.", async () => {
            await commonPage.clickOnHomeMenu();
            await homePage.navigateToDispatchBoard();
            await employeesPage.verifyEmployeeVisibleInDispatchBoard(employeeData.displayName, dispatchBoardOptions);
        });

        await test.step("TC-005: Verify that with Office Accessibility ON, the employee is able to login.", async () => {
            await commonPage.clickOnHomeMenu();
            await homePage.performLogout();
            await loginPage.performLogin(employeeData.email, ConfigUtil.getEnvVar('PASSWORD'));
            await loginPage.verifyErrorMessageDisplayed();
            await homePage.verifyHomePageLoaded();
        });

        await test.step("TC-006: Verify that employee details can be successfully updated and reflected across the application.", async () => {
            await homePage.performLogout();
            await loginPage.performLogin(ConfigUtil.getEnvVar('USER'), ConfigUtil.getEnvVar('PASSWORD'));
            await loginPage.verifyErrorMessageDisplayed();
            await homePage.verifyHomePageLoaded();
            await commonPage.clickOnMasterMenu();
            await employeesPage.navigateToEmployeesList();
            await employeesPage.searchAndSelectEmployee(employeeData.displayName);
            await employeesPage.clickOnOfficeAccessibility();

            await commonPage.clickSaveButton();
            await employeesPage.verifyEmployeeUpdated(employeeData.displayName);
        });

        await test.step("TC-007: Verify that with Office Accessibility OFF, the employee is NOT able to login.", async () => {
            await homePage.performLogout();
            await loginPage.performLogin(employeeData.email, ConfigUtil.getEnvVar('PASSWORD'));
            await loginPage.verifyLoginBlocked(TEXT_CONFIG.en.no_office_access_text);
        });

        await test.step("TC-008: Verify that the employee is inactive.", async () => {
            await loginPage.performLogin(ConfigUtil.getEnvVar('USER'), ConfigUtil.getEnvVar('PASSWORD'));
            await loginPage.verifyErrorMessageDisplayed();
            await homePage.verifyHomePageLoaded();
            await commonPage.clickOnMasterMenu();
            await employeesPage.navigateToEmployeesList();
            await employeesPage.searchAndSelectEmployee(employeeData.displayName);
            await employeesPage.toggleEmployeeActiveStatus();
            await employeesPage.clickOnOfficeAccessibility();
            await commonPage.clickSaveButton();
            await homePage.performLogout();
            await loginPage.performLogin(employeeData.email, ConfigUtil.getEnvVar('PASSWORD'));
            await loginPage.verifyLoginBlocked(TEXT_CONFIG.en.inactive_account_text);
            await loginPage.performLogin(ConfigUtil.getEnvVar('USER'), ConfigUtil.getEnvVar('PASSWORD'));
            await loginPage.verifyErrorMessageDisplayed();
            await homePage.verifyHomePageLoaded();
            await commonPage.clickOnMasterMenu();
            await employeesPage.navigateToEmployeesList();
        });

        await test.step("TC-009: Verify that the system does not allow login when a duplicate user account exists.", async () => {
            await employeesPage.clickOnAddEmployeeButton();
            await employeesPage.verifyCreateEmployeePageIsDisplayed();
            await employeesPage.fillEmployeeInformation({
                'Name': employeeData.name,
                'Address': employeeData.address,
                'Email': employeeData.email,
                'Phone': employeeData.phone,
                'Mobile': employeeData.mobile,
                'Display Name': employeeData.displayName,
                'Review Link': employeeData.reviewLink,
                'Review Text': employeeData.reviewText,
                'Department': employeeData.department,
                'GPS Marker Color': employeeData.gpsMarkerColor,
                'Hire Date': await getPastDate(30),
                'Default Class': '1',
                'Weather Location': '1',
                'Employee Bio': employeeData.employeeBio,
                'Inventory Location': ' ',
                'Starting Location': 'true'
            });
            await employeesPage.fillLoginIdInformation(employeeData.email, ConfigUtil.getEnvVar('PASSWORD'), '2', employeeData.profilePicture);
            await employeesPage.verifyDuplicateEmailErrorMessage();
        });
    });
});
