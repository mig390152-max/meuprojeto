
    // --- CONFIGURAÇÃO DO FRONT-END ---
const mp = new MercadoPago('APP_USR-fb142d33-9693-4a95-8cca-079d9d88b8c4');

let carrinho = [];

/* ==================================================
   DOM CARREGADO
================================================== */
document.addEventListener("DOMContentLoaded", () => {
    // Inicializa os eventos de clique dos botões de pagamento
    const btnPix = document.getElementById("btnPix");
    const btnDebito = document.getElementById("btnCartaoDebito");
    const btnCredito = document.getElementById("btnCartaoCredito");

    if (btnPix) btnPix.addEventListener("click", () => criarPagamento("pix"));
    if (btnDebito) btnDebito.addEventListener("click", () => criarPagamento("debito"));
    if (btnCredito) btnCredito.addEventListener("click", () => criarPagamento("credito"));

    // Seletores de UI
    const btnMasculino = document.getElementById("btnMasculino");
    const btnFeminino = document.getElementById("btnFeminino");
    const secMasculinos = document.getElementById("masculinos");
    const secFemininos = document.getElementById("femininos");
    const campoBusca = document.getElementById("campoBusca");

    /* LÓGICA DE ABAS E BUSCA */
    function filtrarProdutos() {
        const termo = campoBusca.value.toLowerCase();
        const cards = document.querySelectorAll(".card-produto");

        cards.forEach(card => {
            const nome = card.querySelector("h3").textContent.toLowerCase();
            card.style.display = nome.includes(termo) ? "flex" : "none";
        });

        if (termo.length > 0) {
            secMasculinos.style.display = "block";
            secFemininos.style.display = "block";
        } else {
            resetaVisualAbas();
        }
    }

    function resetaVisualAbas() {
        if (secMasculinos.classList.contains("ativo")) {
            secMasculinos.style.display = "block";
            secFemininos.style.display = "none";
        } else if (secFemininos.classList.contains("ativo")) {
            secFemininos.style.display = "block";
            secMasculinos.style.display = "none";
        }
    }

    if (btnMasculino && btnFeminino) {
        btnMasculino.addEventListener("click", e => {
            e.preventDefault();
            campoBusca.value = "";
            secMasculinos.classList.add("ativo");
            secFemininos.classList.remove("ativo");
            resetaVisualAbas();
            secMasculinos.scrollIntoView({ behavior: "smooth" });
        });

        btnFeminino.addEventListener("click", e => {
            e.preventDefault();
            campoBusca.value = "";
            secFemininos.classList.add("ativo");
            secMasculinos.classList.remove("ativo");
            resetaVisualAbas();
            secFemininos.scrollIntoView({ behavior: "smooth" });
        });
    }

    if (campoBusca) {
        campoBusca.addEventListener("input", filtrarProdutos);
    }

    /* CARRINHO */
    const modalCarrinho = document.getElementById("modalCarrinho");
    const fecharCarrinho = document.getElementById("fecharCarrinho");
    const iconeCarrinho = document.querySelector(".icon-carrinho");

    document.querySelectorAll(".btn-comprar").forEach(botao => {
        botao.addEventListener("click", e => {
            e.preventDefault();
            carrinho.push({
                nome: botao.dataset.nome,
                preco: parseFloat(botao.dataset.preco)
            });
            atualizarCarrinho();
        });
    });

    if (iconeCarrinho) iconeCarrinho.onclick = () => modalCarrinho.classList.add("ativo");
    if (fecharCarrinho) fecharCarrinho.onclick = () => modalCarrinho.classList.remove("ativo");

    /* ZOOM IMAGEM */
    document.querySelectorAll('.card-produto img').forEach(img => {
        img.addEventListener('click', () => {
            const modal = document.getElementById('modalImagem');
            const imgModal = document.getElementById('imagemModal');
            if (modal && imgModal) {
                imgModal.src = img.src;
                modal.classList.add('ativo');
            }
        });
    });

    const modalImg = document.getElementById('modalImagem');
    if (modalImg) {
        modalImg.addEventListener('click', (e) => {
            if (e.target.classList.contains('fechar-modal') || e.target === modalImg) {
                modalImg.classList.remove('ativo');
            }
        });
    }
});

/* ==================================================
   FUNÇÕES GLOBAIS
================================================== */
function atualizarCarrinho() {
    const contador = document.getElementById("cart-count");
    const lista = document.getElementById("listaCarrinho");
    const totalSpan = document.getElementById("totalCarrinho");

    if (!contador || !lista || !totalSpan) return;

    contador.textContent = carrinho.length;
    lista.innerHTML = "";
    let total = 0;

    carrinho.forEach((item, index) => {
        total += item.preco;
        lista.innerHTML += `
            <div class="item-carrinho">
                <span>${item.nome}</span>
                <span>
                    R$ ${item.preco.toFixed(2)}
                    <button class="btn-remover" onclick="removerItem(${index})">✕</button>
                </span>
            </div>
        `;
    });
    totalSpan.textContent = `R$ ${total.toFixed(2)}`;
}

window.removerItem = index => {
    carrinho.splice(index, 1);
    atualizarCarrinho();
};

function calcularTotal() {
    return carrinho.reduce((total, item) => total + item.preco, 0);
}

function finalizarCompra() {
    if (carrinho.length === 0) return alert("Carrinho vazio!");
    document.getElementById("modalCarrinho").classList.remove("ativo");
    document.querySelector(".modal-checkout").classList.add("ativo");
    document.getElementById("totalCheckout").textContent = calcularTotal().toFixed(2);
}

function fecharCheckout() {
    document.querySelector(".modal-checkout").classList.remove("ativo");
    document.getElementById("modalCarrinho").classList.add("ativo");
}

function abrirPagamento() {
    const campos = ["nomeCliente", "telefoneCliente", "cep", "cidade", "bairro", "rua", "numero"];
    let erro = false;

    campos.forEach(id => {
        if (!document.getElementById(id).value.trim()) erro = true;
    });

    if (erro) {
        alert("Por favor, preencha todos os campos de entrega!");
        return;
    }

    document.querySelector(".modal-checkout").classList.remove("ativo");
    const modalMetodos = document.getElementById("modalMetodos");
    if (modalMetodos) modalMetodos.classList.add("ativo");
}

function fecharMetodos() {
    document.getElementById("modalMetodos").classList.remove("ativo");
    document.querySelector(".modal-checkout").classList.add("ativo");
}

/* ==================================================
   LÓGICA DE PAGAMENTO (INTEGRAÇÃO COM BACKEND)
================================================== */
async function criarPagamento(metodo) {
    const containerPrincipal = document.querySelector(".pagamento-box");
    
    // Se for Cartão (Crédito ou Débito), chama o formulário profissional
    if (metodo === "credito" || metodo === "debito") {
        document.querySelector(".metodos-container").innerHTML = "<h3>Carregando formulário seguro...</h3>";
        abrirCardBrick();
        return;
    }

    // LÓGICA DO PIX
    containerPrincipal.innerHTML = `<div style="color:white;text-align:center;"><h2>Gerando seu código Pix...</h2><p>Só um momento.</p></div>`;

    // 1. PREPARA OS DADOS CORRETOS PARA O SERVIDOR
    const dadosParaEnviar = {
        items: carrinho.map(item => ({
            title: item.nome,
            quantity: 1,
            currency_id: "BRL",
            unit_price: item.preco
        })),
        payer: {
            email: "comprador@email.com", // Em produção, pegue do form
            identification: { type: "CPF", number: "49010594831" }
        }
    };

    try {
        // 2. ENVIA OS DADOS CORRETOS
        const response = await fetch("http://localhost:3000/create_preference", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(dadosParaEnviar)
        });

        // 3. PROCESSA A RESPOSTA (MELHORADO)
        const result = await response.json();
        console.log("Resposta recebida do servidor:", result);

        // Verifica se o Mercado Pago retornou os dados do Pix
        if (result.point_of_interaction && result.point_of_interaction.transaction_data) {
            const qrCodeBase64 = result.point_of_interaction.transaction_data.qr_code_base64;
            const qrCode = result.point_of_interaction.transaction_data.qr_code;

            containerPrincipal.innerHTML = `
                <div style="text-align:center; color:white; padding:10px;">
                    <h2 style="color:#00ff88;">PIX GERADO</h2>
                    <img src="data:image/png;base64,${qrCodeBase64}" style="width:180px; margin:10px; border-radius:10px;"/>
                    <p style="font-size:12px;">Copie o código abaixo:</p>
                    <textarea id="pixLink" readonly style="width:100%; height:50px; color:black;">${qrCode}</textarea>
                    <button onclick="copiarCodigo()" style="width:100%; background:#00ff88; color:black; font-weight:bold; padding:12px; border:none; border-radius:5px; margin-top:10px;">COPIAR PIX</button>
                    <p id="statusPagamento" style="margin-top:10px; color:#fbc02d;">Aguardando pagamento...</p>
                </div>`;
            
            if (typeof verificarStatus === "function") verificarStatus(result.id);
        
        } else if (result.id) {
            alert("Pagamento criado com sucesso, mas o QR Code não foi gerado automaticamente. ID: " + result.id);
        } else {
            alert("Erro ao criar pagamento: " + JSON.stringify(result));
        }

    } catch (e) {
        alert("Erro de conexão com o servidor. Verifique se o Node está rodando.");
        console.error(e);
    }
}

// FORMULÁRIO ILIMITADO DE CARTÃO (FORA DA FUNÇÃO CRIARPAGAMENTO)
async function abrirCardBrick() {
    const bricksBuilder = mp.bricks();
    const total = calcularTotal();

    await bricksBuilder.create("payment", "mpContainer", {
        initialization: { amount: total },
        customization: {
            paymentMethods: {
                creditCard: "all",
                debitCard: "all",
                maxInstallments: 12
            },
        },
        callbacks: {
            onReady: () => {
                document.querySelector(".metodos-container").style.display = "none";
            },
            onSubmit: ({ formData }) => {
                return new Promise((resolve, reject) => {
                    fetch("http://localhost:3000/create_preference", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify(formData),
                    })
                        .then((res) => res.json())
                        .then((result) => {
                            if (result.status === "approved") {
                                alert("✅ Pagamento Aprovado com Sucesso!");
                                location.reload();
                            } else {
                                alert("❌ Pagamento Recusado. Tente outro cartão.");
                            }
                            resolve();
                        })
                        .catch(() => {
                            alert("Erro no servidor.");
                            reject();
                        });
                });
            }
        },
    });
}


const express = require('express');
const cors = require('cors');
const { MercadoPagoConfig, Payment } = require('mercadopago');

const app = express();
app.use(express.json());
app.use(cors());

const client = new MercadoPagoConfig({ 
    accessToken: 'APP_USR-6409433811472605-021821-cc2a9980e30adc17178b11656fa6b71e-3203099655' 
});

// Substitua ou adicione no seu app.js
app.post("/process_payment", async (req, res) => {
    const { Payment } = require('mercadopago');
    const payment = new Payment(client);

    try {
        const body = {
            transaction_amount: req.body.transaction_amount,
            token: req.body.token,
            description: req.body.description,
            installments: req.body.installments,
            payment_method_id: req.body.payment_method_id,
            issuer_id: req.body.issuer_id,
            payer: {
                email: req.body.payer.email,
                identification: req.body.payer.identification
            },
        };

        const result = await payment.create({ body });
        res.status(201).json(result);
    } catch (error) {
        console.error("Erro ao processar:", error);
        res.status(500).json(error);
    }
});

// Adicione isso no seu app.js
app.get("/check_payment/:id", async (req, res) => {
    const { Payment } = require('mercadopago');
    const payment = new Payment(client);
    
    try {
        const result = await payment.get({ id: req.params.id });
        res.json({ status: result.status });
    } catch (error) {
        res.status(500).json(error);
    }
});

app.listen(3000, () => console.log("Servidor rodando na porta 3000"));
