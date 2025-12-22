const API_BASE = "/api";

let currentUser = null;
let authToken = null;

// Geolocalização
let clientLocation = null;    // { lat, lng }
let providerLocation = null;  // { lat, lng }

// ELEMENTOS

const screenAuth = document.getElementById("screen-auth");
const screenClientHome = document.getElementById("screen-client-home");
const screenProviderHome = document.getElementById("screen-provider-home");
const screenClientOrders = document.getElementById("screen-client-orders");
const screenProviderProfile = document.getElementById("screen-provider-profile");

// Estado do perfil visualizado
let currentViewingProvider = null;

const authMsg = document.getElementById("auth-message");
const clientMsg = document.getElementById("client-message");
const providerMsg = document.getElementById("provider-message");

// cadastro
const regName = document.getElementById("reg-name");
const regEmail = document.getElementById("reg-email");
const regPhone = document.getElementById("reg-phone");
const regPassword = document.getElementById("reg-password");
const regRole = document.getElementById("reg-role");

// login
const loginEmail = document.getElementById("login-email");
const loginPassword = document.getElementById("login-password");

const btnRegister = document.getElementById("btn-register");
const btnLogin = document.getElementById("btn-login");

// CLIENTE
const clientCategory = document.getElementById("client-category");
const clientCity = document.getElementById("client-city");
const clientNeighborhood = document.getElementById("client-neighborhood");
const btnClientSearch = document.getElementById("btn-client-search");
const clientProvidersSection = document.getElementById("client-providers");
const providersList = document.getElementById("providers-list");
const btnClientOrders = document.getElementById("btn-client-orders");
const btnLogoutClient = document.getElementById("btn-logout-client");
const clientOrdersList = document.getElementById("client-orders-list");
const btnBackClientHome = document.getElementById("btn-back-client-home");

// PRESTADOR
const provCategory = document.getElementById("prov-category");
const provCity = document.getElementById("prov-city");
const provNeighborhood = document.getElementById("prov-neighborhood");
const provPrice = document.getElementById("prov-price");
const provBio = document.getElementById("prov-bio");
const btnSaveProvider = document.getElementById("btn-save-provider");
const providerOrdersList = document.getElementById("provider-orders-list");
const btnProviderOrders = document.getElementById("btn-provider-orders");
const btnLogoutProvider = document.getElementById("btn-logout-provider");
const providerBadgeStatus = document.getElementById("provider-badge-status");

// CHIPS DE CATEGORIA
const chipCategories = document.getElementById("chip-categories");

// BOTTOM NAV CLIENTE
const navClientHome = document.getElementById("nav-client-home");
const navClientOrders = document.getElementById("nav-client-orders");

// BOTTOM NAV PRESTADOR
const navProviderHome = document.getElementById("nav-provider-home");
const navProviderOrders = document.getElementById("nav-provider-orders");

// GEOLOCALIZAÇÃO
const btnClientUseLocation = document.getElementById("btn-client-use-location");
const btnProvUseLocation = document.getElementById("btn-prov-use-location");

// ====== HELPERS UI ======

function showScreen(name) {
  screenAuth.classList.add("hidden");
  screenClientHome.classList.add("hidden");
  screenProviderHome.classList.add("hidden");
  screenClientOrders.classList.add("hidden");
  if (screenProviderProfile) screenProviderProfile.classList.add("hidden");

  if (name === "auth") screenAuth.classList.remove("hidden");
  if (name === "client-home") screenClientHome.classList.remove("hidden");
  if (name === "provider-home") screenProviderHome.classList.remove("hidden");
  if (name === "client-orders") screenClientOrders.classList.remove("hidden");
  if (name === "provider-profile") screenProviderProfile.classList.remove("hidden");
}

function saveSession(user, token) {
  currentUser = user;
  authToken = token;
  localStorage.setItem("pronto_user", JSON.stringify(user));
  localStorage.setItem("pronto_token", token);
}

function loadSession() {
  try {
    const u = localStorage.getItem("pronto_user");
    const t = localStorage.getItem("pronto_token");
    if (u && t) {
      currentUser = JSON.parse(u);
      authToken = t;
      if (currentUser.role === "cliente") {
        showScreen("client-home");
      } else if (currentUser.role === "prestador") {
        showScreen("provider-home");
        loadProviderProfile();
        loadProviderOrders();
      } else {
        showScreen("auth");
      }
    } else {
      showScreen("auth");
    }
  } catch (e) {
    console.error(e);
    showScreen("auth");
  }
}

function logout() {
  currentUser = null;
  authToken = null;
  localStorage.removeItem("pronto_user");
  localStorage.removeItem("pronto_token");
  showScreen("auth");
}

// chamada API com token
async function api(path, options = {}) {
  const headers = options.headers || {};
  headers["Content-Type"] = "application/json";
  if (authToken) {
    headers["Authorization"] = "Bearer " + authToken;
  }
  const res = await fetch(API_BASE + path, {
    ...options,
    headers,
  });
  let data = {};
  try {
    data = await res.json();
  } catch (_) {
    data = {};
  }
  if (!res.ok) {
    const msg = data.error || "Erro na requisição";
    throw new Error(msg);
  }
  return data;
}

// verificar autenticação
function requireAuth(onSuccess) {
  if (currentUser && authToken) {
    if (currentUser.role !== "cliente") {
      alert("Apenas clientes podem criar pedidos.");
      return;
    }
    onSuccess();
  } else {
    // guarda a ação para rodar depois do login
    window._acaoDepoisLogin = onSuccess;
    showScreen("auth");
  }
}

// ====== AUTENTICAÇÃO ======

btnRegister.addEventListener("click", async () => {
  authMsg.textContent = "";
  btnRegister.disabled = true;
  try {
    if (!regName.value || !regEmail.value || !regPhone.value || !regPassword.value) {
      throw new Error("Preencha todos os campos.");
    }
    const body = {
      name: regName.value,
      email: regEmail.value,
      phone: regPhone.value.replace(/\D/g, ""),
      password: regPassword.value,
      role: regRole.value,
    };
    const data = await api("/auth/register", {
      method: "POST",
      body: JSON.stringify(body),
    });
    saveSession(data.user, data.token);

    if (data.user.role === "cliente") {
      showScreen("client-home");
      // executa ação guardada (se existir)
      if (window._acaoDepoisLogin) {
        window._acaoDepoisLogin();
        window._acaoDepoisLogin = null;
      }
    } else {
      showScreen("provider-home");
      loadProviderProfile();
      loadProviderOrders();
    }
  } catch (e) {
    authMsg.textContent = e.message;
  } finally {
    btnRegister.disabled = false;
  }
});

btnLogin.addEventListener("click", async () => {
  authMsg.textContent = "";
  btnLogin.disabled = true;
  try {
    if (!loginEmail.value || !loginPassword.value) {
      throw new Error("Preencha e-mail e senha.");
    }
    const body = {
      email: loginEmail.value,
      password: loginPassword.value,
    };
    const data = await api("/auth/login", {
      method: "POST",
      body: JSON.stringify(body),
    });
    saveSession(data.user, data.token);

    if (data.user.role === "cliente") {
      showScreen("client-home");
      // executa ação guardada (se existir)
      if (window._acaoDepoisLogin) {
        window._acaoDepoisLogin();
        window._acaoDepoisLogin = null;
      }
    } else {
      showScreen("provider-home");
      loadProviderProfile();
      loadProviderOrders();
    }
  } catch (e) {
    authMsg.textContent = e.message;
  } finally {
    btnLogin.disabled = false;
  }
});

// ====== FLUXO CLIENTE ======

btnClientSearch.addEventListener("click", async () => {
  clientMsg.textContent = "";
  clientProvidersSection.classList.add("hidden");
  providersList.innerHTML = "";
  btnClientSearch.disabled = true;

  const category = clientCategory.value;
  const city = clientCity.value;

  if (!category || !city) {
    clientMsg.textContent = "Informe categoria e cidade.";
    btnClientSearch.disabled = false;
    return;
  }

  try {
    const params = new URLSearchParams({ category, city });
    const data = await api("/providers?" + params.toString());

    if (!data.length) {
      clientMsg.textContent = "Nenhum profissional encontrado nessa região.";
      btnClientSearch.disabled = false;
      return;
    }

    clientProvidersSection.classList.remove("hidden");

    data.forEach((p) => {
      const div = document.createElement("div");
      div.className = "provider-card";
      div.innerHTML = `
        <h4>${p.name}</h4>
        <p><strong>Categoria:</strong> ${p.category}</p>
        <p><strong>Cidade:</strong> ${p.city || ""} - ${p.neighborhood || ""}</p>
        <p><strong>Contato:</strong> ${p.phone || "WhatsApp disponível no botão"}</p>
        <p><strong>Preço:</strong> ${p.price_range || "a combinar"}</p>
        <div class="provider-actions">
          <button data-id="${p.user_id}" class="btn-pedir">Pedir serviço</button>
          <a href="${montarLinkWhatsApp(p, category, city)}" target="_blank">WhatsApp</a>
        </div>
      `;
      providersList.appendChild(div);
    });

    document.querySelectorAll(".btn-pedir").forEach((btn) => {
      btn.addEventListener("click", () => {
        const providerId = btn.getAttribute("data-id");
        // usar requireAuth para verificar autenticação e guardar ação se necessário
        requireAuth(() => {
          criarPedido(providerId, category, city, clientNeighborhood.value);
        });
      });
    });
  } catch (e) {
    clientMsg.textContent = e.message;
  } finally {
    btnClientSearch.disabled = false;
  }
});

function montarLinkWhatsApp(prestador, categoria, cidade) {
  const phone = (prestador.phone || "").replace(/\D/g, "");
  const msg = encodeURIComponent(
    `Olá, vim pelo PRONTÔ. Preciso de um serviço de ${categoria} em ${cidade}. Podemos conversar?`
  );
  if (!phone) return `https://wa.me/?text=${msg}`;
  return `https://wa.me/${phone}?text=${msg}`;
}

async function criarPedido(providerId, category, city, neighborhood) {
  const description = prompt("Descreva rapidamente o serviço que você precisa:");
  if (description === null) return;

  // escolha simples de método de pagamento
  const payment_method = prompt(
    "Forma de pagamento (ex: PIX, Cartão, Dinheiro):"
  );
  if (!payment_method) {
    alert("Informe uma forma de pagamento.");
    return;
  }

  try {
    await api("/orders", {
      method: "POST",
      body: JSON.stringify({
        provider_id: Number(providerId),
        category,
        description,
        city,
        neighborhood,
        payment_method,
        latitude: clientLocation ? clientLocation.lat : null,
        longitude: clientLocation ? clientLocation.lng : null,
      }),
    });
    clientMsg.textContent =
      "Pedido criado com sucesso! Acompanhe em 'Meus pedidos'.";
  } catch (e) {
    clientMsg.textContent = e.message;
  }
}

// CLIENTE: ver pedidos
btnClientOrders.addEventListener("click", () => {
  loadClientOrders();
  showScreen("client-orders");
});

btnBackClientHome.addEventListener("click", () => {
  showScreen("client-home");
});

async function loadClientOrders() {
  clientOrdersList.innerHTML = "Carregando...";
  try {
    const data = await api("/orders");
    const userOrders = data.filter(o => o.client_id === currentUser.id);
    if (!userOrders.length) {
      clientOrdersList.textContent = "Você ainda não tem pedidos.";
      return;
    }
    clientOrdersList.innerHTML = "";
    userOrders.forEach((o) => {
      const div = document.createElement("div");
      div.className = "order-card";
      div.innerHTML = `
        <p><strong>Profissional:</strong> ${o.provider_name}</p>
        <p><strong>Categoria:</strong> ${o.category}</p>
        <p><strong>Status:</strong> ${o.status}</p>
        <p><strong>Pagamento:</strong> ${o.payment_method || "não informado"} (${o.payment_status || "pendente"})</p>
        <p><strong>Descrição:</strong> ${o.description || ""}</p>
        <p><small>Cidade: ${o.city || ""} - ${o.neighborhood || ""}</small></p>
      `;
      clientOrdersList.appendChild(div);
    });
  } catch (e) {
    clientOrdersList.textContent = e.message;
  }
}

// ====== FLUXO PRESTADOR ======

btnSaveProvider.addEventListener("click", async () => {
  providerMsg.textContent = "";
  btnSaveProvider.disabled = true;
  try {
    if (!provCategory.value || !provCity.value) {
      throw new Error("Preencha categoria e cidade.");
    }
    await api("/providers/me", {
      method: "POST",
      body: JSON.stringify({
        category: provCategory.value,
        city: provCity.value,
        neighborhood: provNeighborhood.value,
        price_range: provPrice.value,
        bio: provBio.value,
      }),
    });
    providerMsg.textContent = "Perfil salvo com sucesso.";
  } catch (e) {
    providerMsg.textContent = e.message;
  } finally {
    btnSaveProvider.disabled = false;
  }
});

async function loadProviderProfile() {
  try {
    const data = await api("/providers/me");
    if (!data) {
      if (providerBadgeStatus) {
        providerBadgeStatus.textContent = "Cadastro incompleto";
        providerBadgeStatus.style.background = "#3b2a20";
        providerBadgeStatus.style.color = "#ffcc88";
      }
      return;
    }
    provCategory.value = data.category || "";
    provCity.value = data.city || "";
    provNeighborhood.value = data.neighborhood || "";
    provPrice.value = data.price_range || "";
    provBio.value = data.bio || "";

    // Usar profile_completed do backend (calculado lá de forma confiável)
    const completo = data.profile_completed === 1;

    if (providerBadgeStatus) {
      providerBadgeStatus.textContent = completo ? "Pronto para receber pedidos" : "Cadastro incompleto";
      providerBadgeStatus.style.background = completo ? "#14351f" : "#3b2a20";
      providerBadgeStatus.style.color = completo ? "#a6ffb0" : "#ffcc88";
      providerBadgeStatus.style.borderColor = completo ? "#a6ffb0" : "#ffcc88";
    }
  } catch (e) {
    console.warn("Sem perfil ainda:", e.message);
    if (providerBadgeStatus) {
      providerBadgeStatus.textContent = "Cadastro incompleto";
      providerBadgeStatus.style.background = "#3b2a20";
      providerBadgeStatus.style.color = "#ffcc88";
    }
  }
}

// pedidos do prestador
btnProviderOrders.addEventListener("click", () => {
  loadProviderOrders();
});

async function loadProviderOrders() {
  providerOrdersList.innerHTML = "Carregando...";
  try {
    const data = await api("/orders");
    const userOrders = data.filter(o => o.provider_id === currentUser.id);
    if (!userOrders.length) {
      providerOrdersList.textContent = "Nenhum pedido recebido ainda.";
      return;
    }
    providerOrdersList.innerHTML = "";
    userOrders.forEach((o) => {
      const div = document.createElement("div");
      div.className = "order-card";
      div.innerHTML = `
        <p><strong>Cliente:</strong> ${o.client_name}</p>
        <p><strong>Categoria:</strong> ${o.category}</p>
        <p><strong>Status do Serviço:</strong> ${o.status}</p>
        <p><strong>Pagamento:</strong> ${o.payment_method} (${o.payment_status})</p>
        <p><strong>Descrição:</strong> ${o.description || ""}</p>
        <p><small>Cidade: ${o.city || ""} - ${o.neighborhood || ""}</small></p>
        <div class="order-actions">
          <button data-id="${o.id}" data-status="aceito">Aceitar</button>
          <button data-id="${o.id}" data-status="em_andamento">Em andamento</button>
          <button data-id="${o.id}" data-status="concluido">Concluir</button>
          <button data-id="${o.id}" data-pay="true">${o.payment_status === 'pago' ? 'Marcar como Pendente' : 'Marcar como Pago'}</button>
        </div>
      `;
      providerOrdersList.appendChild(div);
    });

    document.querySelectorAll(".order-actions button").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const id = btn.getAttribute("data-id");
        const status = btn.getAttribute("data-status");
        const pay = btn.getAttribute("data-pay");

        try {
          if (status) {
            await api(`/orders/${id}/status`, {
              method: "PATCH",
              body: JSON.stringify({ status }),
            });
          }
          if (pay) {
            await api(`/orders/${id}/pagamento`, {
              method: "PATCH",
              body: JSON.stringify({ payment_status: "pago" }),
            });
          }
          loadProviderOrders();
        } catch (e) {
          providerMsg.textContent = e.message;
        }
      });
    });
  } catch (e) {
    providerOrdersList.textContent = e.message;
  }
}

// ====== CHIPS DE CATEGORIA (CLIENTE) ======

if (chipCategories) {
  chipCategories.querySelectorAll(".chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      // marca visual
      chipCategories.querySelectorAll(".chip").forEach((c) =>
        c.classList.remove("chip-active")
      );
      chip.classList.add("chip-active");

      // seta categoria no select
      const cat = chip.getAttribute("data-cat");
      if (clientCategory) {
        clientCategory.value = cat;
      }

      // se já tiver cidade, já dispara uma busca
      if (clientCity && clientCity.value.trim() !== "") {
        btnClientSearch.click();
      }
    });
  });
}

// ====== MARKETPLACE POR ÁREA (CLIENTE) ======

const marketButtons = document.querySelectorAll(".market-btn");
if (marketButtons && marketButtons.length > 0) {
  marketButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const cat = btn.getAttribute("data-cat");
      if (clientCategory) {
        clientCategory.value = cat;
      }

      // rola um pouco para a área de busca/lista
      const target = document.getElementById("client-providers") || document.getElementById("client-category");
      if (target) {
        target.scrollIntoView({ behavior: "smooth" });
      }

      // se tiver cidade preenchida, já busca direto
      if (clientCity && clientCity.value.trim() !== "") {
        btnClientSearch.click();
      } else {
        clientMsg.textContent = "Escolha a cidade e toque em 'Buscar profissionais'.";
      }
    });
  });
}

// ====== BOTTOM NAV CLIENTE ======

if (navClientHome && navClientOrders) {
  navClientHome.addEventListener("click", () => {
    navClientHome.classList.add("bottom-nav-item-active");
    navClientOrders.classList.remove("bottom-nav-item-active");
    showScreen("client-home");
  });

  navClientOrders.addEventListener("click", () => {
    navClientOrders.classList.add("bottom-nav-item-active");
    navClientHome.classList.remove("bottom-nav-item-active");
    loadClientOrders();
    showScreen("client-orders");
  });
}

// ====== BOTTOM NAV PRESTADOR ======

if (navProviderHome && navProviderOrders) {
  navProviderHome.addEventListener("click", () => {
    navProviderHome.classList.add("bottom-nav-item-active");
    navProviderOrders.classList.remove("bottom-nav-item-active");
    showScreen("provider-home");
  });

  navProviderOrders.addEventListener("click", () => {
    navProviderOrders.classList.add("bottom-nav-item-active");
    navProviderHome.classList.remove("bottom-nav-item-active");
    loadProviderOrders();
    showScreen("provider-home");
  });
}

// Atualizar badge de status do provider
function updateProviderBadge() {
  if (!providerBadgeStatus) return;
  
  if (provCategory.value && provCity.value) {
    providerBadgeStatus.textContent = "Completo";
    providerBadgeStatus.classList.add("complete");
  } else {
    providerBadgeStatus.textContent = "Incompleto";
    providerBadgeStatus.classList.remove("complete");
  }
}

// Atualizar badge quando campos são preenchidos
[provCategory, provCity].forEach(el => {
  if (el) el.addEventListener("change", updateProviderBadge);
});

// Executar verificação inicial
updateProviderBadge();

// ====== GEOLOCALIZAÇÃO BÁSICA ======

function pedirLocalizacao(callback) {
  if (!navigator.geolocation) {
    alert("Seu navegador não suporta localização.");
    return;
  }

  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const coords = {
        lat: pos.coords.latitude,
        lng: pos.coords.longitude,
      };
      callback(coords);
    },
    (err) => {
      console.error(err);
      alert("Não foi possível obter sua localização.");
    },
    {
      enableHighAccuracy: true,
      timeout: 8000,
    }
  );
}

// botão do CLIENTE
if (btnClientUseLocation) {
  btnClientUseLocation.addEventListener("click", () => {
    pedirLocalizacao((coords) => {
      clientLocation = coords;
      clientMsg.textContent = `Localização registrada: ${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}`;
    });
  });
}

// botão do PRESTADOR
if (btnProvUseLocation) {
  btnProvUseLocation.addEventListener("click", () => {
    pedirLocalizacao((coords) => {
      providerLocation = coords;
      providerMsg.textContent = `Localização registrada: ${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}`;
    });
  });
}

// ====== LOGOUT ======

btnLogoutClient.addEventListener("click", logout);
btnLogoutProvider.addEventListener("click", logout);

// ====== START ======

const screenSplash = document.getElementById("screen-splash");

function startApp() {
  screenSplash.classList.remove("fade-out");
  setTimeout(() => {
    screenSplash.classList.add("fade-out");
    setTimeout(() => {
      screenSplash.style.display = "none";
      loadSession();
    }, 600);
  }, 1500);
}

startApp();
