# Sistema Salão Digital - Frontend Completo

## 🎯 Descrição
Sistema completo de gestão para salões de beleza desenvolvido totalmente em frontend (HTML, CSS, JavaScript) utilizando localStorage para armazenamento de dados.

## ✨ Funcionalidades

### 🔐 Cadastro
- Registro de profissionais
- Cadastro de salão (masculino, feminino ou unissex)
- Validação de e-mail e senha

### 🎨 Personalização
- Configuração do título e descrição do site
- Definição de horário de funcionamento
- Cadastro de serviços e preços
- Adição dinâmica de múltiplos serviços

### 📅 Agendamento
- Sistema de agendamentos por data e hora
- Visualização da agenda do dia
- Confirmação de agendamentos
- Lista organizada por horário

### 💰 Pagamentos
- Geração de códigos PIX para pagamento
- Valores fixos: R$ 10,00/mês (manutenção) e R$ 50,00 (domínio)
- Cópia automática dos códigos PIX
- Integração direta com chave PIX

### 🌐 Sites Clientes
- Geração automática de sites HTML personalizados
- Download instantâneo dos sites criados
- Lista de sites gerados
- Reutilização de sites existentes

### 📱 Redes Sociais
- Integração com WhatsApp, Facebook, Instagram e Twitter
- Links dinâmicos nas bolhas flutuantes
- Validação de perfis e usuários
- Ícones animados

## 🚀 Como Usar

### 1. Acesso ao Sistema
Abra o arquivo `sistema-salao-frontend.html` em qualquer navegador moderno.

### 2. Navegação por Tabs
O sistema utiliza interface por abas:
- **Cadastro**: Registre seus dados profissionais
- **Personalização**: Configure seu site
- **Agendamento**: Gerencie compromissos
- **Pagamento**: Realize pagamentos via PIX
- **Sites**: Crie e gerencie sites clientes
- **Redes Sociais**: Conecte suas redes

### 3. Fluxo Recomendado
1. **Primeiro acesso**: Faça seu cadastro na aba "Cadastro"
2. **Configuração**: Personalize seu site na aba "Personalização"
3. **Serviços**: Adicione seus serviços e preços
4. **Agendamentos**: Comece a agendar clientes
5. **Sites**: Crie seu site profissional para clientes
6. **Redes**: Conecte suas redes sociais

## 💾 Armazenamento de Dados

Todos os dados são armazenados localmente no navegador usando `localStorage`:
- Dados do profissional
- Configurações do site
- Serviços cadastrados
- Agendamentos
- Redes sociais
- Sites criados

**Importante**: Os dados ficam salvos mesmo após fechar o navegador, mas são específicos do dispositivo/navegador utilizado.

## 📁 Arquivos Gerados

### Sites Clientes
Ao criar um site, um arquivo HTML é gerado e baixado automaticamente com:
- Design responsivo
- Cores personalizadas (azul e preto)
- Informações do salão
- Lista de serviços
- Botão de agendamento via WhatsApp
- Links para redes sociais

### Nome do Arquivo
Formato: `nomedosalao-site.html`

## 🔧 Recursos Técnicos

### Tecnologias Utilizadas
- **HTML5**: Estrutura e semântica
- **CSS3**: Estilização e animações
- **JavaScript ES6+**: Lógica e interatividade
- **localStorage**: Persistência de dados
- **API Clipboard**: Cópia de códigos PIX
- **Blob API**: Geração de arquivos HTML

### Recursos Especiais
- **Design Responsivo**: Funciona em desktop e mobile
- **Animações Suaves**: Transições e efeitos visuais
- **Validações em Tempo Real**: Feedback imediato para usuários
- **Interface Intuitiva**: Sistema de tabs organizado
- **Performance Otimizada**: Código limpo e eficiente

## 🎨 Personalização

### Cores Padrão
- **Primária**: Azul elétrico (#4de3ff)
- **Secundária**: Roxo (#6f7cff)
- **Background**: Preto (#000)
- **Cards**: Azul escuro (#050b14)

### Elementos Customizáveis
- Título do site
- Descrição do salão
- Horário de funcionamento
- Lista de serviços e preços
- Redes sociais

## 🔒 Segurança

- Validação de formulários
- Proteção contra entradas inválidas
- Tratamento de erros
- Feedback claro para usuários

## 📱 Compatibilidade

Funciona em todos os navegadores modernos:
- Chrome/Edge (recomendado)
- Firefox
- Safari
- Opera

## 🆘 Suporte

Para dúvidas ou problemas:
- Verifique se o JavaScript está habilitado
- Limpe o cache do navegador se necessário
- Certifique-se de estar usando um navegador moderno

## 🔄 Atualizações Futuras

Planejamos adicionar:
- Exportação de agendamentos em PDF
- Templates de sites adicionais
- Integração com Google Calendar
- Sistema de notificações
- Backup/exportação de dados

---

**Desenvolvido com ❤️ para profissionais de beleza**
*Sistema 100% frontend - sem necessidade de servidor*