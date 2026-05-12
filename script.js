// ======================================================
// B.C CORE 5.0 — Cognitive Adaptive System
// ======================================================

// ---------------- UI ----------------

const messagesDiv = document.getElementById("messages");
const userInput = document.getElementById("userInput");
const sendBtn = document.getElementById("sendBtn");

// ---------------- UTIL ----------------

function random(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
}

function normalize(text) {
    return text
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^\w\s]/g, "")
        .trim();
}

function tokenize(text) {
    return normalize(text).split(" ").filter(Boolean);
}

// ---------------- USER ID ----------------

let userId = localStorage.getItem("bc_user_id");

if (!userId) {
    userId = "user_" + Math.random().toString(36).slice(2);
    localStorage.setItem("bc_user_id", userId);
}

// ---------------- DEFAULT STATE ----------------

const DEFAULT_STATE = {
    version: 5,

    personality: {
        warmth: 50,
        formality: 50,
        empathy: 50,
        curiosity: 70
    },

    evolution: {
        level: 1,
        xp: 0
    },

    memory: {
        semantic: [],
        conversation: []
    },

    dictionary: {
        learnedWords: {},
        intents: {}
    }
};

// ---------------- LOAD + MIGRATION ----------------

function loadState() {

    let data = JSON.parse(localStorage.getItem("BC_STATE_" + userId));

    if (!data) return structuredClone(DEFAULT_STATE);

    return deepMerge(DEFAULT_STATE, data);
}

function deepMerge(base, incoming) {

    for (let k in base) {

        if (incoming[k] === undefined) {
            incoming[k] = base[k];

        } else if (
            typeof base[k] === "object" &&
            !Array.isArray(base[k])
        ) {
            incoming[k] = deepMerge(base[k], incoming[k]);
        }
    }

    return incoming;
}

let BC = loadState();

function save() {
    localStorage.setItem("BC_STATE_" + userId, JSON.stringify(BC));
}

// ---------------- CHAT UI ----------------

function addMessage(role, text) {

    const div = document.createElement("div");
    div.className = role;
    div.textContent = text;

    messagesDiv.appendChild(div);
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
}

// ---------------- EMOTION MAP ----------------

const emotions = {
    sad: ["triste","solo","deprimido","vacío","mal"],
    happy: ["feliz","genial","emocionado","alegre"],
    angry: ["odio","furioso","enojado","rabia"],
};

// ---------------- CONTEXT MEMORY ----------------

function updateConversation(text, reply) {

    BC.memory.conversation.push({
        input: text,
        output: reply,
        time: Date.now()
    });

    if (BC.memory.conversation.length > 30) {
        BC.memory.conversation.shift();
    }
}

// ---------------- SEMANTIC MEMORY ----------------

function addSemantic(text) {

    const tokens = tokenize(text);

    for (let t of tokens) {

        if (t.length < 3) continue;

        BC.dictionary.learnedWords[t] =
            (BC.dictionary.learnedWords[t] || 0) + 1;
    }

    BC.memory.semantic.push({
        text,
        tokens,
        weight: tokens.length
    });

    if (BC.memory.semantic.length > 50) {
        BC.memory.semantic.shift();
    }
}

// ---------------- EMOTION DETECTION ----------------

function detectEmotion(text) {

    const words = tokenize(text);

    for (let e in emotions) {

        for (let w of emotions[e]) {

            if (words.includes(w)) return e;
        }
    }

    return "neutral";
}

// ---------------- CONTEXT ENGINE ----------------

function getContext() {

    const last = BC.memory.conversation.slice(-5);

    return last.map(c => c.input).join(" ");
}

// ---------------- INTELLIGENT DICTIONARY EVOLUTION ----------------

function evolveDictionary(text) {

    const words = tokenize(text);

    words.forEach(w => {

        if (w.length < 3) return;

        BC.dictionary.learnedWords[w] =
            (BC.dictionary.learnedWords[w] || 0) + 1;
    });

    // Auto expansión de conocimiento
    if (words.length > 6) {
        BC.evolution.xp += 2;
    }
}

// ---------------- PERSONALITY EVOLUTION ----------------

function evolvePersonality(emotion) {

    if (emotion === "sad") BC.personality.empathy += 1;
    if (emotion === "angry") BC.personality.formality += 1;
    if (emotion === "happy") BC.personality.warmth += 1;

    BC.personality.empathy = clamp(BC.personality.empathy, 0, 100);
    BC.personality.warmth = clamp(BC.personality.warmth, 0, 100);
}

// ---------------- RESPONSE ENGINE ----------------

function generateReply(text) {

    const msg = normalize(text);
    const emotion = detectEmotion(msg);

    const context = getContext();

    evolveDictionary(text);

    addSemantic(text);

    BC.evolution.xp += 5;

    const level = Math.floor(BC.evolution.xp / 100) + 1;

    if (level > BC.evolution.level) {
        BC.evolution.level = level;
    }

    let reply;

    if (emotion === "sad") {
        reply = "Entiendo lo que sientes. Estoy contigo.";
    }

    else if (emotion === "happy") {
        reply = "Me alegra escuchar eso.";
    }

    else if (emotion === "angry") {
        reply = "Puedo notar frustración en tu mensaje.";
    }

    else {
        // usa diccionario evolutivo
        const keys = Object.keys(BC.dictionary.learnedWords);

        const top = keys
            .sort((a,b) =>
                BC.dictionary.learnedWords[b] -
                BC.dictionary.learnedWords[a]
            )
            .slice(0, 3);

        if (top.length > 0) {
            reply = `He aprendido que tus temas frecuentes incluyen: ${top.join(", ")}.`;
        } else {
            reply = "Procesando información contextual...";
        }
    }

    updateConversation(text, reply);
    save();

    return reply;
}

// ---------------- SEND ----------------

function send() {

    const text = userInput.value.trim();
    if (!text) return;

    addMessage("user", text);
    userInput.value = "";

    const reply = generateReply(text);

    setTimeout(() => {
        addMessage("bot", reply);
    }, 300);
}

// ---------------- EVENTS ----------------

sendBtn?.addEventListener("click", send);

userInput?.addEventListener("keydown", e => {
    if (e.key === "Enter") send();
});

// ---------------- INIT ----------------

window.onload = () => {

    addMessage("bot",
        `B.C CORE 5.0 ONLINE | USER: ${userId}`
    );

    addMessage("bot",
        `Nivel cognitivo: ${BC.evolution.level}`
    );
};
