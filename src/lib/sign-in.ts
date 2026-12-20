import { z } from "zod";
export const phoneSignInSchema = z
  .string()
  .trim()
  .regex(/^\+[1-9]\d{7,14}$/, "Use your country code, for example +971501234567.");
export const smsCodeSchema = z
  .string()
  .trim()
  .regex(/^\d{6,8}$/, "Enter the code from your SMS (6–8 digits).");
export function signupMessage(hasSession: boolean) {
  return hasSession ? "Signed in." : "Check your email to confirm your account, then sign in.";
}
