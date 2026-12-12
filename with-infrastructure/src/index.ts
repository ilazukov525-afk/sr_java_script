import {
  type Credentials,
  demoEmail,
  demoPassword,
  loadRememberedEmail,
  matchesDemo,
  saveRememberedEmail,
  validateCredentials,
} from "./auth";

type MessageKind = "info" | "error" | "success";

function getStorage() {
  return window.localStorage;
}

function getElement(id: string) {
  const element = document.getElementById(id);
  if (!element) {
    throw new Error(`Missing element with id ${id}.`);
  }
  return element;
}

function getInput(id: string) {
  const element = getElement(id);
  if (!(element instanceof HTMLInputElement)) {
    throw new Error(`Expected an input with id ${id}.`);
  }
  return element;
}

const form = getElement("login-form");
const emailInput = getInput("email");
const passwordInput = getInput("password");
const rememberInput = getInput("remember");
const signInButton = getElement("sign-in");
if (!(signInButton instanceof HTMLButtonElement)) {
  throw new Error("Expected a button with id sign-in.");
}
const togglePassword = getElement("toggle-password");
const forgotPassword = getElement("forgot-password");
const forgetEmail = getElement("forget-email");
const message = getElement("message");
const savedAccount = getElement("saved-account");
const savedEmail = getElement("saved-email");
const emailError = getElement("email-error");
const passwordError = getElement("password-error");

function showMessage(text: string, kind: MessageKind = "info") {
  message.dataset.kind = kind;
  message.textContent = text;
}

function showFieldError(input: HTMLInputElement, errorElement: HTMLElement, text: string) {
  if (text) {
    input.setAttribute("aria-invalid", "true");
  } else {
    input.removeAttribute("aria-invalid");
  }
  errorElement.textContent = text;
  errorElement.hidden = !text;
}

function showRememberedEmail(email: string) {
  savedEmail.textContent = email;
  savedAccount.hidden = !email;
}

function handleSubmit(event: SubmitEvent) {
  event.preventDefault();
  const email = emailInput.value.trim();
  const password = passwordInput.value;
  const credentials: Credentials = { email, password };
  const errors = validateCredentials(credentials);

  showFieldError(emailInput, emailError, errors.email);
  showFieldError(passwordInput, passwordError, errors.password);

  if (errors.email || errors.password) {
    showMessage("Check the highlighted fields.", "error");
    if (errors.email) {
      emailInput.focus();
    } else {
      passwordInput.focus();
    }
    return;
  }

  if (!matchesDemo(credentials)) {
    showMessage("Email or password is incorrect. Try the demo account below.", "error");
    return;
  }

  let emailToRemember = "";
  if (rememberInput.checked) {
    emailToRemember = email.toLowerCase();
  }
  const saved = saveRememberedEmail(getStorage, emailToRemember);
  if (saved) {
    showRememberedEmail(emailToRemember);
  }
  passwordInput.value = "";
  passwordInput.type = "password";
  togglePassword.textContent = "Show";

  if (!saved) {
    showMessage("Signed in to the demo. Browser storage is unavailable.", "success");
  } else if (emailToRemember) {
    showMessage("Signed in to the demo. Your email will be filled in next time.", "success");
  } else {
    showMessage("Signed in to the demo.", "success");
  }
}

form.addEventListener("submit", handleSubmit);

emailInput.addEventListener("input", () => {
  showFieldError(emailInput, emailError, "");
  showMessage("");
});

passwordInput.addEventListener("input", () => {
  showFieldError(passwordInput, passwordError, "");
  showMessage("");
});

togglePassword.addEventListener("click", () => {
  if (passwordInput.type === "password") {
    passwordInput.type = "text";
    togglePassword.textContent = "Hide";
  } else {
    passwordInput.type = "password";
    togglePassword.textContent = "Show";
  }
});

forgotPassword.addEventListener("click", () => {
  showMessage(`Use the demo account ${demoEmail} and password ${demoPassword}.`);
});

const socialButtons = document.querySelectorAll("button[data-provider]");
for (const button of socialButtons) {
  button.addEventListener("click", () => {
    const provider = button.getAttribute("data-provider");
    showMessage(`${provider} sign in is unavailable in this demo.`);
  });
}

forgetEmail.addEventListener("click", () => {
  if (!saveRememberedEmail(getStorage, "")) {
    showMessage("Browser storage is unavailable.", "error");
    return;
  }
  rememberInput.checked = false;
  showRememberedEmail("");
  rememberInput.focus();
  showMessage("Saved email cleared.");
});

const rememberedEmail = loadRememberedEmail(getStorage);
if (rememberedEmail) {
  emailInput.value = rememberedEmail;
  rememberInput.checked = true;
  showRememberedEmail(rememberedEmail);
}
signInButton.disabled = false;
