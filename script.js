// ===================== ESTADO GLOBAL =====================
const messagesDiv = document.getElementById("messages");
const userInput = document.getElementById("userInput");
const sendBtn = document.getElementById("sendBtn");

// Carga de Datos de Usuario y Cuentas
let allAccounts = JSON.parse(localStorage.getItem("allAccounts")) || {};
let currentUserId = localStorage.getItem("currentUserId") || null;

// Carga de Memoria y Perfil actual
let chatHistory = JSON.parse(localStorage.getItem("chatHistory")) || [];
let learnedMemory = JSON.parse(localStorage.getItem("learnedMemory")) || {};
let userProfile = JSON.parse(localStorage.getItem("userProfile")) || { name: "Invitado", id: "" };

// Variables de Control para Aprendizaje
let isTeaching = false;
let lastUnknownWord = "";

// ===================== FUNCIONES DE CUENTA (ID 10 DÍGITOS) =====================

function generateId() {
    return Math.floor(1000000000 + Math.random() * 9000000000).toString();
}

function saveProfile() {
    const name = document.getElementById("userName").value.trim();
    
    // Validación: Solo letras, entre 2 y 12 caracteres
    if (!/^[a-zA-ZñÑáéíóúÁÉÍÓÚ\s]{2,12}$/.test(name)) {
        alert("ERROR: El nombre debe tener entre 2 y 12 letras (sin números).");
        return;
    }

    // Generar ID si es un usuario nuevo
    if (!currentUserId) {
        currentUserId = generateId();
        localStorage.setItem("currentUserId", currentUserId);
    }

    userProfile = {
        name: name,
        age: document.getElementById("userAge").value,
        gender: document.getElementById("userGender").value,
        id: currentUserId
    };

    // Guardar en el diccionario de cuentas global del dispositivo
    allAccounts[currentUserId] = { profile: userProfile, memory: learnedMemory };
    
    localStorage.setItem("allAccounts", JSON.stringify(allAccounts));
    localStorage.setItem("userProfile", JSON.stringify(userProfile));
    
    document.getElementById("userIdDisplay").innerText = currentUserId;
    addMessage("bot", `¡Identidad vinculada con éxito! Tu ID es: ${currentUserId}. No lo pierdas.`);
}

function loginWithId() {
    const idInput = document.getElementById("loginId").value.trim();
    
    if (allAccounts[idInput]) {
        currentUserId = idInput;
        localStorage.setItem("currentUserId", idInput);
        
        // Restaurar datos de esa cuenta específica
        userProfile = allAccounts[idInput].profile;
        learnedMemory = allAccounts[idInput].memory || {};
        
        localStorage.setItem("userProfile", JSON.stringify(userProfile));
        localStorage.setItem("learnedMemory", JSON.stringify(learnedMemory));
        
        alert(`Sincronización completa. Bienvenido de nuevo, ${userProfile.name}`);
        location.reload(); // Recargar para aplicar los datos restaurados
    } else {
        alert("El ID ingresado no existe en este dispositivo.");
    }
}

// ===================== LÓGICA DEL CHAT =====================

function addMessage(sender, text, save = true) {
    if (!messagesDiv) return;
    const div = document.createElement("div");
    div.className = `message ${sender}`;
    div.textContent = text;
    messagesDiv.appendChild(div);
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
    
    if (save) {
       if (chatHistory.length > 100) {
  chatHistory.shift();
}
        localStorage.setItem("chatHistory", JSON.stringify(chatHistory));
    }
}

function getReply(text) {
    const msg = text.toLowerCase().trim();

    // Modo Aprendizaje
    if (isTeaching) {
        learnedMemory[lastUnknownWord] = text;
        isTeaching = false;
        localStorage.setItem("learnedMemory", JSON.stringify(learnedMemory));
        
        // Actualizar la cuenta con la nueva memoria
        if (currentUserId && allAccounts[currentUserId]) {
            allAccounts[currentUserId].memory = learnedMemory;
            localStorage.setItem("allAccounts", JSON.stringify(allAccounts));
        }
        
        return `Entendido. He guardado que "${lastUnknownWord}" significa: "${text}".`;
    }

    // Buscar en memoria aprendida
    if (learnedMemory[msg]) return learnedMemory[msg];

    // Respuestas predefinidas
    if (msg.includes("hola")) return `Hola ${userProfile.name}, mis núcleos están listos para trabajar.`;
    if (msg.includes("quien eres") || msg.includes("tu nombre")) return "Soy B.C (Black Chat), la IA central del Proyecto Black 9.0.";

    // No sabe la respuesta -> Activar aprendizaje
if (msg.startsWith("enseñar:")) {
   isTeaching = true;
   lastUnknownWord = extraerConcepto(msg);
   return "Define la respuesta.";
}
}
function normalizar(texto) {
  return texto
    .toLowerCase()
    .replace(/[^\w\s]/g, "")
    .trim();
}
function handleSend() {
    const text = userInput.value.trim();
    if (!text) return;

    addMessage("user", text);
    userInput.value = "";

    setTimeout(() => {
        const reply = getReply(text);
        addMessage("bot", reply);
    }, 600);
}

// ===================== SISTEMA SOCIAL GLOBAL (ESTILO RED SOCIAL) =====================

function loadSocialData() {
    const globalLikes = localStorage.getItem("globalLikes") || 0;
    const globalDislikes = localStorage.getItem("globalDislikes") || 0;
    const globalComments = JSON.parse(localStorage.getItem("globalComments")) || [];

    document.getElementById("likeCount").innerText = globalLikes;
    document.getElementById("dislikeCount").innerText = globalDislikes;
    
    renderGlobalComments(globalComments);
}

function like() {
    let count = parseInt(localStorage.getItem("globalLikes") || 0);
    count++;
    localStorage.setItem("globalLikes", count);
    document.getElementById("likeCount").innerText = count;
}

function dislike() {
    let count = parseInt(localStorage.getItem("globalDislikes") || 0);
    count++;
    localStorage.setItem("globalDislikes", count);
    document.getElementById("dislikeCount").innerText = count;
}

function addComment() {
    const input = document.getElementById("commentInput");
    const text = input.value.trim();
    if (!text) return;

    // Si tiene cuenta usa su nombre, si no, es Anónimo
    const author = (userProfile.name && userProfile.name !== "Invitado") ? userProfile.name : "Anónimo";
    const globalComments = JSON.parse(localStorage.getItem("globalComments")) || [];

    const newComment = {
        user: author,
        text: text,
        date: new Date().toLocaleTimeString()
    };

    globalComments.push(newComment);
    localStorage.setItem("globalComments", JSON.stringify(globalComments));
    
    input.value = "";
    renderGlobalComments(globalComments);
}

function renderGlobalComments(commentsArray) {
    const list = document.getElementById("comments-list");
    if (!list) return;

    list.innerHTML = "";
    // Invertir para que el comentario más nuevo salga primero
    commentsArray.slice().reverse().forEach(c => {
        const d = document.createElement("div");
        d.style.marginBottom = "10px";
        d.style.padding = "5px";
        d.style.borderBottom = "1px solid #1e293b";
        d.innerHTML = `<span style="color:#0ea5e9; font-weight:bold;">@${c.user}</span>: <span style="color:#cbd5e1;">${c.text}</span>`;
        list.appendChild(d);
    });
}

// ===================== INICIALIZACIÓN =====================

function clearMemory() {
    if(confirm("¿Estás seguro? Se borrarán todos tus datos de este dispositivo.")) {
        localStorage.clear();
        location.reload();
    }
}

window.onload = () => {
    // Cargar historial de chat
    chatHistory.forEach(m => addMessage(m.sender, m.text, false));
    
    // Cargar datos sociales
    loadSocialData();

    // Mostrar ID y Nombre si ya está logueado
    if (currentUserId && allAccounts[currentUserId]) {
        document.getElementById("userIdDisplay").innerText = currentUserId;
        document.getElementById("userName").value = userProfile.name;
    }
};

// Eventos de botones y teclado
if (sendBtn) sendBtn.onclick = handleSend;
if (userInput) {
    userInput.onkeydown = (e) => {
        if (e.key === "Enter") handleSend();
    };
}
