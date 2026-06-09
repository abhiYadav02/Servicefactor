import { FakerUtil } from '../utils/FakerUtil';

export interface CustomerData {
  firstName?: string;
  lastName?: string;
  companyName?: string;
  email?: string;
  mobileNumber?: string;
  phoneNumber?: string;
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  stateCode?: string;
  stateName?: string;
  zipCode?: string;
  contactDescription?: string;
  siteNote?: string;
  updatedSiteNote?: string;
  secondContactDescription?: string;
  secondMobileNumber?: string;
  secondPhoneNumber?: string;
  secondEmail?: string;
  poNumber?: string;
}

/**
 * Creates valid customer data for UI/API tests
 */
export function createCustomerData(
  overrides?: Partial<CustomerData>
): CustomerData {
  const siteNote = FakerUtil.getSiteNote();
  return {
    firstName: FakerUtil.getFirstName(),
    lastName: FakerUtil.getLastName(),
    companyName: FakerUtil.getCompanyName(),
    email: FakerUtil.getEmail(),
    mobileNumber: FakerUtil.getMobileNumber(),
    phoneNumber: FakerUtil.getPhoneNumber(),
    addressLine1: FakerUtil.getAddressLine1(),
    addressLine2: FakerUtil.getAddressLine2(),
    city: FakerUtil.getCity(),
    stateCode: FakerUtil.getStateCode(),
    stateName: FakerUtil.getStateName(),
    zipCode: FakerUtil.getZipCode(),
    contactDescription: FakerUtil.getNameOrDescription(),
    siteNote: siteNote,
    updatedSiteNote: `${siteNote} - Updated ${Date.now()}`,
    secondContactDescription: FakerUtil.getNameOrDescription(),
    secondMobileNumber: FakerUtil.getMobileNumber(),
    secondPhoneNumber: FakerUtil.getPhoneNumber(),
    secondEmail: FakerUtil.getEmail(),
    poNumber: FakerUtil.getPONumber(),
    ...overrides,
  };
}

/**
 * Interface and factory function for generating item data for tests
 * This can be extended in the future to include more fields as needed
 * for item creation and management in the application.
 */
export interface ItemData {
  itemName: string;
  partNumber: string;
  quantity: string;
  cost: string;
  serviceCharge: string;
  purchaseInformation: string;
  url: string;
  description: string;
  percentage: string;
}

/**
 * Factory function to create item data with default values, which can be overridden as needed.
 * @param overrides Optional partial item data to override default generated values.
 * @returns An object containing item data for use in tests.
 */
export function addItemData(
  overrides?: Partial<ItemData>
): ItemData {
  return {
    itemName: FakerUtil.getItemName(),
    partNumber: FakerUtil.getManufacturerPartNumber(),
    quantity: FakerUtil.getQuantity(),
    cost: FakerUtil.getCost(),
    serviceCharge: FakerUtil.getServiceCharge(),
    purchaseInformation: FakerUtil.getPurchaseInformation(),
    url: FakerUtil.getURL(),
    description: FakerUtil.getDescription(),
    percentage: FakerUtil.getPercentage(),
    ...overrides,
  };
}

export interface CardDetails {
  cardNumber: string;
  nameOnCard: string;
  expiryDate: string;
  cvv: string;
  postalCode: string;
}

// Factory for generating payment card test data with Faker-generated defaults.
export function createCardDetails(
  overrides?: Partial<CardDetails>
): CardDetails {
  return {
    cardNumber: FakerUtil.getCardNumber(),
    nameOnCard: FakerUtil.getCardHolderName(),
    expiryDate: FakerUtil.getExpiryDate(),
    cvv: FakerUtil.getCVV(),
    postalCode: FakerUtil.getPostalCode(),
    ...overrides,
  };
}
