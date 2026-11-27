(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var e=class{routes;defaultRoute;checkAuth;constructor(e,t=`#login`,n){this.routes=e,this.defaultRoute=t,this.checkAuth=n,window.addEventListener(`hashchange`,()=>this.handleRoute())}navigate(e){window.location.hash=e,this.handleRoute()}handleRoute(){let e=window.location.hash;if(!e||e===`#`){e=this.defaultRoute,window.location.hash=e;return}if(this.checkAuth&&!this.checkAuth()&&e!==`#login`){window.location.hash=`#login`;return}let t=this.routes.get(e),n=document.getElementById(`app`);if(n){if(n.removeAttribute(`style`),n.innerHTML=``,t)t();else{let e=this.routes.get(this.defaultRoute);e&&e()}}}};function t({login:e,checkAuth:t}){let n=document.getElementById(`app`);if(!n)return;n.innerHTML=``,n.style.padding=`0`,n.style.gap=`0`,n.style.display=`flex`;let r=document.createElement(`div`);r.className=`login-container`,r.innerHTML=`
    <div class="login-box">
      <div class="login-brand">
        <img src="./imagens/logo.jpeg" alt="Logo Estufa" class="login-logo-img" onerror="this.style.display='none'" />
        <h2>🌿 Estufa +</h2>
      </div>
      <p>Faça login para acessar o painel</p>
      <form id="login-form">
        <label for="email">E-mail</label>
        <input type="email" id="email" placeholder="seu@email.com" required />
        <label for="password">Senha</label>
        <input type="password" id="password" placeholder="••••••" required />
        <div class="login-error" id="login-error">Credenciais inválidas. Tente novamente.</div>
        <button type="submit">Entrar</button>
      </form>
      <div class="forgot-link">
        <a href="#">Esqueceu a senha?</a>
      </div>
    </div>
  `,n.appendChild(r),setTimeout(()=>{let t=document.getElementById(`login-form`);t&&t.addEventListener(`submit`,t=>{t.preventDefault();let r=document.getElementById(`email`).value,i=document.getElementById(`password`).value;if(e(r,i))n.style.padding=``,n.style.display=``,n.style.gap=``,window.location.hash=`#home`;else{let e=document.getElementById(`login-error`);e&&(e.style.display=`block`)}})},0)}function n(e){let t=document.createElement(`aside`);t.className=`sidebar`;let n=document.createElement(`div`);n.className=`sidebar-logo`,n.innerHTML=`<img src="./imagens/logo.jpeg" alt="Logo" class="sidebar-logo-img" onerror="this.style.display='none'" /> <span>Estufa</span><span class="plus"> +</span>`,t.appendChild(n);let r=document.createElement(`div`);r.className=`sidebar-search`,r.innerHTML=`
    <span class="search-icon">🔍</span>
    <input type="text" placeholder="Pesquisar" />
  `,t.appendChild(r);let i=[{hash:`#dashboard`,label:`Dashboard`,icon:`📊`},{hash:`#cadastrar-planta`,label:`Cadastrar Planta`,icon:`📝`},{hash:`#minhas-plantas`,label:`Minhas Plantas`,icon:`🌱`},{hash:`#irrigacao`,label:`Irrigação`,icon:`💧`},{hash:`#clima`,label:`Clima`,icon:`🌤️`},{hash:`#historico`,label:`Histórico`,icon:`📋`},{hash:`#notificacoes`,label:`Notificações`,icon:`🔔`},{hash:`#home`,label:`Home`,icon:`🏠`}],a=document.createElement(`ul`);a.className=`sidebar-menu`,i.forEach(t=>{let n=document.createElement(`li`),r=document.createElement(`a`);r.href=t.hash,r.innerHTML=`<span class="menu-icon">${t.icon}</span>${t.label}`,t.hash===e&&r.classList.add(`active`),n.appendChild(r),a.appendChild(n)}),t.appendChild(a);let o=document.createElement(`div`);return o.className=`sidebar-footer`,o.innerHTML=`
    <div class="sidebar-user">
      <div class="avatar">👤</div>
      <div class="user-info">
        <span class="user-name">Usuário Teste</span>
        <span class="user-role">Usuário</span>
      </div>
    </div>
    <a href="#mudar-senha"><span>⚙️</span> Configurações</a>
    <a href="#" class="logout" id="sidebar-logout"><span>🚪</span> Sair</a>
  `,t.appendChild(o),setTimeout(()=>{let e=document.getElementById(`sidebar-logout`);e&&e.addEventListener(`click`,e=>{e.preventDefault(),localStorage.removeItem(`auth`),window.location.hash=`#login`,window.location.reload()})},0),t}function r(e){let t=document.createElement(`div`);return t.className=`main-content`,t}var i=window.location.port===`5173`?`http://${window.location.hostname}:5000/api`:`/api`,a=class e{static async getUltimaLeitura(){try{let e=await fetch(`${i}/leituras/ultima`,{headers:{Accept:`application/json`}});if(!e.ok)throw Error(`Erro na API (${e.status})`);return await e.json()}catch(e){throw console.warn(`[API] Falha ao buscar última leitura:`,e),e}}static async getHistorico(e=20){try{let t=await fetch(`${i}/leituras?limite=${e}`,{headers:{Accept:`application/json`}});if(!t.ok)throw Error(`Erro na API (${t.status})`);return await t.json()}catch(e){throw console.warn(`[API] Falha ao buscar histórico:`,e),e}}static async checkHealth(){try{return(await fetch(`${i}/health`)).ok}catch{return!1}}static async getPlantas(){try{let e=await fetch(`${i}/plantas`,{headers:{Accept:`application/json`}});if(e.ok){let t=await e.json();return localStorage.setItem(`estufa_plantas`,JSON.stringify(t)),t}}catch(e){console.warn(`[API] Falha ao buscar plantas da API, usando cache local:`,e)}let e=localStorage.getItem(`estufa_plantas`);if(e)try{return JSON.parse(e)}catch{}return[{id:1,nome:`Rúcula`,especie:`Eruca sativa`,local:`Estufa principal`},{id:2,nome:`Tomate`,especie:`Solanum lycopersicum`,local:`Estufa 2`},{id:3,nome:`Alface`,especie:`Lactuca sativa`,local:`Estufa principal`}]}static async cadastrarPlanta(t){try{let n=await fetch(`${i}/plantas`,{method:`POST`,headers:{"Content-Type":`application/json`,Accept:`application/json`},body:JSON.stringify(t)});if(n.ok){let t=await n.json();return await e.getPlantas(),t}}catch(e){console.warn(`[API] Falha ao cadastrar planta na API, gravando localmente:`,e)}let n=localStorage.getItem(`estufa_plantas`),r=n?JSON.parse(n):[],a={...t,id:Date.now(),created_at:new Date().toISOString()};return r.unshift(a),localStorage.setItem(`estufa_plantas`,JSON.stringify(r)),a}static async deletarPlanta(e){try{if((await fetch(`${i}/plantas/${e}`,{method:`DELETE`})).ok){let t=localStorage.getItem(`estufa_plantas`);if(t){let n=JSON.parse(t).filter(t=>t.id!==e);localStorage.setItem(`estufa_plantas`,JSON.stringify(n))}return!0}}catch(e){console.warn(`[API] Falha ao deletar via API:`,e)}let t=localStorage.getItem(`estufa_plantas`);if(t){let n=JSON.parse(t).filter(t=>t.id!==e);localStorage.setItem(`estufa_plantas`,JSON.stringify(n))}return!0}},o=null;function s(){let e=document.getElementById(`app`);if(!e)return;e.innerHTML=``,o&&=(clearInterval(o),null);let t=n(`#home`);e.appendChild(t);let i=r(`#home`);i.innerHTML=`
    <!-- Card Principal (Planta Ativa) -->
    <div class="hero-card">
      <img src="./imagens/geral.jpeg" alt="Rúcula - Estufa" />
      <div class="hero-badge">
        <div class="badge-dot"></div>
        Planta ativa
      </div>
      <div class="hero-overlay">
        <div class="hero-subtitle">Regras otimizadas para</div>
        <div class="hero-title">Rúcula</div>
        <div class="hero-scientific">Eruca sativa (Nome científico)</div>
      </div>
    </div>

    <!-- Cabeçalho da Seção de Clima com Status de Conexão -->
    <div class="climate-header">
      <div>
        <h3>Clima da estufa</h3>
        <span class="iot-status-badge" id="iot-conn-status">
          <span class="status-dot status-loading"></span> Verificando sinal do ESP...
        </span>
      </div>
      <div class="climate-header-right">
        <span class="iot-last-update" id="iot-last-update">Última leitura: --:--:--</span>
        <a class="realtime-link" href="#dashboard">Ver Dashboard</a>
      </div>
    </div>

    <!-- Grade de Cards de Telemetria Dinâmica -->
    <div class="cards-grid">
      <!-- Temperatura -->
      <div class="climate-card temperature">
        <span class="card-icon">🌡️</span>
        <span class="card-label">Temperatura do Ar</span>
        <span class="card-value" id="val-temperatura">--.-°C</span>
        <span class="card-range" id="status-temperatura">Aguardando dados...</span>
      </div>

      <!-- Umidade do Ar -->
      <div class="climate-card humidity-air">
        <span class="card-icon">💧</span>
        <span class="card-label">Umidade do Ar</span>
        <span class="card-value" id="val-umidade">--%</span>
        <span class="card-range" id="status-umidade">Aguardando dados...</span>
      </div>

      <!-- Estado do Clima / Rúcula -->
      <div class="climate-card humidity-soil">
        <span class="card-icon">🌿</span>
        <span class="card-label">Condição Térmica</span>
        <span class="card-value" id="val-condicao" style="font-size:1.5rem; color:#888;">--</span>
        <span class="card-range" id="status-condicao">Aguardando dados...</span>
      </div>

      <!-- Dispositivo Conectado -->
      <div class="climate-card">
        <span class="card-icon">📡</span>
        <span class="card-label">Transmissão ESP8266</span>
        <span class="card-value" id="val-device" style="font-size: 1.4rem;">Desconectado</span>
        <span class="card-range" id="status-device" style="color:#d32f2f;">Dispositivo offline</span>
      </div>
    </div>

    <!-- Linha de Informações de Irrigação e Frequência -->
    <div class="info-cards-row">
      <div class="info-card">
        <span class="info-icon">⏱️</span>
        <div class="info-content">
          <span class="info-label">Intervalo de Leitura (DHT22)</span>
          <span class="info-value">A cada 2 segundos</span>
        </div>
      </div>
      <div class="info-card">
        <span class="info-icon">💧</span>
        <div class="info-content">
          <span class="info-label">Ventilação / Cooler</span>
          <span class="info-value" id="info-ventilacao">Ativa acima de 24°C</span>
        </div>
      </div>
    </div>
  `,e.appendChild(i);function s(e){if(e<60)return`há ${e}s`;let t=Math.floor(e/60);return t<60?`há ${t} min`:`há ${Math.floor(t/60)}h`}function c(e){let t=document.getElementById(`val-temperatura`),n=document.getElementById(`status-temperatura`),r=document.getElementById(`val-umidade`),i=document.getElementById(`status-umidade`),a=document.getElementById(`val-condicao`),o=document.getElementById(`status-condicao`),c=document.getElementById(`val-device`),l=document.getElementById(`status-device`),u=document.getElementById(`iot-last-update`),d=document.getElementById(`iot-conn-status`),f=new Date(e.timestamp).getTime(),p=Math.max(0,Math.floor((Date.now()-f)/1e3)),m=p<=12;t&&(t.textContent=`${e.temperatura.toFixed(1)}°C`),n&&(e.temperatura<20?(n.textContent=`Baixa (<20°C)`,n.style.color=`#0288d1`):e.temperatura>=24?(n.textContent=`Alta (Cooler ligado)`,n.style.color=`#d32f2f`):(n.textContent=`Faixa Ideal (20°C - 24°C)`,n.style.color=`#2e7d32`)),r&&(r.textContent=`${e.umidade.toFixed(0)}%`),i&&(e.umidade<40?(i.textContent=`Ar Seco`,i.style.color=`#f57c00`):e.umidade>85?(i.textContent=`Umidade Alta (>85%)`,i.style.color=`#0288d1`):(i.textContent=`Umidade Ideal (40% - 85%)`,i.style.color=`#2e7d32`)),a&&o&&(e.temperatura>=24||e.umidade>85?(a.textContent=`Cooler Ativo`,a.style.color=`#f57c00`,o.textContent=`Resfriando estufa`):(a.textContent=`Clima Ideal`,a.style.color=`#2e7d32`,o.textContent=`Ambiente equilibrado`)),u&&(u.textContent=`Último envio: ${new Date(e.timestamp).toLocaleTimeString(`pt-BR`)} (${s(p)})`),m?(c&&(c.textContent=e.device_id),l&&(l.textContent=`Transmitindo em tempo real`,l.style.color=`#2e7d32`),d&&(d.innerHTML=`<span class="status-dot status-online"></span> ESP8266 Online (Ao Vivo)`)):(c&&(c.textContent=`${e.device_id} (Off)`),l&&(l.textContent=`Sem sinal ${s(p)}`,l.style.color=`#d32f2f`),d&&(d.innerHTML=`<span class="status-dot status-warning"></span> ESP8266 Offline (${s(p)})`))}async function l(){try{let e=await a.getUltimaLeitura(),t=document.getElementById(`iot-conn-status`);e?c(e):t&&(t.innerHTML=`<span class="status-dot status-warning"></span> Nenhuma leitura recebida ainda`)}catch{let e=document.getElementById(`iot-conn-status`);e&&(e.innerHTML=`<span class="status-dot status-error"></span> Servidor local desligado`)}}l(),o=window.setInterval(l,2e3)}var c=null;function l(){let e=document.getElementById(`app`);if(!e)return;e.innerHTML=``,c&&=(clearInterval(c),null);let t=n(`#dashboard`);e.appendChild(t);let i=r(`#dashboard`);i.innerHTML=`
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 8px;">
      <div>
        <h2 class="page-title" style="margin-bottom:4px;">Dashboard IoT</h2>
        <p class="page-subtitle" style="margin-bottom:0;">Telemetria recebida do ESP8266 + Arduino Mega</p>
      </div>
      <span class="iot-status-badge" id="dash-status-badge">
        <span class="status-dot status-loading"></span> Monitorando...
      </span>
    </div>

    <!-- Cards Principais -->
    <div class="cards-grid">
      <div class="climate-card temperature">
        <span class="card-icon">🌡️</span>
        <span class="card-label">Temperatura Atual</span>
        <span class="card-value" id="dash-temp">--.-°C</span>
        <span class="card-range">Mín. 20° • Máx. 30°</span>
      </div>

      <div class="climate-card humidity-air">
        <span class="card-icon">💧</span>
        <span class="card-label">Umidade do Ar Atual</span>
        <span class="card-value" id="dash-umid">--%</span>
        <span class="card-range">Faixa ideal: 40% a 85%</span>
      </div>

      <div class="climate-card">
        <span class="card-icon">📡</span>
        <span class="card-label">Dispositivo IoT</span>
        <span class="card-value" id="dash-device" style="font-size:1.4rem;">Desconectado</span>
        <span class="card-range" id="dash-status-conexao" style="color:#d32f2f;">ESP Offline</span>
      </div>

      <div class="climate-card">
        <span class="card-icon">⏱️</span>
        <span class="card-label">Último Envio</span>
        <span class="card-value" id="dash-timestamp" style="font-size:1.2rem;">--:--:--</span>
        <span class="card-range" id="dash-tempo-atras">Aguardando dados</span>
      </div>
    </div>

    <!-- Histórico de Leituras Recentes em Tabela -->
    <div style="margin-top: 24px; background: #fff; border-radius: 16px; padding: 20px; box-shadow: 0 2px 8px rgba(0,0,0,0.05);">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 16px;">
        <h3 style="font-size: 1.1rem; color: #333; margin: 0;">Histórico de Leituras (SQLite)</h3>
        <span style="font-size: 0.8rem; color: #888;" id="dash-total-leituras">Últimos registros</span>
      </div>

      <div style="overflow-x: auto;">
        <table style="width: 100%; border-collapse: collapse; font-size: 0.9rem; text-align: left;">
          <thead>
            <tr style="border-bottom: 2px solid #eee; color: #666;">
              <th style="padding: 10px 8px;">ID</th>
              <th style="padding: 10px 8px;">Dispositivo</th>
              <th style="padding: 10px 8px;">Temperatura</th>
              <th style="padding: 10px 8px;">Umidade do Ar</th>
              <th style="padding: 10px 8px;">Umidade do Solo</th>
              <th style="padding: 10px 8px;">Data / Hora</th>
            </tr>
          </thead>
          <tbody id="dash-table-body">
            <tr>
              <td colspan="6" style="padding: 16px; text-align: center; color: #888;">
                Carregando leituras do banco SQLite...
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `,e.appendChild(i);function o(e){if(e<60)return`há ${e}s`;let t=Math.floor(e/60);return t<60?`há ${t} min`:`há ${Math.floor(t/60)}h`}async function s(){try{let[e,t]=await Promise.all([a.getUltimaLeitura(),a.getHistorico(15)]),n=document.getElementById(`dash-status-badge`),r=document.getElementById(`dash-device`),i=document.getElementById(`dash-status-conexao`),s=document.getElementById(`dash-temp`),c=document.getElementById(`dash-umid`),l=document.getElementById(`dash-timestamp`),u=document.getElementById(`dash-tempo-atras`);if(e){let t=new Date(e.timestamp).getTime(),a=Math.max(0,Math.floor((Date.now()-t)/1e3)),d=a<=12;s&&(s.textContent=`${e.temperatura.toFixed(1)}°C`),c&&(c.textContent=`${e.umidade.toFixed(0)}%`),l&&(l.textContent=new Date(e.timestamp).toLocaleTimeString(`pt-BR`)),u&&(u.textContent=`Recebido ${o(a)}`),d?(r&&(r.textContent=e.device_id),i&&(i.textContent=`Conexão Ativa (Online)`,i.style.color=`#2e7d32`),n&&(n.innerHTML=`<span class="status-dot status-online"></span> ESP8266 Conectado (Ao Vivo)`)):(r&&(r.textContent=`${e.device_id} (Off)`),i&&(i.textContent=`Sem sinal ${o(a)}`,i.style.color=`#d32f2f`),n&&(n.innerHTML=`<span class="status-dot status-warning"></span> ESP8266 Offline (${o(a)})`))}else n&&(n.innerHTML=`<span class="status-dot status-warning"></span> Sem leituras no banco`);let d=document.getElementById(`dash-table-body`);d&&(d.innerHTML=t&&t.length>0?t.map(e=>{let t=new Date(e.timestamp).toLocaleString(`pt-BR`);return`
              <tr style="border-bottom: 1px solid #f0f0f0;">
                <td style="padding: 10px 8px; font-weight: 600;">#${e.id}</td>
                <td style="padding: 10px 8px;"><span style="background:#e8f5e9; color:#2e7d32; padding:3px 8px; border-radius:6px; font-size:0.8rem;">${e.device_id}</span></td>
                <td style="padding: 10px 8px; font-weight: 600;">${e.temperatura.toFixed(1)}°C</td>
                <td style="padding: 10px 8px; font-weight: 600;">${e.umidade.toFixed(0)}%</td>
                <td style="padding: 10px 8px; font-weight: 600; color: #2e7d32;">${e.umidade_solo===void 0?`--`:e.umidade_solo.toFixed(0)+`%`}</td>
                <td style="padding: 10px 8px; color: #777;">${t}</td>
              </tr>
            `}).join(``):`
            <tr>
              <td colspan="6" style="padding: 16px; text-align: center; color: #888;">
                Nenhuma leitura recebida ainda. Ligue o ESP8266 para enviar dados.
              </td>
            </tr>
          `)}catch{let e=document.getElementById(`dash-status-badge`);e&&(e.innerHTML=`<span class="status-dot status-error"></span> Servidor Desconectado`)}}s(),c=window.setInterval(s,2e3)}var u=null;function d(){let e=document.getElementById(`app`);if(!e)return;e.innerHTML=``,u&&=(clearInterval(u),null);let t=n(`#irrigacao`);e.appendChild(t);let i=r(`#irrigacao`);i.innerHTML=`
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 8px;">
      <div>
        <h2 class="page-title" style="margin-bottom:4px;">Irrigação & Umidade do Solo</h2>
        <p class="page-subtitle" style="margin-bottom:0;">Monitoramento em tempo real do sensor de solo (HN-888 / HW-080)</p>
      </div>
      <span class="iot-status-badge" id="irrigacao-status-badge">
        <span class="status-dot status-loading"></span> Conectando...
      </span>
    </div>

    <!-- Cards Principais da Irrigação -->
    <div class="cards-grid">
      <!-- 1. Umidade do Solo Atual -->
      <div class="climate-card humidity-soil" style="border-left: 4px solid #4caf50;">
        <span class="card-icon">🌱</span>
        <span class="card-label">Umidade do Solo</span>
        <span class="card-value" id="val-umidade-solo" style="color: #2e7d32;">--%</span>
        <span class="card-range" id="status-solo-range">Ideal: 30% a 70%</span>
      </div>

      <!-- 2. Status do Solo / Irrigação -->
      <div class="climate-card">
        <span class="card-icon">💧</span>
        <span class="card-label">Condição do Solo</span>
        <span class="card-value" id="val-condicao-solo" style="font-size:1.4rem; color:#888;">--</span>
        <span class="card-range" id="desc-condicao-solo">Aguardando telemetria...</span>
      </div>

      <!-- 3. Hardware / Sensor de Solo -->
      <div class="climate-card">
        <span class="card-icon">📡</span>
        <span class="card-label">Sensor de Solo</span>
        <span class="card-value" style="font-size:1.3rem;">HN-888 (A0)</span>
        <span class="card-range">Arduino Mega + ESP8266</span>
      </div>

      <!-- 4. Última Leitura -->
      <div class="climate-card">
        <span class="card-icon">⏱️</span>
        <span class="card-label">Última Atualização</span>
        <span class="card-value" id="val-tempo-solo" style="font-size:1.2rem;">--:--:--</span>
        <span class="card-range" id="desc-tempo-solo">Aguardando dados</span>
      </div>
    </div>

    <!-- Barra e Painel de Diagnóstico do Solo -->
    <div style="margin-top: 24px; background: #fff; border-radius: 16px; padding: 24px; box-shadow: 0 2px 8px rgba(0,0,0,0.05);">
      <h3 style="font-size: 1.1rem; color: #333; margin-top: 0; margin-bottom: 12px;">Nível de Umidade do Solo</h3>
      
      <!-- Barra Visual de Progresso -->
      <div style="width: 100%; height: 20px; background: #e0e0e0; border-radius: 10px; overflow: hidden; margin-bottom: 12px; position: relative;">
        <div id="barra-umidade-solo" style="height: 100%; width: 0%; background: #4caf50; transition: width 0.5s ease, background-color 0.5s ease;"></div>
      </div>
      
      <div style="display:flex; justify-content:space-between; font-size: 0.85rem; color: #777; margin-bottom: 20px;">
        <span>0% (Seco)</span>
        <span>30% (Limite Mínimo)</span>
        <span>70% (Limite Máximo)</span>
        <span>100% (Saturado)</span>
      </div>

      <!-- Recomendações e Informações -->
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px;">
        <div style="background: #f9fbf9; border: 1px solid #e1efe1; border-radius: 12px; padding: 16px;">
          <h4 style="margin: 0 0 8px 0; font-size: 0.95rem; color: #2e7d32;">🌾 Parâmetros para Rúcula</h4>
          <p style="margin: 0; font-size: 0.85rem; color: #555; line-height: 1.4;">
            A umidade ideal do solo varia entre <strong>40% e 70%</strong>. Solo abaixo de 30% ativa o alerta de irrigação imediata (LED vermelho no Arduino).
          </p>
        </div>

        <div style="background: #f7f9fc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px;">
          <h4 style="margin: 0 0 8px 0; font-size: 0.95rem; color: #1e3a8a;">⚙️ Atuadores e LEDs</h4>
          <p style="margin: 0; font-size: 0.85rem; color: #555; line-height: 1.4;">
            <strong>LED Verde (Pino 33):</strong> Solo com umidade adequada.<br/>
            <strong>LED Vermelho (Pino 28):</strong> Solo seco, necessitando de irrigação.
          </p>
        </div>
      </div>
    </div>
  `,e.appendChild(i);function o(e){if(e<60)return`há ${e}s`;let t=Math.floor(e/60);return t<60?`há ${t} min`:`há ${Math.floor(t/60)}h`}async function s(){try{let e=await a.getUltimaLeitura(),t=document.getElementById(`irrigacao-status-badge`),n=document.getElementById(`val-umidade-solo`),r=document.getElementById(`val-condicao-solo`),i=document.getElementById(`desc-condicao-solo`),s=document.getElementById(`val-tempo-solo`),c=document.getElementById(`desc-tempo-solo`),l=document.getElementById(`barra-umidade-solo`);if(!e||!e.timestamp){t&&(t.className=`iot-status-badge badge-offline`,t.innerHTML=`<span class="status-dot dot-offline"></span> Aguardando dados`);return}let u=new Date(e.timestamp),d=Math.max(0,Math.floor((new Date().getTime()-u.getTime())/1e3));t&&(d<=12?(t.className=`iot-status-badge badge-online`,t.innerHTML=`<span class="status-dot dot-online"></span> ESP Online`):(t.className=`iot-status-badge badge-offline`,t.innerHTML=`<span class="status-dot dot-offline"></span> ESP Offline (${o(d)})`));let f=typeof e.umidade_solo==`number`?e.umidade_solo:0;if(n&&(n.textContent=`${Math.round(f)}%`),l){let e=Math.min(100,Math.max(0,f));l.style.width=`${e}%`,e<30?l.style.backgroundColor=`#d32f2f`:e<=70?l.style.backgroundColor=`#2e7d32`:l.style.backgroundColor=`#0288d1`}r&&i&&(f<30?(r.textContent=`Solo Seco`,r.style.color=`#d32f2f`,i.textContent=`Irrigação Necessária (Abaixo de 30%)`,i.style.color=`#d32f2f`):f<=70?(r.textContent=`Solo Ideal`,r.style.color=`#2e7d32`,i.textContent=`Umidade excelente para cultivo`,i.style.color=`#2e7d32`):(r.textContent=`Muito Úmido`,r.style.color=`#0288d1`,i.textContent=`Solo com água em abundância`,i.style.color=`#0288d1`)),s&&c&&(s.textContent=u.toLocaleTimeString(`pt-BR`,{hour:`2-digit`,minute:`2-digit`,second:`2-digit`}),c.textContent=o(d))}catch(e){console.warn(`[Irrigacao] Erro ao buscar telemetria:`,e);let t=document.getElementById(`irrigacao-status-badge`);t&&(t.className=`iot-status-badge badge-offline`,t.innerHTML=`<span class="status-dot dot-offline"></span> Servidor inacessível`)}}s(),u=window.setInterval(s,2e3)}async function f(){let e=document.getElementById(`app`);if(!e)return;e.innerHTML=``;let t=n(`#historico`);e.appendChild(t);let i=r(`#historico`);i.innerHTML=`
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 8px;">
      <div>
        <h2 class="page-title" style="margin-bottom:4px;">Histórico de Leituras</h2>
        <p class="page-subtitle" style="margin-bottom:0;">Registros salvos no banco de dados SQLite (ESP8266 + DHT22)</p>
      </div>
      <button id="btn-atualizar-historico" style="background:#2e7d32; color:#fff; border:none; padding:8px 16px; border-radius:8px; cursor:pointer; font-weight:600;">
        🔄 Atualizar
      </button>
    </div>

    <div class="history-list" id="lista-historico-db">
      <div style="background:#fff; border-radius:12px; padding:20px; text-align:center; color:#777;">
        Carregando histórico do servidor...
      </div>
    </div>
  `,e.appendChild(i);async function o(){let e=document.getElementById(`lista-historico-db`);if(e)try{let t=await a.getHistorico(30);e.innerHTML=t&&t.length>0?t.map(e=>{let t=new Date(e.timestamp).toLocaleString(`pt-BR`);return`
            <div class="history-item">
              <div>
                <span class="hist-action">📡 ${e.device_id} &nbsp;|&nbsp; 🌡️ ${e.temperatura.toFixed(1)}°C &nbsp;|&nbsp; 💧 ${e.umidade.toFixed(0)}%</span>
              </div>
              <span class="hist-date">${t}</span>
            </div>
          `}).join(``):`
          <div style="background:#fff; border-radius:12px; padding:24px; text-align:center; color:#666;">
            Nenhum registro encontrado no banco de dados. Envie uma leitura pelo ESP8266 para <code>/api/leituras</code>.
          </div>
        `}catch{e.innerHTML=`
        <div style="background:#ffebee; color:#c62828; border-radius:12px; padding:20px; text-align:center;">
          Não foi possível conectar ao servidor backend (porta 5000).
        </div>
      `}}o();let s=document.getElementById(`btn-atualizar-historico`);s&&s.addEventListener(`click`,o)}function p(){let e=document.getElementById(`app`);if(!e)return;e.innerHTML=``;let t=n(`#notificacoes`);e.appendChild(t);let i=r(`#notificacoes`);i.innerHTML=`
    <h2 class="page-title">Notificações</h2>
    <p class="page-subtitle">Alertas e avisos do sistema</p>

    <div class="notification-list">
      <div class="notification-item">
        <span class="notif-icon">⚠️</span>
        <div class="notif-content">
          <div class="notif-title">Temperatura elevada detectada</div>
          <div class="notif-time">Há 2 horas</div>
        </div>
      </div>
      <div class="notification-item">
        <span class="notif-icon">💧</span>
        <div class="notif-content">
          <div class="notif-title">Irrigação automática concluída</div>
          <div class="notif-time">Há 3 horas</div>
        </div>
      </div>
      <div class="notification-item">
        <span class="notif-icon">✅</span>
        <div class="notif-content">
          <div class="notif-title">Sistema calibrado com sucesso</div>
          <div class="notif-time">Ontem</div>
        </div>
      </div>
      <div class="notification-item">
        <span class="notif-icon">🔔</span>
        <div class="notif-content">
          <div class="notif-title">Nova atualização disponível</div>
          <div class="notif-time">2 dias atrás</div>
        </div>
      </div>
    </div>
  `,e.appendChild(i)}function m(e){let t=e.toLowerCase();return t.includes(`rúcula`)||t.includes(`rucula`)?`🌿`:t.includes(`tomate`)?`🍅`:t.includes(`alface`)?`🥬`:t.includes(`morango`)?`🍓`:t.includes(`pimenta`)?`🌶️`:t.includes(`cenoura`)?`🥕`:(t.includes(`manjericão`)||t.includes(`manjericao`),`🌱`)}async function h(){let e=document.getElementById(`app`);if(!e)return;e.innerHTML=``;let t=n(`#minhas-plantas`);e.appendChild(t);let i=r(`#minhas-plantas`);i.innerHTML=`
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 20px; flex-wrap: wrap; gap: 12px;">
      <div>
        <h2 class="page-title" style="margin-bottom:4px;">Minhas Plantas</h2>
        <p class="page-subtitle" style="margin-bottom:0;">Plantas cadastradas na sua estufa inteligente</p>
      </div>
      <a href="#cadastrar-planta" class="btn-primary" style="display: inline-flex; align-items: center; gap: 8px; text-decoration: none; padding: 10px 18px; border-radius: 10px; font-weight: 600; font-size: 0.9rem;">
        <span>+</span> Cadastrar Nova Planta
      </a>
    </div>

    <div class="plant-list" id="lista-plantas-container">
      <div style="grid-column: 1 / -1; padding: 40px; text-align: center; color: #888;">
        Carregando plantas...
      </div>
    </div>
  `,e.appendChild(i);async function o(){let e=document.getElementById(`lista-plantas-container`);if(e)try{let t=await a.getPlantas();if(!t||t.length===0){e.innerHTML=`
          <div style="grid-column: 1 / -1; background: #fff; border-radius: 16px; padding: 40px; text-align: center; box-shadow: 0 2px 8px rgba(0,0,0,0.05);">
            <span style="font-size: 3rem;">🌱</span>
            <h3 style="margin: 16px 0 8px 0; color: #333;">Nenhuma planta cadastrada</h3>
            <p style="color: #777; margin-bottom: 20px;">Adicione a primeira planta para monitorar no sistema.</p>
            <a href="#cadastrar-planta" class="btn-primary" style="display: inline-block; text-decoration: none; padding: 10px 20px; border-radius: 10px;">
              Cadastrar Agora
            </a>
          </div>
        `;return}e.innerHTML=t.map(e=>`
          <div class="plant-item" style="position: relative;">
            <div style="display: flex; justify-content: space-between; align-items: flex-start;">
              <span class="plant-name" style="font-size: 1.1rem;">${m(e.nome)} ${e.nome}</span>
              ${e.id?`
                <button class="btn-deletar-planta" data-id="${e.id}" title="Excluir planta" style="background: transparent; border: none; cursor: pointer; color: #d32f2f; font-size: 1rem; padding: 4px; border-radius: 6px; transition: background 0.2s;">
                  🗑️
                </button>
              `:``}
            </div>
            <span class="plant-species" style="color: #666;">${e.especie}</span>
            <span class="plant-location" style="display: flex; align-items: center; gap: 4px; color: #888;">
              📍 ${e.local}
            </span>
          </div>
        `).join(``),document.querySelectorAll(`.btn-deletar-planta`).forEach(e=>{e.addEventListener(`click`,async e=>{e.stopPropagation();let t=e.currentTarget,n=Number(t.getAttribute(`data-id`));n&&confirm(`Deseja realmente remover esta planta do cadastro?`)&&(await a.deletarPlanta(n),o())})})}catch(t){console.error(`Erro ao carregar plantas:`,t),e.innerHTML=`
        <div style="grid-column: 1 / -1; padding: 20px; text-align: center; color: #d32f2f;">
          Falha ao carregar lista de plantas.
        </div>
      `}}o()}function g(){let e=document.getElementById(`app`);if(!e)return;e.innerHTML=``;let t=n(`#cadastrar-planta`);e.appendChild(t);let i=r(`#cadastrar-planta`);i.innerHTML=`
    <h2 class="page-title">Cadastrar Planta</h2>
    <p class="page-subtitle">Adicione uma nova planta à sua estufa</p>

    <div class="form-card">
      <form id="cadastrar-form">
        <label for="nome">Nome da planta</label>
        <input type="text" id="nome" placeholder="Ex: Rúcula, Morango, Manjericão" required />

        <label for="especie">Espécie (nome científico)</label>
        <input type="text" id="especie" placeholder="Ex: Eruca sativa, Fragaria vesca" required />

        <label for="local">Localização</label>
        <input type="text" id="local" placeholder="Ex: Estufa principal - Canteiro 1" required />

        <div id="cadastro-feedback" style="margin-top: 12px; display: none; font-size: 0.9rem; font-weight: 500;"></div>

        <div class="form-buttons" style="margin-top: 20px;">
          <button type="submit" class="btn-primary" id="btn-salvar">Salvar Planta</button>
          <button type="button" class="btn-secondary" id="cancelar-btn">Cancelar</button>
        </div>
      </form>
    </div>
  `,e.appendChild(i),setTimeout(()=>{let e=document.getElementById(`cadastrar-form`),t=document.getElementById(`btn-salvar`),n=document.getElementById(`cadastro-feedback`);e&&e.addEventListener(`submit`,async e=>{e.preventDefault();let r=document.getElementById(`nome`),i=document.getElementById(`especie`),o=document.getElementById(`local`),s=r?.value?.trim(),c=i?.value?.trim(),l=o?.value?.trim();if(!s||!c||!l)alert(`Por favor, preencha todos os campos.`);else try{t&&(t.disabled=!0,t.textContent=`Salvando...`),n&&(n.style.display=`block`,n.style.color=`#2e7d32`,n.textContent=`Salvando planta no banco de dados...`),await a.cadastrarPlanta({nome:s,especie:c,local:l}),n&&(n.textContent=`✅ Planta cadastrada com sucesso!`),setTimeout(()=>{window.location.hash=`#minhas-plantas`},400)}catch(e){console.error(`Erro ao salvar planta:`,e),n&&(n.style.display=`block`,n.style.color=`#d32f2f`,n.textContent=`Erro ao salvar planta. Tente novamente.`),t&&(t.disabled=!1,t.textContent=`Salvar Planta`)}});let r=document.getElementById(`cancelar-btn`);r&&r.addEventListener(`click`,()=>{window.location.hash=`#minhas-plantas`})},0)}function _(){let e=document.getElementById(`app`);if(!e)return;e.innerHTML=``;let t=n(`#mudar-senha`);e.appendChild(t);let i=r(`#mudar-senha`);i.innerHTML=`
    <h2 class="page-title">Configurações</h2>
    <p class="page-subtitle">Altere sua senha de acesso</p>

    <div class="form-card">
      <form id="senha-form">
        <label for="senha-atual">Senha atual</label>
        <input type="password" id="senha-atual" placeholder="••••••" required />

        <label for="nova-senha">Nova senha</label>
        <input type="password" id="nova-senha" placeholder="••••••" required />

        <label for="confirma-senha">Confirmar nova senha</label>
        <input type="password" id="confirma-senha" placeholder="••••••" required />

        <div class="form-buttons">
          <button type="submit" class="btn-primary">Salvar</button>
        </div>
      </form>
    </div>
  `,e.appendChild(i),setTimeout(()=>{let e=document.getElementById(`senha-form`);e&&e.addEventListener(`submit`,e=>{e.preventDefault(),alert(`Senha alterada com sucesso!`),window.location.hash=`#home`})},0)}var v=null;function y(){let e=document.getElementById(`app`);if(!e)return;e.innerHTML=``,v&&=(clearInterval(v),null);let t=n(`#clima`);e.appendChild(t);let i=r(`#clima`);i.innerHTML=`
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 8px;">
      <div>
        <h2 class="page-title" style="margin-bottom:4px;">Clima da Estufa</h2>
        <p class="page-subtitle" style="margin-bottom:0;">Monitoramento microclimático com ESP8266 + DHT22</p>
      </div>
      <span class="iot-status-badge" id="clima-status-badge">
        <span class="status-dot status-loading"></span> Conectando...
      </span>
    </div>

    <div class="cards-grid">
      <div class="climate-card temperature">
        <span class="card-icon">🌡️</span>
        <span class="card-label">Temperatura do Ar</span>
        <span class="card-value" id="clima-temp">--.-°C</span>
        <span class="card-range" id="clima-temp-range">Mín. 20° • Máx. 30°</span>
      </div>

      <div class="climate-card humidity-air">
        <span class="card-icon">💧</span>
        <span class="card-label">Umidade do Ar</span>
        <span class="card-value" id="clima-umid">--%</span>
        <span class="card-range" id="clima-umid-range">Ideal: 40% a 85%</span>
      </div>

      <div class="climate-card">
        <span class="card-icon">🍃</span>
        <span class="card-label">Sensação Térmica</span>
        <span class="card-value" id="clima-sensacao">--.-°C</span>
        <span class="card-range" id="clima-sensacao-desc">Calculada com base no ar</span>
      </div>

      <div class="climate-card humidity-soil">
        <span class="card-icon">🌱</span>
        <span class="card-label">Status Ambiental</span>
        <span class="card-value" id="clima-status-amb" style="font-size:1.5rem; color:#888;">--</span>
        <span class="card-range" id="clima-hora-leitura">Aguardando telemetria...</span>
      </div>
    </div>
  `,e.appendChild(i);function o(e){if(e<60)return`há ${e}s`;let t=Math.floor(e/60);return t<60?`há ${t} min`:`há ${Math.floor(t/60)}h`}async function s(){try{let e=await a.getUltimaLeitura(),t=document.getElementById(`clima-status-badge`),n=document.getElementById(`clima-temp`),r=document.getElementById(`clima-umid`),i=document.getElementById(`clima-sensacao`),s=document.getElementById(`clima-status-amb`),c=document.getElementById(`clima-hora-leitura`);if(e){let a=new Date(e.timestamp).getTime(),l=Math.max(0,Math.floor((Date.now()-a)/1e3)),u=l<=12;if(n&&(n.textContent=`${e.temperatura.toFixed(1)}°C`),r&&(r.textContent=`${e.umidade.toFixed(0)}%`),i){let t=e.temperatura,n=e.umidade;i.textContent=`${(t+.5555*(6.11*Math.exp(5417.753*(1/273.16-1/(273.15+t)))*(n/100)-10)).toFixed(1)}°C`}c&&(c.textContent=`Último envio: ${new Date(e.timestamp).toLocaleTimeString(`pt-BR`)} (${o(l)})`),u?(t&&(t.innerHTML=`<span class="status-dot status-online"></span> ESP8266 Conectado (Ao Vivo)`),s&&(e.temperatura>=24||e.umidade>85?(s.textContent=`Alerta: Ventilação`,s.style.color=`#d32f2f`):(s.textContent=`Ambiente Estável`,s.style.color=`#2e7d32`))):(t&&(t.innerHTML=`<span class="status-dot status-warning"></span> ESP8266 Offline (${o(l)})`),s&&(s.textContent=`Sem sinal ao vivo`,s.style.color=`#888`))}}catch{let e=document.getElementById(`clima-status-badge`);e&&(e.innerHTML=`<span class="status-dot status-error"></span> Servidor Offline`)}}s(),v=window.setInterval(s,2e3)}var b={isAuthenticated:!1};function x(){let e=sessionStorage.getItem(`auth`)||localStorage.getItem(`auth`);if(e)try{b=JSON.parse(e)}catch{b={isAuthenticated:!1}}return b.isAuthenticated}function S(e,t){return e===`teste@gmail.com`&&t===`123456`&&(b={isAuthenticated:!0,email:e},sessionStorage.setItem(`auth`,JSON.stringify(b)),localStorage.setItem(`auth`,JSON.stringify(b)),!0)}var C=new e(new Map([[`#login`,()=>t({login:S,checkAuth:x})],[`#home`,()=>s()],[`#dashboard`,()=>l()],[`#irrigacao`,()=>d()],[`#historico`,()=>f()],[`#notificacoes`,()=>p()],[`#minhas-plantas`,()=>h()],[`#cadastrar-planta`,()=>g()],[`#mudar-senha`,()=>_()],[`#clima`,()=>y()]]),`#login`,x);!x()||!window.location.hash||window.location.hash===`#`?C.navigate(`#login`):C.handleRoute();