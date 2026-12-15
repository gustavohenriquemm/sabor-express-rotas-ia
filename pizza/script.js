// Variáveis Globais
let carrinho = [];
let numeroPedidoAtual = 1001;
const TAXA_ENTREGA = 5.00;

// Inicialização
document.addEventListener('DOMContentLoaded', () => {
    carregarCarrinhoDoLocalStorage();
    carregarNumeroPedido();
    updateCartCount();
    initializeEventListeners();
    animateOnScroll();
});

// ====== FUNÇÕES DO MENU MOBILE ======

function toggleMenu() {
    const menu = document.getElementById('mobileMenu');
    const toggle = document.getElementById('menuToggle');
    
    menu.classList.toggle('active');
    toggle.classList.toggle('active');
}

function closeMenu() {
    const menu = document.getElementById('mobileMenu');
    const toggle = document.getElementById('menuToggle');
    
    menu.classList.remove('active');
    toggle.classList.remove('active');
}

// ====== FUNÇÕES DE SCROLL ======

function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        const headerHeight = document.getElementById('header').offsetHeight;
        const sectionPosition = section.offsetTop - headerHeight;
        
        window.scrollTo({
            top: sectionPosition,
            behavior: 'smooth'
        });
    }
    closeMenu();
}

// Header com efeito scroll
let lastScroll = 0;
const header = document.getElementById('header');

window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;
    
    if (currentScroll > 100) {
        header.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.15)';
    } else {
        header.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.1)';
    }
    
    lastScroll = currentScroll;
});

// ====== FUNÇÕES DO CARRINHO ======

function addToCart(nome, preco, tipo) {
    // Verificar se já existe no carrinho
    const itemExistente = carrinho.find(i => i.nome === nome);
    
    if (itemExistente) {
        itemExistente.quantidade++;
    } else {
        carrinho.push({
            nome: nome,
            preco: preco,
            quantidade: 1,
            tipo: tipo
        });
    }
    
    salvarCarrinhoNoLocalStorage();
    updateCartCount();
    
    
    showNotification(`${nome} adicionado ao carrinho!`);
}

function temBebidaNoCarrinho() {
    return carrinho.some(item => item.tipo === 'bebida');
}

function removeFromCart(nome) {
    carrinho = carrinho.filter(item => item.nome !== nome);
    salvarCarrinhoNoLocalStorage();
    updateCartDisplay();
    updateCartCount();
    showNotification('Item removido do carrinho');
}

function updateQuantity(nome, delta) {
    const item = carrinho.find(i => i.nome === nome);
    if (item) {
        item.quantidade += delta;
        if (item.quantidade <= 0) {
            removeFromCart(nome);
        } else {
            salvarCarrinhoNoLocalStorage();
            updateCartDisplay();
            updateCartCount();
        }
    }
}

function updateCartCount() {
    const totalItens = carrinho.reduce((total, item) => total + item.quantidade, 0);
    const cartCountElement = document.getElementById('cartCount');
    if (cartCountElement) {
        cartCountElement.textContent = totalItens;
    }
}

function calcularSubtotal() {
    return carrinho.reduce((total, item) => total + (item.preco * item.quantidade), 0);
}

function calcularTotal() {
    return calcularSubtotal() + TAXA_ENTREGA;
}

function updateCartDisplay() {
    const cartItemsContainer = document.getElementById('cartItems');
    const cartSummary = document.getElementById('cartSummary');
    const cartActions = document.getElementById('cartActions');
    
    if (carrinho.length === 0) {
        cartItemsContainer.innerHTML = `
            <div class="empty-cart">
                <span class="empty-icon"></span>
                <p>Seu carrinho está vazio</p>
            </div>
        `;
        cartSummary.style.display = 'none';
        cartActions.style.display = 'none';
    } else {
        cartItemsContainer.innerHTML = carrinho.map(item => `
            <div class="cart-item">
                <div class="item-info">
                    <div class="item-name">${item.nome}</div>
                    <div class="item-price">R$ ${item.preco.toFixed(2)}</div>
                    <div class="item-controls">
                        <button class="btn-qty" onclick="updateQuantity('${item.nome}', -1)">−</button>
                        <span class="item-qty">${item.quantidade}</span>
                        <button class="btn-qty" onclick="updateQuantity('${item.nome}', 1)">+</button>
                        <button class="btn-remove" onclick="removeFromCart('${item.nome}')">×</button>
                    </div>
                </div>
            </div>
        `).join('');
        
        const subtotal = calcularSubtotal();
        const total = calcularTotal();
        
        document.getElementById('subtotal').textContent = `R$ ${subtotal.toFixed(2)}`;
        document.getElementById('total').textContent = `R$ ${total.toFixed(2)}`;
        
        cartSummary.style.display = 'block';
        cartActions.style.display = 'block';
    }
}

// ====== FUNÇÕES DE MODAIS ======

function abrirCarrinho() {
    updateCartDisplay();
    document.getElementById('cartModal').classList.add('active');
    document.body.style.overflow = 'hidden';
    
    // Verificar se deve mostrar o modal de bebidas

}

function verificarMostrarModalBebidas() {
    const temPizza = carrinho.some(item => item.tipo === 'pizza');
    const temBebida = carrinho.some(item => item.tipo === 'bebida');
    const jaViu = sessionStorage.getItem('bebidaModalVisto');
    
    // Mostrar modal se tem pizza, não tem bebida e ainda não viu o modal nesta sessão
    if (temPizza && !temBebida && !jaViu) {
        setTimeout(() => {
            mostrarPopupBebida();
            sessionStorage.setItem('bebidaModalVisto', 'true');
        }, 800);
    }
}

function fecharCarrinho() {
    document.getElementById('cartModal').classList.remove('active');
    document.body.style.overflow = '';
}

function irParaCheckout() {
    if (carrinho.length === 0) {
        showNotification('Seu carrinho está vazio!');
        return;
    }
    
    fecharCarrinho();
    abrirCheckout();
}

function checkoutAntigo() {
    preencherResumoCheckout();
    resetarEtapas();
    document.getElementById('checkoutModal').classList.add('active');
    document.body.style.overflow = 'hidden';
}

function fecharCheckout() {
    document.getElementById('checkoutModal').classList.remove('active');
    document.body.style.overflow = '';
}

function voltarParaCarrinho() {
    fecharCheckout();
    abrirCarrinho();
}

function preencherResumoCheckout() {
    const resumoPedido = document.getElementById('resumoPedido');
    resumoPedido.innerHTML = carrinho.map(item => `
        <div class="resumo-item">
            <span>${item.quantidade}x ${item.nome}</span>
            <span>R$ ${(item.preco * item.quantidade).toFixed(2)}</span>
        </div>
    `).join('');
    
    const subtotal = calcularSubtotal();
    const total = calcularTotal();
    
    document.getElementById('checkoutSubtotal').textContent = `R$ ${subtotal.toFixed(2)}`;
    document.getElementById('checkoutTotal').textContent = `R$ ${total.toFixed(2)}`;
}

// ====== NAVEGAÇÃO DE ETAPAS ======

let etapaAtual = 1;
const totalEtapas = 4;

function resetarEtapas() {
    etapaAtual = 1;
    atualizarEtapa();
}

function proximaEtapa() {
    if (!validarEtapaAtual()) {
        return;
    }
    
    if (etapaAtual < totalEtapas) {
        etapaAtual++;
        
        // Na última etapa, preencher a revisão
        if (etapaAtual === 4) {
            preencherRevisao();
        }
        
        atualizarEtapa();
    }
}

function voltarEtapa() {
    if (etapaAtual > 1) {
        etapaAtual--;
        atualizarEtapa();
    }
}

function atualizarEtapa() {
    // Atualizar steps do indicador
    document.querySelectorAll('.step').forEach((step, index) => {
        const stepNum = index + 1;
        step.classList.remove('active', 'completed');
        
        if (stepNum === etapaAtual) {
            step.classList.add('active');
        } else if (stepNum < etapaAtual) {
            step.classList.add('completed');
        }
    });
    
    // Mostrar etapa correta
    document.querySelectorAll('.checkout-step').forEach((step, index) => {
        step.classList.remove('active');
        if (index + 1 === etapaAtual) {
            step.classList.add('active');
        }
    });
    
    // Atualizar botões
    const btnPrev = document.querySelector('.btn-prev');
    const btnNext = document.querySelector('.btn-next');
    const btnConfirmar = document.querySelector('.btn-confirmar-pedido');
    
    btnPrev.style.display = etapaAtual > 1 ? 'block' : 'none';
    btnNext.style.display = etapaAtual < totalEtapas ? 'block' : 'none';
    btnConfirmar.style.display = etapaAtual === totalEtapas ? 'block' : 'none';
    
    // Scroll para o topo do modal
    document.querySelector('.checkout-body').scrollTop = 0;
}

function validarEtapaAtual() {
    switch(etapaAtual) {
        case 1:
            const nome = document.getElementById('nome').value.trim();
            const telefone = document.getElementById('telefone').value.trim();
            
            if (!nome) {
                showNotification('Por favor, preencha seu nome');
                return false;
            }
            if (!telefone) {
                showNotification('Por favor, preencha seu telefone');
                return false;
            }
            return true;
            
        case 2:
            const cep = document.getElementById('cep').value.trim();
            const cidade = document.getElementById('cidade').value.trim();
            const rua = document.getElementById('rua').value.trim();
            const numero = document.getElementById('numero').value.trim();
            const bairro = document.getElementById('bairro').value.trim();
            
            if (!cep || !cidade || !rua || !numero || !bairro) {
                showNotification('Por favor, preencha todos os campos obrigatórios do endereço');
                return false;
            }
            return true;
            
        case 3:
            // Pagamento sempre tem uma opção selecionada
            return true;
            
        default:
            return true;
    }
}

function preencherRevisao() {
    // Dados Pessoais
    document.getElementById('reviewNome').textContent = document.getElementById('nome').value;
    document.getElementById('reviewTelefone').textContent = document.getElementById('telefone').value;
    
    // Endereço
    const endereco = `
        ${document.getElementById('rua').value}, ${document.getElementById('numero').value}
        ${document.getElementById('complemento').value ? '- ' + document.getElementById('complemento').value : ''}
        <br>${document.getElementById('bairro').value} - ${document.getElementById('cidade').value}
        <br>CEP: ${document.getElementById('cep').value}
    `;
    document.getElementById('reviewEndereco').innerHTML = endereco;
    
    // Pagamento
    const pagamento = document.querySelector('input[name="pagamento"]:checked').value;
    let textoPagamento = '';
    
    if (pagamento === 'dinheiro') {
        const troco = document.getElementById('troco').value;
        textoPagamento = ` Dinheiro${troco ? ' - Troco para: ' + troco : ' (Sem necessidade de troco)'}`;
    } else if (pagamento === 'cartao') {
        textoPagamento = ' Cartão de Crédito/Débito';
    } else {
        textoPagamento = ' PIX';
    }
    document.getElementById('reviewPagamento').textContent = textoPagamento;
    
    // Itens do Pedido
    const reviewItens = document.getElementById('reviewItens');
    reviewItens.innerHTML = carrinho.map(item => `
        <div class="review-item">
            <span>${item.quantidade}x ${item.nome}</span>
            <span>R$ ${(item.preco * item.quantidade).toFixed(2)}</span>
        </div>
    `).join('');
    
    // Totais
    const subtotal = calcularSubtotal();
    const total = calcularTotal();
    document.getElementById('checkoutSubtotal').textContent = `R$ ${subtotal.toFixed(2)}`;
    document.getElementById('checkoutTotal').textContent = `R$ ${total.toFixed(2)}`;
}

function confirmarPedido() {
    // Coletar dados do formulário
    const dadosCliente = {
        nome: document.getElementById('nome').value,
        telefone: document.getElementById('telefone').value,
        cep: document.getElementById('cep').value,
        cidade: document.getElementById('cidade').value,
        rua: document.getElementById('rua').value,
        numero: document.getElementById('numero').value,
        bairro: document.getElementById('bairro').value,
        complemento: document.getElementById('complemento').value,
        pagamento: document.querySelector('input[name="pagamento"]:checked').value,
        troco: document.getElementById('troco')?.value || ''
    };
    
    // Salvar dados no localStorage
    localStorage.setItem('dadosCliente', JSON.stringify(dadosCliente));
    localStorage.setItem('ultimoPedido', JSON.stringify({
        numero: numeroPedidoAtual,
        itens: carrinho,
        cliente: dadosCliente,
        subtotal: calcularSubtotal(),
        taxaEntrega: TAXA_ENTREGA,
        total: calcularTotal(),
        data: new Date().toISOString()
    }));
    
    // Mostrar modal de sucesso
    fecharCheckout();
    mostrarSucesso();
    
    // Incrementar número do pedido
    numeroPedidoAtual++;
    localStorage.setItem('numeroPedido', numeroPedidoAtual);
}

// ====== FUNÇÕES DE PAGAMENTO ======

function mostrarCamposPagamento() {
    const pagamentoSelecionado = document.querySelector('input[name="pagamento"]:checked').value;
    
    document.getElementById('campoDinheiro').style.display = 'none';
    document.getElementById('campoCartao').style.display = 'none';
    document.getElementById('campoPix').style.display = 'none';
    
    if (pagamentoSelecionado === 'dinheiro') {
        document.getElementById('campoDinheiro').style.display = 'block';
    } else if (pagamentoSelecionado === 'cartao') {
        document.getElementById('campoCartao').style.display = 'block';
    } else if (pagamentoSelecionado === 'pix') {
        document.getElementById('campoPix').style.display = 'block';
    }
}

// ====== FUNÇÕES DO FORMULÁRIO ======

function initializeEventListeners() {
    // O formulário agora é controlado pelos botões de navegação de etapas
    // Não precisa mais do submit event
    
    // Máscaras de input
    const telefoneInput = document.getElementById('telefone');
    if (telefoneInput) {
        telefoneInput.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\D/g, '');
            if (value.length > 11) value = value.slice(0, 11);
            
            if (value.length > 6) {
                value = `(${value.slice(0, 2)}) ${value.slice(2, 7)}-${value.slice(7)}`;
            } else if (value.length > 2) {
                value = `(${value.slice(0, 2)}) ${value.slice(2)}`;
            }
            
            e.target.value = value;
        });
    }
    
    const cepInput = document.getElementById('cep');
    if (cepInput) {
        cepInput.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\D/g, '');
            if (value.length > 8) value = value.slice(0, 8);
            
            if (value.length > 5) {
                value = `${value.slice(0, 5)}-${value.slice(5)}`;
            }
            
            e.target.value = value;
        });
    }
    
    // Fechar menu ao clicar fora
    document.addEventListener('click', (e) => {
        const menu = document.getElementById('mobileMenu');
        const toggle = document.getElementById('menuToggle');
        
        if (menu && toggle && menu.classList.contains('active') && 
            !menu.contains(e.target) && !toggle.contains(e.target)) {
            closeMenu();
        }
    });
}

function mostrarSucesso() {
    document.getElementById('numeroPedido').textContent = `#${numeroPedidoAtual}`;
    document.getElementById('successModal').classList.add('active');
}

function enviarPedidoWhatsApp() {
    const ultimoPedido = JSON.parse(localStorage.getItem('ultimoPedido'));
    
    if (!ultimoPedido) {
        showNotification('Erro ao carregar pedido');
        return;
    }
    
    let mensagem = ` *PEDIDO BELLA NAPOLI* \n\n`;
    mensagem += ` *Pedido #${ultimoPedido.numero}*\n\n`;
    mensagem += `*Itens:*\n`;
    
    ultimoPedido.itens.forEach(item => {
        mensagem += `• ${item.quantidade}x ${item.nome} - R$ ${(item.preco * item.quantidade).toFixed(2)}\n`;
    });
    
    mensagem += `\n *Valores:*\n`;
    mensagem += `Subtotal: R$ ${ultimoPedido.subtotal.toFixed(2)}\n`;
    mensagem += `Taxa de entrega: R$ ${ultimoPedido.taxaEntrega.toFixed(2)}\n`;
    mensagem += `*Total: R$ ${ultimoPedido.total.toFixed(2)}*\n\n`;
    
    mensagem += ` *Cliente:* ${ultimoPedido.cliente.nome}\n`;
    mensagem += ` *Telefone:* ${ultimoPedido.cliente.telefone}\n\n`;
    
    mensagem += ` *Endereço de Entrega:*\n`;
    mensagem += `${ultimoPedido.cliente.rua}, ${ultimoPedido.cliente.numero}\n`;
    mensagem += `${ultimoPedido.cliente.bairro} - ${ultimoPedido.cliente.cidade}\n`;
    mensagem += `CEP: ${ultimoPedido.cliente.cep}\n`;
    
    if (ultimoPedido.cliente.complemento) {
        mensagem += `Complemento: ${ultimoPedido.cliente.complemento}\n`;
    }
    
    mensagem += `\n *Pagamento:* ${formatarFormaPagamento(ultimoPedido.cliente.pagamento)}\n`;
    
    if (ultimoPedido.cliente.pagamento === 'dinheiro' && ultimoPedido.cliente.troco) {
        mensagem += `Troco para: ${ultimoPedido.cliente.troco}\n`;
    }
    
    const mensagemEncoded = encodeURIComponent(mensagem);
    window.open(`https://wa.me/5511999999999?text=${mensagemEncoded}`, '_blank');
}

function formatarFormaPagamento(pagamento) {
    const formas = {
        'dinheiro': ' Dinheiro',
        'cartao': ' Cartão',
        'pix': ' PIX'
    };
    return formas[pagamento] || pagamento;
}

function novoPedido() {
    document.getElementById('successModal').classList.remove('active');
    document.body.style.overflow = '';
    
    // Limpar carrinho
    carrinho = [];
    salvarCarrinhoNoLocalStorage();
    updateCartCount();
    
    // Limpar formulário
    document.getElementById('checkoutForm').reset();
    
    // Scroll para o topo
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
    
    showNotification('Pronto para um novo pedido! ');
}

// ====== POPUP DE BEBIDA ======

function mostrarPopupBebida() {
    document.getElementById('bebidasModal').classList.add('active');
}

function fecharBebidasModal() {
    document.getElementById('bebidasModal').classList.remove('active');
}

function addToCartFromModal(nome, preco, tipo) {
    addToCart(nome, preco, tipo);
    showNotification(`${nome} adicionado ao carrinho! `);
}

function fecharPopupBebida() {
    fecharBebidasModal();
}

function adicionarBebidaPopup(nome, preco) {
    addToCart(nome, preco, 'bebida');
    fecharBebidasModal();
}

// ====== LOCAL STORAGE ======

function salvarCarrinhoNoLocalStorage() {
    localStorage.setItem('carrinho', JSON.stringify(carrinho));
}

function carregarCarrinhoDoLocalStorage() {
    const carrinhoSalvo = localStorage.getItem('carrinho');
    if (carrinhoSalvo) {
        carrinho = JSON.parse(carrinhoSalvo);
    }
}

function carregarNumeroPedido() {
    const numeroSalvo = localStorage.getItem('numeroPedido');
    if (numeroSalvo) {
        numeroPedidoAtual = parseInt(numeroSalvo);
    }
}

// ====== NOTIFICAÇÕES ======

function showNotification(message) {
    const notification = document.getElementById('notification');
    const notificationText = document.getElementById('notificationText');
    
    notificationText.textContent = message;
    notification.classList.add('show');
    
    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}

// ====== ANIMAÇÕES ======

function animateOnScroll() {
    const elements = document.querySelectorAll('.pizza-card, .bebida-card, .diferencial-card');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });
    
    elements.forEach(element => {
        element.style.opacity = '0';
        element.style.transform = 'translateY(30px)';
        element.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(element);
    });
}

// ====== UTILITÁRIOS ======

function formatPrice(price) {
    return `R$ ${price.toFixed(2).replace('.', ',')}`;
}

function logCart() {
    console.log(' Carrinho atual:', carrinho);
    console.log(' Total de itens:', carrinho.reduce((total, item) => total + item.quantidade, 0));
    console.log(' Valor total:', formatPrice(calcularTotal()));
}

// ====== EASTER EGG ======

console.log(`
╔═══════════════════════════════════════╗
║    PIZZARIA BELLA NAPOLI         ║
║                                       ║
║   A melhor pizza da cidade!           ║
║   Sistema de Pedidos v1.0             ║
║   Mobile First | LocalStorage         ║
╚═══════════════════════════════════════╝

Comandos disponíveis:
- logCart() : Ver estado do carrinho
`);

// Performance: Lazy loading de imagens
if ('loading' in HTMLImageElement.prototype) {
    const images = document.querySelectorAll('img');
    images.forEach(img => {
        img.loading = 'lazy';
    });
}

// Prevenir zoom ao duplo toque em botões (iOS)
const buttons = document.querySelectorAll('button, .btn, .contact-btn');
buttons.forEach(button => {
    button.addEventListener('touchstart', function() {
        this.style.transform = 'scale(0.95)';
    });
    
    button.addEventListener('touchend', function() {
        setTimeout(() => {
            this.style.transform = '';
        }, 150);
    });
});

const menu=["Margherita","Calabresa Especial","Quatro Queijos","Frango com Catupiry","Coca-Cola 2L","Guaraná 2L","Suco Natural 500ml","Água Mineral 500ml"];
const room=location.hash.slice(1)||localStorage.sala||crypto.randomUUID().replaceAll('-','');
if(!location.hash)localStorage.sala=room;
let code;
function abrirCheckout(){
 const dialog=document.getElementById('delivery');dialog.showModal();
 document.getElementById('items').textContent=carrinho.map(i=>i.quantidade+' × '+i.nome).join(', ')+' · R$ '+(carrinho.reduce((a,i)=>a+i.preco*i.quantidade,0)+TAXA_ENTREGA).toFixed(2).replace('.',',');
}
document.getElementById('sendOrder').onclick=async function(){
let msg=document.getElementById('message'),n=+document.getElementById('dest').value;
if(!n){msg.textContent='Escolha uma rua.';return}
let q=menu.map(s=>carrinho.find(x=>x.nome===s)?.quantidade||0);
if(q.some(v=>v>9)){msg.textContent='Máximo de 9 unidades por item.';return}
this.disabled=true;msg.textContent='Enviando…';code=code||crypto.randomUUID().replaceAll('-','').slice(0,16);
try{
let r=await fetch('/api/pedidos?room='+room,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:code,n,q})});
if(!r.ok)throw Error(r.status===409?'Fila cheia. Solicite outro link à pizzaria.':'Não foi possível confirmar. Tente novamente.');
let data=await r.json();carrinho=[];salvarCarrinhoNoLocalStorage();updateCartCount();
document.getElementById('delivery').close();document.getElementById('receipt').textContent='Pedido #'+data.id.slice(-5).toUpperCase()+' enviado ao Sabor Express!';document.getElementById('done').showModal();code=null;msg.textContent=''
}catch(e){msg.textContent=e.message}finally{this.disabled=false}};


// Busca avançada de endereço (CEP ViaCEP + Embu das Artes, Taboão da Serra e Pirajuçara)
(function initAdvancedAddressSearch() {
  const destSel = document.getElementById('dest');
  const cepEl = document.getElementById('delCep');
  const btnCep = document.getElementById('btnCep');
  const cidadeEl = document.getElementById('delCidade');
  const bairroEl = document.getElementById('delBairro');
  const buscaEl = document.getElementById('delBusca');
  const suggestEl = document.getElementById('delSuggest');
  const statusEl = document.getElementById('delStatus');
  if (!destSel || !buscaEl || !suggestEl || typeof destSel.options === 'undefined') return;

  const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

  // Base combinada: todas as ruas do grafo de Embu das Artes + principais vias de Taboão da Serra e Pirajuçara
  const embuStreets = Array.from(destSel.options)
    .filter((o) => o.value)
    .map((o) => ({ label: o.text, bairro: 'Região Central', cidade: 'Embu das Artes', uf: 'SP', node: o.value }));

  const regionalStreets = [
    { label: 'Estrada Kizaemon Takeuti', bairro: 'Pirajuçara', cidade: 'Taboão da Serra', uf: 'SP', node: '2502' },
    { label: 'Avenida Aprígio Bezerra da Silva (BR-116)', bairro: 'Parque Assunção / Centro', cidade: 'Taboão da Serra', uf: 'SP', node: '2567' },
    { label: 'Avenida Paulo Ayres', bairro: 'Parque Pinheiros', cidade: 'Taboão da Serra', uf: 'SP', node: '2502' },
    { label: 'Estrada São Francisco', bairro: 'Jardim Henriqueta', cidade: 'Taboão da Serra', uf: 'SP', node: '2567' },
    { label: 'Avenida José André de Moraes', bairro: 'Jardim Monte Alegre', cidade: 'Taboão da Serra', uf: 'SP', node: '2502' },
    { label: 'Rua do Tesouro', bairro: 'Parque Industrial / Centro', cidade: 'Taboão da Serra', uf: 'SP', node: '2567' },
    { label: 'Avenida Intercontinental', bairro: 'Jardim Intercontinental', cidade: 'Taboão da Serra', uf: 'SP', node: '2502' },
    { label: 'Rua Jovina de Carvalho Dau', bairro: 'Jardim Maria Rosa', cidade: 'Taboão da Serra', uf: 'SP', node: '2567' },
    { label: 'Avenida Cid Nelson Jordano', bairro: 'Jardim Salete', cidade: 'Taboão da Serra', uf: 'SP', node: '2502' },
    { label: 'Rua Henrique Robba', bairro: 'Jardim Mituzi', cidade: 'Taboão da Serra', uf: 'SP', node: '2502' },
    { label: 'Avenida Ibirama', bairro: 'Parque Industrial Daci / Pirajuçara', cidade: 'Taboão da Serra', uf: 'SP', node: '2579' },
    { label: 'Rua Luís Antônio de Andrade Vieira', bairro: 'Jardim Trianon', cidade: 'Taboão da Serra', uf: 'SP', node: '2502' },
    { label: 'Avenida Aimará', bairro: 'Parque Pirajuçara', cidade: 'Embu das Artes', uf: 'SP', node: '2579' },
    { label: 'Estrada de Itapecerica (Pirajuçara)', bairro: 'Pirajuçara / Campo Limpo', cidade: 'Pirajuçara', uf: 'SP', node: '2579' },
    { label: 'Rua Augusto de Almeida Batista', bairro: 'Jardim São Marcos', cidade: 'Embu das Artes', uf: 'SP', node: '2502' },
    { label: 'Avenida Rotary', bairro: 'Parque Luiza / Centro', cidade: 'Embu das Artes', uf: 'SP', node: '2139' },
    { label: 'Avenida Jorge Alfredo Camasmie', bairro: 'Parque Industrial', cidade: 'Embu das Artes', uf: 'SP', node: '2567' },
    { label: 'Avenida Hélio Ossamu Daikuara', bairro: 'Jardim Vista Alegre', cidade: 'Embu das Artes', uf: 'SP', node: '2502' },
  ];

  const allAddresses = [...embuStreets, ...regionalStreets];
  const numeroEl = document.getElementById('delNumero');
  let searchTimer = null;
  let searchSeq = 0;

  function setStatus(text, kind) {
    if (!statusEl) return;
    statusEl.textContent = text;
    statusEl.className = 'del-status' + (kind ? ' ' + kind : '');
  }

  function mapToNearestNode(streetName, cityName, bairroName) {
    const q = norm(streetName);
    const exact = embuStreets.find((s) => norm(s.label) === q || (q.length > 4 && norm(s.label).includes(q)));
    if (exact) return exact.node;
    const reg = regionalStreets.find((s) => norm(s.label).includes(q) || (bairroName && norm(s.bairro).includes(norm(bairroName))));
    if (reg) return reg.node;
    const c = norm(cityName) + ' ' + norm(bairroName);
    if (c.includes('pirajucara')) return '2579';
    if (c.includes('taboao')) return '2502';
    if (c.includes('magal') || c.includes('tingidor') || c.includes('carmem')) return '2139';
    return '2437';
  }

  function applySelection(item) {
    buscaEl.value = item.label;
    if (bairroEl && item.bairro) bairroEl.value = item.bairro;
    if (cidadeEl && item.cidade) {
      const cn = norm(item.cidade + ' ' + (item.bairro || ''));
      if (cn.includes('pirajucara')) cidadeEl.value = 'Pirajuçara';
      else if (cn.includes('taboao')) cidadeEl.value = 'Taboão da Serra';
      else cidadeEl.value = 'Embu das Artes';
    }
    if (cepEl && item.cep && !cepEl.value) cepEl.value = item.cep;
    if (numeroEl && item.numero && !numeroEl.value) numeroEl.value = item.numero;
    destSel.value = item.node;
    suggestEl.classList.remove('open');
    const optText = destSel.options[destSel.selectedIndex]?.text || item.label;
    setStatus('✓ Endereço selecionado: ' + item.label + (item.bairro ? ' · ' + item.bairro : '') + ' (' + item.cidade + ' - SP) · Rota: ' + optText, 'ok');
  }

  function showSuggestionItems(items) {
    suggestEl.innerHTML = '';
    if (!items.length) {
      suggestEl.classList.remove('open');
      return;
    }
    for (const item of items.slice(0, 10)) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'del-suggest-item';
      btn.innerHTML = item.label + '<small>' + (item.bairro || 'Região') + ' · ' + item.cidade + ' - ' + (item.uf || 'SP') + (item.cep ? ' · CEP ' + item.cep : '') + '</small>';
      btn.onclick = () => applySelection(item);
      suggestEl.appendChild(btn);
    }
    suggestEl.classList.add('open');
  }

  async function searchRemoteStreets(rawQuery, seq, localMatches) {
    try {
      const resp = await fetch('/api/buscar-rua?q=' + encodeURIComponent(rawQuery));
      if (!resp.ok || seq !== searchSeq) return;
      const rows = await resp.json();
      if (!Array.isArray(rows) || seq !== searchSeq) return;
      const merged = [...localMatches];
      const seen = new Set(merged.map((m) => norm(m.label + '|' + m.cidade)));
      for (const row of rows) {
        const key = norm(row.label + '|' + row.cidade);
        if (seen.has(key)) continue;
        seen.add(key);
        merged.push({
          ...row,
          node: mapToNearestNode(row.label, row.cidade, row.bairro),
        });
      }
      if (merged.length) {
        showSuggestionItems(merged);
      } else {
        suggestEl.innerHTML = '<div style="padding:10px 12px;font-size:13px;color:#64748b">Nenhuma rua encontrada no raio de Embu das Artes, Taboão da Serra e Pirajuçara.</div>';
        suggestEl.classList.add('open');
      }
    } catch {}
  }

  function renderSuggestions(query) {
    const raw = String(query || '').trim();
    const numMatch = raw.match(/^(.*?)[\s,]+(\d+[a-zA-Z]?)$/);
    const streetQuery = (numMatch ? numMatch[1] : raw).trim();
    const typedNum = numMatch ? numMatch[2] : '';
    const q = norm(streetQuery);
    const cityFilter = cidadeEl ? norm(cidadeEl.value) : '';

    const localMatches = allAddresses
      .filter((it) => {
        const hay = norm(it.label + ' ' + it.bairro + ' ' + it.cidade);
        return !q ? (!cityFilter || hay.includes(cityFilter)) : hay.includes(q);
      })
      .map((it) => (typedNum ? { ...it, numero: typedNum } : it));

    showSuggestionItems(localMatches);

    clearTimeout(searchTimer);
    if (q.length >= 3) {
      if (!localMatches.length) {
        suggestEl.innerHTML = '<div style="padding:10px 12px;font-size:13px;color:#64748b">Buscando ruas em Embu das Artes, Taboão da Serra e Pirajuçara…</div>';
        suggestEl.classList.add('open');
      }
      const seq = ++searchSeq;
      searchTimer = setTimeout(() => searchRemoteStreets(raw, seq, localMatches), 250);
    }
  }

  buscaEl.addEventListener('input', () => renderSuggestions(buscaEl.value));
  buscaEl.addEventListener('focus', () => renderSuggestions(buscaEl.value));
  document.addEventListener('click', (e) => {
    if (!suggestEl.contains(e.target) && e.target !== buscaEl) suggestEl.classList.remove('open');
  });

  async function lookupCep() {
    const raw = String(cepEl?.value || '').replace(/\D/g, '');
    if (raw.length !== 8) {
      setStatus('Informe um CEP válido com 8 dígitos (ex.: 06803-000 ou 06754-000).', 'warn');
      return;
    }
    setStatus('Buscando CEP ' + raw.slice(0, 5) + '-' + raw.slice(5) + '…', '');
    try {
      const resp = await fetch('https://viacep.com.br/ws/' + raw + '/json/');
      const data = await resp.json();
      if (data.erro) {
        setStatus('CEP não encontrado. Você pode buscar a rua manualmente abaixo.', 'warn');
        return;
      }
      const cidade = data.localidade || 'Embu das Artes';
      const bairro = data.bairro || '';
      const rua = data.logradouro || '';
      const uf = data.uf || 'SP';
      const cNorm = norm(cidade + ' ' + bairro);
      const inRadius = uf === 'SP' && (
        cNorm.includes('embu') ||
        cNorm.includes('taboao') ||
        cNorm.includes('pirajucara') ||
        cNorm.includes('campo limpo') ||
        cNorm.includes('capao redondo')
      );
      if (cidadeEl) {
        if (cNorm.includes('pirajucara')) cidadeEl.value = 'Pirajuçara';
        else if (cNorm.includes('taboao')) cidadeEl.value = 'Taboão da Serra';
        else cidadeEl.value = 'Embu das Artes';
      }
      if (bairroEl) bairroEl.value = bairro;
      if (rua) buscaEl.value = rua;
      const node = mapToNearestNode(rua, cidade, bairro);
      destSel.value = node;
      const optText = destSel.options[destSel.selectedIndex]?.text || '';
      if (inRadius) {
        setStatus('✓ CEP localizado: ' + (rua ? rua + ', ' : '') + bairro + ' — ' + cidade + '/' + uf + ' · Rota: ' + optText, 'ok');
      } else {
        setStatus('⚠ CEP fora do raio principal (' + cidade + '/' + uf + '). Raio atendido: Embu das Artes, Taboão da Serra e Pirajuçara.', 'warn');
      }
    } catch {
      setStatus('Não foi possível consultar o CEP agora. Use a busca por rua abaixo.', 'warn');
    }
  }

  if (btnCep) btnCep.onclick = lookupCep;
  if (cepEl) {
    cepEl.addEventListener('input', () => {
      const digits = cepEl.value.replace(/\D/g, '').slice(0, 8);
      cepEl.value = digits.length > 5 ? digits.slice(0, 5) + '-' + digits.slice(5) : digits;
      if (digits.length === 8) lookupCep();
    });
  }
})();
