// Base de dados com o usuário inicial e a senha anotada na imagem
const defaultDatabase = {
  "12345": {
    nome: "Lucas Andrade",
    serie: "9º Ano - Ensino Fundamental II",
    senha: "NOVAERA2026@",
    foto: "https://via.placeholder.com/150"
  }
};

let mockDatabase = JSON.parse(localStorage.getItem('tkag_users')) || defaultDatabase;

function saveDatabase() {
  localStorage.setItem('tkag_users', JSON.stringify(mockDatabase));
}

let activeRM = null;

// Referências das Telas
const loginCard = document.getElementById('login-card');
const studentPortal = document.getElementById('student-portal');
const reportPage = document.getElementById('report-page');
const authTitle = document.getElementById('auth-title');

const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');

const btnShowRegister = document.getElementById('btn-show-register');
const btnShowLogin = document.getElementById('btn-show-login');
const rememberMeCheckbox = document.getElementById('remember-me');

// Alternar entre Telas
btnShowRegister.addEventListener('click', () => {
  loginForm.style.display = 'none';
  registerForm.style.display = 'block';
  authTitle.textContent = 'Novo Cadastro';
});

btnShowLogin.addEventListener('click', () => {
  registerForm.style.display = 'none';
  loginForm.style.display = 'block';
  authTitle.textContent = 'Acesso do Aluno';
});

// Cadastro do Aluno
registerForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const name = document.getElementById('reg-name').value.trim();
  const grade = document.getElementById('reg-grade').value.trim();
  const rm = document.getElementById('reg-rm').value.trim();
  const password = document.getElementById('reg-password').value;

  if (mockDatabase[rm]) {
    alert('Erro: Este RM já está cadastrado no sistema.');
    return;
  }

  mockDatabase[rm] = {
    nome: name,
    serie: grade,
    senha: password,
    foto: "https://via.placeholder.com/150"
  };

  saveDatabase();

  alert('Cadastro realizado com sucesso! Faça seu login para continuar.');
  registerForm.reset();
  btnShowLogin.click();
});

// Processo de Login e Salvar Credenciais
loginForm.addEventListener('submit', (e) => {
  e.preventDefault();
  
  const rmInput = document.getElementById('rm').value.trim();
  const passInput = document.getElementById('password').value;

  const student = mockDatabase[rmInput];

  if (student && student.senha === passInput) {
    activeRM = rmInput;

    if (rememberMeCheckbox.checked) {
      localStorage.setItem('tkag_saved_rm', rmInput);
      localStorage.setItem('tkag_saved_pass', passInput);
      localStorage.setItem('tkag_remember', 'true');
    } else {
      localStorage.removeItem('tkag_saved_rm');
      localStorage.removeItem('tkag_saved_pass');
      localStorage.removeItem('tkag_remember');
    }

    showStudentProfile(student, rmInput);
  } else {
    alert('RM ou Senha incorretos!');
  }
});

function showStudentProfile(student, rm) {
  loginCard.style.display = 'none';
  studentPortal.style.display = 'block';

  document.getElementById('student-name').textContent = student.nome;
  document.getElementById('student-rm').textContent = rm;
  document.getElementById('student-grade').textContent = student.serie;

  document.getElementById('report-student-name').textContent = student.nome;
  document.getElementById('report-student-rm').textContent = rm;
  document.getElementById('report-student-grade').textContent = student.serie;

  if (student.foto) {
    document.getElementById('avatar').src = student.foto;
  }

  applyGradeColors();
}

// Botão de Sair
document.getElementById('btn-logout').addEventListener('click', () => {
  localStorage.removeItem('tkag_remember');
  studentPortal.style.display = 'none';
  loginCard.style.display = 'block';
});

// Auto-Login / Preenchimento de Senha ao abrir a página
window.addEventListener('DOMContentLoaded', () => {
  const savedRM = localStorage.getItem('tkag_saved_rm');
  const savedPass = localStorage.getItem('tkag_saved_pass');
  const remember = localStorage.getItem('tkag_remember');

  if (savedRM && mockDatabase[savedRM]) {
    document.getElementById('rm').value = savedRM;
    if (savedPass) {
      document.getElementById('password').value = savedPass;
    }
    rememberMeCheckbox.checked = true;

    if (remember === 'true') {
      showStudentProfile(mockDatabase[savedRM], savedRM);
    }
  }
});

// Lógica de Cores do Boletim
function applyGradeColors() {
  const rows = document.querySelectorAll('#report-table tbody tr');

  rows.forEach(row => {
    const cells = row.querySelectorAll('td');
    
    for (let i = 1; i <= 5; i++) {
      const cell = cells[i];
      const val = parseFloat(cell.textContent.trim());

      cell.classList.remove('grade-red', 'grade-yellow', 'grade-green');

      if (!isNaN(val)) {
        if (val <= 4.9) {
          cell.classList.add('grade-red');
        } else if (val >= 5.0 && val <= 6.9) {
          cell.classList.add('grade-yellow');
        } else if (val >= 7.0) {
          cell.classList.add('grade-green');
        }
      }
    }

    const mediaVal = parseFloat(cells[5].textContent.trim());
    const statusCell = cells[6];

    statusCell.classList.remove('grade-red', 'grade-yellow', 'grade-green');

    if (mediaVal <= 4.9) {
      statusCell.textContent = 'Reprovado';
      statusCell.classList.add('grade-red');
    } else if (mediaVal >= 5.0 && mediaVal <= 6.9) {
      statusCell.textContent = 'Recuperação';
      statusCell.classList.add('grade-yellow');
    } else {
      statusCell.textContent = 'Aprovado';
      statusCell.classList.add('grade-green');
    }
  });
}

// Navegação para Tela do Boletim
const btnToggleReport = document.getElementById('btn-toggle-report');
const btnBackProfile = document.getElementById('btn-back-profile');

btnToggleReport.addEventListener('click', () => {
  studentPortal.style.display = 'none';
  reportPage.style.display = 'block';
});

btnBackProfile.addEventListener('click', () => {
  reportPage.style.display = 'none';
  studentPortal.style.display = 'block';
});

// Upload de Foto e Salvamento da Imagem
const fileInput = document.getElementById('file-input');
const btnUpload = document.getElementById('btn-upload');
const avatar = document.getElementById('avatar');

const btnWebcam = document.getElementById('btn-webcam');
const video = document.getElementById('video');
const btnCapture = document.getElementById('btn-capture');
const canvas = document.getElementById('canvas');

btnUpload.addEventListener('click', () => fileInput.click());

fileInput.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = (event) => {
      const imgData = event.target.result;
      avatar.src = imgData;
      if (activeRM && mockDatabase[activeRM]) {
        mockDatabase[activeRM].foto = imgData;
        saveDatabase();
      }
    };
    reader.readAsDataURL(file);
  }
});

btnWebcam.addEventListener('click', async () => {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true });
    video.srcObject = stream;
    video.style.display = 'block';
    btnCapture.style.display = 'block';
  } catch (err) {
    alert('Não foi possível acessar a câmera.');
  }
});

btnCapture.addEventListener('click', () => {
  const context = canvas.getContext('2d');
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  context.drawImage(video, 0, 0, canvas.width, canvas.height);
  
  const imgData = canvas.toDataURL('image/png');
  avatar.src = imgData;

  if (activeRM && mockDatabase[activeRM]) {
    mockDatabase[activeRM].foto = imgData;
    saveDatabase();
  }

  const stream = video.srcObject;
  if (stream) {
    stream.getTracks().forEach(track => track.stop());
  }

  video.style.display = 'none';
  btnCapture.style.display = 'none';
});