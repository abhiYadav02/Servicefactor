import { Page } from "@playwright/test";
import { WebActionUtil } from "../../../../utils/WebActionUtil";
import { CommonPageLocator } from "../../../locators/common-page-locator";
import { EquipmentModelLocator } from "../../../locators/master-settings-locator/equipment-settings-locator/equipment-model-locator";

export class EquipmentModelAction {
    private readonly actions: WebActionUtil;
    private readonly locators: EquipmentModelLocator;
    private readonly commonPageLocator: CommonPageLocator;

    constructor(page: Page) {
        this.actions = WebActionUtil.getInstance();
        this.locators = new EquipmentModelLocator(page);
        this.commonPageLocator = new CommonPageLocator(page);
    }

    /**
     * Waits for the Equipment Model page to load by checking the presence of the page title and verifying the URL contains 'master/equipment/model'.
     */
    public async waitForEquipmentModelPage(): Promise<void> {
        await this.actions.waitForElementVisible(this.commonPageLocator.h1titleLocator('Model'));
        await this.actions.expectUrlContains('master/equipments/model');
    }

    /**
     * Navigates to the Equipment Model page by clicking on the Master menu and selecting Equipment Model.
     */
    public async navigateToEquipmentModelPage(): Promise<void> {
        await this.actions.waitForElementReady(this.commonPageLocator.masterMenu('Equipment Model'));
        await this.actions.click(this.commonPageLocator.masterMenu('Equipment Model'));
        await this.waitForEquipmentModelPage();
    }

    /**
     * Clicks on the View button of the first row in the Equipment Model page.
     */
    public async clickOnViewButtonOfFirstRow(): Promise<void> {
        const viewButtonLocator = this.locators.viewButton.first();
        await this.actions.waitForElementReady(viewButtonLocator);
        await this.actions.click(viewButtonLocator);
        await this.actions.waitForPageLoad();
    }

    /**
     * Clicks on the Edit button of the first row in the Equipment Model page to navigate to the edit screen for that equipment model. 
     * The method waits for the Edit button to be ready before clicking and ensures the page has loaded after the click action.
     */
    public async clickOnEditButtonOfFirstRow(): Promise<void> {
        const editButtonLocator = this.locators.editButton.first();
        await this.actions.waitForElementReady(editButtonLocator);
        await this.actions.click(editButtonLocator);
        await this.actions.waitForPageLoad();
    }

    /**
     * Fills in the equipment model details on the Equipment Model page if they are not already filled.
     * This method checks each input field for existing values and only fills in the provided values if the fields are empty.
     * @param modelNameLabel The placeholder text for the Model Name input field.
     * @param modelValue The value to enter for the Model Name.
     * @param brand The placeholder text for the Brand input field.
     * @param brandValue The value to enter for the Brand.
     * @param equipmentType The placeholder text for the Equipment Type input field.
     * @param equipmentTypeValue The value to enter for the Equipment Type.
     * @param labourWarrantyPeriod The value to select for the Labour Warranty Period dropdown.
     * @param partsWarrantyPeriod The value to select for the Parts Warranty Period dropdown.
     * @param uRLLabel The placeholder text for the URL input field.
     * @param uRLValue The value to enter for the URL.
     * @param descriptionLabel The placeholder text for the Description input field.
     * @param descriptionValue The value to enter for the Description.
     * @returns A promise that resolves when all fields have been filled as necessary.
     */
    public async fillEquipmentModelDetailsIfEmpty(
        modelNameLabel: string,
        modelValue: string,
        brand: string,
        brandValue: string,
        equipmentType: string,
        equipmentTypeValue: string,
        labourWarrantyPeriod: string,
        partsWarrantyPeriod: string,
        uRLLabel: string,
        uRLValue: string,
        descriptionLabel: string,
        descriptionValue: string
    ): Promise<void> {
        const modelNameInput = this.commonPageLocator.inputPlaceholderLocator(modelNameLabel);
        await this.actions.waitForElementReady(modelNameInput);
        if (!(await this.actions.getInputValue(modelNameInput, false))) {
            await this.actions.typeText(modelNameInput, modelValue);
        }

        const brandInput = this.commonPageLocator.inputPlaceholderLocator(brand);
        await this.actions.waitForElementReady(brandInput);
        if (!(await this.actions.getInputValue(brandInput, false))) {
            await this.actions.typeText(brandInput, brandValue);
        }

        const equipmentTypeInput = this.commonPageLocator.inputPlaceholderLocator(equipmentType);
        await this.actions.waitForElementReady(equipmentTypeInput);
        if (!(await this.actions.getInputValue(equipmentTypeInput, false))) {
            await this.actions.typeText(equipmentTypeInput, equipmentTypeValue);
        }

        const labourWarrantyPeriodSelect = this.locators.labourWarrantyPeriodSelect;
        await this.actions.waitForElementReady(labourWarrantyPeriodSelect);
        if (!(await this.actions.getInputValue(labourWarrantyPeriodSelect, false))) {
            await this.actions.selectOption(labourWarrantyPeriodSelect, labourWarrantyPeriod);
        }

        const partsWarrantyPeriodSelect = this.locators.partsWarrantyPeriodSelect;
        await this.actions.waitForElementReady(partsWarrantyPeriodSelect);
        if (!(await this.actions.getInputValue(partsWarrantyPeriodSelect, false))) {
            await this.actions.selectOption(partsWarrantyPeriodSelect, partsWarrantyPeriod);
        }

        const uRL = this.locators.urlLink.first();
        await this.actions.waitForElementReady(uRL);
        if (!(await this.actions.getText(uRL))) {
            await this.actions.typeText(this.commonPageLocator.inputPlaceholderLocator(uRLLabel), uRLValue);
        }

        const descriptionInput = this.locators.urlLink.first();
        await this.actions.waitForElementReady(descriptionInput);
        if (!(await this.actions.getText(descriptionInput))) {
            await this.actions.typeText(this.commonPageLocator.inputPlaceholderLocator(descriptionLabel), descriptionValue);
        }
    }

    /**
     * Clicks the "Add Link" button.
     * @returns A promise that resolves when the button is clicked.
     */
    public async clickOnAAddLinkButton(): Promise<void> {
        const addLinkButton = this.commonPageLocator.buttonLocator('Add Link');
        if (await this.actions.isVisible(addLinkButton)) {
            await this.actions.waitForElementReady(this.commonPageLocator.buttonLocator('Add Link'));
            await this.actions.click(this.commonPageLocator.buttonLocator('Add Link'));
        }
    }

    /**
     * Retrieves all details of the equipment model from the Equipment Model page, including model name, brand, and equipment type.
     * @returns An object containing the equipment model details: modelName, brand, and equipmentType.
     */
    public async getEquipmentModelDetails(): Promise<{
        modelName: string;
        brand: string;
        equipmentType: string;
        url: string;
    }> {
        const modelName = await this.actions.getInputValue(this.commonPageLocator.inputPlaceholderLocator('Model'));
        const brand = await this.actions.getInputValue(this.commonPageLocator.inputPlaceholderLocator('Brand'));
        const equipmentType = await this.actions.getInputValue(this.commonPageLocator.inputPlaceholderLocator('Equipment Type'));
        const url = await this.actions.getInputValue(this.commonPageLocator.inputPlaceholderLocator('URL'), false);
        return { modelName, brand, equipmentType, url };
    }
}
