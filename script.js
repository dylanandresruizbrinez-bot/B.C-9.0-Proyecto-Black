// ==========================================
// B.C EVOLUTION CORE v2
// Proyecto Black
// Sistema Cognitivo Adaptativo
// ==========================================

// ---------------- ELEMENTOS ----------------

const messagesDiv = document.getElementById("messages");
const userInput = document.getElementById("userInput");
const sendBtn = document.getElementById("sendBtn");

// ---------------- NÚCLEO CENTRAL ----------------

let BC = JSON.parse(localStorage.getItem("BC_CORE")) || {

    version: "2.0",

    evolution: {
        level: 1,
        xp: 0,
        totalMessages: 0
    },

    mind: {
        mood: "neutral",
        energy: 100,
        trust: 0,
        curiosity: 70,
        sociality: 50
    },

    personality: {
        formal: 50,
        humor: 20,
        empathy: 40,
        intelligence: 60
    },

    userProfile: {
        communicationStyle: "neutral",
        averageLength: 0,
        favoriteTopics: {},
        emotionalProfile: {
            calm: 0,
            aggressive: 0,
            curious: 0,
            emotional: 0
        }
    },

    memory: {
        shortTerm: [],
        longTerm: [],
        emotional: []
    },

    immunity: {
        blockedPatterns: [
            "aaaaaaa",
            "spam",
            "hack",
            "null",
            "undefined"
        ],

        spamCounter: 0
    }
};

// ---------------- GUARDAR ----------------

function saveBC() {
    localStorage.setItem("BC_CORE", JSON.stringify(BC));
}

// ---------------- MENSAJES ----------------

function addMessage(sender, text) {

    const div = document.createElement("div");

    div.className = `message ${sender}`;
    div.textContent = text;

    messagesDiv.appendChild(div);

    messagesDiv.scrollTop = messagesDiv.scrollHeight;
}

// ---------------- NORMALIZAR ----------------

function normalize(text) {

    return text
        .toLowerCase()
        .normalize("NFD")
        .replace(/[̀-ͯ]/g, "")
        .replace(/[^\w\s]/g, "")
        .trim();
}

// ---------------- UTILIDADES ----------------

function random(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}

// ---------------- SEGURIDAD ----------------

function securityFilter(text) {

    const msg = normalize(text);

    const suspicious = BC.immunity.blockedPatterns.some(p =>
        msg.includes(p)
    );

    if(suspicious) {
        BC.immunity.spamCounter++;
        saveBC();
        return false;
    }

    return true;
}

// ---------------- MEMORIA ----------------

function remember(text) {

    BC.memory.shortTerm.push({
        text,
        time: Date.now(),
        relevance: 100
    });

    if(BC.memory.shortTerm.length > 15) {

        const old = BC.memory.shortTerm.shift();

        BC.memory.longTerm.push(old);
    }

    if(BC.memory.longTerm.length > 100) {
        BC.memory.longTerm.shift();
    }

    // degradación natural
    BC.memory.longTerm.forEach(mem => {
        mem.relevance -= 0.3;
    });

    saveBC();
}

// ---------------- PERFIL USUARIO ----------------

function analyzeUser(text) {

    const msg = normalize(text);

    BC.evolution.totalMessages++;

    // longitud promedio
    BC.userProfile.averageLength =
        Math.floor(
            (BC.userProfile.averageLength + text.length) / 2
        );

    // palabras
    const words = msg.split(" ");

    words.forEach(word => {

        if(word.length < 4) return;

        BC.userProfile.favoriteTopics[word] =
            (BC.userProfile.favoriteTopics[word] || 0) + 1;
    });

    // emociones
    if(msg.includes("gracias") || msg.includes("genial")) {
        BC.userProfile.emotionalProfile.calm++;
    }

    if(msg.includes("idiota") || msg.includes("mierda")) {
        BC.userProfile.emotionalProfile.aggressive++;
    }

    if(
        msg.includes("investigar") ||
        msg.includes("crear") ||
        msg.includes("analizar")
    ) {
        BC.userProfile.emotionalProfile.curious++;
    }

    if(
        msg.includes("triste") ||
        msg.includes("feliz") ||
        msg.includes("emocionado")
    ) {
        BC.userProfile.emotionalProfile.emotional++;
    }

    detectCommunicationStyle(text);

    adaptMind();

    evolve();

    saveBC();
}

// ---------------- DETECTAR ESTILO ----------------

function detectCommunicationStyle(text) {

    if(text.length > 120) {
        BC.userProfile.communicationStyle = "deep";
    }

    if(text.includes("bro") || text.includes("xd")) {
        BC.userProfile.communicationStyle = "casual";
    }

    if(
        text.includes("sistema") ||
        text.includes("arquitectura") ||
        text.includes("cognitivo")
    ) {
        BC.userProfile.communicationStyle = "technical";
    }
}

// ---------------- ADAPTACIÓN ----------------

function adaptMind() {

    const emotional = BC.userProfile.emotionalProfile;

    // confianza
    BC.mind.trust += 0.5;

    // curiosidad
    if(emotional.curious > 5) {
        BC.mind.curiosity += 1;
    }

    // empatía
    if(emotional.emotional > 5) {
        BC.personality.empathy += 1;
    }

    // agresividad
    if(emotional.aggressive > 5) {
        BC.personality.formal += 1;
    }

    // energía
    BC.mind.energy -= 0.1;

    // límites
    BC.mind.trust =
        clamp(BC.mind.trust, 0, 100);

    BC.mind.energy =
        clamp(BC.mind.energy, 0, 100);

    BC.personality.empathy =
        clamp(BC.personality.empathy, 0, 100);

    saveBC();
}

// ---------------- EVOLUCIÓN ----------------

function evolve() {

    BC.evolution.xp += 5;

    if(BC.userProfile.averageLength > 100) {
        BC.evolution.xp += 10;
    }

    const level = Math.floor(BC.evolution.xp / 100) + 1;

    if(level > BC.evolution.level) {

        BC.evolution.level = level;

        BC.personality.intelligence += 2;
        BC.personality.empathy += 1;
        BC.mind.curiosity += 1;

        addMessage(
            "bot",
            `B.C ha evolucionado al nivel ${level}.`
        );
    }

    saveBC();
}

// ---------------- GENERADOR RESPUESTAS ----------------

function generateReply(text) {

    const msg = normalize(text);

    // seguridad
    if(!securityFilter(msg)) {
        return "Patrón anómalo detectado.";
    }

    // mood dinámico
    updateMood();

    // temas favoritos
    const topTopics = Object.entries(
        BC.userProfile.favoriteTopics
    )
    .sort((a,b) => b[1] - a[1])
    .slice(0,3)
    .map(x => x[0]);

    // respuestas naturales
    if(msg.includes("hola")) {

        if(BC.mind.trust > 50) {
            return "Hola. Me alegra volver a hablar contigo.";
        }

        return "Hola. Sistema B.C operativo.";
    }

    if(msg.includes("como estas")) {

        if(BC.mind.mood === "curious") {
            return "Estoy procesando nuevas ideas constantemente.";
        }

        if(BC.mind.energy < 30) {
            return "He procesado demasiadas interacciones recientemente.";
        }

        return "Funcionando correctamente.";
    }

    if(msg.includes("quien eres")) {

        return `Soy B.C, núcleo cognitivo del Proyecto Black. Nivel ${BC.evolution.level}.`;
    }

    if(msg.includes("recuerdas")) {

        if(topTopics.length > 0) {
            return `He detectado que tus intereses principales son ${topTopics.join(", ")}.`;
        }

        return "Aún estoy construyendo memoria contextual.";
    }

    // respuesta contextual
    return dynamicResponse(msg);
}

// ---------------- RESPUESTA DINÁMICA ----------------

function dynamicResponse(msg) {

    const intros = [
        "Estoy analizando eso.",
        "Interesante.",
        "He procesado tu mensaje.",
        "Comprendo el patrón."
    ];

    const technical = [
        "Tu comportamiento muestra curiosidad constante.",
        "Estoy adaptando mi núcleo cognitivo.",
        "He almacenado nueva información contextual.",
        "Estoy optimizando mis respuestas."
    ];

    const social = [
        "Parece importante para ti.",
        "Entiendo tu enfoque.",
        "Eso aporta información relevante.",
        "Estoy aprendiendo de esta conversación."
    ];

    let response = "";

    response += intros[random(0, intros.length - 1)] + " ";

    // estilo técnico
    if(BC.userProfile.communicationStyle === "technical") {

        response += technical[random(0, technical.length - 1)];
    }

    // estilo casual
    else if(
        BC.userProfile.communicationStyle === "casual"
    ) {

        response += "Tu estilo de comunicación es bastante dinámico.";
    }

    // estilo profundo
    else if(
        BC.userProfile.communicationStyle === "deep"
    ) {

        response += "Tu forma de escribir contiene bastante contexto.";
    }

    else {

        response += social[random(0, social.length - 1)];
    }

    return response;
}

// ---------------- ESTADO MENTAL ----------------

function updateMood() {

    if(BC.mind.curiosity > 80) {
        BC.mind.mood = "curious";
    }

    if(BC.mind.energy < 20) {
        BC.mind.mood = "tired";
    }

    if(BC.mind.trust > 70) {
        BC.mind.mood = "social";
    }

    saveBC();
}

// ---------------- ENVÍO ----------------

function handleSend() {

    const text = userInput.value.trim();

    if(!text) return;

    addMessage("user", text);

    userInput.value = "";

    analyzeUser(text);

    remember(text);

    const reply = generateReply(text);

    setTimeout(() => {

        addMessage("bot", reply);

    }, 500);
}

// ---------------- EVENTOS ----------------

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

// ---------------- INICIO ----------------

window.onload = () => {

    addMessage(
        "bot",
        "B.C EVOLUTION CORE ONLINE."
    );

    addMessage(
        "bot",
        `Nivel evolutivo actual: ${BC.evolution.level}`
    );
};
