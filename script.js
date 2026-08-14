// Configuração das credenciais do Firebase Firestore
const firebaseConfig = { // Chaves de conexão
  apiKey: "AIzaSyCh7z7N-KwM9dsBs74P7Ahgkqc1662Kf4g", // Chave da API
  authDomain: "progetotkag.firebaseapp.com", // Domínio do projeto
  projectId: "progetotkag", // ID do projeto
  storageBucket: "progetotkag.firebasestorage.app", // Bucket de arquivos
  messagingSenderId: "1080977888947", // ID do remetente
  appId: "1:1080977888947:web:7fac602b8e3ea7cb7502c6" // ID da aplicação Web
}; // Fim da configuração

// Inicializa a aplicação e o banco Firestore
firebase.initializeApp(firebaseConfig); // Inicialização
const db = firebase.firestore(); // Conexão com o banco Firestore

let activeRM = null; // Armazena o RM do usuário autenticado no momento

// Estrutura do Boletim Padrão salva no banco ao registrar um novo aluno
const defaultBoletim = [ // Estrutura de notas padrão
  { materia: "Português", b1: 7.0, b2: 5.0, b3: 3.0, b4: 8.0 }, // Notas de Português
  { materia: "Matemática", b1: 6.0, b2: 8.0, b3: 5.0, b4: 8.0 }, // Notas de Matemática
  { materia: "Educação Física", b1: 7.0, b2: 9.0, b3: 4.0, b4: 6.0 }, // Notas de Educação Física
  { materia: "Química", b1: 5.0, b2: 6.0, b3: 7.0, b4: 7.0 }, // Notas de Química
  { materia: "Biologia", b1: 5.0, b2: 7.0, b3: 6.0, b4: 8.0 }, // Notas de Biologia
  { materia: "História", b1: 6.0, b2: 3.0, b3: 7.0, b4: 8.0 }  // Notas de História
]; // Fim do array do boletim padrão

// Mapeamento dos elementos visuais do DOM
const loginCard = document.getElementById('login-card'); // Cartão de Login
const studentPortal = document.getElementById('student-portal'); // Painel do Aluno
const reportPage = document.getElementById('report-page'); // Página do Boletim
const authTitle = document.getElementById('auth-title'); // Título do Painel de Autenticação

const loginForm = document.getElementById('login-form'); // Formulário de Login
const registerForm = document.getElementById('register-form'); // Formulário de Cadastro

const btnShowRegister = document.getElementById('btn-show-register'); // Alternar para cadastro
const btnShowLogin = document.getElementById('btn-show-login'); // Alternar para login
const rememberMeCheckbox = document.getElementById('remember-me'); // Checkbox "Salvar login"

// Alternar para tela de Cadastro
btnShowRegister.addEventListener('click', () => { // Evento ao clicar em cadastrar
  loginForm.style.display = 'none'; // Esconde formulário de login
  registerForm.style.display = 'block'; // Exibe formulário de cadastro
  authTitle.textContent = 'Novo Cadastro'; // Atualiza título principal
}); // Fim do evento

// Alternar para tela de Login
btnShowLogin.addEventListener('click', () => { // Evento ao clicar em login
  registerForm.style.display = 'none'; // Esconde formulário de cadastro
  loginForm.style.display = 'block'; // Exibe formulário de login
  authTitle.textContent = 'Acesso do Aluno'; // Atualiza título principal
}); // Fim do evento

// Cadastro do Aluno no Firebase Firestore (Salva dados e boletim)
registerForm.addEventListener('submit', async (e) => { // Manipula o cadastro
  e.preventDefault(); // Cancela envio padrão da página

  const name = document.getElementById('reg-name').value.trim(); // Obtém o Nome
  const grade = document.getElementById('reg-grade').value.trim(); // Obtém a Série
  const rm = document.getElementById('reg-rm').value.trim(); // Obtém o RM
  const password = document.getElementById('reg-password').value; // Obtém a Senha

  try { // Tenta criar a conta no Firestore
    const docRef = db.collection('alunos').doc(rm); // Instância do documento apontando para o RM
    const docSnap = await docRef.get(); // Realiza a busca no banco

    if (docSnap.exists) { // Se o documento já constar no Firestore
      alert('Erro: Este RM já está cadastrado no sistema.'); // Alerta de erro de RM duplicado
      return; // Cancela fluxo
    } // Fim da verificação

    // Grava os dados cadastrais juntamente com o boletim base no Firestore
    await docRef.set({ // Insere o documento
      nome: name, // Nome completo
      serie: grade, // Turma ou série
      senha: password, // Senha de acesso
      foto: "https://via.placeholder.com/150", // Avatar padrão inicial
      boletim: defaultBoletim // Grava as notas no Firestore
    }); // Fim da inserção no Firestore

    alert('Cadastro realizado com sucesso! Faça seu login.'); // Notificação ao usuário
    registerForm.reset(); // Limpa os campos
    btnShowLogin.click(); // Retorna para a aba de login
  } catch (error) { // Trata erros no envio
    console.error("Erro no cadastro via Firestore: ", error); // Log do erro no console
    alert("Erro ao realizar o cadastro no Firebase."); // Aviso na tela
  } // Fim da captura de erros
}); // Fim do evento de cadastro

// Autenticação de Login consultando dados no Firestore
loginForm.addEventListener('submit', async (e) => { // Manipula o login
  e.preventDefault(); // Impede o envio do formulário
  
  const rmInput = document.getElementById('rm').value.trim(); // Lê o RM informado
  const passInput = document.getElementById('password').value; // Lê a senha informada

  try { // Tenta autenticar o usuário
    const docRef = db.collection('alunos').doc(rmInput); // Busca o documento correspondente ao RM
    const docSnap = await docRef.get(); // Consulta o Firestore

    if (docSnap.exists) { // Caso o RM exista no banco
      const student = docSnap.data(); // Captura a estrutura de dados recuperada

      if (student.senha === passInput) { // Confere a senha
        activeRM = rmInput; // Atribui o RM ativo

        if (rememberMeCheckbox.checked) { // Se marcou a opção de salvar dados
          localStorage.setItem('tkag_saved_rm', rmInput); // Armazena o RM localmente
          localStorage.setItem('tkag_saved_pass', passInput); // Armazena a senha localmente
          localStorage.setItem('tkag_remember', 'true'); // Define flag de gravação
        } else { // Caso não tenha marcado
          localStorage.removeItem('tkag_saved_rm'); // Apaga RM salvo
          localStorage.removeItem('tkag_saved_pass'); // Apaga senha salva
          localStorage.removeItem('tkag_remember'); // Limpa a flag
        } // Fim do gerenciamento do localStorage

        showStudentProfile(student, rmInput); // Exibe os dados retornados do Firestore
      } else { // Se a senha não for válida
        alert('RM ou Senha incorretos!'); // Notifica falha
      } // Fim do teste de senha
    } else { // Se o RM não for encontrado
      alert('RM ou Senha incorretos!'); // Notifica falha
    } // Fim da checagem do RM
  } catch (error) { // Captura falhas de conexão
    console.error("Erro na consulta de login no Firebase: ", error); // Log no console
    alert("Falha de conexão ao acessar o Firebase."); // Alerta
  } // Fim do fluxo de login
}); // Fim da autenticação

// Exibição do Perfil do Aluno e Construção Dinâmica do Boletim do Firestore
function showStudentProfile(student, rm) { // Recebe dados do aluno e seu RM
  loginCard.style.display = 'none'; // Esconde painel de login
  studentPortal.style.display = 'block'; // Mostra painel do aluno

  document.getElementById('student-name').textContent = student.nome; // Escreve o nome no perfil
  document.getElementById('student-rm').textContent = rm; // Escreve o RM no perfil
  document.getElementById('student-grade').textContent = student.serie; // Escreve a série no perfil

  document.getElementById('report-student-name').textContent = student.nome; // Nome no boletim
  document.getElementById('report-student-rm').textContent = rm; // RM no boletim
  document.getElementById('report-student-grade').textContent = student.serie; // Série no boletim

  if (student.foto) { // Caso haja URL/Base64 da imagem salva no Firestore
    document.getElementById('avatar').src = student.foto; // Atualiza a foto do avatar
  } // Fim do carregamento da imagem

  renderReportCard(student.boletim || defaultBoletim); // Renderiza a tabela lendo o array vindo do Firestore
} // Fim da função showStudentProfile

// Constrói as Linhas da Tabela do Boletim Dinamicamente com Dados do Firestore
function renderReportCard(boletimData) { // Recebe o array de disciplinas e notas do banco
  const tbody = document.getElementById('report-tbody'); // Captura a tag tbody
  tbody.innerHTML = ''; // Limpa conteúdo prévio

  boletimData.forEach(item => { // Passa por cada disciplina gravada
    const row = document.createElement('tr'); // Cria o elemento <tr>

    // Calcula a média das notas cadastradas no Firestore
    const media = ((item.b1 + item.b2 + item.b3 + item.b4) / 4).toFixed(1); // Média final da matéria

    // Renderiza a linha de dados vinda do Firestore
    row.innerHTML = `
      <td>${item.materia}</td>
      <td>${item.b1.toFixed(1)}</td>
      <td>${item.b2.toFixed(1)}</td>
      <td>${item.b3.toFixed(1)}</td>
      <td>${item.b4.toFixed(1)}</td>
      <td>${media}</td>
      <td class="status">--</td>
    `; // Fim da construção do HTML da linha

    tbody.appendChild(row); // Insere a linha na tabela
  }); // Fim da iteração das disciplinas

  applyGradeColors(); // Executa o cálculo e formação de cores das notas
} // Fim da renderização da tabela

// Lógica para coloração das notas e definição da situação final
function applyGradeColors() { // Analisa cada linha e aplica as classes CSS
  const rows = document.querySelectorAll('#report-table tbody tr'); // Seleciona todas as linhas de matérias

  rows.forEach(row => { // Loop em cada linha
    const cells = row.querySelectorAll('td'); // Pega todas as células da linha
    
    for (let i = 1; i <= 5; i++) { // Avalia dos bimestres até a Média (índices 1 a 5)
      const cell = cells[i]; // Célula analisada
      const val = parseFloat(cell.textContent.trim()); // Converte a nota para número

      cell.classList.remove('grade-red', 'grade-yellow', 'grade-green'); // Limpa classes de cor

      if (!isNaN(val)) { // Se a célula contiver um número válido
        if (val <= 4.9) { // Notas de 0 a 4.9
          cell.classList.add('grade-red'); // Aplica cor de reprovação
        } else if (val >= 5.0 && val <= 6.9) { // Notas de 5.0 a 6.9
          cell.classList.add('grade-yellow'); // Aplica cor de recuperação
        } else if (val >= 7.0) { // Notas de 7.0 a 10.0
          cell.classList.add('grade-green'); // Aplica cor de aprovação
        } // Fim da classificação de nota
      } // Fim do teste de número
    } // Fim da iteração de células de notas

    const mediaVal = parseFloat(cells[5].textContent.trim()); // Captura a média final da matéria
    const statusCell = cells[6]; // Seleciona a célula da Situação

    statusCell.classList.remove('grade-red', 'grade-yellow', 'grade-green'); // Limpa classes do status

    if (mediaVal <= 4.9) { // Média de reprovação
      statusCell.textContent = 'Reprovado'; // Define texto
      statusCell.classList.add('grade-red'); // Aplica estilo vermelho
    } else if (mediaVal >= 5.0 && mediaVal <= 6.9) { // Média de recuperação
      statusCell.textContent = 'Recuperação'; // Define texto
      statusCell.classList.add('grade-yellow'); // Aplica estilo amarelo
    } else { // Média de aprovação
      statusCell.textContent = 'Aprovado'; // Define texto
      statusCell.classList.add('grade-green'); // Aplica estilo verde
    } // Fim da definição da situação
  }); // Fim do loop de linhas
} // Fim da coloração de notas

// Processo de Logout
document.getElementById('btn-logout').addEventListener('click', () => { // Clique em Sair
  localStorage.removeItem('tkag_remember'); // Cancela o login automático
  studentPortal.style.display = 'none'; // Oculta a área do aluno
  loginCard.style.display = 'block'; // Exibe a tela de login
}); // Fim do encerramento de sessão

// Login Automático e Leitura Inicial de Dados Salvos
window.addEventListener('DOMContentLoaded', async () => { // Quando o HTML carregar completamente
  const savedRM = localStorage.getItem('tkag_saved_rm'); // Recupera o RM gravado no navegador
  const savedPass = localStorage.getItem('tkag_saved_pass'); // Recupera a senha gravada no navegador
  const remember = localStorage.getItem('tkag_remember'); // Recupera o estado da opção "Lembrar-me"

  if (savedRM) { // Se houver um RM salvo
    document.getElementById('rm').value = savedRM; // Insere no campo do formulário
    if (savedPass) { // Se houver senha salva
      document.getElementById('password').value = savedPass; // Insere no campo do formulário
    } // Fim da checagem da senha
    rememberMeCheckbox.checked = true; // Mantém a caixa marcada

    if (remember === 'true') { // Se o login automático estiver ativo
      try { // Consulta o Firestore automaticamente
        const docSnap = await db.collection('alunos').doc(savedRM).get(); // Busca pelo aluno no banco
        if (docSnap.exists) { // Se o documento for localizado
          const student = docSnap.data(); // Pega a estrutura de dados do banco
          if (student.senha === savedPass) { // Confere a senha gravada
            activeRM = savedRM; // Define o aluno ativo
            showStudentProfile(student, savedRM); // Redireciona para a área logada diretamente
          } // Fim do teste de senha
        } // Fim do teste de existência do aluno
      } catch (error) { // Em caso de falha na requisição automática
        console.error("Erro ao validar login automático via Firestore: ", error); // Exibe no console
      } // Fim do bloco de tentativa
    } // Fim do autologin
  } // Fim da verificação das chaves locais
}); // Fim do carregamento inicial

// Troca de Visibilidade entre Perfil e Boletim
const btnToggleReport = document.getElementById('btn-toggle-report'); // Botão "Ver Boletim"
const btnBackProfile = document.getElementById('btn-back-profile'); // Botão "Voltar ao Perfil"

btnToggleReport.addEventListener('click', () => { // Ao clicar em "Ver Boletim"
  studentPortal.style.display = 'none'; // Esconde painel principal
  reportPage.style.display = 'block'; // Exibe a tela de notas do boletim
}); // Fim do evento

btnBackProfile.addEventListener('click', () => { // Ao clicar em "Voltar ao Perfil"
  reportPage.style.display = 'none'; // Esconde a tela de boletim
  studentPortal.style.display = 'block'; // Exibe o painel do aluno
}); // Fim do evento

// Gestão da Foto do Aluno (Upload de Arquivo e Webcam) com Gravação no Firestore
const fileInput = document.getElementById('file-input'); // Elemento input de imagem
const btnUpload = document.getElementById('btn-upload'); // Botão "Enviar Arquivo"
const avatar = document.getElementById('avatar'); // Elemento de imagem do perfil

const btnWebcam = document.getElementById('btn-webcam'); // Botão "Usar Câmera"
const video = document.getElementById('video'); // Tag de exibição de vídeo
const btnCapture = document.getElementById('btn-capture'); // Botão "Tirar Foto"
const canvas = document.getElementById('canvas'); // Canvas para processar a captura

btnUpload.addEventListener('click', () => fileInput.click()); // Abre a janela de seleção de arquivos

// Processa o Upload do Arquivo de Imagem e Atualiza o Firestore
fileInput.addEventListener('change', (e) => { // Quando um arquivo for selecionado
  const file = e.target.files[0]; // Captura a referência do arquivo
  if (file) { // Se houver um arquivo válido
    const reader = new FileReader(); // Instância do leitor de arquivos do navegador
    reader.onload = async (event) => { // Quando a leitura do arquivo for concluída
      const imgData = event.target.result; // Converte imagem em formato Base64
      avatar.src = imgData; // Atualiza a foto na página

      if (activeRM) { // Se houver um RM autenticado no momento
        try { // Atualiza a imagem diretamente no banco Firestore
          await db.collection('alunos').doc(activeRM).update({ // Acessa o documento
            foto: imgData // Substitui a URL do campo foto pela nova Base64
          }); // Fim do update
        } catch (error) { // Tratamento para falhas no salvamento
          console.error("Erro ao salvar foto no Firestore: ", error); // Erro no console
        } // Fim do try/catch
      } // Fim da validação do RM ativo
    }; // Fim da leitura de arquivo
    reader.readAsDataURL(file); // Executa a leitura como Base64
  } // Fim da checagem do arquivo
}); // Fim do manipulador de upload

// Inicialização e Acesso à Câmera
btnWebcam.addEventListener('click', async () => { // Ao clicar em "Usar Câmera"
  try { // Tenta conectar o dispositivo de vídeo
    const stream = await navigator.mediaDevices.getUserMedia({ video: true }); // Solicita acesso
    video.srcObject = stream; // Aloca a transmissão da câmera na tag vídeo
    video.style.display = 'block'; // Mostra o quadro de vídeo na tela
    btnCapture.style.display = 'block'; // Exibe o botão de captura
  } catch (err) { // Se a permissão for recusada ou ausente
    alert('Não foi possível obter acesso à câmera do dispositivo.'); // Mensagem de alerta
  } // Fim do bloco de inicialização
}); // Fim do acesso à webcam

// Captura de Foto via Câmera e Sincronização no Firestore
btnCapture.addEventListener('click', async () => { // Ao clicar em "Tirar Foto"
  const context = canvas.getContext('2d'); // Configura o contexto do canvas
  canvas.width = video.videoWidth; // Ajusta largura da imagem do vídeo
  canvas.height = video.videoHeight; // Ajusta altura da imagem do vídeo
  context.drawImage(video, 0, 0, canvas.width, canvas.height); // Renderiza a foto no canvas
  
  const imgData = canvas.toDataURL('image/png'); // Converte para formato Base64
  avatar.src = imgData; // Atualiza a foto do perfil na interface

  if (activeRM) { // Se o aluno estiver conectado
    try { // Grava no banco Firestore
      await db.collection('alunos').doc(activeRM).update({ // Atualiza o cadastro do aluno
        foto: imgData // Salva o novo valor do campo foto
      }); // Fim do update
    } catch (error) { // Em caso de erro ao salvar a captura
      console.error("Erro ao persistir captura da câmera no Firestore: ", error); // Log do erro
    } // Fim da tentativa de gravação
  } // Fim do teste de aluno ativo

  const stream = video.srcObject; // Captura a transmissão ativa
  if (stream) { // Se a câmera estiver ligada
    stream.getTracks().forEach(track => track.stop()); // Desliga os sensores da câmera
  } // Fim do encerramento da transmissão

  video.style.display = 'none'; // Esconde a janela de vídeo
  btnCapture.style.display = 'none'; // Esconde o botão de capturar foto
}); // Fim da captura da foto