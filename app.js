document.addEventListener("DOMContentLoaded", () => {
  /* =========================================================
     ESTADO INICIAL DE LA APLICACIÓN
  ========================================================= */
  const state = {
    student: {
      section: "ISI-402",
      transport: "Transporte público",
      co2: 4.2
    },
    teacherMessages: [
      {
        id: 1,
        author: "Prof. Carlos Mendoza",
        time: "Hoy, 09:15",
        text: "Recuerden registrar su medio de transporte antes del viernes para el ranking verde de la sección.",
        likes: 12,
        reacted: false
      },
      {
        id: 2,
        author: "Prof. Ana Lucía Torres",
        time: "Ayer, 17:40",
        text: "¡Gran avance! Esta semana redujimos 18% las emisiones de traslado respecto al mes pasado.",
        likes: 19,
        reacted: false
      }
    ],
    expenses: [
      { category: "Energía eléctrica", amount: 420.0, co2: 68.5 },
      { category: "Papelería e impresiones", amount: 115.0, co2: 14.2 },
      { category: "Agua y limpieza", amount: 90.0, co2: 6.4 }
    ],
    areas: {
      "Área de Seguridad": {
        progress: 78,
        badge: "En meta",
        tip: "Las rondas a pie y en bicicleta eléctrica han reducido un 24% el consumo de combustible este mes.",
        actions: [
          "✔ Patrullaje interno en bicicleta en horario diurno",
          "✔ Apagado programado de reflectores en zonas sin uso",
          "✔ Registro digital de incidencias (cero papel)"
        ]
      },
      "Mantenimiento y Jardinería": {
        progress: 86,
        badge: "Destacado",
        tip: "El riego por goteo al anochecer ahorra hasta 30% de agua mensual en áreas verdes.",
        actions: [
          "✔ Compostaje de residuos vegetales del campus",
          "✔ Cambio a luminarias LED en pabellones A y B",
          "✔ Revisión preventiva de fugas de agua"
        ]
      },
      "Administración y Finanzas": {
        progress: 64,
        badge: "En progreso",
        tip: "Activar impresión a doble cara por defecto puede reducir el gasto de papelería en un 35%.",
        actions: [
          "✔ Boletas y trámites internos 100% digitales",
          "✔ Modo ahorro de energía en equipos de oficina",
          "⏳ Pendiente: reciclar tóneres usados del trimestre"
        ]
      },
      "Biblioteca Central": {
        progress: 91,
        badge: "Líder Eco",
        tip: "Aprovechar la iluminación natural en salas de lectura mantiene el consumo eléctrico al mínimo.",
        actions: [
          "✔ Iluminación natural prioritaria hasta las 17:00",
          "✔ Estaciones de reciclaje señalizadas por piso",
          "✔ Préstamo digital de bibliografía básica"
        ]
      }
    },
    courses: {
      "HCI-402": {
        name: "Interacción Humano-Computador (Sección ISI-402)",
        achievement: "84% Eco",
        students: [
          { name: "Lucía Paredes", transport: "Bicicleta", co2: 0.4, status: "Bajo" },
          { name: "Diego Quispe", transport: "Bus / Metro", co2: 4.2, status: "Bajo" },
          { name: "Valeria Rojas", transport: "Caminando", co2: 0.0, status: "Óptimo" },
          { name: "Mateo Silva", transport: "Auto compartido", co2: 8.5, status: "Medio" }
        ]
      },
      "ADS-301": {
        name: "Análisis y Diseño de Sistemas (Sección ISI-301)",
        achievement: "76% Eco",
        students: [
          { name: "Camila Vargas", transport: "Bus / Metro", co2: 4.2, status: "Bajo" },
          { name: "Renzo Castillo", transport: "Bicicleta", co2: 0.4, status: "Bajo" },
          { name: "Sofía Medina", transport: "Auto propio", co2: 15.0, status: "Alto" },
          { name: "Jorge Huamán", transport: "Bus / Metro", co2: 4.2, status: "Bajo" }
        ]
      },
      "SUST-105": {
        name: "Desarrollo Sostenible Universitario (Sección GEN-105)",
        achievement: "92% Eco",
        students: [
          { name: "Andrea Flores", transport: "Caminando", co2: 0.0, status: "Óptimo" },
          { name: "Bruno Chávez", transport: "Bicicleta", co2: 0.4, status: "Bajo" },
          { name: "Paula Navarro", transport: "Bicicleta", co2: 0.4, status: "Bajo" },
          { name: "Gabriel León", transport: "Bus / Metro", co2: 4.2, status: "Bajo" }
        ]
      }
    }
  };

  /* =========================================================
     UTILIDAD: TOAST DE RETROALIMENTACIÓN VISIBLE
  ========================================================= */
  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  function showToast(message) {
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 3400);
  }

  /* =========================================================
     NAVEGACIÓN ENTRE LAS 3 INTERFACES (TABS ACCESIBLES)
  ========================================================= */
  const navTabs = document.querySelectorAll(".nav-tab");
  const viewPanels = document.querySelectorAll(".view-panel");

  navTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const targetId = tab.dataset.target;

      navTabs.forEach((t) => {
        const isActive = t === tab;
        t.classList.toggle("active", isActive);
        t.setAttribute("aria-selected", String(isActive));
      });

      viewPanels.forEach((panel) => {
        const isTarget = panel.id === targetId;
        panel.hidden = !isTarget;
        panel.classList.toggle("active", isTarget);
      });
    });
  });

  /* =========================================================
     PANTALLA 1: ESTUDIANTES
  ========================================================= */
  const studentCo2El = document.getElementById("student-co2");
  const studentStatusEl = document.getElementById("student-status");
  const studentProgressBar = document.getElementById("student-progress-bar");
  const studentProgressFill = document.getElementById("student-progress-fill");
  const studentAiTipEl = document.getElementById("student-ai-tip");
  const studentForm = document.getElementById("student-form");
  const studentSectionInput = document.getElementById("student-section");
  const sectionFeedback = document.getElementById("section-feedback");
  const chatSectionLabel = document.getElementById("chat-section-label");
  const transportBtns = document.querySelectorAll(".transport-btn");
  const chatFeed = document.getElementById("teacher-chat-feed");

  function updateStudentCarbonUI() {
    const co2 = state.student.co2;
    studentCo2El.textContent = co2.toFixed(1);

    const pct = Math.min((co2 / 20) * 100, 100);
    studentProgressFill.style.width = `${Math.max(pct, 6)}%`;
    studentProgressBar.setAttribute("aria-valuenow", co2.toFixed(1));

    studentStatusEl.className = "status-pill";
    if (co2 <= 4.5) {
      studentStatusEl.classList.add("status-good");
      studentStatusEl.textContent = "Nivel Bajo";
      studentProgressFill.style.backgroundColor = "#1e8e5a";
      studentAiTipEl.textContent = `¡Excelente! Con ${state.student.transport.toLowerCase()} mantienes tu huella muy baja y sumas puntos para la sección ${state.student.section}.`;
    } else if (co2 <= 10) {
      studentStatusEl.classList.add("status-mid");
      studentStatusEl.textContent = "Nivel Moderado";
      studentProgressFill.style.backgroundColor = "#f59e0b";
      studentAiTipEl.textContent = `Con ${state.student.transport.toLowerCase()} tienes un impacto medio. Alternar 2 días con transporte público reduciría 3.4 kg de CO₂.`;
    } else {
      studentStatusEl.classList.add("status-high");
      studentStatusEl.textContent = "Nivel Alto";
      studentProgressFill.style.backgroundColor = "#c53030";
      studentAiTipEl.textContent = `El uso de auto propio eleva tu huella a ${co2.toFixed(1)} kg CO₂. Prueba compartir auto con compañeros de ${state.student.section}.`;
    }
  }

  transportBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      transportBtns.forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-pressed", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-pressed", "true");

      state.student.transport = btn.dataset.transport;
      state.student.co2 = parseFloat(btn.dataset.co2);
      updateStudentCarbonUI();
      showToast(`Transporte actualizado a: ${state.student.transport}`);
    });
  });

  studentForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const val = studentSectionInput.value.trim().toUpperCase();
    if (!val || val.length < 2) {
      sectionFeedback.textContent = "Por favor, ingresa un código de sección válido (ej. ISI-402).";
      sectionFeedback.classList.add("error");
      return;
    }
    state.student.section = val;
    studentSectionInput.value = val;
    chatSectionLabel.textContent = val;
    sectionFeedback.textContent = `Sección ${val} guardada correctamente.`;
    sectionFeedback.classList.remove("error");
    updateStudentCarbonUI();
    showToast(`Sección actualizada a ${val}`);
  });

  function renderTeacherChat() {
    chatFeed.innerHTML = "";
    state.teacherMessages.forEach((msg) => {
      const bubble = document.createElement("div");
      bubble.className = "chat-bubble";
      bubble.innerHTML = `
        <div class="chat-meta">
          <strong>${msg.author}</strong>
          <span>${msg.time}</span>
        </div>
        <p>${msg.text}</p>
        <button type="button" class="chat-react-btn ${msg.reacted ? "reacted" : ""}" data-msg-id="${msg.id}">
          ${msg.reacted ? "✔ Entendido" : "👍 Confirmar"} (${msg.likes})
        </button>
      `;
      chatFeed.appendChild(bubble);
    });

    chatFeed.querySelectorAll(".chat-react-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = Number(btn.dataset.msgId);
        const item = state.teacherMessages.find((m) => m.id === id);
        if (!item) return;
        item.reacted = !item.reacted;
        item.likes += item.reacted ? 1 : -1;
        renderTeacherChat();
      });
    });
  }

  /* =========================================================
     PANTALLA 2: TRABAJADORES (GASTOS MENSUALES Y ÁREA)
  ========================================================= */
  const expenseForm = document.getElementById("expense-form");
  const expenseCategoryEl = document.getElementById("expense-category");
  const expenseAmountEl = document.getElementById("expense-amount");
  const expenseFeedback = document.getElementById("expense-feedback");
  const expenseTableBody = document.getElementById("expense-table-body");
  const expenseTotalMoney = document.getElementById("expense-total-money");
  const expenseTotalCo2 = document.getElementById("expense-total-co2");

  const workerAreaSelect = document.getElementById("worker-area-select");
  const areaProgressPct = document.getElementById("area-progress-pct");
  const areaBadge = document.getElementById("area-badge");
  const areaProgressBar = document.getElementById("area-progress-bar");
  const areaProgressFill = document.getElementById("area-progress-fill");
  const areaActionsList = document.getElementById("area-actions-list");
  const areaAiTip = document.getElementById("area-ai-tip");

  const co2Factors = {
    "Energía eléctrica": 0.16,
    "Papelería e impresiones": 0.12,
    "Agua y limpieza": 0.07,
    "Movilidad / Combustible": 0.25
  };

  function renderExpenses() {
    expenseTableBody.innerHTML = "";
    let totalMoney = 0;
    let totalCo2 = 0;

    state.expenses.forEach((exp) => {
      totalMoney += exp.amount;
      totalCo2 += exp.co2;
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${exp.category}</td>
        <td>S/ ${exp.amount.toFixed(2)}</td>
        <td>${exp.co2.toFixed(1)} kg</td>
      `;
      expenseTableBody.appendChild(tr);
    });

    expenseTotalMoney.textContent = `S/ ${totalMoney.toFixed(2)}`;
    expenseTotalCo2.textContent = `${totalCo2.toFixed(1)} kg`;
  }

  expenseForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const category = expenseCategoryEl.value;
    const amount = parseFloat(expenseAmountEl.value);

    if (isNaN(amount) || amount <= 0) {
      expenseFeedback.textContent = "Ingresa un monto mayor a 0 para registrar el gasto.";
      expenseFeedback.classList.add("error");
      return;
    }

    const factor = co2Factors[category] || 0.1;
    const co2 = +(amount * factor).toFixed(1);

    state.expenses.push({ category, amount, co2 });
    expenseAmountEl.value = "";
    expenseFeedback.textContent = `Gasto en ${category} agregado (+${co2} kg CO₂ estimado).`;
    expenseFeedback.classList.remove("error");
    renderExpenses();
    showToast("Gasto mensual registrado correctamente.");
  });

  function renderWorkerArea() {
    const selected = workerAreaSelect.value;
    const data = state.areas[selected];
    if (!data) return;

    areaProgressPct.textContent = `${data.progress}%`;
    areaBadge.textContent = data.badge;
    areaProgressFill.style.width = `${data.progress}%`;
    areaProgressBar.setAttribute("aria-valuenow", String(data.progress));
    areaAiTip.textContent = data.tip;

    areaActionsList.innerHTML = "";
    data.actions.forEach((act) => {
      const li = document.createElement("li");
      li.textContent = act;
      areaActionsList.appendChild(li);
    });
  }

  workerAreaSelect.addEventListener("change", () => {
    renderWorkerArea();
    showToast(`Mostrando avance de: ${workerAreaSelect.value}`);
  });

  /* =========================================================
     PANTALLA 3: PROFESORES (AVANCE POR CURSO Y PUBLICACIONES)
  ========================================================= */
  const teacherCourseSelect = document.getElementById("teacher-course-select");
  const courseAvgCo2 = document.getElementById("course-avg-co2");
  const courseActiveStudents = document.getElementById("course-active-students");
  const courseAchievement = document.getElementById("course-achievement");
  const courseStudentsBody = document.getElementById("course-students-body");

  const teacherPostForm = document.getElementById("teacher-post-form");
  const teacherNameInput = document.getElementById("teacher-name");
  const teacherMessageInput = document.getElementById("teacher-message");
  const teacherPostFeedback = document.getElementById("teacher-post-feedback");

  function renderCourseStudents() {
    const courseKey = teacherCourseSelect.value;
    const course = state.courses[courseKey];
    if (!course) return;

    const totalCo2 = course.students.reduce((sum, st) => sum + st.co2, 0);
    const avg = totalCo2 / course.students.length;

    courseAvgCo2.textContent = `${avg.toFixed(1)} kg CO₂`;
    courseActiveStudents.textContent = `${course.students.length} / ${course.students.length}`;
    courseAchievement.textContent = course.achievement;

    courseStudentsBody.innerHTML = "";
    course.students.forEach((st) => {
      const pillClass =
        st.status === "Alto"
          ? "status-high"
          : st.status === "Medio"
          ? "status-mid"
          : "status-good";

      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${st.name}</td>
        <td>${st.transport}</td>
        <td>${st.co2.toFixed(1)} kg</td>
        <td><span class="status-pill ${pillClass}">${st.status}</span></td>
      `;
      courseStudentsBody.appendChild(tr);
    });
  }

  teacherCourseSelect.addEventListener("change", () => {
    renderCourseStudents();
    showToast("Curso actualizado en el panel docente.");
  });

  teacherPostForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const author = teacherNameInput.value.trim();
    const text = teacherMessageInput.value.trim();

    if (!author || text.length < 5) {
      teacherPostFeedback.textContent = "Escribe tu nombre y un mensaje de al menos 5 caracteres.";
      teacherPostFeedback.classList.add("error");
      return;
    }

    const now = new Date();
    const timeStr = `Hoy, ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

    state.teacherMessages.unshift({
      id: Date.now(),
      author,
      time: timeStr,
      text,
      likes: 0,
      reacted: false
    });

    teacherMessageInput.value = "";
    teacherPostFeedback.textContent = "Mensaje publicado en 'El profesor dijo:' (visible en la pestaña Estudiantes).";
    teacherPostFeedback.classList.remove("error");
    renderTeacherChat();
    showToast("Aviso publicado para los estudiantes.");
  });

  /* =========================================================
     MODAL DE COMPARTIR CON BOTÓN ESTRELLA (CONTROL HUMANO)
  ========================================================= */
  const shareModal = document.getElementById("share-modal");
  const sharePreviewText = document.getElementById("share-preview-text");
  const shareRecipientsList = document.getElementById("share-recipients-list");
  const shareForm = document.getElementById("share-form");
  const shareNoteInput = document.getElementById("share-note");
  const shareFeedback = document.getElementById("share-feedback");
  const closeShareModalBtn = document.getElementById("close-share-modal");
  const cancelShareBtn = document.getElementById("cancel-share-btn");

  const shareConfigs = {
    estudiante: () => ({
      preview: `Avance de estudiante (Sección ${state.student.section}): ${state.student.co2.toFixed(1)} kg CO₂e usando ${state.student.transport}.`,
      recipients: [
        `Compañeros de mi sección (${state.student.section})`,
        "Profesor del curso",
        "Grupo de estudio EcoHuella"
      ]
    }),
    trabajador: () => ({
      preview: `Avance de ${workerAreaSelect.value}: ${state.areas[workerAreaSelect.value].progress}% de meta ecológica mensual alcanzada.`,
      recipients: [
        "Equipo de mi área",
        "Otras áreas administrativas y operativas",
        "Dirección de Sostenibilidad Universitaria"
      ]
    }),
    profesor: () => {
      const course = state.courses[teacherCourseSelect.value];
      return {
        preview: `Logro a nivel sección — ${course.name}: ${course.achievement} con huella promedio de ${courseAvgCo2.textContent}.`,
        recipients: [
          "Todos los estudiantes de la sección",
          "Coordinación de Facultad",
          "Muro EcoHuella de la UNIVERSIDAD"
        ]
      };
    }
  };

  function openShareModal(context) {
    const config = shareConfigs[context]();
    sharePreviewText.textContent = config.preview;
    shareFeedback.textContent = "";
    shareNoteInput.value = "";

    shareRecipientsList.innerHTML = "";
    config.recipients.forEach((rec, idx) => {
      const label = document.createElement("label");
      label.className = "recipient-option";
      label.innerHTML = `
        <input type="checkbox" name="recipient" value="${rec}" ${idx === 0 ? "checked" : ""}>
        <span>${rec}</span>
      `;
      shareRecipientsList.appendChild(label);
    });

    shareModal.hidden = false;
    closeShareModalBtn.focus();
  }

  function closeShareModal() {
    shareModal.hidden = true;
  }

  document.querySelectorAll(".btn-star-share").forEach((btn) => {
    btn.addEventListener("click", () => {
      openShareModal(btn.dataset.shareContext);
    });
  });

  closeShareModalBtn.addEventListener("click", closeShareModal);
  cancelShareBtn.addEventListener("click", closeShareModal);

  shareModal.addEventListener("click", (e) => {
    if (e.target === shareModal) closeShareModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !shareModal.hidden) {
      closeShareModal();
    }
  });

  shareForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const checked = Array.from(shareForm.querySelectorAll('input[name="recipient"]:checked')).map((el) => el.value);

    if (checked.length === 0) {
      shareFeedback.textContent = "Selecciona al menos un destinatario para compartir tu avance.";
      shareFeedback.classList.add("error");
      return;
    }

    closeShareModal();
    showToast(`★ Avance compartido con: ${checked.join(", ")}.`);
  });

  /* =========================================================
     INICIALIZACIÓN
  ========================================================= */
  updateStudentCarbonUI();
  renderTeacherChat();
  renderExpenses();
  renderWorkerArea();
  renderCourseStudents();
});