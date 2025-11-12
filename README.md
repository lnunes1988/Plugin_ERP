# 🏢 Extensão ERP Protheus - Alternador de Atalhos

Extensão para navegadores que permite alternar entre os atalhos de teclado do ERP Protheus e os atalhos nativos do navegador, resolvendo conflitos de atalhos e corrigindo problemas de digitação.

## 🎯 Funcionalidades

### Interface Visual
- **Botão flutuante arrastável** posicionado no canto superior direito da tela
- **Estados visuais distintos**:
  - 🏢 **Laranja**: Modo ERP ativo (atalhos personalizados do sistema)
  - 🌐 **Azul**: Modo Navegador ativo (Ctrl+F, Ctrl+T, F12, etc.)
- **Funcionalidade de arraste**: O usuário pode posicionar o botão em qualquer lugar da tela
- **Tooltip informativo**: Mostra o estado atual e instruções de uso

### Funcionalidades de Atalhos

#### Modo Navegador (🌐 Azul)
Permite usar atalhos comuns do navegador:
- **Navegação**: Ctrl+F (pesquisar), Ctrl+T (nova aba), Ctrl+W (fechar aba)
- **Edição**: Ctrl+C (copiar), Ctrl+V (colar), Ctrl+A (selecionar tudo)
- **Desenvolvimento**: F12 (DevTools), Ctrl+Shift+I (DevTools), Ctrl+Shift+J (Console)
- **Zoom**: Ctrl++ (zoom in), Ctrl+- (zoom out), Ctrl+0 (reset zoom)
- **Recarregamento**: F5, Ctrl+R, Ctrl+F5 (recarregar forçado)

#### Modo ERP (🏢 Laranja)
Mantém todos os atalhos personalizados do sistema Protheus sem interferência.

### Recursos Técnicos Avançados

#### 1. Correção Automática do Modo Insert
- **Problema resolvido**: Desativa automaticamente o modo Insert (Overwrite) que causa sobrescrita de texto
- **Execução**: Na inicialização e após recarregamentos da página
- **Controle manual**: Usuário ainda pode ativar/desativar pressionando a tecla Insert

#### 2. Resistência a Limpezas da Página
- **Detecção automática**: Monitora quando o botão é removido e o reinstala
- **Delay inteligente**: Aguarda 5 segundos antes de reinserir, evitando conflitos
- **Persistência de estado**: Mantém a configuração escolhida mesmo após recarregamentos

#### 3. Sistema de Auto-Recuperação
- **Verificação periódica**: Health check a cada 10 segundos
- **Detecção de problemas**: Identifica quando o botão para de funcionar
- **Recuperação automática**: Reinsere o botão se necessário

#### 4. Compatibilidade SPA
- Funciona corretamente em aplicações de página única
- Observer de mutação para detectar mudanças dinâmicas no DOM

## 📦 Instalação

### Chrome/Edge (Chromium)

1. Clone ou baixe este repositório
2. Abra o Chrome/Edge e vá para `chrome://extensions/` ou `edge://extensions/`
3. Ative o "Modo do desenvolvedor" no canto superior direito
4. Clique em "Carregar sem compactação"
5. Selecione a pasta do projeto

### Firefox

1. Clone ou baixe este repositório
2. Abra o Firefox e vá para `about:debugging`
3. Clique em "Este Firefox"
4. Clique em "Carregar extensão temporária"
5. Selecione o arquivo `manifest.json` do projeto

## ⚙️ Configuração

Para adicionar novas URLs onde a extensão deve funcionar, edite o arquivo `manifest.json`:

```json
"matches": [
  "http://protheus-des.sistemafiergs.org.br:20000/*",
  "http://protheus.sistemafiergs.com.br:10000/webapp/*",
  "http://*/webapp/*",
  "http://erpjob03:8088/rest/"
]
```

## 🎯 Público-alvo

- Usuários do ERP Protheus que enfrentam problemas de sobrescrita de texto
- Desenvolvedores que trabalham com o Protheus e precisam das ferramentas do navegador
- Usuários que enfrentam conflitos entre atalhos do ERP e do navegador

## 🚀 Benefícios

1. **Produtividade**: Alternância rápida entre modos sem perder funcionalidades
2. **Correção automática**: Resolve o problema de sobrescrita de texto automaticamente
3. **Conveniência**: Interface intuitiva com estado visual claro
4. **Flexibilidade**: Posicionamento personalizável do botão
5. **Confiabilidade**: Funciona automaticamente mesmo após recarregamentos da página
6. **Sem interferência**: Não afeta o funcionamento normal do ERP

## 📋 Compatibilidade

- **Navegadores**: Chrome, Firefox, Edge (Manifest V3)
- **Sistemas**: Windows, Linux, macOS
- **URLs suportadas**: Protheus local e remoto (configurável no manifest)

## 🔧 Estrutura do Projeto

```
Plugin_ERP/
├── manifest.json      # Configuração da extensão
├── content.js         # Lógica principal e funcionalidades
├── styles.css         # Estilos do botão flutuante
├── icon16.png         # Ícone 16x16
├── icon48.png         # Ícone 48x48
├── icon128.png        # Ícone 128x128
└── README.md          # Documentação
```

## 🐛 Solução de Problemas

### O botão não aparece
- Aguarde 5 segundos após carregar a página
- Verifique se a URL está configurada no `manifest.json`
- Recarregue a página (F5)

### O botão desaparece
- A extensão detecta automaticamente e reinsere após 5 segundos
- Se persistir, recarregue a página

### Atalhos não funcionam
- Clique no botão para alternar entre modos
- Verifique se está no modo correto (🏢 = ERP, 🌐 = Navegador)

## 📝 Licença

Este projeto é de código aberto e está disponível para uso livre.

## 👤 Autor

Desenvolvido para uso com ERP Protheus - Sistema FIERGS

## 🔄 Changelog

### Versão 1.0
- Alternância entre atalhos do ERP e navegador
- Botão flutuante arrastável
- Desativação automática do modo Insert
- Sistema de auto-recuperação
- Health check periódico
- Observer de mutação para detectar remoções

