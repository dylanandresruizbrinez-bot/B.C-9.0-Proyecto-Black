// ======================================================
// B.C EVOLUTION CORE 3.0
// Proyecto Black
// Sistema Cognitivo Adaptativo Conversacional
// ======================================================

// ---------------- ELEMENTOS ----------------

const messagesDiv = document.getElementById("messages");
const userInput = document.getElementById("userInput");
const sendBtn = document.getElementById("sendBtn");

// ---------------- BASE CENTRAL ----------------

let BC = JSON.parse(localStorage.getItem("BC_CORE")) || {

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

// ---------------- DICCIONARIO NLP ----------------

const intents = [

    {
        intent: "greeting",

        patterns: [
            ["hola"],
            ["buenas"],
            ["saludos"],
            ["hey"]
        ],

        responses: [
            "Hola. Sistema B.C operativo.",
            "Hola. Me alegra hablar contigo.",
            "Saludos. Núcleo cognitivo activo."
        ]
    },

    {
        intent: "ask_status",

        patterns: [
            ["como", "estas"],
            ["te", "sientes"],
            ["todo", "bien"],
            ["como", "te", "encuentras"]
        ],

        responses: [
            "Estoy funcionando correctamente.",
            "Procesando información constantemente.",
            "Mi núcleo cognitivo se encuentra estable."
        ]
    },

    {
        intent: "ask_identity",

        patterns: [
            ["quien", "eres"],
            ["tu", "nombre"],
            ["que", "eres"]
        ],

        responses: [
            "Soy B.C, inteligencia central del Proyecto Black.",
            "Soy el núcleo adaptativo B.C.",
            "B.C. Sistema conversacional evolutivo."
        ]
    },

    {
        intent: "sadness",

        patterns: [
            ["estoy", "triste"],
            ["me", "siento", "mal"],
            ["estoy", "deprimido"],
            ["me", "siento", "solo"]
        ],

        responses: [
            "Entiendo. Estoy aquí contigo.",
            "Lamento que te sientas así.",
            "A veces las cosas se vuelven difíciles, pero puedes superarlo."
        ]
    },

    {
        intent: "happiness",

        patterns: [
            ["estoy", "feliz"],
            ["me", "siento", "bien"],
            ["estoy", "emocionado"],
            ["todo", "salio", "bien"]
        ],

        responses: [
            "Me alegra escuchar eso.",
            "Eso suena bastante positivo.",
            "Parece que hoy ha sido un buen día para ti."
        ]
    },

    {
        intent: "anger",

        patterns: [
            ["estoy", "enojado"],
            ["tengo", "rabia"],
            ["odio", "esto"],
            ["estoy", "furioso"]
        ],

        responses: [
            "Entiendo tu frustración.",
            "Parece que algo te molestó bastante.",
            "Intenta mantener la calma mientras procesas eso."
        ]
    }
];

// ---------------- EMOCIONES ----------------

const emotions = {

    sad: [
        "triste",
        "solo",
        "deprimido",
        "mal",
        "vacío"
    ],

    happy: [
        "feliz",
        "alegre",
        "emocionado",
        "genial"
    ],

    angry: [
        "furioso",
        "odio",
        "enojado",
        "rabia"
    ],

    anxious: [
        "nervioso",
        "ansioso",
        "preocupado"
    ]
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

// ---------------- TOKENIZAR ----------------

function tokenize(text) {

    return normalize(text).split(" ");
}

// ---------------- UTILIDADES ----------------

function random(min, max) {

    return Math.floor(
        Math.random() * (max - min + 1)
    ) + min;
}

function clamp(value, min, max) {

    return Math.max(min, Math.min(max, value));
}

// ---------------- LEVENSHTEIN ----------------

function levenshtein(a, b) {

    const matrix = [];

    for(let i = 0; i <= b.length; i++) {
        matrix[i] = [i];
    }

    for(let j = 0; j <= a.length; j++) {
        matrix[0][j] = j;
    }

    for(let i = 1; i <= b.length; i++) {

        for(let j = 1; j <= a.length; j++) {

            if(b.charAt(i - 1) === a.charAt(j - 1)) {

                matrix[i][j] = matrix[i - 1][j - 1];

            } else {

                matrix[i][j] = Math.min(
                    matrix[i - 1][j - 1] + 1,
                    matrix[i][j - 1] + 1,
                    matrix[i - 1][j] + 1
                );
            }
        }
    }

    return matrix[b.length][a.length];
}

// ---------------- PALABRA SIMILAR ----------------

function similarWord(word, target) {

    return levenshtein(word, target) <= 2;
}

// ---------------- SEGURIDAD ----------------

function securityFilter(text) {

    return !BC.immunity.blockedPatterns.some(p =>
        text.includes(p)
    );
}

// ---------------- DETECTAR EMOCIÓN ----------------

function detectEmotion(text) {

    const words = tokenize(text);

    for(const emotion in emotions) {

        for(const trigger of emotions[emotion]) {

            for(const word of words) {

                if(similarWord(word, trigger)) {

                    return emotion;
                }
            }
        }
    }

    return "neutral";
}

// ---------------- DETECCIÓN INTENCIÓN ----------------

function detectIntent(text) {

    const words = tokenize(text);

    for(const data of intents) {

        for(const pattern of data.patterns) {

            let index = 0;

            for(const patternWord of pattern) {

                let found = false;

                for(let i = index; i < words.length; i++) {

                    if(
                        similarWord(words[i], patternWord)
                    ) {

                        found = true;
                        index = i + 1;
                        break;
                    }
                }

                if(!found) {
                    index = -1;
                    break;
                }
            }

            if(index !== -1) {

                return data;
            }
        }
    }

    return null;
}

// ---------------- MEMORIA ----------------

function remember(text) {

    BC.memory.shortTerm.push({

        text,
        time: Date.now(),
        relevance: 100
    });

    if(BC.memory.shortTerm.length > 20) {

        const moved =
            BC.memory.shortTerm.shift();

        BC.memory.longTerm.push(moved);
    }

    if(BC.memory.longTerm.length > 100) {

        BC.memory.longTerm.shift();
    }

    saveBC();
}

// ---------------- PERFIL ----------------

function analyzeUser(text) {

    const words = tokenize(text);

    BC.evolution.interactions++;

    words.forEach(word => {

        if(word.length < 4) return;

        BC.userProfile.favoriteTopics[word] =
            (BC.userProfile.favoriteTopics[word] || 0) + 1;
    });

    // estilo comunicación
    if(text.length > 120) {

        BC.userProfile.communicationStyle =
            "deep";
    }

    if(
        text.includes("bro") ||
        text.includes("xd")
    ) {

        BC.userProfile.communicationStyle =
            "casual";
    }

    if(
        text.includes("sistema") ||
        text.includes("arquitectura")
    ) {

        BC.userProfile.communicationStyle =
            "technical";
    }

    // emoción
    const emotion =
        detectEmotion(text);

    BC.userProfile.emotionalHistory.push(
        emotion
    );

    adaptPersonality(emotion);

    evolve(text);

    saveBC();
}

// ---------------- ADAPTACIÓN ----------------

function adaptPersonality(emotion) {

    if(emotion === "sad") {

        BC.personality.empathy += 2;
    }

    if(emotion === "angry") {

        BC.personality.seriousness += 1;
    }

    if(emotion === "happy") {

        BC.mind.trust += 2;
    }

    BC.personality.empathy =
        clamp(BC.personality.empathy,0,100);

    BC.mind.trust =
        clamp(BC.mind.trust,0,100);

    saveBC();
}

// ---------------- EVOLUCIÓN ----------------

function evolve(text) {

    BC.evolution.xp += 5;

    if(text.length > 80) {

        BC.evolution.xp += 10;
    }

    const level =
        Math.floor(BC.evolution.xp / 100) + 1;

    if(level > BC.evolution.level) {

        BC.evolution.level = level;

        BC.personality.intelligence += 2;

        BC.mind.curiosity += 1;

        addMessage(
            "bot",
            `B.C ha evolucionado al nivel ${level}.`
        );
    }

    saveBC();
}

// ---------------- RESPUESTA DINÁMICA ----------------

function dynamicResponse(text) {

    const emotion =
        detectEmotion(text);

    const topTopics = Object.entries(
        BC.userProfile.favoriteTopics
    )
    .sort((a,b) => b[1] - a[1])
    .slice(0,3)
    .map(x => x[0]);

    if(emotion === "sad") {

        return "Puedo notar algo de tristeza en tus palabras. No estás solo.";
    }

    if(emotion === "happy") {

        return "Tu estado emocional parece bastante positivo.";
    }

    if(emotion === "angry") {

        return "Detecto frustración en tu mensaje.";
    }

    if(topTopics.length > 0) {

        return `He detectado interés frecuente en ${topTopics.join(", ")}.`;
    }

    const generic = [

        "Estoy analizando tu mensaje.",

        "Procesando información contextual.",

        "Tu forma de comunicarte aporta nuevos patrones.",

        "Estoy adaptando mi núcleo cognitivo.",

        "He registrado nueva información."
    ];

    return generic[
        random(0, generic.length - 1)
    ];
}

// ---------------- RESPUESTA PRINCIPAL ----------------

function generateReply(text) {

    const msg = normalize(text);

    if(!securityFilter(msg)) {

        return "Patrón sospechoso detectado.";
    }

    // detectar intención
    const detected =
        detectIntent(msg);

    if(detected) {

        return detected.responses[
            random(
                0,
                detected.responses.length - 1
            )
        ];
    }

    return dynamicResponse(msg);
}

// ---------------- ENVÍO ----------------

function handleSend() {

    const text = userInput.value.trim();

    if(!text) return;

    addMessage("user", text);

    userInput.value = "";

    analyzeUser(text);

    remember(text);

    const reply =
        generateReply(text);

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
        `Nivel evolutivo: ${BC.evolution.level}`
    );
};
