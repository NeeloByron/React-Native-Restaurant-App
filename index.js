// Load the crypto polyfill before Expo Router imports screens and Neon Auth.
import "./src/lib/cryptoPolyfill";
import "expo-router/entry";