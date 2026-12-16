import * as ExpoCrypto from "expo-crypto";

// Neon Auth reads global crypto as soon as the app starts. Supply the methods React Native may not provide.
const runtimeCrypto = globalThis.crypto as
  | (Crypto & { randomUUID?: () => string })
  | undefined;

if (!runtimeCrypto) {
  Object.defineProperty(globalThis, "crypto", {
    value: {
      getRandomValues: ExpoCrypto.getRandomValues,
      randomUUID: ExpoCrypto.randomUUID,
    },
    configurable: true,
  });
} else {
  if (typeof runtimeCrypto.randomUUID !== "function") {
    Object.defineProperty(runtimeCrypto, "randomUUID", {
      value: ExpoCrypto.randomUUID.bind(ExpoCrypto),
      configurable: true,
    });
  }

  if (typeof runtimeCrypto.getRandomValues !== "function") {
    Object.defineProperty(runtimeCrypto, "getRandomValues", {
      value: ExpoCrypto.getRandomValues.bind(ExpoCrypto),
      configurable: true,
    });
  }
}