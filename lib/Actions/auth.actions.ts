"use server"

import { auth } from "@/lib/Better-Auth/auth";
import { inngest } from "@/lib/Inngest/client";
import { headers } from "next/headers";

interface Error {
  status: string;
  body: {
    message: string;
    code: string;
  }
}

export const signUpWithEmail = async ({
  fullName,
  email,
  password,
  country,
  investmentGoals,
  riskTolerance,
  preferredIndustry,
}: SignUpFormData) => {
  try {
    const response = await auth.api.signUpEmail({
      body: { email, password, name: fullName },
    });

    if (response) {
      await inngest.send({
        name: "/app/user.created",
        data: {
          email,
          name: fullName,
          country,
          investmentGoals,
          riskTolerance,
          preferredIndustry
        },
      });
    }
    return { success: true, data: response }
  } catch (error: unknown) {
    const message =
      typeof error === "object" &&
      error !== null &&
      "body" in error &&
      typeof error.body === "object" &&
      error.body !== null &&
      "message" in error.body &&
      typeof error.body.message === "string"
        ? error.body.message
        : "Sign Up Failed";
    return { success: false, error: message };
  }
};

export const signOut = async () => {
  try {
    await auth.api.signOut({ headers: await headers() })
  } catch (e) {
    console.log("Signout Failed", e);
    return { success: false, error: "Sign Out Failed" }
  }
}

export const signInWithEmail = async ({
  email,
  password,
}: SignInFormData) => {
  try {
    const response = await auth.api.signInEmail({
      body: { email, password },
    });
    return { success: true, data: response }
  } catch (error) {
    const message =
      typeof error === "object" &&
      error !== null &&
      "body" in error &&
      typeof error.body === "object" &&
      error.body !== null &&
      "message" in error.body &&
      typeof error.body.message === "string"
        ? error.body.message
        : "Sign In Failed";
    return { success: false, error: message };
  }
};