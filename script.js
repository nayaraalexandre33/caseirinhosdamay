/**
 * ============================================================
 * CASEIRINHOS DA MAY — script.js
 * Lógica principal:
 *   1. Navbar com efeito ao rolar
 *   2. Scroll-reveal de seções
 *   3. Máscara de telefone
 *   4. Validação de formulário
 *   5. Geração e envio do pedido via WhatsApp
 * ============================================================
 */

// ============================================================
// 1. NAVBAR — adiciona classe "scrolled" ao rolar a página
// ============================================================
const mainNav = document.getElementById('mainNav');

window.addEventListener('scroll', () => {
  if (window.scrollY > 60) {
    mainNav.classList.add('scrolled');
  } else {
    mainNav.classList.remove('scrolled');
  }
});


// ============================================================
// 2. SCROLL REVEAL — anima elementos ao entrarem no viewport
// ============================================================

// Seleciona todas as seções e cards que devem ser revelados
const revealTargets = document.querySelectorAll(
  '.section-sobre .row, .menu-category, .diferencial-card, .depo-card, .pedido-card'
);

// Adiciona a classe base "reveal" em todos os elementos-alvo
revealTargets.forEach(el => el.classList.add('reveal'));

// Configura o IntersectionObserver para ativar a animação
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        // Para de observar após revelar (otimização de performance)
        revealObserver.unobserve(entry.target);
      }
    });
  },
  {
    threshold: 0.12,      // Ativa quando 12% do elemento está visível
    rootMargin: '0px 0px -40px 0px'  // Antecipa um pouco a animação
  }
);

revealTargets.forEach(el => revealObserver.observe(el));


// ============================================================
// 3. MÁSCARA DE TELEFONE — formata enquanto o usuário digita
// ============================================================
const telefoneInput = document.getElementById('telefone');

if (telefoneInput) {
  telefoneInput.addEventListener('input', (e) => {
    // Remove tudo que não é número
    let val = e.target.value.replace(/\D/g, '');

    // Aplica a máscara (xx) xxxxx-xxxx
    if (val.length <= 11) {
      val = val
        .replace(/^(\d{2})/, '($1) ')
        .replace(/(\d{5})(\d)/, '$1-$2');
    }

    e.target.value = val;
  });
}


// ============================================================
// 4. DEFINIÇÃO DA DATA MÍNIMA (hoje) no campo de data
// ============================================================
const dataInput = document.getElementById('data');

if (dataInput) {
  const hoje = new Date();
  // Formata para YYYY-MM-DD (padrão do input[type="date"])
  const dd = String(hoje.getDate()).padStart(2, '0');
  const mm = String(hoje.getMonth() + 1).padStart(2, '0');
  const yyyy = hoje.getFullYear();
  dataInput.min = `${yyyy}-${mm}-${dd}`;
}


// ============================================================
// 5. ENVIAR PEDIDO VIA WHATSAPP
// ============================================================

/**
 * Valida os campos do formulário.
 * Retorna { valido: boolean, erro: string }
 */
function validarFormulario() {
  const nome     = document.getElementById('nome').value.trim();
  const telefone = document.getElementById('telefone').value.trim();
  const sabor    = document.getElementById('sabor').value;
  const tamanho  = document.querySelector('input[name="tamanho"]:checked');
  const data     = document.getElementById('data').value;

  if (!nome)            return { valido: false, erro: 'Por favor, informe seu nome. 💜' };
  if (!telefone || telefone.replace(/\D/g, '').length < 10)
                        return { valido: false, erro: 'Telefone inválido. Informe DDD + número.' };
  if (!sabor)           return { valido: false, erro: 'Escolha o sabor do bolo.' };
  if (!tamanho)         return { valido: false, erro: 'Selecione o tamanho: Médio ou Grande.' };
  if (!data)            return { valido: false, erro: 'Informe a data de entrega desejada.' };

  return { valido: true, erro: '' };
}


/**
 * Formata a data do input (YYYY-MM-DD) para o formato brasileiro (DD/MM/YYYY).
 */
function formatarData(dataISO) {
  const [ano, mes, dia] = dataISO.split('-');
  return `${dia}/${mes}/${ano}`;
}


/**
 * Função principal — chamada pelo botão "Enviar Pedido".
 * Valida, monta a mensagem e abre o WhatsApp.
 */
function enviarPedido() {
  const errorDiv = document.getElementById('formError');
  const errorMsg = document.getElementById('errorMsg');

  // --- Validação ---
  const { valido, erro } = validarFormulario();

  if (!valido) {
    // Mostra a mensagem de erro
    errorMsg.textContent = erro;
    errorDiv.style.display = 'flex';

    // Rola suavemente até o erro
    errorDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }

  // Esconde erro se estava visível
  errorDiv.style.display = 'none';

  // --- Coleta os valores ---
  const nome     = document.getElementById('nome').value.trim();
  const telefone = document.getElementById('telefone').value.trim();
  const sabor    = document.getElementById('sabor').value;
  const tamanho  = document.querySelector('input[name="tamanho"]:checked').value;
  const data     = formatarData(document.getElementById('data').value);
  const obs      = document.getElementById('obs').value.trim() || 'Nenhuma';

  // --- Monta a mensagem formatada ---
  const mensagem = [
    '🧁 *Olá! Gostaria de fazer um pedido:*',
    '',
    `👤 *Nome:* ${nome}`,
    `📱 *Telefone:* ${telefone}`,
    `🍰 *Sabor:* ${sabor}`,
    `📏 *Tamanho:* ${tamanho}`,
    `📅 *Data de entrega:* ${data}`,
    `📝 *Observações:* ${obs}`,
    '',
    '✨ _Pedido enviado pelo site Caseirinhos Da May_'
  ].join('\n');

  // --- Codifica para URL e monta o link do WhatsApp ---
  const numero = '5583991256508';
  const urlWhatsApp = `https://wa.me/${numero}?text=${encodeURIComponent(mensagem)}`;

  // --- Abre o WhatsApp em nova aba ---
  window.open(urlWhatsApp, '_blank');
}


// ============================================================
// 6. NAVEGAÇÃO SUAVE — fecha o menu mobile ao clicar em um link
// ============================================================
document.querySelectorAll('.navbar-nav .nav-link').forEach(link => {
  link.addEventListener('click', () => {
    // Fecha o menu mobile (Bootstrap collapse)
    const navMenu = document.getElementById('navMenu');
    if (navMenu && navMenu.classList.contains('show')) {
      const bsCollapse = bootstrap.Collapse.getInstance(navMenu);
      if (bsCollapse) bsCollapse.hide();
    }
  });
});


// ============================================================
// 7. ACTIVE LINK — destaca o item do menu conforme a seção visível
// ============================================================
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.navbar-nav .nav-link');

const activeLinkObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        // Remove 'active' de todos
        navLinks.forEach(l => l.classList.remove('active'));

        // Adiciona 'active' no link correspondente
        const id = entry.target.id;
        const activeLink = document.querySelector(`.navbar-nav a[href="#${id}"]`);
        if (activeLink) activeLink.classList.add('active');
      }
    });
  },
  {
    threshold: 0.4,
    rootMargin: '-80px 0px 0px 0px'
  }
);

sections.forEach(section => activeLinkObserver.observe(section));
