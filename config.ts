import Constants from "expo-constants";

const extra = Constants.expoConfig?.extra ?? Constants.manifest2?.extra;

export const Config = {
  apiBaseUrl: extra?.apiBaseUrl,
  appEnv: extra?.appEnv,
};
