
import Constants from "expo-constants";
import * as Linking from "expo-linking";
import * as Updates from "expo-updates";
import { useEffect } from "react";
import { Alert, Platform } from "react-native";

function compareVersions(a: string, b: string) {
  const pa = a.split(".").map(Number);
  const pb = b.split(".").map(Number);

  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const na = pa[i] ?? 0;
    const nb = pb[i] ?? 0;

    if (na > nb) return 1;
    if (na < nb) return -1;
  }

  return 0;
}

export function useAppUpdates() {
  useEffect(() => {
    runChecks();
  }, []);

  async function runChecks() {
    await checkNativeUpdate();
    await checkForOtaUpdate();
    console.log("runChecks done");
  }

  console.log("Checks run.");
  async function checkNativeUpdate() {
    const { apiBaseUrl, appVersion, appType } =
      Constants.expoConfig?.extra ?? {};

    console.log("checkNativeUpdate");
    console.log(apiBaseUrl);
    console.log(appVersion);
    if (!apiBaseUrl || !appVersion) return;

    try {
      const res = await fetch(
        `${apiBaseUrl}/api/v1/app-version/?app_type=${appType}`,
      );

      console.log(`${apiBaseUrl}/api/v1/app-version/?app_type=${appType}`)
      console.log("useAppUpdates > checkNativeUpdate > res");
      console.log(res);
      console.log("RES END")
      const data = await res.json();

      console.log(data);

      if (!data?.min_version) {
        console.warn("Invalid data structure: missing min_version");
        return;
      }

      console.log(data.min_version);

      if (compareVersions(appVersion, data.min_version) < 0) {
        console.log("Versions not matching!");
        Alert.alert(
          "Update required",
          "Please update the app to continue.",
          [
            {
              text: "Update",
              onPress: () =>
                Linking.openURL(
                  Platform.OS === "ios"
                    ? "https://apps.apple.com/app/idXXXX"
                    : "https://play.google.com/store/apps/details?id=XXXX",
                ),
            },
          ],
          { cancelable: false },
        );
      } else {
        console.log("Version matched!");
      }
    } catch (error) {
      console.log("error")
      console.log(error)
      // FIX: Catch network drops or unexpected issues safely
      console.error("Native update check failed silently to protect UI:", error);
    }
  }

  async function checkForOtaUpdate() {
    try {
      if (__DEV__) {
        console.log("Skipping OTA check in development");
        return;
      }

      const update = await Updates.checkForUpdateAsync();

      if (update.isAvailable) {
        Alert.alert("Update available", "A new update is ready. Restart now?", [
          { text: "Later" },
          {
            text: "Update",
            onPress: async () => {
              await Updates.fetchUpdateAsync();
              await Updates.reloadAsync();
            },
          },
        ]);
      }
    } catch (err) {
      console.log("OTA update check failed", err);
    }
  }
}
