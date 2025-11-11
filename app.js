import { demoUsers } from "../data/users.js";

const loginForm = document.querySelector("#login-form");
const feedback = document.querySelector("#login-feedback");
const credentialsModal = document.querySelector("#credentials-modal");
const credentialsBody = document.querySelector("#credentials-body");
const showDemoButton = document.querySelector("#show-demo");
const closeModalButton = document.querySelector("#close-modal");

const roleToPage = {
  STUDENT: "pages/student.html",
  PARENT: "pages/parent.html",
  TEACHER: "pages/teacher.html",
  ADMIN: "pages/admin.html",
};

function formatRole(role) {
  return (
    {
      STUDENT: "Élève",
      PARENT: "Parent",
      TEACHER: "Professeur",
      ADMIN: "Administration",
    }[role] ?? role
  );
}

function populateDemoCredentials() {
  credentialsBody.innerHTML = demoUsers
    .map(
      (user) => `
        <tr>
          <td>${formatRole(user.role)}</td>
          <td>${user.identifier}</td>
          <td>${user.password}</td>
        </tr>
      `
    )
    .join("");
}

function openModal() {
  if (!credentialsModal.open) {
    credentialsModal.showModal();
  }
}

function closeModal() {
  if (credentialsModal.open) {
    credentialsModal.close();
  }
}

function findUser(identifier, password) {
  return demoUsers.find(
    (user) =>
      user.identifier.toLowerCase() === identifier.toLowerCase() && user.password === password
  );
}

function handleLogin(event) {
  event.preventDefault();

  const formData = new FormData(loginForm);
  const identifier = formData.get("identifier")?.toString().trim();
  const password = formData.get("password")?.toString();

  if (!identifier || !password) {
    feedback.textContent = "Merci de renseigner vos identifiants.";
    return;
  }

  const matchedUser = findUser(identifier, password);

  if (!matchedUser) {
    feedback.textContent = "Identifiant ou mot de passe incorrect.";
    loginForm.reset();
    loginForm.querySelector("#login-identifier").focus();
    return;
  }

  feedback.textContent = "";

  sessionStorage.setItem(
    "orion:user",
    JSON.stringify({
      id: matchedUser.id,
      role: matchedUser.role,
      firstName: matchedUser.firstName,
      lastName: matchedUser.lastName,
    })
  );

  const destination = roleToPage[matchedUser.role];
  if (destination) {
    window.location.href = destination;
  } else {
    feedback.textContent = "Aucune page n'est associée à ce profil.";
  }
}

function init() {
  populateDemoCredentials();
  loginForm.addEventListener("submit", handleLogin);
  showDemoButton.addEventListener("click", openModal);
  closeModalButton.addEventListener("click", closeModal);
  credentialsModal.addEventListener("cancel", (event) => {
    event.preventDefault();
    closeModal();
  });
}

init();

