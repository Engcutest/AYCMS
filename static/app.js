let currentStep = 1;
let registrationId = null;

const form = document.getElementById("registrationForm");
const progressFill = document.getElementById("progressFill");
const progressValue = document.getElementById("progressValue");
const stepLabel = document.getElementById("stepLabel");

function setStep(step) {
  currentStep = step;
  document.querySelectorAll(".step").forEach(section => {
    section.classList.toggle("active", Number(section.dataset.step) === step);
  });
  const percent = step * 33.333;
  progressFill.style.width = `${percent}%`;
  progressValue.textContent = `${percent >= 99 ? 100 : 33 * step}%`;
  stepLabel.textContent = `Step ${step} of 3`;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function showFieldError(input, message) {
  const field = input.closest(".field");
  if (!field) return;
  field.classList.toggle("invalid", Boolean(message));
  const error = field.querySelector(".error");
  if (error) error.textContent = message;
}

function validateStep(step) {
  const section = document.querySelector(`.step[data-step="${step}"]`);
  let valid = true;
  section.querySelectorAll("[required]").forEach(input => {
    let message = "";
    if (input.type === "radio") {
      const group = section.querySelectorAll(`[name="${input.name}"]`);
      if (![...group].some(radio => radio.checked)) message = "Please select an option.";
    } else if (!input.checkValidity()) {
      message = input.type === "email" ? "Enter a valid email address." : "This information is required.";
    }
    showFieldError(input, message);
    if (message) valid = false;
  });

  if (step === 1) {
    const email = form.elements.email;
    const confirmEmail = form.elements.confirmEmail;
    if (email.value && confirmEmail.value && email.value !== confirmEmail.value) {
      showFieldError(confirmEmail, "Email addresses do not match.");
      valid = false;
    }
  }

  if (step === 2) {
    const terms = form.elements.termsAccepted;
    document.getElementById("termsError").textContent =
      terms.checked ? "" : "You must accept the terms and policies to continue.";
    if (!terms.checked) valid = false;
  }
  return valid;
}

document.querySelectorAll("[data-next]").forEach(button => {
  button.addEventListener("click", async () => {
    if (!validateStep(currentStep)) return;
    if (currentStep === 1) setStep(2);
    if (currentStep === 2) setStep(3);
  });
});

document.querySelectorAll("[data-back]").forEach(button => {
  button.addEventListener("click", () => setStep(Number(button.dataset.back)));
});

form.addEventListener("input", event => showFieldError(event.target, ""));

document.getElementById("submitPayment").addEventListener("click", async () => {
  const provider = form.querySelector("[name='provider']:checked");
  const paymentPhone = document.getElementById("paymentPhone");
  if (!provider) {
    alert("Please choose MTN or Airtel.");
    return;
  }
  if (!paymentPhone.value.trim()) {
    paymentPhone.focus();
    alert("Enter the mobile-money phone number.");
    return;
  }

  const data = Object.fromEntries(new FormData(form).entries());
  data.termsAccepted = form.elements.termsAccepted.checked;

  try {
    if (!registrationId) {
      const response = await fetch("/api/registrations", {
        method: "POST",
        headers: {"Content-Type":"application/json"},
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || "Could not save the registration.");
      }
      const registration = await response.json();
      registrationId = registration.id;
    }

    const payment = await fetch("/api/payments/demo-request", {
      method: "POST",
      headers: {"Content-Type":"application/json"},
      body: JSON.stringify({
        registrationId,
        provider: provider.value,
        phone: paymentPhone.value,
      }),
    });
    if (!payment.ok) throw new Error("Could not start payment.");

    const confirmation = await fetch(`/api/payments/demo-confirm/${registrationId}`, {method:"POST"});
    if (!confirmation.ok) throw new Error("Could not confirm demo payment.");
    const result = await confirmation.json();
    const box = document.getElementById("paymentResult");
    box.hidden = false;
    box.innerHTML = `
      <strong>Registration saved and payment marked paid in demo mode.</strong>
      <p>Portal identifier: <strong>${result.identifier}</strong></p>
      <p>Development-only one-time password: <strong>${result.oneTimePassword}</strong></p>
      <p>${result.deliveryNotice}</p>
      <a class="primary" href="/portal">Open attendee portal</a>
    `;
  } catch (error) {
    alert(error.message);
  }
});
