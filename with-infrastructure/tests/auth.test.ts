import { describe, expect, it } from "vitest";
import {
  demoEmail,
  demoPassword,
  loadRememberedEmail,
  matchesDemo,
  rememberKey,
  saveRememberedEmail,
  validateCredentials,
} from "../src/auth";

describe("validateCredentials", () => {
  it("reports both errors for an empty form", () => {
    const errors = validateCredentials({ email: "", password: "" });
    expect(errors.email).toContain("email address");
    expect(errors.password).toContain("8 characters");
  });

  it.each(["name@", "name@example", "name @example.com"])("rejects %s", (email) => {
    expect(validateCredentials({ email, password: demoPassword }).email).not.toBe("");
  });

  it("accepts a valid email and an eight character password", () => {
    expect(validateCredentials({ email: demoEmail, password: "12345678" })).toEqual({
      email: "",
      password: "",
    });
  });

  it("rejects a seven character password", () => {
    expect(validateCredentials({ email: demoEmail, password: "1234567" }).password).not.toBe("");
  });
});

describe("matchesDemo", () => {
  it("accepts the demo password and an uppercase version of the demo email", () => {
    expect(matchesDemo({ email: demoEmail.toUpperCase(), password: demoPassword })).toBe(true);
  });

  it("rejects an incorrect email even if the password is right", () => {
    expect(matchesDemo({ email: "other@example.com", password: demoPassword })).toBe(false);
  });

  it("checks the password with its original case", () => {
    expect(matchesDemo({ email: demoEmail, password: demoPassword.toLowerCase() })).toBe(false);
  });
});

function createStorage() {
  const data = new Map<string, string>();
  const getStorage = () => ({
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => {
      data.set(key, value);
    },
    removeItem: (key: string) => {
      data.delete(key);
    },
  });
  return { data, getStorage };
}

describe("remembered email", () => {
  it("stores exactly one entry containing the email and loads it", () => {
    const { data, getStorage } = createStorage();
    expect(saveRememberedEmail(getStorage, demoEmail)).toBe(true);
    expect([...data]).toEqual([[rememberKey, demoEmail]]);
    expect(loadRememberedEmail(getStorage)).toBe(demoEmail);
  });

  it("clears the stored entry when the email is empty", () => {
    const { data, getStorage } = createStorage();
    saveRememberedEmail(getStorage, demoEmail);
    expect(saveRememberedEmail(getStorage, "")).toBe(true);
    expect(data.size).toBe(0);
    expect(loadRememberedEmail(getStorage)).toBe("");
  });

  it("ignores an invalid saved email", () => {
    const { data, getStorage } = createStorage();
    data.set(rememberKey, "invalid");
    expect(loadRememberedEmail(getStorage)).toBe("");
  });

  it("handles denied browser storage access", () => {
    const getStorage = () => {
      throw new Error("Storage is blocked");
    };
    expect(loadRememberedEmail(getStorage)).toBe("");
    expect(saveRememberedEmail(getStorage, demoEmail)).toBe(false);
  });
});
