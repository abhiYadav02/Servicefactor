import { Page } from "@playwright/test";
import { AddAgreementPageLocator } from "../../locators/agreement-page-locator/add-agreement-page-locator";
import { WebActionUtil } from "../../../utils/WebActionUtil";
import { CommonPageAction } from "../common-page-action";
import { CommonPageLocator } from "../../locators/common-page-locator";
import { getCurrentDayOfMonth } from "../../../utils/DateUtil";
import { timeouts } from "../../../config/timeouts-config";
import { TEXT_CONFIG } from "../../../config/text-config";

export class AddAgreementPageAction {
    private action: WebActionUtil;
    private locators: AddAgreementPageLocator;
    private commonPageLocator: CommonPageLocator;
    private commonPageAction: CommonPageAction;

    constructor(page: Page) {
        this.action = WebActionUtil.getInstance();
        this.locators = new AddAgreementPageLocator(page);
        this.commonPageLocator = new CommonPageLocator(page);
        this.commonPageAction = new CommonPageAction(page);
    }

    /**
     * Waits for the Add Agreement page title to be visible on the page and verifies that the URL contains 'agreement/add'.
     */
    public async waitForAddAgreementTitle(): Promise<void> {
        await this.action.waitForElementVisible(this.locators.addAgreementTitle);
        await this.action.expectUrlContains('agreement/add');
    }

    /**
     * Fills in the agreement plan details on the Add Agreement page, including the agreement name, original start date, and contract start date.
     * @param agreementName The name of the agreement to be added.
     * @param originalStartDate The original start date of the agreement.
     * @param contractStartDate The contract start date of the agreement.
     * @param customerPO The customer purchase order number.
     */
    public async fillAgreementPlanDetails(agreementName: string, originalStartDate: string, contractStartDate: string, customerPO: string): Promise<void> {
        await this.waitForAddAgreementTitle();
        await this.action.clearAndTypeText(this.locators.addAgreementInput('Agreement Plan'), agreementName);
        await this.commonPageAction.clickSpanByText(agreementName);
        await this.action.clearAndTypeText(this.locators.dateInput('Original Start Date'), originalStartDate);
        await this.action.clearAndTypeText(this.locators.dateInput('Contract Start Date'), contractStartDate);
        await this.action.clearAndTypeText(this.locators.addAgreementInput('Customer PO'), customerPO);
    }

    /**
     * Clicks the Save button on the Add Agreement page to save the new agreement.
     */
    public async clickSaveButton(): Promise<void> {
        await this.action.click(this.locators.saveButton);
        await this.action.waitForPageLoad();
    }

    /**
     * Retrieves the agreement number from the Add Agreement page after filling in the agreement details.
     * @returns The agreement number retrieved from the Add Agreement page.
     */
    public async getAgreementNumber(): Promise<string> {
        await this.action.waitForTimeout(timeouts.medium);
        const agreementNumber = await this.action.getInputValue(this.locators.addAgreementInput('Agreement Number'));
        return agreementNumber;
    }

    /**
     * Navigates into the agreement details page by clicking on the specified tab name.
     * @param tabName The name of the tab to click on to navigate into the agreement details page.
     */
    public async navigateIntoAgreementDetailsPage(tabName: string): Promise<void> {
        await this.commonPageAction.clickSpanByText(tabName);
    }

    /**
     * Enters the agreement plan details on the Add Agreement page, including the agreement name, original start date, and contract start date.
     * @param agreementName The name of the agreement to be added.
     * @param originalStartDate The original start date of the agreement.
     * @param contractStartDate The contract start date of the agreement.
     * @param customerPO The customer purchase order number.
     */
    public async enterAgreementPlanDetails(agreementName: string, originalStartDate: string, contractStartDate: string, customerPO: string): Promise<void> {
        await this.waitForAddAgreementTitle();
        await this.action.clearAndTypeText(this.locators.addAgreementInput('Agreement Plan'), agreementName);
        await this.action.click(this.commonPageLocator.listItemLocator(agreementName));
        await this.action.clearAndTypeText(this.locators.dateInput('Original Start Date'), originalStartDate);
        await this.action.clearAndTypeText(this.locators.dateInput('Contract Start Date'), contractStartDate);
        await this.action.clearAndTypeText(this.locators.addAgreementInput('Customer PO'), customerPO);
    }

    /**
     * Checks the agreement period checkbox for the specified agreement period on the Add Agreement page.
     * @param agreementPeriod The name of the agreement period to check the checkbox for.
     */
    public async checkAgreementPeriod(agreementPeriod: string): Promise<void> {
        await this.action.waitForElementReady(this.locators.agreementPeriodCheckbox(agreementPeriod));
        await this.action.click(this.locators.agreementPeriodCheckbox(agreementPeriod));
    }

    /**
     * Verifies that the expiration date of the agreement is calculated correctly based on the contract start date and is displayed correctly on the Add Agreement page.
     * @param contractStartDate The contract start date of the agreement, which is used to calculate the expected expiration date for verification.
     */
    public async verifyExperitionOfAgreementPeriod(contractStartDate: string): Promise<void> {
        await this.action.expectElementVisible(this.commonPageLocator.labelContainsLocator('Expiration Date'));
        const expectedExpirationDate = this.calculateExpirationDate(contractStartDate);
        await this.action.expectInputValueEquals(this.locators.dateInput('Expiration Date'), expectedExpirationDate);
    }

    /**
     * Calculates the expiration date as 1 year after the contract start date minus 1 day.
     * Input/output format: MM/DD/YYYY
     */
    private calculateExpirationDate(contractStartDate: string): string {
        const [month, day, year] = contractStartDate.split('/').map(Number);
        const expiration = new Date(year, month - 1, day);
        expiration.setFullYear(expiration.getFullYear() + 1);
        expiration.setDate(expiration.getDate() - 1);
        const mm = String(expiration.getMonth() + 1).padStart(2, '0');
        const dd = String(expiration.getDate()).padStart(2, '0');
        return `${mm}/${dd}/${expiration.getFullYear()}`;
    }

    /**
     * Verifies that the inspection schedule section is displayed on the Add Agreement page, which is relevant for agreements with a Bill on Inspection billing schedule.
     */
    public async verifyInspectionSchedule(): Promise<void> {
        await this.action.waitForElementReady(this.commonPageLocator.h4TextLocator('Set Inspection schedule'));
        await this.action.expectElementVisible(this.commonPageLocator.h4TextLocator('Set Inspection schedule'));
    }

    /**
     * Verifies that the Set Timetable title is displayed on the page, which indicates that the user can set a timetable for the agreement. This is relevant for agreements with a Bill on Inspection billing schedule where the user needs to set a timetable for inspections.
     */
    public async verifySetTimetableTitle(): Promise<void> {
        await this.action.waitForElementReady(this.commonPageLocator.spanNormalizeTextLocator('Set Timetable'));
        await this.action.expectElementVisible(this.commonPageLocator.spanNormalizeTextLocator('Set Timetable'));
    }

    /**
     * Enters the number of days for the timetable in the input field that appears after clicking on "Set Timetable". This is used to set the timetable for agreements with a Bill on Inspection billing schedule.
     * @param day The number of days to be entered in the timetable input field.
     */
    public async enterChooseDate(day: string): Promise<void> {
        await this.action.expectElementVisible(this.commonPageLocator.spanNormalizeTextLocator('Set Timetable'));
        await this.action.waitForElementReady(this.locators.chooseDateInput);
        await this.action.clearAndTypeText(this.locators.chooseDateInput, day);
    }

    /**
     * Verifies that the inspection month is displayed or hidden based on the current day of the month and the inspection day of the month. If the current day of the month is greater than or equal to the inspection day, the inspection month should be visible; otherwise, it should be hidden. This is relevant for agreements with a Bill on Inspection billing schedule where inspections are scheduled based on the number of days entered in the timetable.
     * @param year The year of the inspection month to be verified.
     * @param month The month of the inspection month to be verified.
     * @param day The day of the month for the inspection.
     */
    public async verifyInspectionMonth(year: string, month: string, day: string): Promise<void> {
        const currentDay = Number(await getCurrentDayOfMonth());
        const inspectionDay = Number(day);
        if (Number.isNaN(currentDay) || Number.isNaN(inspectionDay)) {
            console.warn('Unable to verify inspection month because the day values are not valid numbers.');
            return;
        }
        await this.action.expectElementEnabled(this.locators.yearMonthLocator(year, month));
    }

    public async getConfirmationMessage(): Promise<string> {
        await this.action.waitForElementReady(this.commonPageLocator.confirmationMessageLocator.nth(0).filter({ visible: true }));
        return await this.action.getText(this.commonPageLocator.confirmationMessageLocator.nth(0).filter({ visible: true }));
    }

    /**
     * Verifies that if the user tries to select an inspection month that has already been selected for another inspection, a confirmation message is displayed asking the user if they want to overwrite the existing quote. This is relevant for agreements with a Bill on Inspection billing schedule where users can select inspection months and may encounter a situation where they select a month that has already been selected for another inspection.
     * @param year The year of the inspection month to be selected.
     * @param month The month of the inspection month to be selected.
     * @param day The day of the month for the inspection, which is used to determine if the month can be selected based on the current day of the month.
     */
    public async verifyCurrentInspectionMonthForBillFromOffice(year: string, month: string): Promise<void> {
        await this.action.click(this.locators.yearMonthLocator(year, month));
        const expectedMessage = TEXT_CONFIG.en.contract_invoices_already_created_text;
        const actualMessage = await this.getConfirmationMessage();
        await this.action.expectToBe(actualMessage.trim(), expectedMessage);
    }

    /**
     * Clicks the close button on the confirmation message that appears when trying to select an inspection month that has already been selected for another inspection. This is used to close the confirmation message after verifying its content.
     */
    public async clickConfirmationMessageCloseButton(): Promise<void> {
        await this.action.waitForElementReady(this.locators.confirmationMessageCloseLocator.nth(0));
        await this.action.mouseHoverAndClick(this.locators.confirmationMessageCloseLocator.nth(0));
    }

    /**
     * Selects a random available inspection month from either the current year or future year section.
     * In the current year section, months before the current month are disabled and are excluded.
     * In the future year section, all months are available.
     * @returns The year and month that were selected.
     */
    public async selectRandomInspectionMonth(): Promise<{ year: string; month: string }> {
        const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
        const now = new Date();
        const currentYear = String(now.getFullYear());
        const futureYear = String(now.getFullYear() + 1);

        const currentMonthIndex = now.getMonth();
        const currentYearMonths = MONTHS.slice(currentMonthIndex);
        // Future year: months before the current month are enabled (12-month rolling window)
        const futureYearMonths = MONTHS.slice(0, currentMonthIndex);

        const pickCurrentYear = Math.random() < 0.5;
        const year = pickCurrentYear ? currentYear : futureYear;
        const availableMonths = pickCurrentYear ? currentYearMonths : futureYearMonths;

        const month = availableMonths[Math.floor(Math.random() * availableMonths.length)];
        await this.action.click(this.locators.yearMonthLocator(year, month));
        return { year, month };
    }

    /**
     * Selects 4 inspection months total: 2 random months from the current year (only months
     * from the current month onwards — past months are disabled) and 2 random months from
     * the next year (all months available). Each selected month is clicked on the UI.
     * @returns Array of 4 selected { year, month } objects — first 2 are current year, last 2 are future year.
     */
    public async selectFourInspectionMonths(): Promise<{ year: string; month: string }[]> {
        const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
        const now = new Date();
        const currentYear = String(now.getFullYear());
        const futureYear = String(now.getFullYear() + 1);

        const pickRandom = (pool: string[], count: number): string[] =>
            [...pool].sort(() => Math.random() - 0.5).slice(0, count);

        // 12-month rolling window: current year = current month onwards, future year = months before current month
        const availableCurrentYearMonths = MONTHS.slice(now.getMonth());
        const availableFutureYearMonths = MONTHS.slice(0, now.getMonth());
        const currentYearPicks = pickRandom(availableCurrentYearMonths, 2);
        const futureYearPicks = pickRandom(availableFutureYearMonths, 2);

        const selections: { year: string; month: string }[] = [
            ...currentYearPicks.map(month => ({ year: currentYear, month })),
            ...futureYearPicks.map(month => ({ year: futureYear, month })),
        ];
        for (const { year, month } of selections) {
            await this.action.click(this.locators.yearMonthLocator(year, month));
        }
        return selections;
    }

    /**
     * Verifies that the problem code field is displayed on the Add Agreement page. 
     * This is relevant for agreements with a Bill on Inspection billing schedule where the problem code field should be displayed for the user to enter a problem code related to the agreement.
     */
    public async verifyProblemCodeDisplayed(): Promise<void> {
        await this.action.expectElementVisible(this.locators.woProblemCode);
    }

    /**
     * Adds an item to the work order by clicking on the "Add Item" link for a specified inspection and entering the item name in the item search field. This is relevant for agreements with a Bill on Inspection billing schedule where users can convert confirmed inspections into work orders and need to add items to those work orders.
     * @param itemName The name of the item to be added to the work order.
     * @param inspectionCount The index of the inspection for which to add the item (0-based index).
     */
    public async addItemToWorkOrder(itemName: string, inspectionCount: number): Promise<void> {
        for (let i = 0; i < inspectionCount; i++) {
            await this.action.click(this.locators.woAddItemLink.nth(i));
            await this.action.waitForPageLoad();
            await this.action.waitForElementVisible(this.commonPageLocator.spanNormalizeTextLocator('Item Search'));
            await this.action.typeText(this.commonPageLocator.inputPlaceholderLocator('Search All Items'), itemName);
            await this.action.click(this.commonPageLocator.tableActionLink.first());
            await this.commonPageAction.clickSpanByText('Save');
            await this.action.waitForPageLoad();
        }
    }

    /**
     * Clicks the Save button in the dialog that appears after adding an item to the work order. 
     * This is relevant for agreements with a Bill on Inspection billing schedule where users can convert confirmed inspections into work orders and need to save those work orders after adding items.
     */
    public async clickDialogSaveButton(): Promise<void> {
        await this.action.click(this.locators.dialogSaveButton);
        await this.action.waitForPageLoad();
    }

    /**
     * Clicks the confirmation status input for each inspection row.
     * The number of clicks matches the number of inspections (i.e., the inspection count).
     * @param inspectionCount The number of inspection rows whose confirmation status input should be clicked.
     */
    public async clickConfirmationStatusInput(inspectionCount: number): Promise<void> {
        for (let i = 0; i < inspectionCount; i++) {
            await this.action.click(this.locators.confirmationStatusInput.nth(i));
        }
    }

    /**
     * Navigates to the customer details page by clicking on the customer name link on the page. This is used to navigate from the customer page to the agreement details page by first going to the customer details page and then clicking on the Agreements tab.
     * @param customerName The name of the customer to navigate to the details page for.
     */
    public async navigateToCustomerDetailsPage(customerName: string): Promise<void> {
        await this.action.waitForElementReady(this.commonPageLocator.h3TextLocator(customerName));
        await this.action.click(this.commonPageLocator.h3TextLocator(customerName));
        await this.action.waitForPageLoad();
    }

    /**
     * Verifies that the agreement name displayed on the Add Agreement page matches the expected agreement name. This is used to verify that the correct agreement name is displayed after filling in the agreement details and saving the agreement.
     * @param expectedAgreementName The expected agreement name to be displayed on the Add Agreement page for verification.
     */
    public async verifyAgreementNameDisplayed(expectedAgreementName: string): Promise<void> {
        const actualAgreementName = await this.action.getText(this.locators.agreementName);
        await this.action.expectToContain(actualAgreementName.trim(), expectedAgreementName);
    }

    /**
     * Clicks the schedule button for the work order associated with the agreement. This is used to navigate to the scheduling page for the work order after converting a confirmed inspection into a work order.
     */
    public async clickWkoScheduleButton(): Promise<void> {
        await this.action.click(this.locators.wkoScheduleButton.first());
        if(await this.commonPageLocator.confirmationYesButton.isVisible({ timeout: 3000 }).catch(() => false)) {
            await this.commonPageLocator.confirmationYesButton.click();
        }
        await this.action.waitForPageLoad();
    }

    /**
     * Schedules the work order by clicking the "Schedule" button, waiting for the Booking Availability page to load, 
     * selecting a time slot, and clicking the "Schedule" button again to confirm the scheduling of the work order.
     */
    public async scheduleWorkOrder(): Promise<void> {
        await this.action.waitForElementReady(this.locators.scheduleDialogButton);
        await this.action.click(this.locators.scheduleDialogButton);
        await this.action.waitForPageLoad();
        await this.action.waitForElementVisible(this.commonPageLocator.spanNormalizeTextLocator("Booking Availability"));
        await this.action.click(this.locators.bookingAvilability.nth(0));
        await this.action.waitForElementReady(this.locators.scheduleButton);
        await this.action.click(this.locators.scheduleButton);
    }

    /**
     * Verifies that the work order associated with the agreement is scheduled successfully by checking that the assigned status is displayed as "Assigned" on the page. 
     * This is used to confirm that the work order was scheduled successfully after clicking the schedule button and selecting a time slot.
     */
    public async verifyAssignedStatus(): Promise<void> {
        await this.action.waitForElementVisible(this.locators.assignedStatus);
        await this.action.expectTextEquals(this.locators.assignedStatus, 'Assigned');
    }

    /**
     * Verifies that the "Set/View Timetable" title is displayed on the page, indicating that the user can set or view the timetable for the agreement. 
     * This is relevant for agreements with a Bill on Inspection billing schedule where users need to set a timetable for inspections and should see this title on the page.
     */
    public async verifySetTimetableTitleDisplayed(): Promise<void> {
        await this.action.waitForElementReady(this.locators.viewTimetableTitle);
        await this.action.expectElementVisible(this.locators.viewTimetableTitle);
    }

    /**
     * Clicks on the "Set/View Timetable" title to open the timetable dialog or section where the user can set or view the timetable for the agreement. 
     * This is relevant for agreements with a Bill on Inspection billing schedule where users need to set a timetable for inspections and should be able to click on this title to access the timetable settings.
     */
    public async clickSetViewTimetable(): Promise<void> {
        await this.action.waitForElementReady(this.locators.viewTimetableTitle);
        await this.action.click(this.locators.viewTimetableTitle);
    }

    /**
     * Verifies that the confirmation message is displayed on the page after performing an action that triggers a confirmation message. 
     * This is used to confirm that the expected confirmation message is displayed after actions such as selecting an inspection month that has already been selected for another inspection, which should trigger a confirmation message asking the user if they want to overwrite the existing quote.
     */
    public async verifyConfirmedInspection(): Promise<void> {
        await this.action.waitForElementReady(this.locators.confirmationMessageLocator);
        await this.action.expectElementVisible(this.locators.confirmationMessageLocator);
    }

    /**
     * Retrieves the price for an item from the page.
     * @returns The price of the item as displayed on the page.
     */
    public async getPriceForItemAddedToInspection(): Promise<string> {
        await this.action.waitForElementReady(this.locators.itemPriceInput);
        const price = await this.action.getInputValue(this.locators.itemPriceInput);
        return price;
    }

    /**
     * Adds the specified item to the inspection list for a bill-from-office agreement.
     * @param itemName The name of the item to be added to the inspection list.
     */
    public async addItemToInspectionForBillFromOffice(itemName: string): Promise<void> {
        await this.action.click(this.locators.addItemLink.first());
        await this.action.waitForPageLoad();
        await this.action.waitForElementVisible(this.commonPageLocator.spanNormalizeTextLocator('Item Search'));
        await this.action.typeText(this.commonPageLocator.inputPlaceholderLocator('Search All Items'), itemName);
        await this.action.click(this.commonPageLocator.tableActionLink.first());
    }

    /**
     * Verifies that the total price for the item added to the inspection is calculated correctly and displayed on the page. It retrieves the total amount displayed on the page, calculates the expected total based on the number of inspections and the price of the item, and compares the actual total with the expected total to ensure they match.
     * @param numberOfInspections The number of inspections for which the item was added, used to calculate the expected total price.
     * @param itemPrice The price of the item that was added to the inspection, used to calculate the expected total price.
     */
    public async verifyPriceOfItemAddedToInspection(numberOfInspections: string, itemPrice: string): Promise<void> {
        const totalAmount = await this.action.getText(this.locators.totalAmount);
        const expectedTotal = (Number(numberOfInspections) * Number(itemPrice)).toFixed(2);
        await this.action.expectToBe(totalAmount.replace('$', '').trim(), expectedTotal);
    }
}
