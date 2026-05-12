// ==============================
// B.C CORE SYSTEM v1
// Proyecto Black
// ==============================

// ---------- ELEMENTOS ----------
const messagesDiv = document.getElementById("messages");
const userInput = document.getElementById("userInput");
const sendBtn = document.getElementById("sendBtn");

// ---------- BASE COGNITIVA ----------
let BC = JSON.parse(localStorage.getItem("BC_CORE")) || {

    personality: {
        seriousness: 60,
        humor: 20,
        curiosity: 80,
        adaptation: 1
    },

    evolution: {
        level: 1,
        experience: 0,
        interactions: 0
    },

    immunity: {
        blockedPatterns: [
            "aaaaaa",
            "spam",
            "hack",
            "null",
            "undefined"
        ]
    },

    userProfile: {
        favoriteTopics: {},
        commonWords: {},
        emotionalProfile: {
            aggressive: 0,
            calm: 0,
            curious: 0
        }
    },

    memory: [],

    successfulResponses: {}
};

// ---------- GUARDADO ----------
function saveBC() {
    localStorage.setItem("BC_CORE", JSON.stringify(BC));
}

// ---------- MENSAJES ----------
function addMessage(sender, text) {

    const div = document.createElement("div");

    div.className = `message ${sender}`;
    div.textContent = text;

    messagesDiv.appendChild(div);

    messagesDiv.scrollTop = messagesDiv.scrollHeight;
}

// ---------- NORMALIZAR ----------
function normalize(text) {
    return text
        .toLowerCase()
        .normalize("NFD")
        .replace(/[̀-ͯ]/g, "")
        .replace(/[^\w\s]/g, "")
        .trim();
}

// ---------- SEGURIDAD ----------
function securityFilter(text) {

    const msg = normalize(text);

    return !BC.immunity.blockedPatterns.some(pattern =>
        msg.includes(pattern)
    );
}

// ---------- ANALISIS ----------
function analyzeUser(text) {

    const msg = normalize(text);

    const words = msg.split(" ");

    // Contador de palabras
    words.forEach(word => {

        if(word.length < 3) return;

        BC.userProfile.commonWords[word] =
            (BC.userProfile.commonWords[word] || 0) + 1;

        BC.userProfile.favoriteTopics[word] =
            (BC.userProfile.favoriteTopics[word] || 0) + 1;
    });

    // Detectar comportamiento
    if(msg.includes("investigar") || msg.includes("crear")) {
        BC.userProfile.emotionalProfile.curious += 1;
    }

    if(msg.includes("idiota") || msg.includes("callate")) {
        BC.userProfile.emotionalProfile.aggressive += 1;
    }

    if(msg.includes("gracias") || msg.includes("bien")) {
        BC.userProfile.emotionalProfile.calm += 1;
    }

    // Adaptación dinámica
    adaptPersonality();

    // Experiencia
    BC.evolution.experience += 5;
    BC.evolution.interactions++;

    // Evolución automática
    evolveSystem();

    saveBC();
}

// ---------- EVOLUCIÓN ----------
function evolveSystem() {

    const exp = BC.evolution.experience;

    const newLevel = Math.floor(exp / 100) + 1;

    if(newLevel > BC.evolution.level) {

        BC.evolution.level = newLevel;

        addMessage(
            "bot",
            `B.C ha evolucionado al nivel ${newLevel}.`
        );

        // Mutación controlada
        BC.personality.curiosity += random(-2, 3);
        BC.personality.seriousness += random(-1, 2);
    }
}

// ---------- ADAPTACIÓN ----------
function adaptPersonality() {

    const profile = BC.userProfile.emotionalProfile;

    // Usuario curioso
    if(profile.curious > 10) {
        BC.personality.curiosity += 1;
    }

    // Usuario agresivo
    if(profile.aggressive > 5) {
        BC.personality.seriousness += 1;
    }

    // Usuario calmado
    if(profile.calm > 5) {
        BC.personality.humor += 1;
    }

    // Limites
    BC.personality.seriousness =
        clamp(BC.personality.seriousness, 0, 100);

    BC.personality.humor =
        clamp(BC.personality.humor, 0, 100);

    BC.personality.curiosity =
        clamp(BC.personality.curiosity, 0, 100);
}

// ---------- MEMORIA ----------
function remember(text) {

    BC.memory.push({
        text,
        timestamp: Date.now(),
        relevance: 100
    });

    // Limite memoria
    if(BC.memory.length > 50) {
        BC.memory.shift();
    }

    // Degradación natural
    BC.memory.forEach(memory => {
        memory.relevance -= 0.2;
    });

    saveBC();
}

// ---------- RESPUESTAS ----------
function generateReply(text) {

    const msg = normalize(text);

    // Seguridad
    if(!securityFilter(msg)) {
        return "Patrón sospechoso detectado.";
    }

    // Saludos
    if(msg.includes("hola")) {

        if(BC.personality.seriousness > 70) {
            return "Sistema B.C operativo.";
        }

        return "Hola. Núcleo cognitivo activo.";
    }

    // Identidad
    if(msg.includes("quien eres")) {
        return `Soy B.C, inteligencia central del Proyecto Black. Nivel evolutivo ${BC.evolution.level}.`;
    }

    // Evolución
    if(msg.includes("evolucion")) {
        return `Nivel actual: ${BC.evolution.level}. Interacciones procesadas: ${BC.evolution.interactions}.`;
    }

    // Temas favoritos detectados
    const topWords = Object.entries(BC.userProfile.favoriteTopics)
        .sort((a,b) => b[1] - a[1])
        .slice(0,3)
        .map(x => x[0]);

    // Respuesta adaptativa
    if(topWords.length > 0) {

        return `He detectado interés frecuente en: ${topWords.join(", ")}.`;
    }

    // Respuesta dinámica básica
    const responses = [

        "Analizando información.",

        "Procesando patrones del usuario.",

        "Aprendiendo comportamiento humano.",

        "Adaptando núcleo cognitivo.",

        "Información registrada en memoria."
    ];

    return responses[random(0, responses.length - 1)];
}

// ---------- UTILIDADES ----------
function random(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}

// ---------- ENVIO ----------
function handleSend() {

    const text = userInput.value.trim();

    if(!text) return;

    addMessage("user", text);

    userInput.value = "";

    // Analizar usuario
    analyzeUser(text);

    // Recordar
    remember(text);

    // Generar respuesta
    const reply = generateReply(text);

    setTimeout(() => {
        addMessage("bot", reply);
    }, 400);
}

// ---------- EVENTOS ----------
if(sendBtn) {
    sendBtn.onclick = handleSend;
}

if(userInput) {

    userInput.addEventListener("keydown", e => {

        if(e.key === "Enter") {
            handleSend();
        }
    });
}

// ---------- INICIO ----------
window.onload = () => {

    addMessage(
        "bot",
        "B.C CORE ONLINE."
    );

    addMessage(
        "bot",
        `Nivel evolutivo: ${BC.evolution.level}`
    );
};
