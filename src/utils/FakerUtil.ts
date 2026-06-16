import { faker } from '@faker-js/faker';
import { RandomImageUtil } from './RandomImageUtil';

/**
 * Utility class for generating fake data using Faker library.
 */
export class FakerUtil {

    /**
     * Generates a random first name.
     * @returns A fake first name.(eg: "John")
     */
    public static getFirstName(): string {
        const firstName = faker.person.firstName();
        return firstName;
    }

    /**
     * Generates a random last name.
     * @returns A fake last name.(eg: "Doe")
     */
    public static getLastName(): string {
        const lastName = faker.person.lastName();
        return lastName;
    }

    /**
     * Generates a random full name.
     * @returns A fake full name.(eg: "John Doe")
     */
    public static getFullName(): string {
        const fullName = faker.person.fullName();
        return fullName;
    }

    /**
     * Generates a random email address.
     * @returns A fake email address.(eg: "john.doe@example.com")
     */
    public static getEmail(): string {
        const email = faker.internet.email().toLowerCase();
        return email;
    }

    /**
     * Generates a random password.
     * @returns A fake password.(eg: "P@ssw0rd!")
     */
    public static getPassword(): string {
        const password = faker.internet.password();
        return password;
    }

    /**
     * Generates a random phone number.
     * @returns A fake phone number.(eg: "(123) 456-7890")
     */
    public static getPhoneNumber(): string {
        const phoneNumber = faker.phone.number();
        return phoneNumber;
    }

    /**
     * Generates a random address line 1.
     * @returns A fake address line 1.(eg: "123 Main St")
     */
    public static getAddressLine1(): string {
        const addressLine1 = faker.location.streetAddress();
        return addressLine1;
    }

    /**
     * Generates a random address line 2.
     * @returns A fake address line 2.(eg: "Apt 4B")
     */
    public static getAddressLine2(): string {
        const addressLine2 = faker.location.secondaryAddress();
        return addressLine2;
    }

    /**
     * Generates a random site note.
     * @returns A fake site note.(eg: "This is a sample site note.")
     */
    public static getSiteNote(): string {
        const siteNote = faker.lorem.sentence();
        return siteNote;
    }

    /**
     * Generates a random address.
     * @returns A fake address.(eg: "456 Elm St, Springfield, IL 62704")
     */
    public static getAddress(): string {
        const address = faker.location.streetAddress();
        return address;
    }

    /**
     * Generates a random mobile number.
     * @returns A fake mobile number.(eg: "(987) 654-3210")
     */
    public static getMobileNumber(): string {
        const mobileNumber = faker.phone.number();
        return mobileNumber;
    }

    /**
     * Generates a random city name.
     * @returns A fake city name.(eg: "Springfield")
     */
    public static getCity(): string {
        const city = faker.location.city();
        return city;
    }

    /**
     * Generates a random ZIP code.
     * @returns A fake ZIP code.(eg: "62704")
     */
    public static getZipCode(): string {
        const zipCode = faker.location.zipCode();
        return zipCode;
    }

    /**
     * Generates a random US state code.
     * @returns A fake US state code (e.g., "CA", "NY").
     */
    public static getStateCode(): string {
        const state = faker.location.state({ abbreviated: true });
        return state;
    }

    /**
     * Generates a random US state name.
     * @returns A fake US state name (e.g., "California", "New York").
     */
    public static getStateName(): string {
        const state = faker.location.state({ abbreviated: false });
        return state;
    }

    /**
     * Generates a random company name.
     * @returns A fake company name.(eg: "Acme Corporation")
     */
    public static getCompanyName(): string {
        const name = faker.company.name();
        const safeName = name
            .replace(/,/g, '')
            .replace(/'/g, '')
            .replace(/\band\b/gi, '')
            .replace(/\s+/g, ' ')
            .trim();
        return safeName;
    }

    /**
     * Generates a random job title.
     * @returns A fake job title.(eg: "Software Engineer")
     */
    public static getJobTitle(): string {
        const jobTitle = faker.person.jobTitle();
        return jobTitle;
    }

    /**
     * Generates a random number between the specified min and max values.
     * @param min   The minimum number (inclusive).
     * @param max   The maximum number (inclusive).
     * @returns A random number between min and max.(eg: 42 if min=1 and max=100)
     */
    public static getRandomNumber(min: number, max: number): number {
        const randomNumber = faker.number.int({ min, max });
        return randomNumber;
    }

    /**
     * Generates a random PO number in the format "PO-XXXXXXXX
     * @returns A fake PO number (e.g., "PO-1A2B3C4D").
     */
    public static getPONumber(): string {
        const poNumber = `PO-${faker.string.alphanumeric({ length: 8, casing: 'upper' })}`;
        return poNumber;
    }

    /**
     * Generates a random contact type name or description.
     * @returns A fake contact type (e.g., "Billing Contact", "Primary Contact", "Secondary Contact", "Technical Contact").
     */
    public static getNameOrDescription(): string {
        const contactTypes = ['Billing Contact', 'Primary Contact', 'Secondary Contact', 'Technical Contact', 'Support Contact', 'Sales Contact'];
        return faker.helpers.arrayElement(contactTypes);
    }

    /**
     * Generates a random item name.
     * @returns A fake item name (e.g., "Widget Pro", "Gadget Plus").
     */
    public static getItemName(): string {
        const itemName = faker.commerce.productName();
        return itemName;
    }

    /**
     * Generates a random manufacturer part number consisting of 10 uppercase alphanumeric characters.
     * @returns A fake random part number (e.g., "1A2B3C4D5E").
     */
    public static getManufacturerPartNumber(): string {
        const partNumber = faker.string.alphanumeric({ length: 10, casing: 'upper' });
        return partNumber;
    }

    /**
     * Generates a random quantity between 1 and 50.
     * @returns A fake quantity as a string (e.g., "25").
     */
    public static getQuantity(): string {
        const quantity = faker.number.int({ min: 1, max: 50 }).toString();
        return quantity;
    }

    /**
     * Generates a random cost between 10 and 1000 with 2 decimal places.
     * @returns A fake cost as a string (e.g., "199.99").
     */
    public static getCost(): string {
        const cost = faker.commerce.price({ min: 100, max: 150, dec: 2 }).toString();
        return cost;
    }

    /**
     * Generates a random purchase information string.
     * @returns A fake purchase information (e.g., "Ergonomic wooden chair with modern design").
     */
    public static getPurchaseInformation(): string {
        const purchaseInfo = faker.lorem.sentence();
        return purchaseInfo;
    }

    /**
 * Generates a random product description.
 * @returns A fake product description (e.g., "Ergonomic wooden chair with modern design").
 */
    public static getDescription(): string {
        const description = faker.commerce.productDescription();
        return description;
    }

    /**
     * Generates a random URL.
     * @returns A fake URL (e.g., "https://www.example.com").
     */
    public static getURL(): string {
        const url = faker.internet.url();
        return url;
    }

    /**
     * Generates a random percentage value between 1 and 100.
     * @returns A fake percentage as a string (e.g., "25").
     */
    public static getPercentage(): string {
        const percentage = faker.number.int({ min: 10, max: 30 }).toString();
        return percentage;
    }

    /**
     * Generates a random service charge between 10 and 500 with 2 decimal places.
     * @returns A fake service charge as a string (e.g., "199.99").
     */
    public static getServiceCharge(): string {
        const serviceCharge = faker.commerce.price({ min: 10, max: 500, dec: 2 }).toString();
        return serviceCharge;
    }

    /**
     * Generates a random card holder full name.
     * @returns A fake card holder name (e.g., "John Doe").
     */
    public static getCardHolderName(): string {
        const cardHolderName = faker.person.fullName();
        return cardHolderName;
    }

    /**
     * Returns a known-valid USA-standard credit card number (Visa or Mastercard, 16 digits, no spaces).
     * Uses a curated list of industry-standard test PANs that always pass Luhn validation.
     * Use getCardData() when you need an Amex card with its matching 4-digit CVV.
     * @returns A fake Visa or Mastercard number (e.g., "4111111111111111").
     */
    public static getCardNumber(): string {
        const testCards = [
            '4111111111111111', // Visa
            '4242424242424242', // Visa
            '4000056655665556', // Visa debit
            '4012888888881881', // Visa
            '4917610000000000', // Visa
            '4532015112830366', // Visa
            '4539578763621486', // Visa
            '4916338506082832', // Visa
            '5555555555554444', // Mastercard
            '5105105105105100', // Mastercard
            '5200828282828210', // Mastercard debit
            '5425233430109903', // Mastercard
            '2223000048400011', // Mastercard (2-series)
            '2221000000000009', // Mastercard (2-series)
            '5500005555555559', // Mastercard
            '5300000000000006', // Mastercard
        ];
        return faker.helpers.arrayElement(testCards);
    }

    /**
     * Generates a random card expiry date in MM/YY format with a year between 2026–2032.
     * @returns A fake expiry date (e.g., "07/28").
     */
    public static getExpiryDate(): string {
        const month = faker.number.int({ min: 1, max: 12 }).toString().padStart(2, '0');
        const year = faker.number.int({ min: 26, max: 32 }).toString();
        return `${month}/${year}`;
    }

    /**
     * Generates a CVV matched to the given card number.
     * American Express (starts with 34 or 37) returns 4 digits; all others return 3 digits.
     * @param cardNumber - The card number to derive CVV length from (optional).
     * @returns A fake CVV (e.g., "394" or "3941" for Amex).
     */
    public static getCVV(cardNumber?: string): string {
        const isAmex = cardNumber ? /^3[47]/.test(cardNumber.replace(/[\s-]/g, '')) : false;
        return faker.string.numeric(isAmex ? 4 : 3);
    }

    /**
     * Generates a consistent, valid USA-standard card set: number, CVV, and issuer.
     * American Express cards receive a 4-digit CVV; all others receive 3 digits.
     * @param issuer - Optional specific issuer ('visa' | 'mastercard' | 'american_express' | 'discover').
     * @returns An object with { issuer, number, cvv } (e.g., { issuer: 'visa', number: '4111111111111111', cvv: '394' }).
     */
    public static getCardData(issuer?: 'visa' | 'mastercard' | 'american_express' | 'discover'): {
        issuer: string;
        number: string;
        cvv: string;
    } {
        const selectedIssuer = issuer ?? faker.helpers.arrayElement(
            ['visa', 'mastercard', 'american_express', 'discover'] as const
        );
        const number = faker.finance.creditCardNumber({ issuer: selectedIssuer }).replace(/[\s-]/g, '');
        const cvv = selectedIssuer === 'american_express'
            ? faker.string.numeric(4)
            : faker.string.numeric(3);
        return { issuer: selectedIssuer, number, cvv };
    }

    /**
     * Generates a random US postal (ZIP) code.
     * @returns A fake postal code (e.g., "90210").
     */
    public static getPostalCode(): string {
        const postalCode = faker.location.zipCode();
        return postalCode;
    }

    /** Returns 2–4 lorem sentences for use as an employee bio. */
    public static getEmployeeBio(): string {
        return faker.lorem.sentences({ min: 2, max: 4 });
    }

    /** Returns a random department name from a fixed list. */
    public static getDepartment(): string {
        const departments = ['Engineering', 'Sales', 'Marketing', 'HR', 'Finance', 'Customer Support'];
        return faker.helpers.arrayElement(departments);
    }

    /** Returns a randomly generated URL for use as a review link. */
    public static getReviewLink(): string {
        return faker.internet.url();
    }

    /** Returns 1–3 lorem sentences for use as review text. */
    public static getReviewText(): string {
        return faker.lorem.sentences({ min: 1, max: 3 });
    }

    /** Generates a random solid-color PNG locally and returns its file path. */
    public static getProfilePicture(): string {
        return RandomImageUtil.generateRandomImage();
    }

    /** Returns a random GPS marker color as a 6-character hex string (no #). */
    public static getGPSMarkerColor(): string {
        const colors = ['FF0000', '0000FF', '008000', 'FFD700', '800080'];
        return faker.helpers.arrayElement(colors);
    }

    /** Returns a random regular pay rate in dollars (integer, $15–$50). */
    public static getRegularPay(): number {
        return faker.number.int({ min: 15, max: 50 });
    }

    /** Returns a random regular burden percentage (integer, 10–99). */
    public static getRegularBurden(): number {
        return faker.number.int({ min: 10, max: 99 });
    }

    /** Returns a random overtime pay rate in dollars (integer, $20–$80). */
    public static getOvertimePay(): number {
        return faker.number.int({ min: 20, max: 80 });
    }

    /** Returns a random overtime burden percentage (integer, 10–99). */
    public static getOvertimeBurden(): number {
        return faker.number.int({ min: 10, max: 99 });
    }

    /** Returns a random double-time pay rate in dollars (integer, $25–$100). */
    public static getDoubleTimePay(): number {
        return faker.number.int({ min: 25, max: 100 });
    }

    /** Returns a random double-time burden percentage (integer, 10–99). */
    public static getDoubleTimeBurden(): number {
        return faker.number.int({ min: 10, max: 99 });
    }

    /** Generates random pay rates and burdens for regular, overtime, and double time. */
    public static getEmployeePayRates(): {
        regularPay: number;
        regularBurden: number;
        overtimePay: number;
        overtimeBurden: number;
        doubleTimePay: number;
        doubleTimeBurden: number;
    } {
        return {
            regularPay: FakerUtil.getRegularPay(),
            regularBurden: FakerUtil.getRegularBurden(),
            overtimePay: FakerUtil.getOvertimePay(),
            overtimeBurden: FakerUtil.getOvertimeBurden(),
            doubleTimePay: FakerUtil.getDoubleTimePay(),
            doubleTimeBurden: FakerUtil.getDoubleTimeBurden()
        };
    }

    /** Returns a random skill from a fixed list. */
    public static getSkills(): string {
        return faker.person.jobType();
    }

    public static getBrand(): string {
        return faker.company.name();
    }

    /** Returns a random vehicle type (e.g. "SUV", "Truck") as equipment type. */
    public static getEquipmentType(): string {
        return faker.vehicle.type();
    }
}
