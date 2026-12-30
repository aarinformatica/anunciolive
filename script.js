
/* ==========================================================
   ALEXANDROAR — LIVE STARTING
   PARTÍCULAS + EFEITOS + PERSONAGEM 3D ESTILO ROBLOX
   VERSÃO ATUALIZADA — PERSONAGEM MENOR + PISCAR DOS OLHOS
========================================================== */


/* ==========================================================
   1. ELEMENTOS
========================================================== */

const particlesCanvas = document.getElementById("particles");
const particlesCtx = particlesCanvas?.getContext("2d");

const characterCanvas = document.getElementById("characterCanvas");

let width = window.innerWidth;
let height = window.innerHeight;

let particles = [];
let sparks = [];

let animationFrame = null;
let isAnimating = false;

let lastFrameTime = 0;
let lastLoadingUpdate = 0;
let elapsedSeconds = 0;

const COLORS = {
    cyan: 0x48eaff,
    blue: 0x168dff,
    purple: 0xb45cff,
    dark: 0x080d18
};


/* ==========================================================
   2. UTILITÁRIOS
========================================================== */

const random = (min, max) => Math.random() * (max - min) + min;

const clamp = (value, min, max) =>
    Math.max(min, Math.min(max, value));

const lerp = (a, b, t) => a + (b - a) * t;


/* ==========================================================
   3. PARTÍCULAS
========================================================== */

class Particle {
    constructor() {
        this.x = random(0, width);
        this.y = random(0, height);

        this.size = random(0.5, 2);
        this.speedX = random(-0.2, 0.2);
        this.speedY = random(-0.35, -0.04);

        this.opacity = random(0.15, 0.7);
        this.phase = random(0, Math.PI * 2);

        this.color = Math.random() > 0.5
            ? "#48eaff"
            : "#168dff";
    }

    update(delta) {
        this.x += this.speedX * delta;
        this.y += this.speedY * delta;
        this.phase += 0.025 * delta;

        if (this.y < -10) {
            this.y = height + 10;
            this.x = random(0, width);
        }

        if (this.x < -10) this.x = width + 10;
        if (this.x > width + 10) this.x = -10;
    }

    draw(ctx) {
        const opacity = this.opacity *
            (0.75 + Math.sin(this.phase) * 0.25);

        ctx.save();
        ctx.globalAlpha = opacity;
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 9;
        ctx.shadowColor = this.color;

        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }
}


function createParticles() {
    particles = [];

    const amount = Math.min(
        95,
        Math.max(35, Math.floor(width * height / 12500))
    );

    for (let i = 0; i < amount; i++) {
        particles.push(new Particle());
    }
}


function drawParticleConnections(ctx) {
    for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
            const a = particles[i];
            const b = particles[j];

            const dx = a.x - b.x;
            const dy = a.y - b.y;

            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < 105) {
                const opacity = (1 - distance / 105) * 0.13;

                ctx.save();
                ctx.strokeStyle =
                    `rgba(72,234,255,${opacity})`;
                ctx.lineWidth = 0.6;

                ctx.beginPath();
                ctx.moveTo(a.x, a.y);
                ctx.lineTo(b.x, b.y);
                ctx.stroke();

                ctx.restore();
            }
        }
    }
}


/* ==========================================================
   4. FAÍSCAS
========================================================== */

class Spark {
    constructor() {
        this.x = random(0, width);
        this.y = random(0, height);

        this.length = random(3, 13);
        this.speed = random(1.5, 4);

        this.opacity = random(0.3, 1);
        this.life = random(15, 40);

        this.color = Math.random() > 0.5
            ? "#48eaff"
            : "#b45cff";
    }

    update(delta) {
        this.y += this.speed * delta;
        this.life -= delta;
        this.opacity -= 0.012 * delta;
    }

    draw(ctx) {
        ctx.save();

        ctx.globalAlpha = Math.max(0, this.opacity);
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 1;
        ctx.shadowBlur = 8;
        ctx.shadowColor = this.color;

        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(
            this.x + random(-2, 2),
            this.y + this.length
        );
        ctx.stroke();

        ctx.restore();
    }
}


function updateSparks(delta) {
    if (Math.random() < 0.035 * delta) {
        sparks.push(new Spark());
    }

    sparks.forEach(spark => {
        spark.update(delta);
        spark.draw(particlesCtx);
    });

    sparks = sparks.filter(spark =>
        spark.life > 0 && spark.opacity > 0
    );

    if (sparks.length > 70) {
        sparks.splice(0, sparks.length - 70);
    }
}


/* ==========================================================
   5. CARREGAMENTO
========================================================== */

let loading = 0;
let loadingMessageIndex = 0;

const loadingMessages = [
    "INICIALIZANDO SISTEMA",
    "CARREGANDO INTERFACE",
    "SINCRONIZANDO SISTEMA",
    "ESTABELECENDO CONEXÃO",
    "AGUARDANDO TRANSMISSÃO"
];


function updateLoading() {
    const progress = document.querySelector(".loading-progress");
    const percent = document.getElementById("loadingPercent");
    const status = document.getElementById("statusText");

    loading += 0.25;

    if (loading >= 100) {
        loading = 0;

        loadingMessageIndex =
            (loadingMessageIndex + 1) % loadingMessages.length;
    }

    if (progress) {
        progress.style.width = `${loading}%`;
    }

    if (percent) {
        percent.textContent = `${Math.floor(loading)}%`;
    }

    if (status) {
        status.textContent =
            loadingMessages[loadingMessageIndex];
    }
}


/* ==========================================================
   6. CONTROLE DE VIDEOGAME
========================================================== */

function animateControllerButtons() {
    const buttons = document.querySelectorAll(".pad-button");

    if (!buttons.length) return;

    const button = buttons[
        Math.floor(Math.random() * buttons.length)
    ];

    button.classList.add("active");

    setTimeout(() => {
        button.classList.remove("active");
    }, 350);
}

const controllerInterval = setInterval(
    animateControllerButtons,
    650
);


/* ==========================================================
   7. SISTEMA 3D
========================================================== */

if (!window.THREE) {
    throw new Error(
        "Three.js não encontrado. Inclua a biblioteca antes do seu script.js."
    );
}

const THREE = window.THREE;

let characterRenderer;
let characterScene;
let characterCamera;

let characterRoot;
let characterModel;

let leftArmPivot;
let rightArmPivot;

let leftLegPivot;
let rightLegPivot;

let headGroup;
let torsoGroup;

let characterInitialized = false;


/* ==========================================================
   8. CONFIGURAÇÕES DO AVATAR
========================================================== */

const avatar = {
    x: 0,

    direction: 1,

    speed: 1.35,

    leftLimit: -6,
    rightLimit: 6,

    walkPhase: 0,

    idleTime: 0,

    isWalking: true,
    isPaused: false,

    pauseTimer: 0,

    nextMessage: 7,

    // Sistema de piscadas.
    blinkTimer: 0,
    blinkDuration: 0.20,
    blinkProgress: 0,
    isBlinking: false,
    nextBlink: 2.8,

    leftEye: null,
    rightEye: null,

    targetRotation: Math.PI / 2
};


/* ==========================================================
   9. MATERIAIS
========================================================== */

function createMaterial(color, options = {}) {
    return new THREE.MeshStandardMaterial({
        color,
        roughness: options.roughness ?? 0.78,
        metalness: options.metalness ?? 0.05,
        emissive: options.emissive ?? 0x000000,
        emissiveIntensity: options.emissiveIntensity ?? 0
    });
}


const materials = {
    skin: createMaterial(0x333b49),
    skinLight: createMaterial(0x465163),

    shirt: createMaterial(0x111c30),
    shirtDetail: createMaterial(0x168dff, {
        emissive: 0x168dff,
        emissiveIntensity: 0.5
    }),

    pants: createMaterial(0x080d18),

    shoes: createMaterial(0x111827),

    hair: createMaterial(0x03050a),

    eye: createMaterial(0x48eaff, {
        emissive: 0x48eaff,
        emissiveIntensity: 2.2
    }),

    dark: createMaterial(0x050914)
};


/* ==========================================================
   10. CRIAR PEÇAS DO AVATAR
========================================================== */

function createBox(parent, size, position, material, bevel = false) {
    const geometry = new THREE.BoxGeometry(
        size.x,
        size.y,
        size.z
    );

    const mesh = new THREE.Mesh(geometry, material);

    mesh.position.set(
        position.x,
        position.y,
        position.z
    );

    mesh.castShadow = true;
    mesh.receiveShadow = true;

    parent.add(mesh);

    return mesh;
}


function createSphere(parent, radius, position, material) {
    const geometry = new THREE.SphereGeometry(
        radius,
        12,
        10
    );

    const mesh = new THREE.Mesh(geometry, material);

    mesh.position.set(
        position.x,
        position.y,
        position.z
    );

    parent.add(mesh);

    return mesh;
}


/* ==========================================================
   11. CABEÇA ROBLOX
========================================================== */

function createAvatarHead(parent) {
    headGroup = new THREE.Group();

    headGroup.position.set(0, 2.85, 0);
    parent.add(headGroup);

    // Cabeça quadrada clássica.
    createBox(
        headGroup,
        new THREE.Vector3(0.88, 0.88, 0.82),
        new THREE.Vector3(0, 0, 0),
        materials.skin
    );

    // Cabelo no topo.
    createBox(
        headGroup,
        new THREE.Vector3(0.94, 0.20, 0.88),
        new THREE.Vector3(0, 0.49, 0),
        materials.hair
    );

    // Mechas estilizadas.
    createBox(
        headGroup,
        new THREE.Vector3(0.25, 0.20, 0.27),
        new THREE.Vector3(-0.30, 0.57, 0.17),
        materials.hair
    );

    createBox(
        headGroup,
        new THREE.Vector3(0.22, 0.14, 0.22),
        new THREE.Vector3(0.24, 0.58, -0.18),
        materials.hair
    );

    createBox(
        headGroup,
        new THREE.Vector3(0.20, 0.20, 0.25),
        new THREE.Vector3(0.39, 0.42, 0.19),
        materials.hair
    );

    // Franja.
    createBox(
        headGroup,
        new THREE.Vector3(0.52, 0.22, 0.16),
        new THREE.Vector3(0.17, 0.34, 0.43),
        materials.hair
    );

    // Olho esquerdo.
    avatar.leftEye = createBox(
        headGroup,
        new THREE.Vector3(0.12, 0.09, 0.035),
        new THREE.Vector3(-0.19, 0.05, 0.425),
        materials.eye
    );

    // Olho direito.
    avatar.rightEye = createBox(
        headGroup,
        new THREE.Vector3(0.12, 0.09, 0.035),
        new THREE.Vector3(0.19, 0.05, 0.425),
        materials.eye
    );

    // Guardar a escala original.
    avatar.leftEye.userData.originalScaleY = 1;
    avatar.rightEye.userData.originalScaleY = 1;

    // Nariz discreto.
    createBox(
        headGroup,
        new THREE.Vector3(0.12, 0.12, 0.10),
        new THREE.Vector3(0, -0.10, 0.45),
        materials.skinLight
    );

    // Boca.
    createBox(
        headGroup,
        new THREE.Vector3(0.23, 0.035, 0.025),
        new THREE.Vector3(0, -0.25, 0.43),
        materials.dark
    );
}


/* ==========================================================
   12. TRONCO E ROUPA
========================================================== */

function createAvatarTorso(parent) {
    torsoGroup = new THREE.Group();

    torsoGroup.position.set(0, 1.85, 0);
    parent.add(torsoGroup);

    // Corpo principal.
    createBox(
        torsoGroup,
        new THREE.Vector3(0.95, 1.25, 0.52),
        new THREE.Vector3(0, 0, 0),
        materials.shirt
    );

    // Capuz.
    createBox(
        torsoGroup,
        new THREE.Vector3(0.50, 0.24, 0.18),
        new THREE.Vector3(0, 0.59, -0.24),
        materials.dark
    );

    // Faixa no peito.
    createBox(
        torsoGroup,
        new THREE.Vector3(0.55, 0.06, 0.025),
        new THREE.Vector3(0, 0.12, 0.27),
        materials.shirtDetail
    );

    // Pequeno símbolo no peito.
    createBox(
        torsoGroup,
        new THREE.Vector3(0.15, 0.15, 0.035),
        new THREE.Vector3(0.25, 0.34, 0.28),
        materials.shirtDetail
    );

    // Cintura.
    createBox(
        torsoGroup,
        new THREE.Vector3(0.94, 0.18, 0.53),
        new THREE.Vector3(0, -0.67, 0),
        materials.pants
    );
}


/* ==========================================================
   13. BRAÇOS ARTICULADOS
========================================================== */

function createAvatarArms(parent) {
    leftArmPivot = new THREE.Group();
    rightArmPivot = new THREE.Group();

    leftArmPivot.position.set(-0.61, 2.32, 0);
    rightArmPivot.position.set(0.61, 2.32, 0);

    parent.add(leftArmPivot);
    parent.add(rightArmPivot);

    function createArm(pivot) {
        // Braço superior.
        createBox(
            pivot,
            new THREE.Vector3(0.34, 0.72, 0.38),
            new THREE.Vector3(0, -0.34, 0),
            materials.shirt
        );

        // Punho.
        createBox(
            pivot,
            new THREE.Vector3(0.32, 0.15, 0.35),
            new THREE.Vector3(0, -0.73, 0),
            materials.skin
        );
    }

    createArm(leftArmPivot);
    createArm(rightArmPivot);
}


/* ==========================================================
   14. PERNAS ARTICULADAS
========================================================== */

function createAvatarLegs(parent) {
    leftLegPivot = new THREE.Group();
    rightLegPivot = new THREE.Group();

    leftLegPivot.position.set(-0.25, 1.22, 0);
    rightLegPivot.position.set(0.25, 1.22, 0);

    parent.add(leftLegPivot);
    parent.add(rightLegPivot);

    function createLeg(pivot) {
        // Perna.
        createBox(
            pivot,
            new THREE.Vector3(0.38, 0.82, 0.42),
            new THREE.Vector3(0, -0.40, 0),
            materials.pants
        );

        // Calçado.
        createBox(
            pivot,
            new THREE.Vector3(0.42, 0.24, 0.55),
            new THREE.Vector3(0, -0.87, 0.07),
            materials.shoes
        );

        // Detalhe do tênis.
        createBox(
            pivot,
            new THREE.Vector3(0.30, 0.035, 0.025),
            new THREE.Vector3(0, -0.82, 0.35),
            materials.shirtDetail
        );
    }

    createLeg(leftLegPivot);
    createLeg(rightLegPivot);
}


/* ==========================================================
   15. MONTAGEM DO PERSONAGEM
========================================================== */

function createAvatar() {
    characterRoot = new THREE.Group();

    characterScene.add(characterRoot);

    characterModel = new THREE.Group();

    characterRoot.add(characterModel);

    createAvatarLegs(characterModel);
    createAvatarTorso(characterModel);
    createAvatarArms(characterModel);
    createAvatarHead(characterModel);

    // REDUÇÃO DO PERSONAGEM EM 20%.
    // Mantém todas as proporções originais.
    characterModel.scale.set(0.80, 0.80, 0.80);

    characterRoot.position.set(0, 0, 0);

    characterInitialized = true;
}


/* ==========================================================
   16. CENA E CÂMERA
========================================================== */

function initCharacter3D() {
    if (!characterCanvas) return;

    characterScene = new THREE.Scene();

    characterCamera = new THREE.PerspectiveCamera(
        34,
        width / height,
        0.1,
        100
    );

    characterCamera.position.set(0, 2.65, 12);
    characterCamera.lookAt(0, 1.65, 0);

    characterRenderer = new THREE.WebGLRenderer({
        canvas: characterCanvas,
        alpha: true,
        antialias: true,
        powerPreference: "high-performance"
    });

    characterRenderer.setPixelRatio(
        Math.min(window.devicePixelRatio || 1, 1.7)
    );

    characterRenderer.setSize(width, height);

    characterRenderer.setClearColor(0x000000, 0);

    // Compatibilidade com Three.js r128.
    characterRenderer.outputEncoding = THREE.sRGBEncoding;

    characterRenderer.toneMapping =
        THREE.ACESFilmicToneMapping;

    characterRenderer.toneMappingExposure = 1.15;

    // Iluminação geral.
    const ambient = new THREE.AmbientLight(
        0x8798b7,
        1.15
    );

    characterScene.add(ambient);

    // Luz principal.
    const keyLight = new THREE.DirectionalLight(
        0xb9d8ff,
        2
    );

    keyLight.position.set(-4, 7, 6);
    characterScene.add(keyLight);

    // Luz ciano lateral.
    const cyanLight = new THREE.PointLight(
        0x168dff,
        2.2,
        8
    );

    cyanLight.position.set(-2, 3, 2);
    characterScene.add(cyanLight);

    // Luz de recorte.
    const rimLight = new THREE.PointLight(
        0x48eaff,
        1.5,
        7
    );

    rimLight.position.set(3, 3.5, -2);
    characterScene.add(rimLight);

    createAvatar();

    updateCameraBounds();
    updateCharacterLimits();

    characterRoot.position.x = avatar.x;
}


/* ==========================================================
   17. LIMITES DA CÂMERA
========================================================== */

let cameraHalfWidth = 6;

function updateCameraBounds() {
    if (!characterCamera) return;

    characterCamera.aspect = width / height;
    characterCamera.updateProjectionMatrix();

    const distance = characterCamera.position.z;

    const verticalFov =
        THREE.MathUtils.degToRad(characterCamera.fov);

    const visibleHeight =
        2 * Math.tan(verticalFov / 2) * distance;

    cameraHalfWidth =
        (visibleHeight * characterCamera.aspect) / 2;

    characterCamera.position.y =
        height < 600 ? 2.3 : 2.65;

    characterCamera.lookAt(0, 1.65, 0);
}


function updateCharacterLimits() {
    // Considera a largura menor do personagem.
    avatar.leftLimit = -cameraHalfWidth + 1.1;
    avatar.rightLimit = cameraHalfWidth - 1.1;

    avatar.x = clamp(
        avatar.x,
        avatar.leftLimit,
        avatar.rightLimit
    );
}


/* ==========================================================
   18. ANIMAÇÃO DAS ARTICULAÇÕES
========================================================== */

function updateAvatarWalk(delta) {
    if (!characterRoot) return;

    const walking = avatar.isWalking;

    const phase = avatar.walkPhase;

    if (walking) {
        const swing = Math.sin(phase);

        // Pernas opostas.
        leftLegPivot.rotation.x = swing * 0.72;
        rightLegPivot.rotation.x = -swing * 0.72;

        // Pequena flexão das pernas.
        leftLegPivot.position.y =
            1.22 + Math.max(0, Math.cos(phase)) * 0.055;

        rightLegPivot.position.y =
            1.22 + Math.max(0, -Math.cos(phase)) * 0.055;

        // Braços em oposição às pernas.
        leftArmPivot.rotation.x = -swing * 0.55;
        rightArmPivot.rotation.x = swing * 0.55;

        // Movimento lateral dos braços.
        leftArmPivot.rotation.z = -0.035;
        rightArmPivot.rotation.z = 0.035;

        // Balanço natural do tronco.
        torsoGroup.rotation.z =
            Math.sin(phase * 2) * 0.025;

        headGroup.rotation.z =
            Math.sin(phase * 2) * 0.012;

        // Pequeno movimento vertical.
        characterModel.position.y =
            Math.abs(Math.sin(phase * 2)) * 0.045;

        // Inclinação durante o deslocamento.
        characterModel.rotation.z =
            Math.sin(phase) * 0.018;

    } else {
        // Retorno suave à posição de repouso.
        leftLegPivot.rotation.x = lerp(
            leftLegPivot.rotation.x,
            0,
            0.12
        );

        rightLegPivot.rotation.x = lerp(
            rightLegPivot.rotation.x,
            0,
            0.12
        );

        leftArmPivot.rotation.x = lerp(
            leftArmPivot.rotation.x,
            0,
            0.12
        );

        rightArmPivot.rotation.x = lerp(
            rightArmPivot.rotation.x,
            0,
            0.12
        );

        characterModel.position.y =
            Math.sin(avatar.idleTime * 2) * 0.025;

        torsoGroup.rotation.z =
            Math.sin(avatar.idleTime * 1.5) * 0.008;

        headGroup.rotation.z =
            Math.sin(avatar.idleTime * 1.5) * 0.01;
    }

    // Transição suave da orientação.
    const rotationDifference =
        Math.atan2(
            Math.sin(avatar.targetRotation - characterRoot.rotation.y),
            Math.cos(avatar.targetRotation - characterRoot.rotation.y)
        );

    characterRoot.rotation.y += rotationDifference * 0.12;

    // Movimento horizontal.
    characterRoot.position.x = avatar.x;
}


/* ==========================================================
   19. MOVIMENTAÇÃO DO PERSONAGEM
========================================================== */

function updateCharacterMovement(delta, seconds) {
    if (avatar.isPaused) {
        avatar.pauseTimer -= seconds;

        avatar.isWalking = false;
        avatar.idleTime += seconds;

        if (avatar.pauseTimer <= 0) {
            avatar.isPaused = false;
            avatar.isWalking = true;

            hideCharacterMessage();
        }

        return;
    }

    avatar.isWalking = true;

    const movement = avatar.speed * seconds;

    avatar.x += avatar.direction * movement;

    // Ciclo de passos acompanha a velocidade.
    avatar.walkPhase += movement * 2.7;

    // Virada para a direita.
    if (avatar.x >= avatar.rightLimit) {
        avatar.x = avatar.rightLimit;

        avatar.direction = -1;
        avatar.targetRotation = -Math.PI / 2;
    }

    // Virada para a esquerda.
    if (avatar.x <= avatar.leftLimit) {
        avatar.x = avatar.leftLimit;

        avatar.direction = 1;
        avatar.targetRotation = Math.PI / 2;
    }

    // Mensagem periódica.
    if (elapsedSeconds >= avatar.nextMessage) {
        avatar.isPaused = true;
        avatar.isWalking = false;

        avatar.pauseTimer = 5.5;
        avatar.nextMessage = elapsedSeconds + 25;

        showCharacterMessage();
    }
}


/* ==========================================================
   20. SISTEMA DE PISCAR DOS OLHOS
========================================================== */

function updateAvatarBlink(seconds) {
    if (!avatar.leftEye || !avatar.rightEye) return;

    avatar.blinkTimer += seconds;

    // Inicia uma piscada quando chega o momento.
    if (!avatar.isBlinking && avatar.blinkTimer >= avatar.nextBlink) {
        avatar.isBlinking = true;
        avatar.blinkProgress = 0;
    }

    if (!avatar.isBlinking) return;

    avatar.blinkProgress += seconds;

    const duration = avatar.blinkDuration;
    const progress = clamp(
        avatar.blinkProgress / duration,
        0,
        1
    );

    // Primeira metade: fecha os olhos.
    // Segunda metade: abre novamente.
    let eyeScale;

    if (progress < 0.5) {
        eyeScale = 1 - (progress / 0.5);
    } else {
        eyeScale = (progress - 0.5) / 0.5;
    }

    // Evita desaparecer completamente e mantém
    // uma pequena espessura durante o fechamento.
    eyeScale = Math.max(0.06, eyeScale);

    avatar.leftEye.scale.y = eyeScale;
    avatar.rightEye.scale.y = eyeScale;

    // Finaliza a piscada.
    if (progress >= 1) {
        avatar.isBlinking = false;

        avatar.leftEye.scale.y = 1;
        avatar.rightEye.scale.y = 1;

        avatar.blinkTimer = 0;

        // Próxima piscada entre aproximadamente
        // 3 e 7 segundos.
        avatar.nextBlink = random(3, 7);
    }
}


/* ==========================================================
   21. MENSAGENS
========================================================== */

const characterMessages = [
    {
        title: "EI, VOCÊ AÍ!",
        text: "Que tal se inscrever no canal e fazer parte dessa aventura?"
    },
    {
        title: "NÃO VAI EMBORA!",
        text: "Sua inscrição ajuda muito o canal. Venha fazer parte dessa jornada!"
    },
    {
        title: "VAMOS JUNTOS?",
        text: "Se ainda não se inscreveu, aproveite para fazer parte da comunidade!"
    }
];

let messageIndex = 0;

const subscribeMessage =
    document.getElementById("subscribeMessage");

const subscribeTitle =
    document.getElementById("subscribeTitle");

const subscribeText =
    document.getElementById("subscribeText");


function showCharacterMessage() {
    if (!subscribeMessage) return;

    const message =
        characterMessages[messageIndex % characterMessages.length];

    if (subscribeTitle) {
        subscribeTitle.textContent = message.title;
    }

    if (subscribeText) {
        subscribeText.textContent = message.text;
    }

    subscribeMessage.classList.add("show");

    messageIndex++;
}


function hideCharacterMessage() {
    if (!subscribeMessage) return;

    subscribeMessage.classList.remove("show");
}


/* ==========================================================
   22. RENDERIZAÇÃO 3D
========================================================== */

function renderCharacter() {
    if (!characterRenderer || !characterScene || !characterCamera) {
        return;
    }

    characterRenderer.render(
        characterScene,
        characterCamera
    );
}


/* ==========================================================
   23. ANIMAÇÃO PRINCIPAL
========================================================== */

function animate(timestamp = 0) {
    if (!isAnimating) return;

    const delta = lastFrameTime
        ? Math.min((timestamp - lastFrameTime) / 1000, 0.05)
        : 0.016;

    lastFrameTime = timestamp;
    elapsedSeconds += delta;

    const frameDelta = delta * 60;

    // Partículas.
    if (particlesCtx) {
        particlesCtx.clearRect(0, 0, width, height);

        particles.forEach(particle => {
            particle.update(frameDelta);
            particle.draw(particlesCtx);
        });

        drawParticleConnections(particlesCtx);

        updateSparks(frameDelta);
    }

    // Personagem.
    updateCharacterMovement(frameDelta, delta);

    avatar.idleTime += delta;

    updateAvatarWalk(delta);

    // Piscar dos olhos.
    updateAvatarBlink(delta);

    renderCharacter();

    // Carregamento.
    if (timestamp - lastLoadingUpdate > 35) {
        updateLoading();
        lastLoadingUpdate = timestamp;
    }

    animationFrame = requestAnimationFrame(animate);
}


/* ==========================================================
   24. INICIAR E PAUSAR ANIMAÇÃO
========================================================== */

function startAnimation() {
    if (isAnimating) return;

    isAnimating = true;
    lastFrameTime = 0;

    animationFrame = requestAnimationFrame(animate);
}


function stopAnimation() {
    isAnimating = false;

    if (animationFrame) {
        cancelAnimationFrame(animationFrame);
        animationFrame = null;
    }
}


/* ==========================================================
   25. REDIMENSIONAMENTO
========================================================== */

function resizeAll() {
    width = window.innerWidth;
    height = window.innerHeight;

    if (particlesCanvas && particlesCtx) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        particlesCanvas.width = width * dpr;
        particlesCanvas.height = height * dpr;

        particlesCanvas.style.width = `${width}px`;
        particlesCanvas.style.height = `${height}px`;

        particlesCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    createParticles();

    if (characterRenderer) {
        characterRenderer.setPixelRatio(
            Math.min(window.devicePixelRatio || 1, 1.7)
        );

        characterRenderer.setSize(width, height);

        updateCameraBounds();
        updateCharacterLimits();

        renderCharacter();
    }
}


window.addEventListener("resize", resizeAll);


/* ==========================================================
   26. VISIBILIDADE DA PÁGINA
========================================================== */

document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
        stopAnimation();
    } else {
        startAnimation();
    }
});


/* ==========================================================
   27. INICIALIZAÇÃO
========================================================== */

resizeAll();

initCharacter3D();

startAnimation();
