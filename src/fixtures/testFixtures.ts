import { test as base, expect } from '@playwright/test';
import { suite, story, epic, feature } from 'allure-js-commons';
import { ConfigUtil } from '../config/config';
import { CommonPageAction } from '../pages/actions/common-page-action';
import { initializeFramework } from '../utils/FrameworkBootstrapUtil';
import logger, { setLoggerForScenario } from '../config/logger-config';

// ── Page Actions ──────────────────────────────────────────────
import { LoginPageAction } from '../pages/actions/login-page-actions/login-page-actions';
import { HomePageActions } from '../pages/actions/home-page-actions/home-page-action';
import { AddCustomerPageAction } from '../pages/actions/add-customer-actions/add-customer-action';
import { CustomerDetailsPageAction } from '../pages/actions/add-customer-actions/customer-details-action';
import { CustomerListPageAction } from '../pages/actions/add-customer-actions/customer-list-action';
import { WorkorderPageAction } from '../pages/actions/workorder-action-page/workorder-create-page-action';
import { CustomerPageAction } from '../pages/actions/master-settings-actions/customer-page-action';
import { WorkOrderSettingsPageAction } from '../pages/actions/master-settings-actions/workorder-setting-action';
import { WorkorderDetailsAction } from '../pages/actions/workorder-action-page/workorder-details-page-action';
import { AddAgreementPageAction } from '../pages/actions/agreement-page-action/add-agreement-page-action';
import { ListAgreementPageAction } from '../pages/actions/agreement-page-action/list-agreement-page-action';
import { InvoicePageAction } from '../pages/actions/workorder-action-page/invoice-page-action';
import { TimesheetPageActions } from '../pages/actions/workorder-action-page/timesheet-page-action';
import { DispatchBoardPageActions } from '../pages/actions/dispatch-board-page-actions/dispatch-board-page-actions';
import { InventoryPageAction } from '../pages/actions/item-page-actions/inventory-page-action';
import { ItemsListPageAction } from '../pages/actions/item-page-actions/items-list-page-action';
import { NonInventoryPageAction } from '../pages/actions/item-page-actions/non-inventory-page-action';
import { ServicePageAction } from '../pages/actions/item-page-actions/service-page-action';
import { AssemblyPageAction } from '../pages/actions/item-page-actions/assembly-page-action';
import { FlatRatePageAction } from '../pages/actions/item-page-actions/flat-rate-page-action';
import { DiscountPageAction } from '../pages/actions/item-page-actions/discount-page-action';
import { SubtotalPageAction } from '../pages/actions/item-page-actions/subtotal-page-action';
import { PackageItemPageAction } from '../pages/actions/item-page-actions/package-page-action';
import { UtilityButtonsActions } from '../pages/actions/item-page-actions/utility-buttons.actions';
import { UpdateUtilityAction } from '../pages/actions/item-page-actions/update-utility-action';
import { QuotePageAction } from '../pages/actions/quote-page-action/quote-page-action';
import { AgreementTypesPageAction } from '../pages/actions/master-settings-actions/agreement-types-page-action';
import { EmployeesPageActions } from '../pages/actions/master-settings-actions/employee-page-action/employees-page-action';
import { TechPayRatesTabActions } from '../pages/actions/master-settings-actions/employee-page-action/tech-pay-rates-page-actions';
import { EmployeesSkillPageActions } from '../pages/actions/master-settings-actions/employee-page-action/employees-skill-page-action';
import { EquipmentPageActions } from '../pages/actions/equipment-action-page/equipment-action-page';
import { EquipmentModelAction } from '../pages/actions/master-settings-actions/equipment-page-action/equipment-model-action';

type CoreFixtures = {
  config: ConfigUtil;
  commonPage: CommonPageAction;
  loginPage: LoginPageAction;
  homePage: HomePageActions;
};

type CustomerFixtures = {
  addCustomerPage: AddCustomerPageAction;
  customerDetailsPage: CustomerDetailsPageAction;
  customerListPage: CustomerListPageAction;
};

type MasterSettingsFixtures = {
  customerPage: CustomerPageAction;
  equipmentModelPage: EquipmentModelAction;
  employeesSkillPage: EmployeesSkillPageActions;
  masterSettingsPage: CustomerPageAction;
  employeesPage: EmployeesPageActions;
  payRatesTabAction: TechPayRatesTabActions;
};

type WorkorderFixtures = {
  workorderPage: WorkorderPageAction;
  workOrderPageSettings: WorkOrderSettingsPageAction;
  workorderDetailsPage: WorkorderDetailsAction;
  invoicePageAction: InvoicePageAction;
  timesheetPageAction: TimesheetPageActions;
  dispatchBoardPage: DispatchBoardPageActions;
  agreementTypesPageAction: AgreementTypesPageAction;
  equipmentPageAction: EquipmentPageActions;
};

type AgreementFixtures = {
  addAgreementPageAction: AddAgreementPageAction;
  listAgreementPageAction: ListAgreementPageAction;
};

type QuoteFixtures = {
  quotePageAction: QuotePageAction;
};

type ItemFixtures = {
  inventoryPageAction: InventoryPageAction;
  itemsListPageAction: ItemsListPageAction;
  nonInventoryPageAction: NonInventoryPageAction;
  servicePageAction: ServicePageAction;
  assemblyPageAction: AssemblyPageAction;
  flatRatePageAction: FlatRatePageAction;
  discountPageAction: DiscountPageAction;
  subtotalPageAction: SubtotalPageAction;
  packageItemPageAction: PackageItemPageAction;
  utilityButtonsActions: UtilityButtonsActions;
  utilityUpdateAction: UpdateUtilityAction;
};


type MyFixtures =
  CoreFixtures &
  CustomerFixtures &
  WorkorderFixtures &
  AgreementFixtures &
  QuoteFixtures &
  ItemFixtures &
  MasterSettingsFixtures &
  AddAgreementPageAction;

type PageActionConstructor<T> = new (page: any) => T;

function pageFixture<T>(ActionClass: PageActionConstructor<T>) {
  return async ({ page }: { page: any }, use: (instance: T) => Promise<void>) => {
    await use(new ActionClass(page));
  };
}


export const test = base.extend<MyFixtures>({

  // ── Core page setup ──────────────────────────────────────
  page: async ({ page }, use, testInfo) => {
    setLoggerForScenario(testInfo.title);
    logger.info(`▶ Starting: ${testInfo.title}`);
    initializeFramework(page);
    const commonPage = new CommonPageAction(page);
    const stopPopupHandler = commonPage.startAnnouncementPopupHandler();
    const stopChatWidgetHandler = commonPage.closeChatWidgetIfPresent();
    await use(page);
    stopPopupHandler();
    stopChatWidgetHandler();

    const status = testInfo.status;
    const icon = status === 'passed' ? '✅' : status === 'failed' ? '❌' : '⚠️';
    logger.info(`${icon} Finished [${status?.toUpperCase()}]: ${testInfo.title}`);
    if (testInfo.status === 'failed' && testInfo.error) {
      logger.error(`Failure reason: ${testInfo.error.message}`);
    }
  },

  // ── Core fixtures ─────────────────────────────────────────
  config: async ({ }, use) => { await use(new ConfigUtil()); },
  commonPage: pageFixture(CommonPageAction),
  loginPage: pageFixture(LoginPageAction),
  homePage: pageFixture(HomePageActions),

  // ── Customer fixtures ─────────────────────────────────────
  addCustomerPage: pageFixture(AddCustomerPageAction),
  customerDetailsPage: pageFixture(CustomerDetailsPageAction),
  customerListPage: pageFixture(CustomerListPageAction),
  // ── Workorder fixtures ────────────────────────────────────
  workorderPage: pageFixture(WorkorderPageAction),
  workOrderPageSettings: pageFixture(WorkOrderSettingsPageAction),
  workorderDetailsPage: pageFixture(WorkorderDetailsAction),
  invoicePageAction: pageFixture(InvoicePageAction),
  timesheetPageAction: pageFixture(TimesheetPageActions),
  dispatchBoardPage: pageFixture(DispatchBoardPageActions),
  quotePageAction: pageFixture(QuotePageAction),

  // ── Agreement fixtures ────────────────────────────────────
  addAgreementPageAction: pageFixture(AddAgreementPageAction),
  listAgreementPageAction: pageFixture(ListAgreementPageAction),

  // ── Item fixtures ─────────────────────────────────────────
  inventoryPageAction: pageFixture(InventoryPageAction),
  itemsListPageAction: pageFixture(ItemsListPageAction),
  nonInventoryPageAction: pageFixture(NonInventoryPageAction),
  servicePageAction: pageFixture(ServicePageAction),
  assemblyPageAction: pageFixture(AssemblyPageAction),
  flatRatePageAction: pageFixture(FlatRatePageAction),
  discountPageAction: pageFixture(DiscountPageAction),
  subtotalPageAction: pageFixture(SubtotalPageAction),
  packageItemPageAction: pageFixture(PackageItemPageAction),
  utilityButtonsActions: pageFixture(UtilityButtonsActions),
  utilityUpdateAction: pageFixture(UpdateUtilityAction),

  // ── Master Settings fixtures ─────────────────────────────────
  equipmentModelPage: pageFixture(EquipmentModelAction),
  agreementTypesPageAction: pageFixture(AgreementTypesPageAction),
  equipmentPageAction: pageFixture(EquipmentPageActions),
  masterSettingsPage: pageFixture(CustomerPageAction),
  employeesPage: pageFixture(EmployeesPageActions),
  employeesSkillPage: pageFixture(EmployeesSkillPageActions),
  payRatesTabAction: pageFixture(TechPayRatesTabActions),

});

test.beforeEach(async ({ }, testInfo) => {
  const suiteName = process.env.SUITE || 'Regression';
  await suite(suiteName);
  await story(testInfo.title);
  await epic(process.env.EPIC || 'TMS');
  await feature(testInfo.titlePath[1] ?? suiteName);
});

export { expect };
