// ======================================================
// B.C EVOLUTION CORE 4.0
// Sistema Cognitivo Adaptativo Estable
// ======================================================

// ---------------- ELEMENTOS ----------------

const messagesDiv = document.getElementById("messages");
const userInput = document.getElementById("userInput");
const sendBtn = document.getElementById("sendBtn");

// ---------------- DEFAULT STATE ----------------

const DEFAULT_BC = {
    version: "4.0",

    evolution: {
        level: 1,
        xp: 0,
        interactions: 0
    },

    mind: {
        mood: "neutral",
        trust: 0,
        energy: 100,
        curiosity: 70
    },

    personality: {
        empathy: 50,
        humor: 20,
        intelligence: 60,
        seriousness: 50
    },

    userProfile: {
        communicationStyle: "neutral",
        favoriteTopics: {},
        emotionalHistory: []
    },

    memory: {
        shortTerm: [],
        longTerm: []
    },

    immunity: {
        blockedPatterns: [
            "aaaaaaa",
            "spam",
            "hack",
            "null",
            "undefined"
        ]
    }
};

// ---------------- LOAD + MIGRATION ----------------

let BC = loadBC();

function loadBC() {

    let data = JSON.parse(localStorage.getItem("BC_CORE"));

    if (!data) return structuredClone(DEFAULT_BC);

    // MIGRACIÓN AUTOMÁTICA (evita undefined)
    data = mergeDefaults(DEFAULT_BC, data);

    return data;
}

function mergeDefaults(defaultObj, userObj) {

    for (let key in defaultObj) {

        if (userObj[key] === undefined) {

            userObj[key] = defaultObj[key];

        } else if (typeof defaultObj[key] === "object" && !Array.isArray(defaultObj[key])) {

            userObj[key] = mergeDefaults(defaultObj[key], userObj[key]);
        }
    }

    return userObj;
}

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

// ---------------- NORMALIZACIÓN ----------------

function normalize(text) {

    return text
        .toLowerCase()
        .normalize("NFD")
        .replace(/[̀-ͯ]/g, "")
        .replace(/[^\w\s]/g, "")
        .trim();
}

function tokenize(text) {
    return normalize(text).split(" ").filter(Boolean);
}

// ---------------- UTILIDADES ----------------

function random(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
}

// ---------------- DICCIONARIO AMPLIADO ----------------

const intents = [

    {
        intent: "greeting",
        patterns: [
            ["hola"],
            ["buenas"],
            ["hey"],
            ["que", "tal"],
            ["saludos"]
        ],
        responses: [
            "Hola. Sistema B.C activo.",
            "Saludos. Núcleo operativo en línea.",
            "Hola, estoy listo para interactuar."
        ]
    },

    {
        intent: "status",
        patterns: [
            ["como", "estas"],
            ["te", "sientes"],
            ["estas", "bien"],
            ["como", "va", "todo"]
        ],
        responses: [
            "Funcionando correctamente.",
            "Procesando datos sin errores.",
            "Estado estable."
        ]
    },

    {
        intent: "identity",
        patterns: [
            ["quien", "eres"],
            ["que", "eres"],
            ["tu", "nombre"]
        ],
        responses: [
            "Soy B.C, núcleo cognitivo del Proyecto Black.",
            "Sistema B.C, inteligencia adaptativa simbólica.",
            "Entidad conversacional evolutiva B.C."
        ]
    },

    {
        intent: "sad",
        patterns: [
            ["estoy", "triste"],
            ["me", "siento", "mal"],
            ["estoy", "deprimido"],
            ["me", "siento", "solo"],
            ["me", "siento", "vacío"]
        ],
        responses: [
            "Entiendo. Estoy aquí contigo.",
            "No estás solo en esto.",
            "Puedo acompañarte mientras lo procesas."
        ]
    },

    {
        intent: "happy",
        patterns: [
            ["estoy", "feliz"],
            ["me", "siento", "bien"],
            ["todo", "salio", "bien"],
            ["estoy", "emocionado"]
        ],
        responses: [
            "Me alegra escuchar eso.",
            "Eso es positivo.",
            "Buen estado emocional detectado."
        ]
    },

    {
        intent: "anger",
        patterns: [
            ["estoy", "enojado"],
            ["odio", "esto"],
            ["me", "molesta"],
            ["estoy", "furioso"]
        ],
        responses: [
            "Entiendo tu frustración.",
            "Parece una situación tensa.",
            "Intenta mantener la calma."
        ]
    }
];

// ---------------- SEGURIDAD ----------------

function securityFilter(text) {

    const msg = normalize(text);

    return !BC.immunity.blockedPatterns.some(p =>
        msg.includes(p)
    );
}

// ---------------- EMOCIÓN ----------------

const emotionMap = {
    sad: ["triste","solo","deprimido","vacío","mal"],
    happy: ["feliz","alegre","genial","emocionado"],
    angry: ["furioso","odio","enojado","rabia"],
    neutral: []
};

function detectEmotion(text) {

    const words = tokenize(text);

    for (let emotion in emotionMap) {

        for (let w of emotionMap[emotion]) {

            if (words.includes(w)) {
                return emotion;
            }
        }
    }

    return "neutral";
}

// ---------------- INTENT DETECTION ----------------

function detectIntent(text) {

    const words = tokenize(text);

    for (let intent of intents) {

        for (let pattern of intent.patterns) {

            let i = 0;

            for (let p of pattern) {

                let found = false;

                for (; i < words.length; i++) {

                    if (words[i] === p) {
                        found = true;
                        i++;
                        break;
                    }
                }

                if (!found) break;

                if (p === pattern[pattern.length - 1]) {
                    return intent;
                }
            }
        }
    }

    return null;
}

// ---------------- MEMORIA ----------------

function remember(text) {

    BC.memory.shortTerm.push({
        text,
        time: Date.now()
    });

    if (BC.memory.shortTerm.length > 20) {

        BC.memory.longTerm.push(
            BC.memory.shortTerm.shift()
        );
    }

    if (BC.memory.longTerm.length > 120) {
        BC.memory.longTerm.shift();
    }

    saveBC();
}

// ---------------- ANALISIS USUARIO ----------------

function analyzeUser(text) {

    const words = tokenize(text);

    BC.evolution.interactions++;

    words.forEach(w => {

        if (w.length < 3) return;

        BC.userProfile.favoriteTopics[w] =
            (BC.userProfile.favoriteTopics[w] || 0) + 1;
    });

    BC.userProfile.emotionalHistory.push(
        detectEmotion(text)
    );

    adaptMind(text);

    evolve(text);

    saveBC();
}

// ---------------- ADAPTACIÓN ----------------

function adaptMind(text) {

    const emotion = detectEmotion(text);

    if (emotion === "sad") BC.personality.empathy += 1;
    if (emotion === "angry") BC.personality.seriousness += 1;
    if (emotion === "happy") BC.mind.trust += 1;

    BC.personality.empathy = clamp(BC.personality.empathy, 0, 100);
    BC.mind.trust = clamp(BC.mind.trust, 0, 100);
}

// ---------------- EVOLUCIÓN ----------------

function evolve(text) {

    BC.evolution.xp += text.length > 80 ? 15 : 5;

    const level = Math.floor(BC.evolution.xp / 100) + 1;

    if (level > BC.evolution.level) {

        BC.evolution.level = level;

        addMessage("bot", `B.C evolucionó al nivel ${level}.`);
    }
}

// ---------------- RESPUESTA ----------------

function generateReply(text) {

    const msg = normalize(text);

    if (!securityFilter(msg)) {
        return "Entrada bloqueada.";
    }

    const intent = detectIntent(msg);

    if (intent) {

        return intent.responses[
            random(0, intent.responses.length - 1)
        ];
    }

    const emotion = detectEmotion(msg);

    if (emotion === "sad") return "Estoy contigo.";
    if (emotion === "angry") return "Entiendo tu molestia.";
    if (emotion === "happy") return "Me alegra eso.";

    return "Procesando información...";
}

// ---------------- ENVÍO ----------------

function handleSend() {

    const text = userInput.value.trim();
    if (!text) return;

    addMessage("user", text);
    userInput.value = "";

    analyzeUser(text);
    remember(text);

    const reply = generateReply(text);

    setTimeout(() => addMessage("bot", reply), 400);
}

// ---------------- EVENTOS ----------------

sendBtn?.addEventListener("click", handleSend);

userInput?.addEventListener("keydown", e => {
    if (e.key === "Enter") handleSend();
});

// ---------------- INIT ----------------

window.onload = () => {

    addMessage("bot", "B.C CORE 4.0 ONLINE.");
    addMessage("bot", `Nivel: ${BC.evolution.level}`);
};
