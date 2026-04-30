import { ConfigUtil } from "../../../src/config/config";
import { test } from "../../../src/fixtures/testFixtures";
import { createCustomerData, CustomerData } from "../../../src/test-data/customer.data";
import { getCurrentDate } from "../../../src/utils/DateUtil";
import { readExcelFile } from "../../../src/utils/ReadExcelFile";

let testData: Record<string, any>[];
let customerData: CustomerData;
let problemCodeDetails: any;
let firstAgreement: any;
let secondAgreement: any;

test.describe("Work Order Regression Tests", { tag: ['@regression', '@web'] }, () => {
    test('Work Order: Validate Contact Auto-Population, Problem Code Logic, PO Rules, and Service Agreement Behavior', async ({
        loginPage, homePage, addCustomerPage, customerListPage, customerDetailsPage, workorderPage, workOrderPageSettings, commonPage, workorderDetailsPage, addAgreementPageAction, listAgreementPageAction
    }) => {

        customerData = createCustomerData();
        testData = await readExcelFile('src/test-data/Add Customer Data.xlsx', 'Add Customer');

        await test.step('TC-001 - Validate Name, Description, Mobile, Phone, and Email Auto-Population in Work Order',
            async () => {
                await loginPage.navigateToLoginPage();
                await loginPage.performLogin(ConfigUtil.getEnvVar('USER'), ConfigUtil.getEnvVar('PASSWORD'));
                await loginPage.verifyErrorMessageDisplayed();
                await homePage.verifyHomePageLoaded();

                await commonPage.clickOnMasterMenu();
                await workOrderPageSettings.navigateToWorkOrderProblemCodes();
                await workOrderPageSettings.clickOnActiveEditButton(0);
                problemCodeDetails = await workOrderPageSettings.getAllDetailsOfProblemCode();
                await commonPage.clickOnCloseButton();
                await commonPage.clickOnHomeMenu();

                //get first agreement details to verify in work order page
                await listAgreementPageAction.navigateToListAgreementPage();
                await listAgreementPageAction.clickOnAgreementViewIcon(0);
                firstAgreement = await listAgreementPageAction.getAgreementDetails();
                await commonPage.backButtonClick();
                //get second agreement details to verify in work order page
                await listAgreementPageAction.clickOnAgreementViewIcon(1);
                secondAgreement = await listAgreementPageAction.getAgreementDetails();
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
                await addCustomerPage.clickAdditionalContactButton();
                await addCustomerPage.fillSecondaryContactInformation(
                    customerData.secondContactDescription!,
                    customerData.secondMobileNumber!,
                    customerData.secondPhoneNumber!,
                    customerData.secondEmail!
                );
                await addCustomerPage.clickSaveButton();
                await addCustomerPage.verifyDataSavedSuccessfullyMessageDisplayed();
                await customerDetailsPage.verifyCustomerDetailsPageLoaded(customerData.addressLine1!);
                await customerDetailsPage.clickNewWorkOrderButton();
                await workorderPage.verifyAutoFillContactInformationFields(
                    customerData.contactDescription!,
                    customerData.mobileNumber!,
                    customerData.phoneNumber!,
                    customerData.email!
                );
            });

        await test.step('TC-002 - Verify different contact can be selected by clicking name, mobile, phone, email', async () => {
            await workorderPage.verifySecondaryContactInformationFieldsDropdown(
                [
                    customerData.secondContactDescription!,
                    customerData.secondMobileNumber!,
                    customerData.secondPhoneNumber!,
                    customerData.secondEmail!
                ]
            );
        });

        await test.step('TC-003 - Verify User is able to create a Work order for the corresponding customer', async () => {
            await workorderPage.waitForWorkOrderPageLoad();
            await workorderPage.fillPONumber(customerData.poNumber!);
            await workorderPage.verifyMandatoryPONumber();
        });

        await test.step('TC-004 - Verify “PO Number” behavior when “Purchase Order Required” is set to “Yes” and “No”', async () => {
            await workorderPage.verifyMandatoryPONumber();
            await workorderPage.purchaseOrderRequiredToggleOff();
            await workorderPage.verifyPONumberBehaviorWhenPurchaseOrderRequiredIsNo();
        });

        await test.step('TC-005 - Verify only active Problem Codes are displayed in the Problem Code dropdown', async () => {
            await test.step('TC-006 - Verify selecting a Problem Code auto-populates Class, Estimated Time, and Priority', async () => {
                await test.step('TC-007 - Verify Problem Reported populated based on problem code selected', async () => {
                    await test.step('TC-008 - Verify Problem Reported populated based on problem code selected.', async () => {
                        await workorderPage.fillProblemCode(problemCodeDetails.problemCode);
                        await workorderPage.verifyAutoFillProblemCodeFields(
                            problemCodeDetails.class,
                            problemCodeDetails.duration,
                            problemCodeDetails.dispatchPriority,
                            problemCodeDetails.problemReported
                        );
                    });
                });
            });
        });

        await test.step('TC-009 - Verify Auto-fill for Lead Source, Markup, and Labor Rate Type', async () => {
            await workorderPage.verifyLeadSourceAutoFilled(testData[0]["Lead_Source"]);
            await workorderPage.verifyAutoFillMarkup(testData[0]["Markup"]);
            await workorderPage.verifyAutoFillLaborRateType(testData[0]["Labor_Rate_Type"]);
        });

        await test.step('TC-010 - Verify Service Agreement shows N/A when no service agreement available for customer', async () => {
            await workorderPage.verifyServiceAgreement("N/A");
        });

        await test.step('TC-011 - Verify new contact can be added and saved to customer', async () => {
            await workorderPage.selectSecondaryContactInformationFromDropdown();
            await workorderPage.verifyAutoFillContactInformationFields(
                customerData.secondContactDescription!,
                customerData.secondMobileNumber!,
                customerData.secondPhoneNumber!,
                customerData.secondEmail!
            );
            await workorderPage.fillPONumber(customerData.poNumber!);
        });

        await test.step('TC-012 - Verify Schedule Now button enables after mandatory fields are filled and redirects to Work Order details page on click', async () => {
            await workorderPage.verifyScheduleNowButtonEnabled();
            await workorderPage.clickSaveButton();
            await workorderDetailsPage.waitForWorkOrderDetailsPageLoad();
            await workorderDetailsPage.verifyWorkOrderStatusIsOpen();
            await workorderDetailsPage.verifyCustomerAddressHeader(customerData.companyName!);
        });

        await test.step('TC-013 - Verify that site notes from the customer are populated', async () => {
            await test.step('TC-014 - Verify edit in the site notes saves the content in the customer details', async () => {
                await workorderPage.verifySiteNotesAutoFilled(customerData.siteNote!);
                await workorderPage.editSiteNotes(customerData.updatedSiteNote!);
                await workorderDetailsPage.verifyUpdatedSiteNotesOnCustomerDetailsPage(customerData.updatedSiteNote!);
            });
        });

        await test.step('TC-015 - Verify Service Agreement shows the only Service agreement present for the customer', async () => {
            await workorderPage.selectCreatedCustomer(customerData.companyName!);
            // await workorderDetailsPage.verifyServiceAgreementNone();
            await customerDetailsPage.clickOnTab('Agreements');
            await customerDetailsPage.clickNewAgreementButton();
            await addAgreementPageAction.fillAgreementPlanDetails(
                firstAgreement.agreementPlan!,
                await getCurrentDate(),
                await getCurrentDate(),
                customerData.poNumber!
            );
            await addAgreementPageAction.clickSaveButton();
            const agreementNumber = await addAgreementPageAction.getAgreementNumber();
            await commonPage.clickOnHomeMenu();
            await homePage.navigateToCustomersSection();
            await customerListPage.searchCustomer(customerData.companyName!);
            await customerListPage.clickCustomerByName(customerData.companyName!);
            await customerDetailsPage.clickOnTab('Work Orders');
            await customerDetailsPage.clickNewWorkOrderButton();
            await workorderPage.verifyServiceAgreement(agreementNumber);
        });

        await test.step('TC-016 - Verify the Service Agreement field is blank if there are multiple Service Agreements available for the customer', async () => {
            await commonPage.backButtonClick();
            await customerDetailsPage.clickOnTab('Agreements');
            await customerDetailsPage.clickNewAgreementButton();
            await addAgreementPageAction.fillAgreementPlanDetails(
                secondAgreement.agreementPlan!,
                await getCurrentDate(),
                await getCurrentDate(),
                customerData.poNumber!
            );
            await addAgreementPageAction.clickSaveButton();
            await addAgreementPageAction.getAgreementNumber();
            await commonPage.clickOnHomeMenu();
            await homePage.navigateToCustomersSection();
            await customerListPage.searchCustomer(customerData.companyName!);
            await customerListPage.clickCustomerByName(customerData.companyName!);
            await customerDetailsPage.clickOnTab('Work Orders');
            await customerDetailsPage.clickNewWorkOrderButton();
            await workorderPage.verifyServiceAgreement('');
        });
    });
});
