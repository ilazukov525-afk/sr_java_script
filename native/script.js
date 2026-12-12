const demoEmail = "demo@example.com";
const demoPassword = "DemoPass123";
const rememberKey = "sr-javascript:remembered-email";
// Проверяем, что в адресе есть имя, @ и домен с точкой.
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateCredentials(email, password) {
  let emailError = "";
  let passwordError = "";

  if (!emailPattern.test(email)) {
    emailError = "Enter an email address like name@example.com.";
  }
  if (password.length < 8) {
    passwordError = "Enter at least 8 characters.";
  }
  return { email: emailError, password: passwordError };
}

function matchesDemo(email, password) {
  return email.toLowerCase() === demoEmail && password === demoPassword;
}

function loadRememberedEmail() {
  try {
    const savedEmail = localStorage.getItem(rememberKey);
    if (savedEmail && emailPattern.test(savedEmail)) {
      return savedEmail;
    }
  } catch {
    // Браузер может заблокировать доступ к хранилищу.
  }
  return "";
}

function saveRememberedEmail(email) {
  try {
    if (email) {
      localStorage.setItem(rememberKey, email);
    } else {
      localStorage.removeItem(rememberKey);
    }
    return true;
  } catch {
    return false;
  }
}

const form = document.getElementById("login-form");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const rememberInput = document.getElementById("remember");
const signInButton = document.getElementById("sign-in");
const togglePassword = document.getElementById("toggle-password");
const forgotPassword = document.getElementById("forgot-password");
const forgetEmail = document.getElementById("forget-email");
const message = document.getElementById("message");
const savedAccount = document.getElementById("saved-account");
const savedEmail = document.getElementById("saved-email");
const emailError = document.getElementById("email-error");
const passwordError = document.getElementById("password-error");

function showMessage(text, kind = "info") {
  message.dataset.kind = kind;
  message.textContent = text;
}

function showFieldError(input, errorElement, text) {
  if (text) {
    input.setAttribute("aria-invalid", "true");
  } else {
    input.removeAttribute("aria-invalid");
  }
  errorElement.textContent = text;
  errorElement.hidden = !text;
}

function showRememberedEmail(email) {
  savedEmail.textContent = email;
  savedAccount.hidden = !email;
}

function handleSubmit(event) {
  event.preventDefault();
  const email = emailInput.value.trim();
  const password = passwordInput.value;
  const errors = validateCredentials(email, password);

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

  if (!matchesDemo(email, password)) {
    showMessage("Email or password is incorrect. Try the demo account below.", "error");
    return;
  }

  let emailToRemember = "";
  if (rememberInput.checked) {
    emailToRemember = email.toLowerCase();
  }
  const saved = saveRememberedEmail(emailToRemember);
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
  if (!saveRememberedEmail("")) {
    showMessage("Browser storage is unavailable.", "error");
    return;
  }
  rememberInput.checked = false;
  showRememberedEmail("");
  rememberInput.focus();
  showMessage("Saved email cleared.");
});

const rememberedEmail = loadRememberedEmail();
if (rememberedEmail) {
  emailInput.value = rememberedEmail;
  rememberInput.checked = true;
  showRememberedEmail(rememberedEmail);
}
signInButton.disabled = false;
