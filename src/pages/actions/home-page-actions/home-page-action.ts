import { Page } from "@playwright/test";
import logger from "../../../config/logger-config";
import { WebActionUtil } from "../../../utils/WebActionUtil";
import { HomePageLocators } from "../../locators/home-page-locator";
import { CommonPageAction } from "../common-page-action";
import { CommonPageLocator } from "../../locators/common-page-locator";

/**
 * Actions for the Home page.
 */

export class HomePageActions {
    private readonly actions: WebActionUtil;
    private readonly locators: HomePageLocators;
    private readonly commonPageAction: CommonPageAction;
    private readonly commonPageLocators: CommonPageLocator;

    /**
     * Constructor for HomePageActions
     * @param page The Playwright Page object
     */
    constructor(page: Page) {
        this.actions = WebActionUtil.getInstance();
        this.locators = new HomePageLocators(page);
        this.commonPageAction = new CommonPageAction(page);
        this.commonPageLocators = new CommonPageLocator(page);
    }

    /**
     * Verifies that the home page is loaded by checking the URL and the presence of the user block.
     */
    public async verifyHomePageLoaded(): Promise<void> {
        logger.info('Verifying home page is loaded');
        await this.actions.waitForPageLoad();
        await this.actions.expectUrlContains('/home');
    }

    /**
     * Navigates to the Customers section by clicking on the Customers block.
     */
    public async navigateToCustomersSection(): Promise<void> {
        await this.commonPageAction.clickElementByDivText('Customers');
        await this.actions.waitForPageLoad();
    }

    /**
     * Navigates to the Items section by clicking on the Items block.
     */
    public async navigateToItemSection(): Promise<void> {
        await this.actions.waitForElementVisible(this.commonPageLocators.divTitleLocator('Item'));
        await this.actions.click(this.commonPageLocators.divTitleLocator('Item'));
        await this.actions.waitForPageLoad();
    }

    /**
     * Navigates to the Dispatch Board by clicking on the Dispatch Board block.
     */
    public async navigateToDispatchBoard(): Promise<void> {
        await this.actions.waitForElementVisible(this.commonPageLocators.divTitleLocator('Dispatch Board'));
        await this.actions.click(this.commonPageLocators.divTitleLocator('Dispatch Board'));
        await this.actions.waitForPageLoad();
    }

    /**
     * Performs logout by clicking on the user block and then the logout option.
     */
    public async performLogout(): Promise<void> {
        await this.actions.click(this.locators.web_user_block);
        await this.actions.click(this.locators.logout);
        try {
            const confirmationBtn = this.commonPageLocators.confirmationYesButton;
            if (await this.actions.isVisible(confirmationBtn)) {
                await this.actions.waitForElementClickable(confirmationBtn);
                await this.actions.click(confirmationBtn);
            }
        } catch {
            logger.info('Confirmation dialog did not appear, skipping');
        }
    }
}
