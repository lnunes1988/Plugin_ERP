// Variáveis globais para estado persistente
let browserShortcutsEnabled = false;
let originalAddEventListener = null;
let keydownBlocker = null;
let keyupBlocker = null;
let storedERPListeners = [];
let buttonObserver = null;

// Variáveis globais para controle de arraste (persistentes entre recriações)
let isDragging = false;
let dragStartX = 0;
let dragStartY = 0;
let dragInitialX = 0;
let dragInitialY = 0;

// Referências aos event listeners globais para poder removê-los
let globalDragListeners = {
  mousemove: null,
  mouseup: null,
  touchmove: null,
  touchend: null
};

// Controle para prevenir múltiplas inserções simultâneas
let isInsertingButton = false;
let buttonInsertTimeout = null;

// Intervalo de verificação de saúde do botão
let healthCheckInterval = null;

// Função para remover listeners globais antigos
function removeGlobalDragListeners() {
  if (globalDragListeners.mousemove) {
    document.removeEventListener('mousemove', globalDragListeners.mousemove);
    globalDragListeners.mousemove = null;
  }
  if (globalDragListeners.mouseup) {
    document.removeEventListener('mouseup', globalDragListeners.mouseup);
    globalDragListeners.mouseup = null;
  }
  if (globalDragListeners.touchmove) {
    document.removeEventListener('touchmove', globalDragListeners.touchmove);
    globalDragListeners.touchmove = null;
  }
  if (globalDragListeners.touchend) {
    document.removeEventListener('touchend', globalDragListeners.touchend);
    globalDragListeners.touchend = null;
  }
}

// Função para criar o botão flutuante completo com todas as funcionalidades
function createFloatingButton() {
  // Remove listeners antigos antes de criar novos
  removeGlobalDragListeners();
  
  // Reseta estado de arraste
  isDragging = false;
  
  const floatingButton = document.createElement('button');
  floatingButton.id = 'floating-button';
  floatingButton.innerHTML = '🏢'; // Prédio = ERP ativo
  floatingButton.title = 'Atalhos: ERP ATIVO\nClique para usar atalhos do navegador';

  // Função para iniciar o arraste
  function startDrag(e) {
    isDragging = true;
    floatingButton.classList.add('dragging');
    
    if (e.type === 'mousedown') {
      dragStartX = e.clientX;
      dragStartY = e.clientY;
    } else if (e.type === 'touchstart') {
      dragStartX = e.touches[0].clientX;
      dragStartY = e.touches[0].clientY;
    }
    
    const rect = floatingButton.getBoundingClientRect();
    dragInitialX = rect.left;
    dragInitialY = rect.top;
    
    e.preventDefault();
  }

  // Função para arrastar
  function drag(e) {
    if (!isDragging) return;
    
    let currentX, currentY;
    
    if (e.type === 'mousemove') {
      currentX = e.clientX;
      currentY = e.clientY;
    } else if (e.type === 'touchmove') {
      currentX = e.touches[0].clientX;
      currentY = e.touches[0].clientY;
    }
    
    const deltaX = currentX - dragStartX;
    const deltaY = currentY - dragStartY;
    
    let newX = dragInitialX + deltaX;
    let newY = dragInitialY + deltaY;
    
    const buttonWidth = floatingButton.offsetWidth;
    const buttonHeight = floatingButton.offsetHeight;
    
    newX = Math.max(0, Math.min(window.innerWidth - buttonWidth, newX));
    newY = Math.max(0, Math.min(window.innerHeight - buttonHeight, newY));
    
    floatingButton.style.left = newX + 'px';
    floatingButton.style.top = newY + 'px';
    floatingButton.style.right = 'auto';
    floatingButton.style.bottom = 'auto';
    
    e.preventDefault();
  }

  // Função para parar o arraste
  function stopDrag() {
    if (isDragging) {
      isDragging = false;
      const btn = document.getElementById('floating-button');
      if (btn) {
        btn.classList.remove('dragging');
      }
    }
  }

  // Eventos para mouse
  floatingButton.addEventListener('mousedown', startDrag);
  globalDragListeners.mousemove = drag;
  globalDragListeners.mouseup = stopDrag;
  document.addEventListener('mousemove', globalDragListeners.mousemove);
  document.addEventListener('mouseup', globalDragListeners.mouseup);

  // Eventos para touch
  floatingButton.addEventListener('touchstart', startDrag);
  globalDragListeners.touchmove = drag;
  globalDragListeners.touchend = stopDrag;
  document.addEventListener('touchmove', globalDragListeners.touchmove);
  document.addEventListener('touchend', globalDragListeners.touchend);

  // Evento de clique
  floatingButton.addEventListener('click', function(e) {
    if (!isDragging) {
      toggleShortcuts();
    }
  });

  // Previne menu de contexto
  floatingButton.addEventListener('contextmenu', function(e) {
    e.preventDefault();
  });

  return floatingButton;
}

// Função para capturar listeners existentes do ERP
function captureERPListeners() {
  // Salva o addEventListener original antes de qualquer modificação
  if (!originalAddEventListener) {
    originalAddEventListener = document.addEventListener;
  }
}

// Função para desativar o modo Insert (Overwrite) automaticamente
function disableInsertMode() {
  // Simula o pressionamento da tecla Insert para desativar o modo overwrite
  const insertEvent = new KeyboardEvent('keydown', {
    key: 'Insert',
    code: 'Insert',
    keyCode: 45,
    which: 45,
    bubbles: true,
    cancelable: true
  });
  
  // Dispara o evento no elemento ativo ou no documento
  const activeElement = document.activeElement;
  if (activeElement && activeElement.tagName !== 'BODY') {
    activeElement.dispatchEvent(insertEvent);
  } else {
    document.dispatchEvent(insertEvent);
  }
  
  // Também tenta desativar via document.execCommand se disponível
  if (document.execCommand) {
    try {
      document.execCommand('insertText', false, '');
    } catch (e) {
      // Ignora erros se o comando não estiver disponível
    }
  }
}

// Função para ativar atalhos do navegador (bloquear ERP)
function enableBrowserShortcuts() {
  // Bloqueia todos os eventos de teclado para impedir que cheguem ao ERP
  keydownBlocker = function(e) {
    // Lista de atalhos comuns do navegador que queremos preservar
    const browserShortcuts = [
      // Navegação
      {ctrl: true, key: 'f'}, // Pesquisar
      {ctrl: true, key: 'h'}, // Histórico  
      {ctrl: true, key: 'j'}, // Downloads
      {ctrl: true, key: 'k'}, // Barra de pesquisa
      {ctrl: true, key: 'l'}, // Barra de endereço
      {ctrl: true, key: 'n'}, // Nova janela
      {ctrl: true, key: 'r'}, // Recarregar
      {ctrl: true, key: 't'}, // Nova aba
      {ctrl: true, key: 'w'}, // Fechar aba
      {ctrl: true, key: 'u'}, // Ver código fonte
      {ctrl: true, shift: true, key: 'Delete'}, // Limpar dados
      {ctrl: true, shift: true, key: 'I'}, // DevTools
      {ctrl: true, shift: true, key: 'J'}, // Console
      {ctrl: true, shift: true, key: 'C'}, // DevTools
      // Zoom
      {ctrl: true, key: '+'}, // Zoom in
      {ctrl: true, key: '-'}, // Zoom out
      {ctrl: true, key: '0'}, // Reset zoom
      // Abas
      {ctrl: true, key: '1'}, // Aba 1
      {ctrl: true, key: '2'}, // Aba 2
      {ctrl: true, key: '3'}, // Aba 3
      {ctrl: true, key: '4'}, // Aba 4
      {ctrl: true, key: '5'}, // Aba 5
      {ctrl: true, key: '6'}, // Aba 6
      {ctrl: true, key: '7'}, // Aba 7
      {ctrl: true, key: '8'}, // Aba 8
      {ctrl: true, key: '9'}, // Última aba
      // Funcões
      {key: 'F5'}, // Recarregar
      {key: 'F11'}, // Tela cheia
      {key: 'F12'}, // DevTools
      {ctrl: true, key: 'F4'}, // Fechar aba
      {ctrl: true, key: 'F5'}, // Recarregar forçado
      // Edição
      {ctrl: true, key: 'a'}, // Selecionar tudo
      {ctrl: true, key: 'c'}, // Copiar
      {ctrl: true, key: 'v'}, // Colar
      {ctrl: true, key: 'x'}, // Recortar
      {ctrl: true, key: 'z'}, // Desfazer
      {ctrl: true, key: 'y'} // Refazer
    ];

    // Verifica se é um atalho do navegador
    const isBrowserShortcut = browserShortcuts.some(shortcut => {
      const ctrlMatch = !shortcut.ctrl || e.ctrlKey;
      const shiftMatch = !shortcut.shift || e.shiftKey;
      const keyMatch = shortcut.key.toLowerCase() === e.key.toLowerCase();
      return ctrlMatch && shiftMatch && keyMatch;
    });

    if (isBrowserShortcut) {
      // Para atalhos do navegador, impede que cheguem aos listeners do ERP
      e.stopImmediatePropagation();
      // Mas deixa o comportamento padrão do navegador acontecer
      return true;
    }
  };

  keyupBlocker = function(e) {
    // Mesma lógica para keyup
    const browserShortcuts = [
      {ctrl: true, key: 'f'}, {ctrl: true, key: 'h'}, {ctrl: true, key: 'j'},
      {ctrl: true, key: 'k'}, {ctrl: true, key: 'l'}, {ctrl: true, key: 'n'},
      {ctrl: true, key: 'r'}, {ctrl: true, key: 't'}, {ctrl: true, key: 'w'},
      {ctrl: true, key: 'u'}, {ctrl: true, shift: true, key: 'Delete'},
      {ctrl: true, shift: true, key: 'I'}, {ctrl: true, shift: true, key: 'J'},
      {ctrl: true, shift: true, key: 'C'}, {ctrl: true, key: '+'}, 
      {ctrl: true, key: '-'}, {ctrl: true, key: '0'}, {ctrl: true, key: '1'},
      {ctrl: true, key: '2'}, {ctrl: true, key: '3'}, {ctrl: true, key: '4'},
      {ctrl: true, key: '5'}, {ctrl: true, key: '6'}, {ctrl: true, key: '7'},
      {ctrl: true, key: '8'}, {ctrl: true, key: '9'}, {key: 'F5'},
      {key: 'F11'}, {key: 'F12'}, {ctrl: true, key: 'F4'}, 
      {ctrl: true, key: 'F5'}, {ctrl: true, key: 'a'}, {ctrl: true, key: 'c'},
      {ctrl: true, key: 'v'}, {ctrl: true, key: 'x'}, {ctrl: true, key: 'z'},
      {ctrl: true, key: 'y'}
    ];

    const isBrowserShortcut = browserShortcuts.some(shortcut => {
      const ctrlMatch = !shortcut.ctrl || e.ctrlKey;
      const shiftMatch = !shortcut.shift || e.shiftKey;
      const keyMatch = shortcut.key.toLowerCase() === e.key.toLowerCase();
      return ctrlMatch && shiftMatch && keyMatch;
    });

    if (isBrowserShortcut) {
      e.stopImmediatePropagation();
      return true;
    }
  };

  // Adiciona os bloqueadores com alta prioridade
  document.addEventListener('keydown', keydownBlocker, true);
  document.addEventListener('keyup', keyupBlocker, true);
}

// Função para ativar atalhos do ERP (remover bloqueios)
function enableERPShortcuts() {
  // Remove os bloqueadores para permitir que o ERP funcione normalmente
  if (keydownBlocker) {
    document.removeEventListener('keydown', keydownBlocker, true);
    keydownBlocker = null;
  }
  if (keyupBlocker) {
    document.removeEventListener('keyup', keyupBlocker, true);
    keyupBlocker = null;
  }
}

// Função para alternar entre atalhos do ERP e do navegador
function toggleShortcuts() {
  browserShortcutsEnabled = !browserShortcutsEnabled;
  const floatingButton = document.getElementById('floating-button');
  
  if (!floatingButton) return;
  
  if (browserShortcutsEnabled) {
    // Ativar atalhos do navegador
    enableBrowserShortcuts();
    floatingButton.innerHTML = '🌐'; // Globo = navegador ativo
    floatingButton.title = 'Atalhos: NAVEGADOR ATIVO\nCtrl+F, Ctrl+T, F12, etc.\nClique para voltar ao ERP';
    floatingButton.style.background = 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)'; // Azul
  } else {
    // Ativar atalhos do ERP
    enableERPShortcuts();
    floatingButton.innerHTML = '🏢'; // Prédio = ERP ativo
    floatingButton.title = 'Atalhos: ERP ATIVO\nAtalhos personalizados do sistema\nClique para usar atalhos do navegador';
    floatingButton.style.background = 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)'; // Laranja
  }
}

// Função para inserir o botão com delay
function insertButtonWithDelay() {
  // Cancela timeout anterior se existir
  if (buttonInsertTimeout) {
    clearTimeout(buttonInsertTimeout);
    buttonInsertTimeout = null;
  }
  
  // Previne múltiplas inserções simultâneas
  if (isInsertingButton) {
    return;
  }
  
  isInsertingButton = true;
  
  buttonInsertTimeout = setTimeout(() => {
    // Verifica se ainda não existe e se o body está disponível
    if (!document.getElementById('floating-button') && document.body) {
      try {
        const floatingButton = createFloatingButton();
        document.body.appendChild(floatingButton);
        setupButtonObserver();
        startHealthCheck();
        
        // Desativa o modo Insert novamente quando o botão é recriado
        disableInsertMode();
      } catch (error) {
        console.error('Erro ao inserir botão:', error);
      }
    }
    isInsertingButton = false;
    buttonInsertTimeout = null;
  }, 5000); // Aguarda 5 segundos antes de inserir
}

// Função para verificação periódica de saúde do botão
function startHealthCheck() {
  // Remove intervalo anterior se existir
  if (healthCheckInterval) {
    clearInterval(healthCheckInterval);
  }
  
  // Verifica a cada 10 segundos se o botão ainda existe e está funcionando
  healthCheckInterval = setInterval(() => {
    const floatingButton = document.getElementById('floating-button');
    
    // Se o botão não existe mais, tenta reinserir
    if (!floatingButton) {
      console.log('Botão não encontrado, tentando reinserir...');
      insertButtonWithDelay();
      return;
    }
    
    // Verifica se o botão ainda está no DOM (pode ter sido removido mas o ID ainda existe)
    if (!document.body.contains(floatingButton)) {
      console.log('Botão removido do DOM, tentando reinserir...');
      insertButtonWithDelay();
      return;
    }
    
    // Verifica se o botão está visível e acessível
    const computedStyle = window.getComputedStyle(floatingButton);
    if (computedStyle.display === 'none' || computedStyle.visibility === 'hidden') {
      // Botão está oculto, mas ainda existe - não fazemos nada
      return;
    }
    
    // Verifica se o botão tem os estilos básicos aplicados
    if (!floatingButton.style.position || floatingButton.style.position !== 'fixed') {
      // Botão pode ter perdido estilos, mas isso é gerenciado pelo CSS
      // Não precisamos fazer nada aqui
    }
  }, 10000); // Verifica a cada 10 segundos
}

// Função para parar a verificação de saúde
function stopHealthCheck() {
  if (healthCheckInterval) {
    clearInterval(healthCheckInterval);
    healthCheckInterval = null;
  }
}

// Função para configurar o observer que monitora se o botão foi removido
function setupButtonObserver() {
  if (buttonObserver) {
    buttonObserver.disconnect();
  }
  
  const floatingButton = document.getElementById('floating-button');
  if (!floatingButton) return;
  
  buttonObserver = new MutationObserver(function(mutations) {
    let buttonRemoved = false;
    
    mutations.forEach(function(mutation) {
      // Verifica se o botão foi removido
      if (mutation.type === 'childList') {
        // Verifica nós removidos
        mutation.removedNodes.forEach(function(node) {
          if (node.id === 'floating-button') {
            buttonRemoved = true;
          } else if (node.nodeType === Node.ELEMENT_NODE && node.querySelector && node.querySelector('#floating-button')) {
            buttonRemoved = true;
          }
        });
        
        // Verifica se o botão ainda existe no DOM após a mutação
        if (!buttonRemoved && !document.getElementById('floating-button')) {
          buttonRemoved = true;
        }
      }
    });
    
    // Se o botão foi removido, reinsere com delay
    if (buttonRemoved) {
      console.log('Observer detectou remoção do botão, reinserindo...');
      insertButtonWithDelay();
    }
  });
  
  // Observa mudanças no body (onde o botão está inserido)
  if (document.body) {
    buttonObserver.observe(document.body, {
      childList: true,
      subtree: true
    });
  }
}

// Função principal para inicializar
function initializeFloatingButton() {
  // Verifica se já existe um botão
  if (document.getElementById('floating-button')) {
    setupButtonObserver();
    startHealthCheck();
    return;
  }
  
  // Captura listeners do ERP na inicialização
  captureERPListeners();
  
  // Desativa o modo Insert automaticamente
  disableInsertMode();
  
  // Insere o botão com delay de 5 segundos
  insertButtonWithDelay();
}

// Aguarda o documento estar pronto e inicializa
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeFloatingButton);
} else {
  initializeFloatingButton();
}