import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { router } from "expo-router";
import { authClient } from "../src/lib/authClient";

type AuthUser = {
  email: string;
  name: string;
};

export default function SignUpScreen() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isSignIn, setIsSignIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let isMounted = true;

    authClient
      .getSession()
      .then(({ data, error }) => {
        if (!isMounted) return;
        if (error) setMessage(error.message ?? "Could not check your session.");
        if (data?.user) {
          setUser({ email: data.user.email ?? "", name: data.user.name ?? "Customer" });
        }
      })
      .catch((error: unknown) => {
        if (isMounted) {
          setMessage(error instanceof Error ? error.message : "Could not check your session.");
        }
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const submit = async () => {
    setMessage("");
    setIsSubmitting(true);

    try {
      const result = isSignIn
        ? await authClient.signIn.email({ email: email.trim(), password })
        : await authClient.signUp.email({
            name: name.trim(),
            email: email.trim(),
            password,
          });

      if (result.error) {
        setMessage(result.error.message ?? "Authentication failed.");
        return;
      }

      const { data, error } = await authClient.getSession();
      if (error) {
        setMessage(error.message ?? "Could not check your session.");
        return;
      }

      if (!data?.user) {
        setMessage("Account created. Sign in to continue.");
        setIsSignIn(true);
        setPassword("");
        return;
      }

      setUser({ email: data.user.email ?? "", name: data.user.name ?? "Customer" });
      setPassword("");
      setMessage(isSignIn ? "You are signed in." : "Your account was created and signed in with Neon Auth.");
    } catch (error: unknown) {
      setMessage(error instanceof Error ? error.message : "Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const signOut = async () => {
    setMessage("");
    setIsSubmitting(true);
    try {
      const { error } = await authClient.signOut();
      if (error) {
        setMessage(error.message ?? "Could not sign out.");
        return;
      }
      setUser(null);
      setMessage("You have been signed out.");
    } catch (error: unknown) {
      setMessage(error instanceof Error ? error.message : "Could not sign out.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-[#F7F6F2]">
        <ActivityIndicator color="#C8102E" />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-[#F7F6F2]"
      behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView
        contentContainerClassName="flex-grow justify-center px-6 py-12"
        keyboardShouldPersistTaps="handled">
        <Pressable onPress={() => router.replace("/")} accessibilityRole="button">
          <Text className="mb-8 font-semibold text-[#C8102E]">← Back to menu</Text>
        </Pressable>

        <View className="rounded-3xl bg-white p-6">
          <Text className="text-3xl font-black text-[#182235]">
            {user ? "You’re signed in" : isSignIn ? "Welcome back" : "Create your account"}
          </Text>
          <Text className="mb-6 mt-2 text-sm leading-5 text-[#626873]">
            {user
              ? "Your account is connected to Neon Auth."
              : "Sign in to your Wimpy account to continue."}
          </Text>

          {user ? (
            <>
              <View className="rounded-2xl bg-[#F7F6F2] p-4">
                <Text className="font-bold text-[#182235]">{user.name}</Text>
                <Text className="mt-1 text-[#626873]">{user.email}</Text>
              </View>
              <Pressable
                onPress={signOut}
                disabled={isSubmitting}
                className="mt-5 items-center rounded-2xl bg-[#C8102E] px-5 py-4">
                <Text className="font-bold text-white">{isSubmitting ? "Please wait…" : "Sign out"}</Text>
              </Pressable>
            </>
          ) : (
            <>
              {!isSignIn && (
                <TextInput
                  value={name}
                  onChangeText={setName}
                  placeholder="Your name"
                  autoCapitalize="words"
                  className="mb-3 rounded-2xl border border-[#E8E5DE] bg-white px-4 py-4 text-[#182235]"
                />
              )}
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="Email address"
                autoCapitalize="none"
                autoComplete="email"
                keyboardType="email-address"
                className="mb-3 rounded-2xl border border-[#E8E5DE] bg-white px-4 py-4 text-[#182235]"
              />
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="Password (at least 8 characters)"
                autoCapitalize="none"
                autoComplete={isSignIn ? "current-password" : "new-password"}
                secureTextEntry
                className="rounded-2xl border border-[#E8E5DE] bg-white px-4 py-4 text-[#182235]"
              />

              {message ? <Text className="mt-4 text-sm text-[#C8102E]">{message}</Text> : null}

              <Pressable
                onPress={submit}
                disabled={isSubmitting || !email.trim() || !password || (!isSignIn && !name.trim())}
                className={`mt-5 items-center rounded-2xl px-5 py-4 ${
                  isSubmitting || !email.trim() || !password || (!isSignIn && !name.trim())
                    ? "bg-[#A9ADB4]"
                    : "bg-[#C8102E]"
                }`}>
                <Text className="font-bold text-white">
                  {isSubmitting ? "Please wait…" : isSignIn ? "Sign in" : "Create account"}
                </Text>
              </Pressable>

              <Pressable
                onPress={() => {
                  setIsSignIn((current) => !current);
                  setMessage("");
                }}
                className="mt-5 items-center">
                <Text className="text-sm font-semibold text-[#182235]">
                  {isSignIn ? "New here? Create an account" : "Already have an account? Sign in"}
                </Text>
              </Pressable>
            </>
          )}

          {user && message ? <Text className="mt-4 text-sm text-[#626873]">{message}</Text> : null}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
