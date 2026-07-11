import { ConfigContext, ExpoConfig } from "@expo/config";
import { version } from "./package.json";

const EAS_PROJECT_ID = "5a6664bd-45f1-4ec3-937f-075f9740ff58";
const EAS_PROJECT_SLUG = "pando-loop-agents-dev";
const EAS_PROJECT_OWNER = "pando-loop";

// App production config
const APP_NAME = "Pando Loop";
const BUNDLE_IDENTIFIER = "com.pandoloop.pandoagent";
const PACKAGE_NAME = "com.pandoloop.pandoagent";
const ICON = "./assets/images/icons/ios-prod.png";
const ADAPTIVE_ICON = "./assets/images/icons/android-prod.png";
const SCHEME = "app-scheme";

const DEVELOPMENT_API_BASE =
  "https://edc0-2407-7000-b22a-ab00-5463-5db2-9208-6a4a.ngrok-free.app";
// const DEVELOPMENT_API_BASE = "https://pandoloop.com";

export default ({ config }: ConfigContext): ExpoConfig => {
  console.log("⚙️ Building app for environment:", process.env.APP_ENV);
  const {
    name,
    bundleIdentifier,
    icon,
    adaptiveIcon,
    packageName,
    scheme,
    api_base,
  } = getDynamicAppConfig(
    (process.env.APP_ENV as "development" | "preview" | "production") ||
      "development",
  );

  return {
    ...config,
    name: name,
    version, // Automatically bump your project version with `npm version patch`, `npm version minor` or `npm version major`.
    slug: EAS_PROJECT_SLUG, // Must be consistent across all environments.
    orientation: "portrait",
    userInterfaceStyle: "automatic",
    newArchEnabled: true,
    icon: icon,
    scheme: scheme,
    ios: {
      supportsTablet: true,
      bundleIdentifier: bundleIdentifier,
    },
    android: {
      adaptiveIcon: {
        foregroundImage: adaptiveIcon,
        backgroundColor: "#ffffff",
      },
      package: packageName,
    },
    updates: {
      url: `https://u.expo.dev/${EAS_PROJECT_ID}`,
    },
    runtimeVersion: {
      policy: "appVersion",
    },
    extra: {
      ...config.extra,
      appEnv: process.env.APP_ENV,
      apiBaseUrl: api_base,
      appVersion: "1.0.1",
      appType: "agent",
      eas: {
        projectId: EAS_PROJECT_ID,
      },
    },
    web: {
      bundler: "metro",
      output: "static",
      favicon: "./assets/images/icons/android-prod.png",
    },
    plugins: [
      "@react-native-community/datetimepicker",
      "expo-router",
      "expo-font",
      "expo-web-browser",
      [
        "expo-splash-screen",
        {
          image: "./assets/images/icons/splash-icon.png",
          imageWidth: 200,
          resizeMode: "contain",
          backgroundColor: "#ffffff",
        },
      ],
    ],
    experiments: {
      typedRoutes: true,
    },
    owner: EAS_PROJECT_OWNER,
  };
};

// Dynamically configure the app based on the environment.
// Update these placeholders with your actual values.
export const getDynamicAppConfig = (
  environment: "development" | "preview" | "production",
) => {
  if (environment === "production") {
    return {
      name: APP_NAME,
      bundleIdentifier: `${BUNDLE_IDENTIFIER}.prod`,
      packageName: `${PACKAGE_NAME}.prod`,
      icon: ICON,
      adaptiveIcon: ADAPTIVE_ICON,
      scheme: SCHEME,
      api_base: "https://pandoloop.com",
    };
  }

  else if (environment === "preview") {
    return {
      name: `${APP_NAME} preview`,
      bundleIdentifier: `${BUNDLE_IDENTIFIER}.preview`,
      packageName: `${PACKAGE_NAME}.preview`,
      icon: "./assets/images/icons/ios-prev.png",
      adaptiveIcon: "./assets/images/icons/android-prev.png",
      scheme: `${SCHEME}-prev`,
      api_base: "https://pandoloop.com",
    };
  }

  else {
    return {
      name: `${APP_NAME} development`,
      bundleIdentifier: `${BUNDLE_IDENTIFIER}.dev`,
      packageName: `${PACKAGE_NAME}.dev`,
      icon: "./assets/images/icons/ios-dev.png",
      adaptiveIcon: "./assets/images/icons/android-dev.png",
      scheme: `${SCHEME}-dev`,
      api_base: DEVELOPMENT_API_BASE,
    };
  }
};
