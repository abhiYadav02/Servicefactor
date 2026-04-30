import { cleanAllureDirectories, writeAllureEnvironment } from "./report-config";

/**
 * Global setup function to configure the testing environment before all tests.
 */

async function globalSetup() {
  cleanAllureDirectories();
  writeAllureEnvironment();
}

export default globalSetup;
