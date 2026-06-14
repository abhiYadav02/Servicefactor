import { Page } from "@playwright/test";
import { WebActionUtil } from "../../utils/WebActionUtil";
import { CommonPageLocator } from "../locators/common-page-locator";

export class CommonPageAction {
  private actions: WebActionUtil;
  private locators: CommonPageLocator;
  private page: Page;

  constructor(page: Page) {
    this.page = page;
    this.actions = WebActionUtil.getInstance();
    this.locators = new CommonPageLocator(page);
  }

  /**
   * Clicks an element identified by its title.
   * @param title The title of the element to click.
   */
  public async clickElementByTitle(title: string): Promise<void> {
    const locator = this.locators.titleLocator(title);
    await this.actions.waitForElementReady(locator);
    await this.actions.click(locator);
  }

  /**
   * Clicks an element that contains the specified text.
   * @param text The text contained in the element to click.
   */
  public async clickElementByContainsText(text: string): Promise<void> {
    const locator = this.locators.containsTextLocator(text);
    await this.actions.waitForElementReady(locator);
    await this.actions.click(locator);
  }

  /**
   * Clicks an element identified by its exact text.
   * @param divText The exact text of the element to click.
   */
  public async clickElementByDivText(text: string): Promise<void> {
    const locator = this.locators.divTextLocator(text);
    await this.actions.waitForElementReady(locator);
    await this.actions.click(locator);
  }

  /**
   * Clicks a button identified by its text.
   * @param buttonText The text of the button to click.
   */
  public async clickButtonByText(buttonText: string): Promise<void> {
    await this.actions.waitForElementClickable(this.locators.buttonLocator(buttonText));
    const locator = this.locators.buttonLocator(buttonText);
    await this.actions.click(locator);
  }

  /**
   * Clicks a span element identified by its text.
   * @param spanText The text of the span to click.
   */
  public async clickSpanByText(spanText: string): Promise<void> {
    const locator = this.locators.spanTextLocator(spanText);
    await this.actions.waitForElementReady(locator);
    await this.actions.click(locator);
  }

  /**
   * Clicks a label element identified by its text.
   * @param labelText The text of the label to click.
   */
  public async clickLabelByText(labelText: string): Promise<void> {
    const locator = this.locators.labelLocator(labelText);
    await this.actions.waitForElementReady(locator);
    await this.actions.click(locator);
  }

  /**
   * Clicks a link identified by its text.
   * @param linkText The text of the link to click.
   */
  public async clickLinkByText(linkText: string): Promise<void> {
    const locator = this.locators.linkTextLocator(linkText);
    await this.actions.waitForElementReady(locator);
    await this.actions.click(locator);
  }

  /**
   * Clicks the back button on the page.
   */
  public async backButtonClick(): Promise<void> {
    await this.actions.waitForElementReady(this.locators.backButton);
    await this.actions.click(this.locators.backButton);
  }

  /**
   * Clicks the confirmation "Yes" button in a confirmation dialog.
   * This is a common action that can be used across different pages when confirming an action.
   */
  public async clickConfirmationYesButton(): Promise<void> {
    await this.actions.waitForElementReady(this.locators.confirmationYesButton);
    await this.actions.click(this.locators.confirmationYesButton);
  }

  /**
   * Clicks the confirmation "No" button in a confirmation dialog. This can be used to cancel an action when the confirmation dialog appears.
   * This method is added in the common page action since it can be used across multiple pages that have a confirmation dialog with the same locator for the "No" button.
   */
  public async clickConfirmationNoButton(): Promise<void> {
    await this.actions.waitForElementReady(this.locators.confirmationNoButton);
    await this.actions.click(this.locators.confirmationNoButton);
  }

  /**
   * Clicks the edit button on the page. This is commonly used on details pages to switch to edit mode.
    * It is added here in the common page action since it can be used across multiple pages that have an edit button with the same locator.
   */
  public async clickEditButton(): Promise<void> {
    await this.actions.waitForElementClickable(this.locators.editButton);
    await this.actions.click(this.locators.editButton);
    await this.actions.waitForPageLoad();
  }

  /**
    * Clicks on the Close button to close the customer type edit form.
    */
  public async clickOnCloseButton(): Promise<void> {
    await this.actions.waitForElementClickable(this.locators.closeButton);
    await this.actions.click(this.locators.closeButton);
  }

  /**
     * Clicks on the Master menu and verifies that the URL contains 'master/company/global-settings'.
     */
  public async clickOnMasterMenu(): Promise<void> {
    await this.actions.waitForElementReady(this.locators.sidebarMenu('Master'));
    await this.actions.click(this.locators.sidebarMenu('Master'));
    await this.actions.expectUrlContains('master/company/global-settings');
  }

  /**
   * Clicks on the Home menu and verifies that the URL contains '/home'.
   */
  public async clickOnHomeMenu(): Promise<void> {
    await this.actions.waitForElementReady(this.locators.sidebarMenu('Home'));
    await this.actions.click(this.locators.sidebarMenu('Home'));
    await this.actions.expectUrlContains('/home');
    await this.actions.waitForPageLoad();
  }

  /**
   * Closes the chat widget if it is present on the page. Uses frame.evaluate() to click
   * the minimize button silently — avoids Playwright action step logging that would pollute
   * the test report with repeated failed "Click" entries.
   */
  public closeChatWidgetIfPresent(): () => void {
    let active = true;
    const poll = async () => {
      while (active) {
        try {
          const chatFrame = this.page.frames().find(f => {
            try { return f.url().includes('salesiq') || f.url().includes('zoho'); } catch { return false; }
          });
          if (chatFrame) {
            await chatFrame.evaluate(() => {
              const btn = document.querySelector('[aria-label="Minimize live chat window"]');
              if (btn instanceof HTMLElement && btn.offsetParent !== null) btn.click();
            }).catch(() => {});
          }
        } catch {
          console.warn('Error while minimizing chat widget, but ignoring to avoid test failure.');
        }
        await new Promise<void>(resolve => setTimeout(resolve, 1000));
      }
    };
    poll();
    return () => { active = false; };
  }

  /**
   * Starts a background polling loop that dismisses the announcement popup ("Remind me later")
   * whenever it appears during test execution — regardless of where in the test it occurs.
   * @returns A stop function — call it after `use(page)` to end polling when the test finishes.
   */
  public startAnnouncementPopupHandler(): () => void {
    let active = true;
    const poll = async () => {
      while (active) {
        try {
          const remindMeLaterBtn = this.locators.spanNormalizeTextLocator('Remind me later');
          if (await remindMeLaterBtn.isVisible({ timeout: 300 }).catch(() => false)) {
            await remindMeLaterBtn.click({ timeout: 2000 }).catch(() => { });
          }
        } catch {
          console.warn('Error while handling announcement popup, but ignoring to avoid test failure.');
        }
        await new Promise<void>(resolve => setTimeout(resolve, 1000));
      }
    };
    poll();
    return () => { active = false; };
  }

  /**
   * Retrieves the text of the toast message displayed on the page. 
   * It waits for the toast message to be ready before getting the text.
   * @returns The text of the toast message displayed on the page.
   */
  public async getToastMessage(): Promise<string> {
    await this.actions.waitForElementReady(this.locators.toastDetailLocator);
    return await this.actions.getText(this.locators.toastDetailLocator);
  }

  /**
   * Retrieves the text of the confirmation message displayed on the page.
   * It waits for the confirmation message to be ready before getting the text.
   * @returns The text of the confirmation message displayed on the page.
   */
  public async getConfirmationMessage(): Promise<string> {
    await this.actions.waitForElementReady(this.locators.confirmationMessageLocator);
    return await this.actions.getText(this.locators.confirmationMessageLocator);
  }

  /**
   * Verifies that the success toast message displayed on the page matches the expected text.
   * @param expectedText The expected text of the success toast message to compare with the actual message displayed on the page.
   */
  public async verifySuccessToastMessage(expectedText: string): Promise<void> {
    await this.actions.waitForElementReady(this.locators.toastDetailLocator);
    await this.actions.expectTextEquals(this.locators.toastDetailLocator, expectedText);
  }

  /**
   * Clicks the view details icon for a specific item in a list. This is commonly used in pages that display lists of items (e.g., agreements, work orders) where each item has a view details icon to navigate to its details page.
   * @param index The index of the item in the list for which to click the view details icon (0-based index).
   */
  public async clickViewDetailsIcon(index: number): Promise<void> {
    await this.actions.waitForElementReady(this.locators.viewDetailsIcon.nth(index));
    await this.actions.click(this.locators.viewDetailsIcon.nth(index));
  }

  /**
   * Clicks the edit button for a specific item in a table.
   */
  public async clickEditButtonInTable(): Promise<void> {
    await this.actions.waitForElementReady(this.locators.editButtonLocator);
    await this.actions.click(this.locators.editButtonLocator);
  }

  /**
   * Clicks the close button in a dialog header to close the dialog.
   */
  public async clickDialogHeaderCloseButton(): Promise<void> {
    await this.actions.waitForElementReady(this.locators.dialogHeaderCloseButton);
    await this.actions.click(this.locators.dialogHeaderCloseButton);
  }

  /**
   * Clicks the save button on the page. 
   * This is a common action that can be used across different pages when saving changes in edit mode.
   */
  public async clickSaveButton(): Promise<void> {
    await this.actions.waitForElementReady(this.locators.saveButtonLocator);
    await this.actions.click(this.locators.saveButtonLocator);
  }

  /**
   * Clicks the edit action link in a table row. This is commonly used in list pages where each row has an edit link to navigate to the edit form for that item. The locator for the edit link is defined in the common page locators since it can be used across multiple pages with similar table structures.
   */
  public async clickOnEditTableActionLink(): Promise<void> {
    await this.actions.waitForElementReady(this.locators.editTableActionLink);
    await this.actions.click(this.locators.editTableActionLink);
  }
}
