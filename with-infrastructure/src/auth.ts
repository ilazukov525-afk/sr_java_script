export const demoEmail = "demo@example.com";
export const demoPassword = "DemoPass123";
export const rememberKey = "sr-javascript:remembered-email";
// Проверяем, что в адресе есть имя, @ и домен с точкой.
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface Credentials {
  email: string;
  password: string;
}

interface FieldErrors {
  email: string;
  password: string;
}

interface EmailStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export function validateCredentials(credentials: Credentials): FieldErrors {
  let emailError = "";
  let passwordError = "";

  if (!emailPattern.test(credentials.email)) {
    emailError = "Enter an email address like name@example.com.";
  }
  if (credentials.password.length < 8) {
    passwordError = "Enter at least 8 characters.";
  }
  return { email: emailError, password: passwordError };
}

export function matchesDemo(credentials: Credentials): boolean {
  return credentials.email.toLowerCase() === demoEmail && credentials.password === demoPassword;
}

export function loadRememberedEmail(getStorage: () => EmailStorage): string {
  try {
    const savedEmail = getStorage().getItem(rememberKey);
    if (savedEmail && emailPattern.test(savedEmail)) {
      return savedEmail;
    }
  } catch {
    // Браузер может заблокировать доступ к хранилищу.
  }
  return "";
}

export function saveRememberedEmail(getStorage: () => EmailStorage, email: string): boolean {
  try {
    const storage = getStorage();
    if (email) {
      storage.setItem(rememberKey, email);
    } else {
      storage.removeItem(rememberKey);
    }
    return true;
  } catch {
    return false;
  }
}
