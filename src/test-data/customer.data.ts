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

/**
 * Interface and factory function for generating employee data for tests.
 * This can be extended in the future to include more fields as needed
 * for employee creation and management in the application.
 */
export interface employeeData {
  name: string;
  address: string;
  employeeBio: string;
  phone: string;
  mobile: string;
  email: string;
  displayName: string;
  reviewLink: string;
  reviewText: string;
  department: string;
  gpsMarkerColor: string;
  profilePicture: string;
  employeePayRates: {
    regularPay: number;
    regularBurden: number;
    overtimePay: number;
    overtimeBurden: number;
    doubleTimePay: number;
    doubleTimeBurden: number;
  };
  skill: string;
}

/**
 * Factory function to create employee data with default values, which can be overridden as needed.
 * @param overrides Optional partial employee data to override default generated values.
 * @returns An object containing employee data for use in tests.
 * Example usage: createEmployeeData({ firstName: "John", lastName: "Doe", email: "john.doe@example.com" })
 */
export function createEmployeeData(
  overrides?: Partial<employeeData>
): employeeData {
  return {
    name: FakerUtil.getFullName(),
    address: FakerUtil.getAddress(),
    employeeBio: FakerUtil.getEmployeeBio(),
    phone: FakerUtil.getPhoneNumber(),
    mobile: FakerUtil.getMobileNumber(),
    email: FakerUtil.getEmail(),
    displayName: FakerUtil.getCompanyName(),
    reviewLink: FakerUtil.getReviewLink(),
    reviewText: FakerUtil.getReviewText(),
    department: FakerUtil.getDepartment(),
    gpsMarkerColor: FakerUtil.getGPSMarkerColor(),
    profilePicture: FakerUtil.getProfilePicture(),
    employeePayRates: {
      regularPay: FakerUtil.getRegularPay(),
      regularBurden: FakerUtil.getRegularBurden(),
      overtimePay: FakerUtil.getOvertimePay(),
      overtimeBurden: FakerUtil.getOvertimeBurden(),
      doubleTimePay: FakerUtil.getDoubleTimePay(),
      doubleTimeBurden: FakerUtil.getDoubleTimeBurden(),
    },
    skill: FakerUtil.getSkills(),
    ...overrides,
  };
}

export interface EquipmentData {
  modelName: string;
  brand: string;
  equipmentType: string;
  URL: string;
  description: string;
}

export function createEquipmentData(
  overrides?: Partial<EquipmentData>
): EquipmentData {
  return {
    modelName: FakerUtil.getItemName(),
    brand: FakerUtil.getBrand(),
    equipmentType: FakerUtil.getEquipmentType(),
    URL: FakerUtil.getURL(),
    description: FakerUtil.getDescription(),
    ...overrides,
  };
}
