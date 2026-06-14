import { ConfigUtil } from "../../../src/config/config";
import { test } from "../../../src/fixtures/testFixtures";
import { createEmployeeData } from "../../../src/test-data/customer.data";

test.describe("Add Employee Skill Regression Tests", { tag: ['@regression', '@web'] }, () => {
    test("Verify that a new skill can be added to an existing employee successfully with all valid details", async ({
        loginPage, homePage, commonPage, employeesPage, employeesSkillPage
    }) => {

        const employeeData = createEmployeeData();
        await loginPage.navigateToLoginPage();
        await loginPage.performLogin(ConfigUtil.getEnvVar('USER'), ConfigUtil.getEnvVar('PASSWORD'));
        await loginPage.verifyErrorMessageDisplayed();
        await homePage.verifyHomePageLoaded();
        await commonPage.clickOnMasterMenu();

        await test.step("TC-001: Verify that a new employee skill can be added successfully and appears in the Employee Skill List", async () => {
            await employeesSkillPage.navigateToEmployeesSkillList();
            await employeesPage.clickOnAddEmployeeButton();
            await employeesSkillPage.verifyAddEmployeeSkillPageIsDisplayed();
            await employeesSkillPage.fillEmployeeSkillInformation(employeeData.skill);
        });

        await test.step("TC-002: Verify that the new skill appears in the employee's skill list after saving.", async () => {
            await employeesSkillPage.submitEmployeeSkillForm();
            await employeesSkillPage.verifyEmployeeSkillAdded(employeeData.skill);
        });

        await test.step("TC-003: Verify the newly added skill is available in the add Employee page", async () => {
            await employeesPage.navigateToEmployeesList();
            await employeesPage.clickOnAddEmployeeButton();
            await employeesPage.verifyCreateEmployeePageIsDisplayed();
            await employeesSkillPage.verifySkillDisplayedInAddEmployeePage(employeeData.skill);
            await employeesPage.addSkillToEmployee(employeeData.skill);
        });
    });
});
