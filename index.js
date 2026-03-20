#!/usr/bin/env node

const fs = require("fs-extra");
const path = require("path");

const args = process.argv.slice(2);
const appName = args[0];
const flags = {
  kitOnly: args.includes("--kit-only"),
  walletUI: args.includes("--wallet-ui"),
};

const TEMPLATE_DIR = "template";
const DEFAULT_RPC_URL = "https://api.devnet.solana.com";

async function loadDeps() {
  const { execa } = await import("execa");
  const { default: chalk } = await import("chalk");
  return { execa, chalk };
}

function makeAndroidPackageId(name) {
  const safe = name.toLowerCase().replace(/[^a-z0-9]+/g, "");
  const suffix = safe.length > 0 ? safe : "app";
  return `com.solanamobile.${suffix}`;
}

async function ensureAndroidPackage(appPath, appNameArg) {
  const appJsonPath = path.join(appPath, "app.json");
  if (!(await fs.pathExists(appJsonPath))) {
    return;
  }

  const appJson = await fs.readJson(appJsonPath);
  appJson.expo = appJson.expo || {};
  appJson.expo.android = appJson.expo.android || {};

  if (!appJson.expo.android.package) {
    appJson.expo.android.package = makeAndroidPackageId(appNameArg);
    await fs.writeJson(appJsonPath, appJson, { spaces: 2 });
  }
}

async function injectBufferPolyfill(appPath) {
  const candidates = [
    "App.tsx",
    "App.js",
    path.join("app", "_layout.tsx"),
    path.join("app", "_layout.js"),
    path.join("app", "index.tsx"),
    path.join("app", "index.js"),
  ];

  let targetFile = null;
  for (const relativePath of candidates) {
    const filePath = path.join(appPath, relativePath);
    if (await fs.pathExists(filePath)) {
      targetFile = filePath;
      break;
    }
  }

  if (!targetFile) {
    throw new Error(
      "Could not find an app entry file for Buffer polyfill injection.",
    );
  }

  const content = await fs.readFile(targetFile, "utf-8");
  if (content.includes("global.Buffer = Buffer")) {
    return;
  }

  const withPolyfill = `import { Buffer } from 'buffer';\nglobal.Buffer = Buffer;\n\n${content}`;
  await fs.writeFile(targetFile, withPolyfill);
}

async function createApp() {
  const { execa, chalk } = await loadDeps();

  if (!appName) {
    console.log(
      "Please provide app name. Usage: create-solana-mobile-app <app-name> [--kit-only|--wallet-ui]",
    );
    process.exit(1);
  }

  if (flags.kitOnly && flags.walletUI) {
    console.log(
      chalk.red("Choose only one variant: --kit-only or --wallet-ui."),
    );
    process.exit(1);
  }

  const variant = flags.walletUI ? "wallet-ui" : "kit-only";
  const templatePath = path.join(__dirname, TEMPLATE_DIR, variant, "src");
  if (!(await fs.pathExists(templatePath))) {
    throw new Error(`Template variant not found: ${variant}`);
  }

  console.log(chalk.blue(`Creating ${appName} (${variant})...`));

  await execa(
    "npx",
    [
      "create-expo-app@latest",
      appName,
      "--template",
      "blank-typescript",
      "--yes",
    ],
    { stdio: "inherit" },
  );

  const appPath = path.join(process.cwd(), appName);

  await ensureAndroidPackage(appPath, appName);

  console.log(chalk.yellow("Installing Solana mobile dependencies..."));
  await execa(
    "npm",
    [
      "install",
      "@solana/kit",
      "@solana-mobile/mobile-wallet-adapter-protocol-web3js",
      "react-native-quick-crypto",
      "buffer",
    ],
    { cwd: appPath, stdio: "inherit" },
  );

  console.log(chalk.yellow("Configuring Metro..."));
  const metroConfig = `const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

config.resolver.extraNodeModules = {
  ...(config.resolver.extraNodeModules || {}),
  crypto: require.resolve('react-native-quick-crypto'),
  buffer: require.resolve('buffer'),
};

module.exports = config;
`;
  await fs.writeFile(path.join(appPath, "metro.config.js"), metroConfig);

  await injectBufferPolyfill(appPath);

  console.log(chalk.yellow("Injecting starter template..."));
  await fs.copy(templatePath, path.join(appPath, "src"), { overwrite: true });

  const rootApp = `import App from './src/App';

export default App;
`;
  await fs.writeFile(path.join(appPath, "App.tsx"), rootApp);

  await fs.writeFile(
    path.join(appPath, ".env"),
    `EXPO_PUBLIC_RPC_URL=${DEFAULT_RPC_URL}\n`,
  );

  console.log(chalk.yellow("Installing Expo Dev Client..."));
  await execa("npx", ["expo", "install", "expo-dev-client"], {
    cwd: appPath,
    stdio: "inherit",
  });

  console.log(
    chalk.green(
      `\nSolana mobile starter is ready.\n\nNext steps:\ncd ${appName}\nnpx expo run:android\n`,
    ),
  );
}

createApp().catch((error) => {
  console.error("Failed to scaffold Solana mobile app.");
  if (error && error.shortMessage) {
    console.error(error.shortMessage);
  } else {
    console.error(error && error.message ? error.message : error);
  }
  process.exit(1);
});
