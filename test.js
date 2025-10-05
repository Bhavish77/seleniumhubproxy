const { remote } = require("webdriverio");

async function main() {
  const capabilities = {
    platformName: "Android",
    "appium:automationName": "UiAutomator2",
    "appium:deviceName": "emulator-5554", // match your emulator
  };

  const driver = await remote({
    protocol: "http",
    hostname: "192.168.31.22", // Hub IP
    port: 4444,                // Hub port
    path: "/wd/hub",           // Hub endpoint
    capabilities
  });

  try {
    const pageSource = await driver.getPageSource();
    console.log(pageSource);
  } finally {
    await driver.deleteSession();
  }
}

main();
