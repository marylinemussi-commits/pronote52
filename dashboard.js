import { demoUsers, schoolData } from "../data/users.js";

const NAV_ITEMS = {
  STUDENT: [
    { icon: iconCalendar(), label: "Tableau de bord", target: "#dashboard" },
    { icon: iconBook(), label: "Cahier de textes", target: "#assignments" },
    { iconGrades(), label: "Notes", target: "#grades" },
    { iconLife(), label: "Vie scolaire", target: "#attendance" },
  ],
  PARENT: [
    { icon: iconDashboard(), label: "Suivi global", target: "#dashboard" },
    { iconGrades(), label: "Résultats", target: "#grades" },
    { iconLife(), label: "Vie scolaire", target: "#attendance" },
    { iconMessage(), label: "Messagerie", target: "#messages" },
  ],
  TEACHER: [
    { icon: iconDashboard(), label: "Cours du jour", target: "#schedule" },
    { iconBook(), label: "Devoirs", target: "#assignments" },
    { iconUsers(), label: "Mes classes", target: "#classes" },
    { iconMessage(), label: "Communications", target: "#messages" },
  ],
  ADMIN: [
    { icon: iconDashboard(), label: "Statistiques", target: "#stats" },
    { iconUsers(), label: "Utilisateurs", target: "#users" },
    { iconLife(), label: "Vie scolaire", target: "#attendance" },
    { iconMessage(), label: "Messages", target: "#messages" },
  ],
};

const ROLE_TITLE = {
  STUDENT: "Espace Élève",
  PARENT: "Espace Famille",
  TEACHER: "Espace Enseignant",
  ADMIN: "Espace Administration",
};

function iconCalendar() {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M4 7h16M4 11h16M4 15h6"/></svg>`;
}
function iconBook() {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M4 4h12a2 2 0 0 1 2 2v13l-3-2-3 2V6a2 2 0 0 0-2-2z"/></svg>`;
}
function iconGrades() {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="m5 13 4 4L19 7"/></svg>`;
}
function iconLife() {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="m3 12 3 3 4-8 4 10 3-6h4"/></svg>`;
}
function iconMessage() {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7A8.5 8.5 0 0 1 4.6 5.6 8.5 8.5 0 0 1 18.5 6l2.5.5-1.4 1.4"/></svg>`;
}
function iconDashboard() {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M3 13h8V3H3zm10 8h8V11h-8zm-10 0h8v-6H3zm10-18v6h8V3z"/></svg>`;
}
function iconUsers() {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`;
}

function requireSession(expectedRole) {
  const raw = sessionStorage.getItem("orion:user");
  if (!raw) {
    redirectToLogin();
    return null;
  }

  try {
    const session = JSON.parse(raw);
    if (session.role !== expectedRole) {
      redirectToLogin();
      return null;
    }
    return session;
  } catch (error) {
    console.error("Session invalide", error);
    redirectToLogin();
    return null;
  }
}

function redirectToLogin() {
  window.location.replace("../index.html");
}

function findUserById(id) {
  return demoUsers.find((user) => user.id === id);
}

function mountNavigation(role) {
  const nav = document.querySelector("aside.sidebar nav");
  if (!nav) return;
  const items = NAV_ITEMS[role] ?? [];
  nav.innerHTML = items
    .map(
      (item, index) => `
        <a href="${item.target}" class="${index === 0 ? "active" : ""}">
          ${item.icon}
          <span>${item.label}</span>
        </a>
      `
    )
    .join("");
}

function mountHeader(session, user) {
  document.querySelector("#role-title").textContent = ROLE_TITLE[session.role] ?? "Espace Orion";
  const initials = `${user.firstName?.[0] ?? ""}${user.lastName?.[0] ?? ""}`.toUpperCase();
  document.querySelector("#user-name").textContent = `${user.firstName} ${user.lastName}`;
  document.querySelector("#user-avatar").textContent = initials || "OD";
}

function mountSidebarBrand(role) {
  const badge = document.querySelector("#role-badge");
  if (badge) {
    badge.textContent = ROLE_TITLE[role] ?? role;
  }
}

function installLogout() {
  const button = document.querySelector("#logout-btn");
  if (!button) return;
  button.addEventListener("click", () => {
    sessionStorage.removeItem("orion:user");
    redirectToLogin();
  });
}

function renderStudent(user) {
  const classData = schoolData.classes.find((classe) => classe.id === user.classId);
  const timetable = schoolData.timetable.filter((slot) => slot.classId === user.classId);
  const assignments = schoolData.assignments.filter((assignment) => assignment.classId === user.classId);
  const grades = schoolData.grades.filter((grade) => grade.studentId === user.id);
  const attendance = schoolData.attendance.filter((event) => event.studentId === user.id);
  const messages = schoolData.messages.filter((message) => message.audience.includes("STUDENT"));

  const dashboard = document.querySelector("#dashboard-root");
  dashboard.innerHTML = `
    <section class="grid two" id="dashboard">
      <article class="card">
        <header>
          <h2>Emploi du temps - ${classData?.name ?? ""}</h2>
          <span class="pill">Aujourd'hui</span>
        </header>
        <table>
          <thead>
            <tr>
              <th>Heure</th>
              <th>Matière</th>
              <th>Salle</th>
            </tr>
          </thead>
          <tbody>
            ${
              timetable.length
                ? timetable
                    .map(
                      (slot) => `
                        <tr>
                          <td>${slot.start} - ${slot.end}</td>
                          <td>${slot.subject}</td>
                          <td>${slot.room}</td>
                        </tr>
                      `
                    )
                    .join("")
                : `<tr><td colspan="3">Aucun cours prévu aujourd'hui.</td></tr>`
            }
          </tbody>
        </table>
      </article>
      <article class="card" id="assignments">
        <header>
          <h2>Travaux à rendre</h2>
          <span class="pill">${assignments.length} devoir(s)</span>
        </header>
        <div class="list">
          ${
            assignments.length
              ? assignments
                  .map(
                    (assignment) => `
                      <div class="list-item">
                        <div>
                          <strong>${assignment.subject}</strong>
                          <span>${assignment.title}</span>
                        </div>
                        <span class="status info">À rendre le ${new Date(assignment.dueDate).toLocaleDateString("fr-FR")}</span>
                      </div>
                    `
                  )
                  .join("")
              : `<p>Aucun devoir en attente.</p>`
          }
        </div>
      </article>
    </section>
    <section class="grid two" id="grades">
      <article class="card">
        <header>
          <h2>Mes notes récentes</h2>
        </header>
        <table>
          <thead>
            <tr>
              <th>Matière</th>
              <th>Note</th>
              <th>Moy. classe</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            ${
              grades.length
                ? grades
                    .map(
                      (grade) => `
                        <tr>
                          <td>${grade.subject}</td>
                          <td>${grade.value}/${grade.outOf}</td>
                          <td>${grade.averageClass}</td>
                          <td>${new Date(grade.date).toLocaleDateString("fr-FR")}</td>
                        </tr>
                      `
                    )
                    .join("")
                : `<tr><td colspan="4">Aucune note disponible.</td></tr>`
            }
          </tbody>
        </table>
      </article>
      <article class="card" id="attendance">
        <header><h2>Vie scolaire</h2></header>
        <div class="list">
          ${
            attendance.length
              ? attendance
                  .map(
                    (event) => `
                      <div class="list-item">
                        <div>
                          <strong>${event.type}</strong>
                          <span>${new Date(event.date).toLocaleDateString("fr-FR")} · ${event.halfDay}</span>
                        </div>
                        <span class="status ${event.status === "Justifiée" ? "success" : "warning"}">${event.status}</span>
                      </div>
                    `
                  )
                  .join("")
              : `<p>Aucun événement enregistré.</p>`
          }
        </div>
      </article>
    </section>
    <section class="card" id="messages">
      <header><h2>Informations établissement</h2></header>
      <div class="list">
        ${
          messages.length
            ? messages
                .map(
                  (message) => `
                    <div class="message">
                      <strong>${message.title}</strong>
                      <small>${new Date(message.date).toLocaleDateString("fr-FR")} · ${message.author}</small>
                      <span>${message.content}</span>
                    </div>
                  `
                )
                .join("")
            : `<p>Aucun message récent.</p>`
        }
      </div>
    </section>
  `;
}

function renderParent(user) {
  const children = (user.children ?? []).map((childId) => findUserById(childId)).filter(Boolean);
  const messages = schoolData.messages.filter((message) => message.audience.includes("PARENT"));

  const dashboard = document.querySelector("#dashboard-root");
  dashboard.innerHTML = `
    <section class="grid two" id="dashboard">
      ${children
        .map((child) => {
          const classData = schoolData.classes.find((classe) => classe.id === child.classId);
          const grades = schoolData.grades.filter((grade) => grade.studentId === child.id);
          const attendance = schoolData.attendance.filter((event) => event.studentId === child.id);
          const assignments = schoolData.assignments.filter(
            (assignment) => assignment.classId === child.classId
          );

          const moyenne =
            grades.length > 0
              ? (grades.reduce((sum, grade) => sum + grade.value, 0) / grades.length).toFixed(1)
              : "—";

          return `
            <article class="card">
              <header>
                <h2>${child.firstName} ${child.lastName}</h2>
                <span class="pill">${classData?.name ?? ""}</span>
              </header>
              <div class="grid three">
                <div class="summary">
                  <span class="label">Moyenne générale</span>
                  <span class="value">${moyenne}</span>
                </div>
                <div class="summary">
                  <span class="label">Absences / Retards</span>
                  <span class="value">${attendance.length}</span>
                </div>
                <div class="summary">
                  <span class="label">Devoirs à venir</span>
                  <span class="value">${assignments.length}</span>
                </div>
              </div>
              <div class="list" id="grades">
                ${
                  grades.length
                    ? grades
                        .map(
                          (grade) => `
                            <div class="list-item">
                              <div>
                                <strong>${grade.subject}</strong>
                                <span>${grade.description ?? ""}</span>
                              </div>
                              <span class="status info">${grade.value}/${grade.outOf}</span>
                            </div>
                          `
                        )
                        .join("")
                    : `<p>Aucune note enregistrée.</p>`
                }
              </div>
            </article>
          `;
        })
        .join("")}
    </section>
    <section class="card" id="messages">
      <header><h2>Messages établissement</h2></header>
      <div class="list">
        ${
          messages.length
            ? messages
                .map(
                  (message) => `
                    <div class="message">
                      <strong>${message.title}</strong>
                      <small>${new Date(message.date).toLocaleDateString("fr-FR")} · ${message.author}</small>
                      <span>${message.content}</span>
                    </div>
                  `
                )
                .join("")
            : `<p>Aucun message diffusé.</p>`
        }
      </div>
    </section>
  `;
}

function renderTeacher(user) {
  const timetable = schoolData.timetable.filter((slot) => slot.teacherId === user.id);
  const classes = schoolData.classes.filter((classe) => classe.headTeacher === user.id);
  const assignments = schoolData.assignments.filter((assignment) =>
    user.subjects?.includes(assignment.subject)
  );
  const messages = schoolData.messages.filter((message) => message.audience.includes("TEACHER"));

  const dashboard = document.querySelector("#dashboard-root");
  dashboard.innerHTML = `
    <section class="grid two" id="schedule">
      <article class="card">
        <header>
          <h2>Cours du jour</h2>
          <span class="pill">${new Date().toLocaleDateString("fr-FR", {
            weekday: "long",
          })}</span>
        </header>
        <div class="list">
          ${
            timetable.length
              ? timetable
                  .map(
                    (slot) => `
                      <div class="list-item">
                        <div>
                          <strong>${slot.subject}</strong>
                          <span>${schoolData.classes.find((c) => c.id === slot.classId)?.name ?? slot.classId}</span>
                        </div>
                        <span class="status info">${slot.start} - ${slot.end} · ${slot.room}</span>
                      </div>
                    `
                  )
                  .join("")
              : `<p>Aucun cours planifié aujourd'hui.</p>`
          }
        </div>
      </article>
      <article class="card" id="assignments">
        <header><h2>Travaux à suivre</h2></header>
        <div class="list">
          ${
            assignments.length
              ? assignments
                  .map(
                    (assignment) => `
                      <div class="list-item">
                        <div>
                          <strong>${assignment.title}</strong>
                          <span>${assignment.subject}</span>
                        </div>
                        <span class="status warning">Échéance ${new Date(assignment.dueDate).toLocaleDateString("fr-FR")}</span>
                      </div>
                    `
                  )
                  .join("")
              : `<p>Aucun devoir en cours.</p>`
          }
        </div>
      </article>
    </section>
    <section class="grid two" id="classes">
      <article class="card">
        <header><h2>Classes suivies</h2></header>
        <div class="list">
          ${
            classes.length
              ? classes
                  .map(
                    (classe) => `
                      <div class="list-item">
                        <div>
                          <strong>${classe.name}</strong>
                          <span>${classe.students.length} élève(s)</span>
                        </div>
                        <span class="status info">${classe.id}</span>
                      </div>
                    `
                  )
                  .join("")
              : `<p>Vous n'êtes référent principal d'aucune classe.</p>`
          }
        </div>
      </article>
      <article class="card" id="messages">
        <header><h2>Informations internes</h2></header>
        <div class="list">
          ${
            messages.length
              ? messages
                  .map(
                    (message) => `
                      <div class="message">
                        <strong>${message.title}</strong>
                        <small>${new Date(message.date).toLocaleDateString("fr-FR")} · ${message.author}</small>
                        <span>${message.content}</span>
                      </div>
                    `
                  )
                  .join("")
              : `<p>Aucune communication pour le moment.</p>`
          }
        </div>
      </article>
    </section>
  `;
}

function renderAdmin() {
  const totalStudents = schoolData.classes.reduce((sum, classe) => sum + classe.students.length, 0);
  const totalTeachers = demoUsers.filter((user) => user.role === "TEACHER").length;
  const totalAssignments = schoolData.assignments.length;
  const attendanceEvents = schoolData.attendance.length;
  const messages = schoolData.messages;

  const dashboard = document.querySelector("#dashboard-root");
  dashboard.innerHTML = `
    <section class="grid three" id="stats">
      <article class="card">
        <header><h2>Élèves</h2></header>
        <div class="summary">
          <span class="value">${totalStudents}</span>
          <span class="label">Répartis dans ${schoolData.classes.length} classes</span>
        </div>
      </article>
      <article class="card">
        <header><h2>Enseignants</h2></header>
        <div class="summary">
          <span class="value">${totalTeachers}</span>
          <span class="label">Professeurs actifs</span>
        </div>
      </article>
      <article class="card">
        <header><h2>Devoirs publiés</h2></header>
        <div class="summary">
          <span class="value">${totalAssignments}</span>
          <span class="label">Documents à surveiller</span>
        </div>
      </article>
    </section>
    <section class="grid two">
      <article class="card" id="attendance">
        <header><h2>Vie scolaire</h2></header>
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Élève</th>
              <th>Type</th>
              <th>Statut</th>
            </tr>
          </thead>
          <tbody>
            ${
              schoolData.attendance.length
                ? schoolData.attendance
                    .map((event) => {
                      const student = findUserById(event.studentId);
                      return `
                        <tr>
                          <td>${new Date(event.date).toLocaleDateString("fr-FR")}</td>
                          <td>${student?.firstName ?? ""} ${student?.lastName ?? ""}</td>
                          <td>${event.type}</td>
                          <td>${event.status}</td>
                        </tr>
                      `;
                    })
                    .join("")
                : `<tr><td colspan="4">Aucun événement signalé.</td></tr>`
            }
          </tbody>
        </table>
      </article>
      <article class="card" id="messages">
        <header><h2>Communications récentes</h2></header>
        <div class="list">
          ${
            messages.length
              ? messages
                  .map(
                    (message) => `
                      <div class="message">
                        <strong>${message.title}</strong>
                        <small>${new Date(message.date).toLocaleDateString("fr-FR")} · Audience ${
                          message.audience.join(", ")
                        }</small>
                        <span>${message.content}</span>
                      </div>
                    `
                  )
                  .join("")
              : `<p>Aucun message publié.</p>`
          }
        </div>
      </article>
    </section>
  `;
}

export function initDashboard(expectedRole) {
  const session = requireSession(expectedRole);
  if (!session) return;

  const user = findUserById(session.id);
  if (!user) {
    redirectToLogin();
    return;
  }

  mountNavigation(session.role);
  mountHeader(session, user);
  mountSidebarBrand(session.role);
  installLogout();

  switch (session.role) {
    case "STUDENT":
      renderStudent(user);
      break;
    case "PARENT":
      renderParent(user);
      break;
    case "TEACHER":
      renderTeacher(user);
      break;
    case "ADMIN":
      renderAdmin(user);
      break;
    default:
      redirectToLogin();
  }
}

