import { describe, it, expect } from "vitest";
import { phoneSignInSchema, smsCodeSchema, signupMessage } from "@/lib/sign-in";
describe("Email and SMS sign-in", () => {
  it("requires international phone numbers", () => {
    expect(phoneSignInSchema.safeParse("0501234567").success).toBe(false);
    expect(phoneSignInSchema.safeParse("+971501234567").success).toBe(true);
  });
  it("accepts only SMS codes of 6–8 digits", () => {
    expect(smsCodeSchema.safeParse("123456").success).toBe(true);
    expect(smsCodeSchema.safeParse("abc123").success).toBe(false);
    expect(smsCodeSchema.safeParse("123").success).toBe(false);
  });
  it("does not claim sign-in before email confirmation", () => {
    expect(signupMessage(false)).toBe("Check your email to confirm your account, then sign in.");
  });
});
