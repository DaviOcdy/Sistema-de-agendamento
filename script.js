// ==================== BANCO DE DADOS LOCAL (USUÁRIOS & ATENDIMENTOS) ====================
const STORAGE_USERS_KEY = 'etec_cps_users_v1';
const STORAGE_SESSION_KEY = 'etec_cps_current_user_v1';
const STORAGE_APPTS_KEY = 'etec_cps_appointments_v1';

const defaultUsers = [
  {
    name: 'Gabriel Oliveira',
    login: '24528',
    ra: '202410182',
    course: 'Turma 2º M-DS-A',
    password: '123',
    profile: 'aluno'
  },
  {
    name: 'Gabriel Oliveira',
    login: '202410182',
    ra: '202410182',
    course: 'Turma 2º M-DS-A',
    password: '123',
    profile: 'aluno'
  }
];

const defaultAppointmentsData = {
  active: [
    {
      id: 1,
      title: 'Orientação Pedagógica · Atendimento com Profa. Carmem',
      protocol: '#EAF-2024-6510',
      dateText: '12 de Abril de 2024 às 14:00',
      shortDate: 'Sexta, 24/05/2024',
      shortTime: '10:30 às 11:00',
      sector: 'Orientação Educacional e Pedagógica',
      reason: 'Acompanhamento estudantil e orientação',
      notes: 'Solicitação de acompanhamento pedagógico semestral.'
    }
  ],
  history: [
    {
      id: 101,
      title: 'Recuperação Paralela - Matemática com Prof. André Luiz',
      protocol: '#EAF-2024-7120',
      dateText: '15 de março de 2024 às 09:30',
      sector: 'Secretaria Acadêmica',
      reason: 'Histórico Escolar e Declarações',
      notes: 'Atendimento concluído presencialmente.'
    },
    {
      id: 102,
      title: 'Reunião de Pais e Mestres - 1º Semestre de 2023',
      protocol: '#EAF-2023-9914',
      dateText: '05 de dezembro de 2023 às 19:00',
      sector: 'Orientação Educacional e Pedagógica',
      reason: 'Mediação docente e convivência',
      notes: 'Participação registrada.'
    }
  ],
  canceled: []
};

function getUsers() {
  const saved = localStorage.getItem(STORAGE_USERS_KEY);
  if (!saved) {
    localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(defaultUsers));
    return defaultUsers;
  }
  return JSON.parse(saved);
}

function saveUsers(users) {
  localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(users));
}

function loadAppointmentsFromStorage() {
  const saved = localStorage.getItem(STORAGE_APPTS_KEY);
  if (!saved) {
    localStorage.setItem(STORAGE_APPTS_KEY, JSON.stringify(defaultAppointmentsData));
    return JSON.parse(JSON.stringify(defaultAppointmentsData));
  }
  return JSON.parse(saved);
}

function persistAppointments() {
  const dataToSave = {
    active: state.activeAppointments,
    history: state.historyAppointments,
    canceled: state.canceledAppointments
  };
  localStorage.setItem(STORAGE_APPTS_KEY, JSON.stringify(dataToSave));
}

// ==================== ESTADO GLOBAL DA APLICAÇÃO ====================
const initialAppts = loadAppointmentsFromStorage();

const state = {
  currentUser: defaultUsers[0],
  selectedProfile: 'aluno',
  selectedSectorKey: 'secretaria',
  selectedSectorName: 'Secretaria Acadêmica',
  selectedReason: 'Emissão de Histórico ou Declaração de Matrícula',
  selectedDay: 24,
  selectedTime: '09:00h',
  notes: '',
  activeAppointments: initialAppts.active || [],
  historyAppointments: initialAppts.history || [],
  canceledAppointments: initialAppts.canceled || []
};

const sectorReasons = {
  secretaria: [
    'Emissão de Histórico ou Declaração de Matrícula',
    'Passe Escolar / Bilhete Único',
    'Trancamento ou Transferência Escolar',
    'Retirada de Diploma ou Certificado'
  ],
  orientacao: [
    'Acompanhamento e orientação estudantil',
    'Adaptação curricular e aproveitamento',
    'Mediação docente e convivência escolar',
    'Atendimento aos pais ou responsáveis'
  ]
};

const availableTimes = [
  '08:00h', '08:20h', '08:40h',
  '09:00h', '09:20h', '09:40h',
  '10:00h', '10:20h', '10:40h',
  '11:00h', '11:20h', '11:40h',
  '12:00h', '12:20h', '12:40h',
  '13:00h', '13:20h', '13:40h'
];

const weekDayNames = [
  'Domingo', 'Segunda-Feira', 'Terça-Feira',
  'Quarta-Feira', 'Quinta-Feira', 'Sexta-Feira', 'Sábado'
];

// ==================== INICIALIZAÇÃO ====================
document.addEventListener('DOMContentLoaded', () => {
  getUsers();
  initAuthListeners();
  checkSavedSession();
  renderReasonOptions();
  renderCalendar();
  renderTimeSlots();
  renderAppointmentsLists();
  syncDashboardSummary();
});

// ==================== LOGIN E CADASTRO ====================
function switchAuthMode(mode) {
  const loginForm = document.getElementById('login-form');
  const registerForm = document.getElementById('register-form');
  const tabLogin = document.getElementById('tab-mode-login');
  const tabRegister = document.getElementById('tab-mode-register');
  const feedback = document.getElementById('auth-feedback');

  feedback.classList.add('hidden');

  if (mode === 'register') {
    loginForm.classList.add('hidden');
    registerForm.classList.remove('hidden');
    tabLogin.classList.remove('active');
    tabRegister.classList.add('active');
  } else {
    registerForm.classList.add('hidden');
    loginForm.classList.remove('hidden');
    tabRegister.classList.remove('active');
    tabLogin.classList.add('active');
  }
}

function showAuthMessage(msg, type = 'info') {
  const feedback = document.getElementById('auth-feedback');
  feedback.textContent = msg;
  feedback.className = `auth-feedback ${type}`;
  feedback.classList.remove('hidden');
}

function initAuthListeners() {
  const toggleBtns = document.querySelectorAll('.toggle-btn');
  const loginInput = document.getElementById('login-input');

  toggleBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      toggleBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.selectedProfile = btn.dataset.profile;

      if (state.selectedProfile === 'docente') {
        loginInput.placeholder = 'Ex: nome.sobrenome@etec.sp.gov.br';
      } else {
        loginInput.placeholder = 'Ex: 24528 ou 000.000.000-00';
      }
    });
  });

  const togglePwdBtn = document.getElementById('toggle-password');
  const senhaInput = document.getElementById('senha-input');
  togglePwdBtn.addEventListener('click', () => {
    senhaInput.type = senhaInput.type === 'password' ? 'text' : 'password';
  });

  const registerForm = document.getElementById('register-form');
  registerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('reg-name').value.trim();
    const login = document.getElementById('reg-login').value.trim();
    const course = document.getElementById('reg-course').value.trim();
    const password = document.getElementById('reg-password').value;

    const users = getUsers();
    const exists = users.some(u => u.login.toLowerCase() === login.toLowerCase());

    if (exists) {
      showAuthMessage('Este RA/CPF já está cadastrado. Faça login na aba "Entrar no Sistema".', 'error');
      return;
    }

    const newUser = {
      name,
      login,
      ra: login,
      course,
      password,
      profile: state.selectedProfile
    };

    users.push(newUser);
    saveUsers(users);

    registerForm.reset();
    switchAuthMode('login');
    document.getElementById('login-input').value = login;
    showAuthMessage('Cadastro realizado com sucesso! Digite sua senha para entrar.', 'success');
  });

  const loginForm = document.getElementById('login-form');
  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const loginVal = document.getElementById('login-input').value.trim();
    const pwdVal = document.getElementById('senha-input').value;
    const remember = document.getElementById('remember-me').checked;

    const users = getUsers();
    const foundUser = users.find(
      u => (u.login.toLowerCase() === loginVal.toLowerCase() || u.ra === loginVal) && u.password === pwdVal
    );

    if (!foundUser) {
      showAuthMessage('Login ou senha inválidos. Use 24528 / 123 ou cadastre-se em "Primeiro Acesso".', 'error');
      return;
    }

    loginSuccess(foundUser, remember);
  });

  const sectorCards = document.querySelectorAll('#sector-options .radio-option-card');
  sectorCards.forEach(card => {
    card.addEventListener('click', () => {
      sectorCards.forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      const radio = card.querySelector('input[type="radio"]');
      radio.checked = true;

      state.selectedSectorKey = card.dataset.sector;
      state.selectedSectorName = radio.value;
      document.getElementById('summary-selected-sector').textContent = state.selectedSectorName;
      renderReasonOptions();
    });
  });

  const fileInput = document.getElementById('booking-file');
  fileInput.addEventListener('change', () => {
    const label = document.getElementById('file-upload-label');
    if (fileInput.files.length > 0) {
      label.textContent = `Arquivo selecionado: ${fileInput.files[0].name}`;
    } else {
      label.textContent = 'Clique para selecionar um arquivo';
    }
  });
}

function loginSuccess(user, remember = false) {
  state.currentUser = user;
  if (remember) {
    localStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(user));
  }

  const initials = user.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0].toUpperCase())
    .join('');

  document.getElementById('header-user-name').textContent = user.name;
  document.getElementById('header-user-ra').textContent = `Matrícula: ${user.ra}`;
  document.getElementById('dashboard-avatar').textContent = initials || 'US';
  document.getElementById('dashboard-welcome-name').textContent = `Olá, ${user.name}`;
  document.getElementById('dashboard-welcome-meta').textContent = `Matrícula ${user.ra} • ${user.course}`;
  document.getElementById('summary-user-name').textContent = user.name;
  document.getElementById('summary-user-ra').textContent = `Matrícula ${user.ra}`;

  document.getElementById('page-login').classList.add('hidden');
  document.getElementById('app-shell').classList.remove('hidden');
  navigateTo('inicio');
}

function checkSavedSession() {
  const savedUser = localStorage.getItem(STORAGE_SESSION_KEY);
  if (savedUser) {
    loginSuccess(JSON.parse(savedUser), true);
  }
}

function logoutToLogin() {
  localStorage.removeItem(STORAGE_SESSION_KEY);
  document.getElementById('app-shell').classList.add('hidden');
  document.getElementById('page-login').classList.remove('hidden');
  document.getElementById('senha-input').value = '';
  document.getElementById('auth-feedback').classList.add('hidden');
}

// ==================== NAVEGAÇÃO ENTRE PÁGINAS ====================
function navigateTo(pageId, subTab = null) {
  const navItems = document.querySelectorAll('.nav-item');
  navItems.forEach(item => {
    item.classList.remove('active');
    if (item.dataset.nav === pageId) {
      item.classList.add('active');
    }
  });

  if (pageId === 'data-horario') {
    document.querySelector('[data-nav="novo-agendamento"]').classList.add('active');
  }

  document.querySelectorAll('.page-view').forEach(view => view.classList.remove('active'));
  const targetView = document.getElementById(`view-${pageId}`);
  if (targetView) {
    targetView.classList.add('active');
  }

  if (pageId === 'meus-atendimentos') {
    renderAppointmentsLists();
    if (subTab) {
      switchAppointmentsTab(subTab);
    }
  }

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function startBookingWithSector(sectorKey) {
  state.selectedSectorKey = sectorKey;
  const sectorCards = document.querySelectorAll('#sector-options .radio-option-card');
  sectorCards.forEach(card => {
    const isMatch = card.dataset.sector === sectorKey;
    card.classList.toggle('selected', isMatch);
    const radio = card.querySelector('input[type="radio"]');
    radio.checked = isMatch;
    if (isMatch) {
      state.selectedSectorName = radio.value;
      document.getElementById('summary-selected-sector').textContent = state.selectedSectorName;
    }
  });
  renderReasonOptions();
  navigateTo('novo-agendamento');
}

// ==================== PASSO 1: MOTIVOS DINÂMICOS ====================
function renderReasonOptions() {
  const container = document.getElementById('reason-options');
  const reasons = sectorReasons[state.selectedSectorKey] || sectorReasons.secretaria;
  state.selectedReason = reasons[0];

  container.innerHTML = reasons.map((reason, idx) => `
    <label class="radio-option-card ${idx === 0 ? 'selected' : ''}">
      <input type="radio" name="motivo" value="${reason}" ${idx === 0 ? 'checked' : ''} />
      <span class="custom-radio"></span>
      <div class="radio-option-text">
        <strong>${reason}</strong>
        <span>Selecione para consultar documentos e disponibilidade.</span>
      </div>
    </label>
  `).join('');

  container.querySelectorAll('.radio-option-card').forEach(card => {
    card.addEventListener('click', () => {
      container.querySelectorAll('.radio-option-card').forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      const radio = card.querySelector('input[type="radio"]');
      radio.checked = true;
      state.selectedReason = radio.value;
    });
  });
}

function goToDateTimeStep() {
  state.notes = document.getElementById('booking-notes').value.trim();
  updateConfirmationPreview();
  navigateTo('data-horario');
}

// ==================== PASSO 2: CALENDÁRIO SETEMBRO 2026 ====================
function renderCalendar() {
  const grid = document.getElementById('calendar-days-grid');
  const startOffset = 2;
  const totalDays = 30;
  let html = '';

  for (let i = 0; i < startOffset; i++) {
    html += `<div class="cal-day empty"></div>`;
  }

  for (let day = 1; day <= totalDays; day++) {
    const isSelected = day === state.selectedDay;
    html += `<button type="button" class="cal-day ${isSelected ? 'selected' : ''}" data-day="${day}">${day}</button>`;
  }

  grid.innerHTML = html;

  grid.querySelectorAll('.cal-day:not(.empty)').forEach(btn => {
    btn.addEventListener('click', () => {
      state.selectedDay = parseInt(btn.dataset.day, 10);
      renderCalendar();
      updateConfirmationPreview();
    });
  });
}

function renderTimeSlots() {
  const grid = document.getElementById('timeslots-grid');
  grid.innerHTML = availableTimes.map(time => `
    <button type="button" class="time-slot-btn ${time === state.selectedTime ? 'selected' : ''}" data-time="${time}">
      ${time}
    </button>
  `).join('');

  grid.querySelectorAll('.time-slot-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.selectedTime = btn.dataset.time;
      renderTimeSlots();
      updateConfirmationPreview();
    });
  });
}

function updateConfirmationPreview() {
  const dateObj = new Date(2026, 8, state.selectedDay);
  const weekDay = weekDayNames[dateObj.getDay()];
  const dayPadded = String(state.selectedDay).padStart(2, '0');

  document.getElementById('selected-date-heading').textContent = `${weekDay}, ${state.selectedDay} de Setembro`;
  document.getElementById('confirm-sector-name').textContent = state.selectedSectorName;
  document.getElementById('confirm-reason-name').textContent = state.selectedReason;
  document.getElementById('confirm-date-str').textContent = `${dayPadded}/09/2026`;
  document.getElementById('confirm-time-str').textContent = `Horário das ${state.selectedTime} · duração de 20 minutos`;
}

function confirmNewAppointment() {
  const dayPadded = String(state.selectedDay).padStart(2, '0');
  const dateObj = new Date(2026, 8, state.selectedDay);
  const weekDay = weekDayNames[dateObj.getDay()];
  const randomProto = `#EAF-2026-${Math.floor(1000 + Math.random() * 9000)}`;

  const newAppt = {
    id: Date.now(),
    title: `${state.selectedSectorName} · ${state.selectedReason}`,
    protocol: randomProto,
    dateText: `${dayPadded} de Setembro de 2026 às ${state.selectedTime.replace('h', '')}`,
    shortDate: `${weekDay}, ${dayPadded}/09/2026`,
    shortTime: `${state.selectedTime} (20 min)`,
    sector: state.selectedSectorName,
    reason: state.selectedReason,
    notes: state.notes || 'Nenhuma observação adicional informada.'
  };

  state.activeAppointments.unshift(newAppt);
  persistAppointments();
  renderAppointmentsLists();
  syncDashboardSummary();

  document.getElementById('booking-notes').value = '';
  navigateTo('meus-atendimentos', 'ativos');
  showAppointmentsToast(`Agendamento confirmado! Protocolo ${randomProto} gerado com sucesso.`);
}

// ==================== MEUS ATENDIMENTOS & COMPROVANTE DIGITAL ====================
function showAppointmentsToast(message) {
  const toast = document.getElementById('appointments-toast');
  toast.innerHTML = `
    <span>✓ ${message}</span>
    <button type="button" style="background:none;border:none;font-weight:700;cursor:pointer;color:inherit;" onclick="this.parentElement.classList.add('hidden')">&times;</button>
  `;
  toast.classList.remove('hidden');
}

function switchAppointmentsTab(tabName) {
  document.querySelectorAll('.app-tab-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === tabName);
  });

  document.getElementById('tab-content-ativos').classList.toggle('hidden', tabName !== 'ativos');
  document.getElementById('tab-content-historico').classList.toggle('hidden', tabName !== 'historico');
  document.getElementById('tab-content-cancelados').classList.toggle('hidden', tabName !== 'cancelados');
}

function renderAppointmentsLists() {
  const ativosList = document.getElementById('ativos-list');
  const historicoList = document.getElementById('historico-list');
  const canceladosList = document.getElementById('cancelados-list');

  // Atualiza contadores nas abas e cabeçalhos
  document.getElementById('count-ativos').textContent = state.activeAppointments.length;
  document.getElementById('count-historico').textContent = state.historyAppointments.length;
  document.getElementById('count-cancelados').textContent = state.canceledAppointments.length;

  document.getElementById('ativos-label').textContent = `${state.activeAppointments.length} atendimento(s)`;
  document.getElementById('historico-label').textContent = `${state.historyAppointments.length} atendimento(s)`;
  document.getElementById('cancelados-label').textContent = `${state.canceledAppointments.length} atendimento(s)`;

  // Bolinha de notificação no sino
  const notifDot = document.getElementById('header-notif-dot');
  if (notifDot) {
    notifDot.classList.toggle('hidden', state.activeAppointments.length === 0);
  }

  // 1. Renderiza Ativos
  if (state.activeAppointments.length === 0) {
    ativosList.innerHTML = `
      <div class="empty-state-box">
        <p class="empty-state-text">Você não possui atendimentos agendados no momento.</p>
        <button type="button" class="btn-primary-red" onclick="navigateTo('novo-agendamento')">Agendar atendimento agora</button>
      </div>
    `;
  } else {
    ativosList.innerHTML = state.activeAppointments.map(item => `
      <div class="appointment-blue-row">
        <div class="app-row-left">
          <span class="circle-check-blue">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
          </span>
          <div>
            <strong>${item.title}</strong>
            <span>Protocolo ${item.protocol} · ${item.dateText}</span>
          </div>
        </div>
        <div class="app-row-actions">
          <button type="button" class="btn-view-summary" onclick="openReceiptById('active', ${item.id})">
            Visualizar resumo
          </button>
          <button type="button" class="btn-cancel-appt" onclick="cancelAppointmentById(${item.id})">
            Cancelar
          </button>
        </div>
      </div>
    `).join('');
  }

  // 2. Renderiza Histórico
  if (state.historyAppointments.length === 0) {
    historicoList.innerHTML = `
      <div class="empty-state-box">
        <p class="empty-state-text">Nenhum atendimento concluído encontrado no histórico.</p>
      </div>
    `;
  } else {
    historicoList.innerHTML = state.historyAppointments.map(item => `
      <div class="appointment-blue-row">
        <div class="app-row-left">
          <span class="circle-check-blue">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
          </span>
          <div>
            <strong>${item.title}</strong>
            <span>Protocolo: ${item.protocol} · ${item.dateText}</span>
          </div>
        </div>
        <div class="app-row-actions">
          <button type="button" class="btn-download-receipt" onclick="openReceiptById('history', ${item.id})">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
              <polyline points="14 2 14 8 20 8"></polyline>
            </svg>
            Baixar Comprovante
          </button>
        </div>
      </div>
    `).join('');
  }

  // 3. Renderiza Cancelados
  if (state.canceledAppointments.length === 0) {
    canceladosList.innerHTML = `
      <div class="empty-state-box">
        <p class="empty-state-text">Nenhum atendimento cancelado registrado no sistema.</p>
      </div>
    `;
  } else {
    canceladosList.innerHTML = state.canceledAppointments.map(item => `
      <div class="appointment-blue-row appointment-canceled-row">
        <div class="app-row-left">
          <span class="circle-check-blue circle-cancel-red">✕</span>
          <div>
            <strong>${item.title}</strong>
            <span>Protocolo ${item.protocol} · Cancelado em ${item.canceledAt || 'hoje'}</span>
          </div>
        </div>
        <div class="app-row-actions">
          <button type="button" class="btn-view-summary" onclick="openReceiptById('canceled', ${item.id})">
            Ver detalhes
          </button>
          <button type="button" class="btn-primary-red" style="padding: 7px 14px; font-size: 12px;" onclick="navigateTo('novo-agendamento')">
            Reagendar
          </button>
        </div>
      </div>
    `).join('');
  }
}

function cancelAppointmentById(id) {
  const idx = state.activeAppointments.findIndex(a => a.id === id);
  if (idx === -1) return;

  const appt = state.activeAppointments[idx];
  const confirmed = confirm(`Deseja realmente cancelar o atendimento "${appt.title}" (${appt.protocol})?`);
  if (!confirmed) return;

  state.activeAppointments.splice(idx, 1);
  const now = new Date();
  appt.canceledAt = now.toLocaleDateString('pt-BR');
  state.canceledAppointments.unshift(appt);

  persistAppointments();
  renderAppointmentsLists();
  syncDashboardSummary();
  showAppointmentsToast(`Atendimento ${appt.protocol} cancelado com sucesso.`);
}

function syncDashboardSummary() {
  // Atualiza card "Agendamento mais próximo" na tela Início
  const nextCard = document.getElementById('dashboard-next-card');
  if (state.activeAppointments.length > 0) {
    const next = state.activeAppointments[0];
    nextCard.classList.remove('hidden');
    document.getElementById('dashboard-next-title').textContent = next.title;
    document.getElementById('dashboard-next-date-text').textContent = next.shortDate || next.dateText;
    document.getElementById('dashboard-next-time-text').textContent = next.shortTime || 'Horário agendado';
  } else {
    document.getElementById('dashboard-next-title').textContent = 'Nenhum agendamento ativo no momento';
    document.getElementById('dashboard-next-date-text').textContent = 'Sem data agendada';
    document.getElementById('dashboard-next-time-text').textContent = '--:--';
  }

  // Atualiza "Histórico recente" na tela Início
  const dashHistList = document.getElementById('dashboard-history-list');
  if (dashHistList) {
    const recentItems = state.historyAppointments.slice(0, 2);
    dashHistList.innerHTML = recentItems.map(item => `
      <div class="history-row">
        <div class="history-row-left">
          <span class="check-circle-green">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#2F855A" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
          </span>
          <div>
            <strong>${item.title}</strong>
            <span>Protocolo ${item.protocol} · ${item.dateText}</span>
          </div>
        </div>
        <span class="badge-green-pill">Concluído</span>
      </div>
    `).join('');
  }
}

function openNextAppointmentReceipt() {
  if (state.activeAppointments.length > 0) {
    openReceiptById('active', state.activeAppointments[0].id);
  } else {
    alert('Nenhum agendamento ativo para imprimir.');
  }
}

// ==================== COMPROVANTE DIGITAL (MODAL + DOWNLOAD) ====================
function openReceiptById(category, id) {
  let list = state.activeAppointments;
  let statusBadge = '<span class="badge-green">Confirmado / Ativo</span>';

  if (category === 'history') {
    list = state.historyAppointments;
    statusBadge = '<span class="badge-green-pill">Concluído</span>';
  } else if (category === 'canceled') {
    list = state.canceledAppointments;
    statusBadge = '<span style="background:#FEE2E2;color:#991B1B;padding:3px 10px;border-radius:999px;font-size:11px;font-weight:700;">Cancelado</span>';
  }

  const appt = list.find(item => item.id === id);
  if (!appt) return;

  const body = document.getElementById('modal-body-content');
  body.innerHTML = `
    <div class="receipt-protocol-banner">
      <div>
        <span style="display:block;font-size:10.5px;color:#5A6776;font-weight:700;">PROTOCOLO DIGITAL</span>
        <strong>${appt.protocol}</strong>
      </div>
      ${statusBadge}
    </div>

    <div class="receipt-grid">
      <div class="receipt-field">
        <span>Solicitante</span>
        <strong>${state.currentUser.name}</strong>
      </div>
      <div class="receipt-field">
        <span>Matrícula (RA)</span>
        <strong>${state.currentUser.ra}</strong>
      </div>
      <div class="receipt-field">
        <span>Setor Responsável</span>
        <strong>${appt.sector || 'Atendimento Acadêmico'}</strong>
      </div>
      <div class="receipt-field">
        <span>Data e Horário</span>
        <strong>${appt.dateText}</strong>
      </div>
    </div>

    <div class="receipt-field" style="margin-bottom: 12px;">
      <span>Serviço / Motivo</span>
      <strong>${appt.title}</strong>
    </div>

    <div class="receipt-field" style="margin-bottom: 16px;">
      <span>Local de Atendimento</span>
      <strong>ETEC Antonio Furlan · Rua João Batista Soares, 440 - Jardim Belval, Barueri/SP</strong>
    </div>

    <div class="receipt-qr-box">
      <svg width="54" height="54" viewBox="0 0 24 24" fill="none" stroke="#004C6D" stroke-width="1.6">
        <rect x="3" y="3" width="7" height="7"></rect>
        <rect x="14" y="3" width="7" height="7"></rect>
        <rect x="3" y="14" width="7" height="7"></rect>
        <path d="M14 14h3v3h-3zM18 18h3v3h-3zM14 19h2v2h-2zM19 14h2v2h-2z"></path>
      </svg>
      <div>
        <strong style="color:#1A202C;display:block;">Autenticação Digital CPS</strong>
        Apresente este comprovante na portaria com 10 minutos de antecedência portando documento oficial com foto.
      </div>
    </div>
  `;

  const footer = document.getElementById('modal-footer-actions');
  footer.innerHTML = `
    <button type="button" class="btn-outline-sm" onclick="downloadReceiptFile('${appt.protocol}', '${appt.title.replace(/'/g, '')}', '${appt.dateText}')">
      Baixar Comprovante (.txt)
    </button>
    <button type="button" class="btn-outline-sm" onclick="window.print()">
      Imprimir / PDF
    </button>
    <button type="button" class="btn-primary-red" onclick="closeModal()">Fechar</button>
  `;

  document.getElementById('receipt-modal').classList.remove('hidden');
}

function downloadReceiptFile(protocol, title, dateText) {
  const content = [
    '====================================================',
    'CENTRO PAULA SOUZA - ETEC ANTONIO FURLAN (BARUERI)',
    'COMPROVANTE DIGITAL DE AGENDAMENTO PRESENCIAL',
    '====================================================',
    `Protocolo: ${protocol}`,
    `Solicitante: ${state.currentUser.name}`,
    `Matrícula (RA): ${state.currentUser.ra}`,
    `Atendimento: ${title}`,
    `Data e Horário: ${dateText}`,
    'Local: Rua João Batista Soares, 440 - Jardim Belval, Barueri - SP',
    'Observação: Apresentar-se na portaria com 10 minutos de antecedência.',
    '===================================================='
  ].join('\n');

  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `Comprovante_${protocol.replace('#', '')}.txt`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function closeModal() {
  document.getElementById('receipt-modal').classList.add('hidden');
}

// ==================== ACORDEÕES (INFORMAÇÕES & FAQ) ====================
function toggleAccordion(btn) {
  const item = btn.closest('.accordion-item');
  const isOpen = item.classList.contains('open');
  const chevron = btn.querySelector('.chevron');

  item.classList.toggle('open', !isOpen);
  if (!isOpen) {
    chevron.innerHTML = '<polyline points="18 15 12 9 6 15"></polyline>';
  } else {
    chevron.innerHTML = '<polyline points="6 9 12 15 18 9"></polyline>';
  }
}