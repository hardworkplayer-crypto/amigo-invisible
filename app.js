
// ============================================
// AMIGO INVISIBLE - APLICACION CON SUPABASE
// ============================================

// 1. CONEXION SUPABASE

const SUPABASE_URL = "https://ouokibrsxrhohbelmtrw.supabase.co";

const SUPABASE_KEY = "sb_publishable_4YhxwgbX6wfkxnqPGY0btA_2-cwzNh_";

const FUNCTION_URL = `${SUPABASE_URL}/functions/v1/amigo-invisible`;


// ============================================
// 2. ELEMENTOS HTML
// ============================================

const participantName = document.getElementById("participantName");
const participantList = document.getElementById("participantList");
const count = document.getElementById("count");

const addButton = document.getElementById("addButton");
const startButton = document.getElementById("startButton");

const revealSection = document.getElementById("revealSection");
const accessCode = document.getElementById("accessCode");
const loginButton = document.getElementById("loginButton");
const loginMessage = document.getElementById("loginMessage");
const revealButton = document.getElementById("revealButton");

const resultSection = document.getElementById("resultSection");
const resultName = document.getElementById("resultName");
const funnyVideo = document.getElementById("funnyVideo");

const adminList = document.getElementById("adminList");
const generateCodes = document.getElementById("generateCodes");
const copyCodes = document.getElementById("copyCodes");

const adminSecret = document.getElementById("adminSecret");
const adminCount = document.getElementById("adminCount");

const setupCard = document.getElementById("setupCard");
const adminCard = document.querySelector(".admin-card");


// ============================================
// 3. PARTICIPANTES Y ESTADO
// ============================================

let participants = [
    { name: "Pavlo", code: "" },
    { name: "Leo", code: "" },
    { name: "Illia K.", code: "" },
    { name: "Illia S.", code: "" },
    { name: "Sasha", code: "" },
    { name: "Amelia", code: "" },
    { name: "Yulia", code: "" },
    { name: "Natalia", code: "" }
];

let drawCreated = false;
let activeDrawId = null;
let generatedParticipants = [];

let loggedInPerson = null;
let pendingRecipient = null;


// ============================================
// 4. VIDEOS
// ============================================

const videos = [
    "videos/video1.mp4",
    "videos/video2.mp4",
    "videos/video3.mp4",
    "videos/video4.mp4",
    "videos/video5.mp4",
    "videos/video6.mp4",
    "videos/video7.mp4",
    "videos/video8.mp4",
    "videos/video9.mp4"
];


// ============================================
// 5. COMUNICACION CON SUPABASE
// ============================================

async function callSupabase(data) {

    const response = await fetch(FUNCTION_URL, {
        method: "POST",

        headers: {
            "Content-Type": "application/json",
            "apikey": SUPABASE_KEY
        },

        body: JSON.stringify(data)
    });

    let result;

    try {
        result = await response.json();
    } catch {
        throw new Error("No se pudo interpretar la respuesta del servidor.");
    }

    if (!response.ok) {
        throw new Error(result.error || "Error de conexión con Supabase.");
    }

    return result;
}


// ============================================
// 6. AÑADIR PARTICIPANTES
// ============================================

addButton.addEventListener("click", addParticipant);

function addParticipant() {

    const name = participantName.value.trim();

    if (!name) {
        alert("Escribe un nombre primero.");
        return;
    }

    if (drawCreated) {
        alert("El sorteo ya está creado.");
        return;
    }

    const exists = participants.some(person =>
        person.name.toLowerCase() === name.toLowerCase()
    );

    if (exists) {
        alert("Este participante ya existe.");
        return;
    }

    participants.push({
        name: name,
        code: ""
    });

    participantName.value = "";

    updateList();
    updateAdminList();
}

participantName.addEventListener("keydown", event => {

    if (event.key === "Enter") {
        addParticipant();
    }

});


// ============================================
// 7. MOSTRAR PARTICIPANTES
// ============================================

function updateList() {

    participantList.innerHTML = "";

    participants.forEach((person, index) => {

        const li = document.createElement("li");

        li.append(document.createTextNode("🎁 " + person.name));

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "✖";
        deleteButton.style.float = "right";
        deleteButton.style.border = "none";
        deleteButton.style.background = "transparent";
        deleteButton.style.color = "#c0392b";

        deleteButton.addEventListener("click", () => {

            if (drawCreated) {
                alert("No puedes modificar participantes después del sorteo.");
                return;
            }

            participants.splice(index, 1);

            updateList();
            updateAdminList();

        });

        li.appendChild(deleteButton);

        participantList.appendChild(li);

    });

    count.textContent = participants.length;

    if (adminCount) {
        adminCount.textContent = participants.length;
    }
}


// ============================================
// 8. CREAR SORTEO Y GENERAR CODIGOS
// ============================================

startButton.addEventListener("click", createDraw);

generateCodes.addEventListener("click", createDraw);

async function createDraw() {

    if (drawCreated) {
        alert("El sorteo ya está creado.");
        return;
    }

    if (participants.length < 2) {
        alert("Necesitas al menos 2 participantes.");
        return;
    }

    const password = adminSecret.value.trim();

    if (!password) {
        alert("Introduce la contraseña de administrador.");
        adminSecret.focus();
        return;
    }

    const names = participants.map(person => person.name);

    startButton.disabled = true;
    generateCodes.disabled = true;

    startButton.textContent = "⏳ Creando sorteo...";

    try {

        const result = await callSupabase({
            action: "create_draw",
            adminSecret: password,
            names: names
        });

        if (!result.success || !result.drawId) {
            throw new Error("No se pudo crear el sorteo.");
        }

        activeDrawId = result.drawId;

        generatedParticipants = result.participants;

        participants = result.participants.map(person => ({
            name: person.name,
            code: person.code
        }));

        drawCreated = true;

        adminSecret.value = "";
        adminSecret.disabled = true;

        updateList();
        updateAdminList();

        startButton.textContent = "✅ Sorteo creado";
        generateCodes.textContent = "✅ Códigos generados";

        startButton.disabled = true;
        generateCodes.disabled = true;

        copyCodes.disabled = false;

        alert("¡Sorteo creado correctamente! 🎄\nAhora puedes enviar los códigos por WhatsApp.");

    } catch (error) {

        alert(error.message);

        startButton.disabled = false;
        generateCodes.disabled = false;

        startButton.textContent = "🎁 Crear sorteo";

    }

}


// ============================================
// 9. PANEL ADMINISTRADOR
// ============================================

function updateAdminList() {

    adminList.innerHTML = "";

    participants.forEach(person => {

        const div = document.createElement("div");

        div.className = "admin-person";

        const name = document.createElement("span");
        name.textContent = person.name;

        const code = document.createElement("small");
        code.textContent = person.code || "Sin generar";

        div.appendChild(name);
        div.appendChild(code);

        if (person.code && activeDrawId) {

            const link = createWhatsAppLink(person);

            div.appendChild(link);

        }

        adminList.appendChild(div);

    });

}


// ============================================
// 10. MENSAJES DE WHATSAPP
// ============================================

function createWhatsAppMessage(person) {

    const participantUrl = new URL(window.location.href);

    participantUrl.search = "";
    participantUrl.searchParams.set("draw", activeDrawId);

    return `¡Hola ${person.name}! 🎅🎄

Ya está preparado el Amigo Invisible.

Entra en este enlace para descubrir a quién tienes que regalar:

${participantUrl.toString()}

Tu código personal es: ${person.code}

¡No compartas tu código con nadie! 🤫🎁`;
}


function createWhatsAppLink(person) {

    const link = document.createElement("a");

    link.href =
        "https://wa.me/?text=" +
        encodeURIComponent(createWhatsAppMessage(person));

    link.target = "_blank";
    link.rel = "noopener noreferrer";

    link.textContent = "📲 WhatsApp";

    link.style.display = "block";
    link.style.marginTop = "8px";
    link.style.color = "#168c4b";
    link.style.fontWeight = "bold";
    link.style.textDecoration = "none";

    return link;
}


// ============================================
// 11. COPIAR TODOS LOS MENSAJES
// ============================================

copyCodes.addEventListener("click", async () => {

    if (!drawCreated || generatedParticipants.length === 0) {
        alert("Primero crea el sorteo.");
        return;
    }

    const messages = generatedParticipants.map(person => {

        return createWhatsAppMessage(person);

    }).join("\n\n--------------------\n\n");

    try {

        await navigator.clipboard.writeText(messages);

        alert("¡Todos los mensajes están copiados! 🎁");

    } catch {

        alert("No se pudieron copiar los mensajes. Prueba desde HTTPS.");

    }

});


// ============================================
// 12. DETECTAR ENLACE DE PARTICIPANTE
// ============================================

function checkParticipantLink() {

    const params = new URLSearchParams(window.location.search);

    const drawId = params.get("draw");

    if (!drawId) {
        return;
    }

    if (setupCard) {
        setupCard.hidden = true;
    }

    if (adminCard) {
        adminCard.hidden = true;
    }

    revealSection.hidden = false;

    resultSection.hidden = true;

    revealButton.hidden = true;

    accessCode.hidden = false;
    loginButton.hidden = false;

    loggedInPerson = null;
    pendingRecipient = null;

    activeDrawId = drawId;
}


// ============================================
// 13. INICIAR SESION CON CODIGO
// ============================================

loginButton.addEventListener("click", login);

accessCode.addEventListener("keydown", event => {

    if (event.key === "Enter") {
        login();
    }

});


async function login() {

    const code = accessCode.value.trim().toUpperCase();

    const params = new URLSearchParams(window.location.search);

    const drawId = params.get("draw");

    if (!drawId) {
        loginMessage.textContent = "Enlace de sorteo no válido.";
        return;
    }

    if (!/^[A-HJ-NP-Z2-9]{6}$/.test(code)) {
        loginMessage.textContent = "Introduce un código válido de 6 caracteres.";
        return;
    }

    loginButton.disabled = true;
    loginButton.textContent = "⏳ Comprobando...";

    loginMessage.textContent = "";

    try {

        const result = await callSupabase({
            action: "reveal",
            drawId: drawId,
            code: code
        });

        loggedInPerson = result.participant;
        pendingRecipient = result.recipient;

        accessCode.value = "";
        accessCode.hidden = true;

        loginButton.hidden = true;

        loginMessage.textContent =
            "¡Bienvenido/a, " + loggedInPerson + "! 🎄";

        revealButton.hidden = false;

    } catch (error) {

        loginMessage.textContent =
            error.message || "Código incorrecto. Inténtalo otra vez.";

        loginButton.disabled = false;
        loginButton.textContent = "🔐 Entrar";

    }

}


// ============================================
// 14. DESCUBRIR AMIGO INVISIBLE
// ============================================

revealButton.addEventListener("click", revealFriend);

function revealFriend() {

    if (!loggedInPerson || !pendingRecipient) {
        return;
    }

    revealButton.disabled = true;
    revealButton.hidden = true;

    resultSection.hidden = false;

    resultName.textContent = "¿Quién será...?";

    const gift = document.querySelector(".gift");

    gift.classList.remove("open");

    funnyVideo.pause();
    funnyVideo.removeAttribute("src");
    funnyVideo.load();

    setTimeout(() => {

        gift.classList.add("open");

        setTimeout(() => {

            resultName.textContent = pendingRecipient;

            const randomVideo =
                videos[Math.floor(Math.random() * videos.length)];

            funnyVideo.src = randomVideo;

            funnyVideo.load();

            funnyVideo.play().catch(() => {});

            launchConfetti();

        }, 2000);

    }, 1500);

}


// ============================================
// 15. CONFETI
// ============================================

function launchConfetti() {

    const canvas = document.getElementById("confetti");
    const ctx = canvas.getContext("2d");

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const pieces = [];

    for (let i = 0; i < 120; i++) {

        pieces.push({

            x: Math.random() * canvas.width,
            y: -Math.random() * canvas.height,
            size: Math.random() * 8 + 4,
            speed: Math.random() * 4 + 2,
            rotation: Math.random() * 360

        });

    }

    let frame = 0;

    function animate() {

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        pieces.forEach(piece => {

            piece.y += piece.speed;
            piece.rotation += 3;

            ctx.save();

            ctx.translate(piece.x, piece.y);

            ctx.rotate(piece.rotation * Math.PI / 180);

            ctx.fillStyle =
                `hsl(${Math.random() * 360}, 90%, 60%)`;

            ctx.fillRect(
                -piece.size / 2,
                -piece.size / 2,
                piece.size,
                piece.size
            );

            ctx.restore();

        });

        frame++;

        if (frame < 180) {

            requestAnimationFrame(animate);

        } else {

            ctx.clearRect(0, 0, canvas.width, canvas.height);

        }

    }

    animate();

}


// ============================================
// 16. INICIAR APLICACION
// ============================================

copyCodes.disabled = true;

updateList();
updateAdminList();

checkParticipantLink();
