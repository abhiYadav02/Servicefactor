import { Page } from "@playwright/test";
import { WebActionUtil } from "../../../../utils/WebActionUtil";
import { TechPayRatesTabLocators } from "../../../locators/master-settings-locator/employee-page-locator/tech-pay-rates-tab-locator";


export type PayRateRowType = 'regular' | 'overtime' | 'doubleTime';

const PAY_RATE_ROW_LABELS: Record<PayRateRowType, { pay: string; burden: string; total: string }> = {
    regular: { pay: 'Regular Time Pay ($)', burden: 'Regular Time Burden (%)', total: 'Total Regular Time Cost ($)' },
    overtime: { pay: 'Overtime Pay ($)', burden: 'Overtime Burden (%)', total: 'Total Overtime Cost ($)' },
    doubleTime: { pay: 'Double Time Pay ($)', burden: 'Double Time Burden (%)', total: 'Total Double Time Cost ($)' },
};

export class TechPayRatesTabActions {
    private readonly actions: WebActionUtil;
    private readonly locators: TechPayRatesTabLocators;

    /**
     * Constructor for Tech Pay Rates page
     * @param page The Playwright Page object
     */
    constructor(page: Page) {
        this.actions = WebActionUtil.getInstance();
        this.locators = new TechPayRatesTabLocators(page);
    }

    /**
     * Pure calculation logic for one pay row.
     *   burdenAmount = pay * (burdenPercent / 100)
     *   totalCost    = pay + burdenAmount
     * Example: pay = 2, burden = 54%  ->  burdenAmount = 1.08, totalCost = 3.08
     * @param pay The base pay rate in dollars.
     * @param burdenPercent The burden as a percentage (e.g. 54 for 54%).
     * @returns The computed burden amount and total cost, rounded to 2 decimals.
     */
    private calculateRowCost(pay: number, burdenPercent: number): { burdenAmount: number; totalCost: number } {
        const burdenAmount = pay * (burdenPercent / 100);
        const totalCost = pay + burdenAmount;
        return {
            burdenAmount: this.round2(burdenAmount),
            totalCost: this.round2(totalCost),
        };
    }

    /** Rounds to 2 decimals safely (avoids float edge cases like 1.005). */
    private round2(value: number): number {
        return Math.round((value + Number.EPSILON) * 100) / 100;
    }

    /** Formats a number the way the UI displays it: 1.08 -> "1.08", 1 -> "1.00". */
    private toMoney(value: number): string {
        return value.toFixed(2);
    }

    /**
     * Enters the pay rate and burden percentage for the given row, then moves focus
     * off the field so the form recalculates (many forms only recalc on blur).
     * @param row The pay row to fill ("regular", "overtime", or "doubleTime").
     * @param pay The base pay rate in dollars.
     * @param burdenPercent The burden percentage.
     */
    public async enterPayAndBurden(row: PayRateRowType, pay: number, burdenPercent: number): Promise<void> {
        const labels = PAY_RATE_ROW_LABELS[row];
        await this.actions.clearAndTypeText(this.locators.inputByLabelLocator(labels.pay), String(pay));
        await this.actions.clearAndTypeText(this.locators.inputByLabelLocator(labels.burden), String(burdenPercent));
        // Trigger recalculation by blurring the burden field.
        await this.locators.inputByLabelLocator(labels.burden).blur();
    }

    /**
     * Verifies the read-only "Total ... Cost ($)" field matches the expected math.
     * @param row The pay row to verify.
     * @param pay The base pay rate that was entered.
     * @param burdenPercent The burden percentage that was entered.
     */
    public async verifyTotalCost(row: PayRateRowType, pay: number, burdenPercent: number): Promise<void> {
        const labels = PAY_RATE_ROW_LABELS[row];
        const { totalCost } = this.calculateRowCost(pay, burdenPercent);
        await this.actions.expectInputValueEquals(this.locators.inputByLabelLocator(labels.total), this.toMoney(totalCost));
    }

    /**
     * Verifies the bold burden amount (e.g. "$1.08") shown in the middle column.
     * @param row The pay row to verify.
     * @param pay The base pay rate that was entered.
     * @param burdenPercent The burden percentage that was entered.
     */
    public async verifyBurdenAmount(row: PayRateRowType, pay: number, burdenPercent: number): Promise<void> {
        const labels = PAY_RATE_ROW_LABELS[row];
        const { burdenAmount } = this.calculateRowCost(pay, burdenPercent);
        await this.actions.expectTextEquals(this.locators.burdenAmountTextLocator(labels.burden).nth(1), `$${this.toMoney(burdenAmount)}`);
    }

    /**
     * Convenience method: enters pay + burden for a row, then verifies BOTH the
     * burden amount and the total cost against the calculation logic.
     * @param row The pay row to fill and verify.
     * @param pay The base pay rate in dollars.
     * @param burdenPercent The burden percentage.
     */
    public async enterAndVerifyPayRates(row: PayRateRowType, pay: number, burdenPercent: number): Promise<void> {
        await this.enterPayAndBurden(row, pay, burdenPercent);
        await this.verifyBurdenAmount(row, pay, burdenPercent);
        await this.verifyTotalCost(row, pay, burdenPercent);
    }
}
