import { Page } from '@playwright/test';
import { WebActionUtil } from '../../../utils/WebActionUtil';
import { LoginPageLocators } from '../../locators/login-page-locator';
import { timeouts } from '../../../config/timeouts-config';
import logger from '../../../config/logger-config';
import { CommonPageAction } from '../common-page-action';

export class LoginPageAction {
  private actions: WebActionUtil;
  private locators: LoginPageLocators;
  private readonly commonPageAction: CommonPageAction;

  constructor(page: Page) {
    this.actions = WebActionUtil.getInstance();
    this.locators = new LoginPageLocators(page);
    this.commonPageAction = new CommonPageAction(page);
  }

  /**
   * Navigates to the login page and verifies the URL and login button state.
   */
  public async navigateToLoginPage(): Promise<void> {
    await this.actions.goto('/');
    await this.actions.expectUrlContains('/login');
    await this.actions.isDisabled(this.locators.loginBtn);
  }

  /**
   * Performs login with the provided username and password.
   * @param username The username to login with.
   * @param password The password to login with.
   */
  public async performLogin(username: string, password: string): Promise<void> {
    await this.actions.waitForElementVisible(this.locators.username);
    await this.actions.clearAndTypeText(this.locators.username, username);
    await this.actions.waitForElementVisible(this.locators.password);
    await this.actions.clearAndTypeText(this.locators.password, password);
    await this.actions.click(this.locators.loginBtn);
  }

  /**
   * Verifies if the error message popup is displayed and handles it.
   */
  public async verifyErrorMessageDisplayed(): Promise<void> {
    let popupAppeared = false;
    try {
      await this.locators.errorMsg.waitFor({ state: 'visible', timeout: timeouts.large });
      popupAppeared = true;
    } catch {
      logger.warn('Error message popup did not appear within the expected time.');
    }
    if (popupAppeared) {
      await this.actions.waitForElementHidden(this.locators.errorMsg);
      await this.actions.click(this.locators.loginBtn);
    }
  }

  /**
   * Verifies that the login page is loaded by checking the URL.
   */
  public async verifyLoginPageLoaded(): Promise<void> {
    await this.actions.waitForPageLoad();
    await this.actions.expectUrlContains('/login');
  }

  /**
   * Minimizes the chat widget if it is present on the page to prevent it from interfering with test actions.
   */
  public async minimizeChatWidgetIfPresent(): Promise<void> {
    try {
      if (await this.locators.chatWidgetMinimize.isVisible()) {
        await this.actions.waitForElementClickable(this.locators.chatWidgetMinimize);
        await this.actions.click(this.locators.chatWidgetMinimize);
      }
    } catch (error) {
      logger.error('Error minimizing chat widget:', error);
    }
  }

  /**
   * Verifies that the login attempt is blocked and the appropriate error message is displayed when office accessibility is turned off for an employee.
    * This method checks for a specific error message that indicates the user does not have office access.
   */
  public async verifyLoginBlocked(errorMsg: string): Promise<void> {
    const errorMessage = await this.commonPageAction.getToastMessage();
    await this.actions.expectToBe(errorMessage, errorMsg);
  }
}
