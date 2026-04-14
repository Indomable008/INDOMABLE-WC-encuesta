// ===== CONFIGURACIÓN DE FIREBASE =====
const firebaseConfig = {
    apiKey: "AIzaSyA9wQksgFp6pmrY_6tdZCcSy12DgyW__TI",
    authDomain: "indomable-encuesta.firebaseapp.com",
    projectId: "indomable-encuesta",
    storageBucket: "indomable-encuesta.firebasestorage.app",
    messagingSenderId: "496475763600",
    appId: "1:496475763600:web:4168fb16e4043cf655f915",
    measurementId: "G-JHBZ4DFYBX"
};

// Inicializar Firebase
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

// ===== LISTA DE JUEGOS CON TUS IMÁGENES =====
const games = [
    { 
        id: 1, 
        name: "I Am Alive", 
        category: "Aventura",
        color: "#2ecc71",
        image: "https://www.gamespot.com/a/uploads/scale_medium/mig/9/5/4/8/2219548-cropped.jpg"
    },
    { 
        id: 2, 
        name: "Blasphemous / Blasphemous 2", 
        category: "Metroidvania",
        color: "#8e44ad",
        image: "8d078bf4-9fe3-4bd9-829d-f62ada0e0c3d.jpg"
    },
    { 
        id: 3, 
        name: "Metal Gear Solid: Ground Zeroes", 
        category: "Stealth",
        color: "#3498db",
        image: "https://assetsio.reedpopcdn.com/co1v88.jpg?width=1920&height=1920&fit=bounds&quality=80&format=jpg&auto=webp"
    },
    { 
        id: 4, 
        name: "Call of Duty 4: Modern Warfare", 
        category: "FPS",
        color: "#e67e22",
        image: "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEj0G9z9uibO7YzCqSw8xN7HJiTsAShZjAiUfwLAcfRnMPM48r_pLDlO0_FHXMcmpDCSYeU-4A16UsBcdRc-QqYP3NHoHZF4ApsPMHOk8TIbbVXpWfa5C9C8abPpSgzk3W8txWneJ37vat5477wnqyXiRVviAzRHFcwczmiJQa74TwfvPLcVUZH74IYZDg/w350-h400/Call%20of%20Duty%204%20Modern%20Warfare.jpg"
    },
    { 
        id: 5, 
        name: "Dragon Ball Z: Budokai Tenkaichi 3", 
        category: "Peleas",
        color: "#f1c40f",
        image: "https://www.juegomania.org/Dragon+Ball+Z:+Budokai+Tenkaichi+3/foto/wii/0/322/c1.jpg/Foto+Dragon+Ball+Z:+Budokai+Tenkaichi+3.jpg"
    },
    { 
        id: 6, 
        name: "God of War (I, II y III)", 
        category: "Acción",
        color: "#c0392b",
        image: "f1fc9cfd-4cd1-4ccb-ac1d-63b2ce39b2c3.jpg"
    },
    { 
        id: 7, 
        name: "Metal Gear Solid 3: Snake Eater", 
        category: "Stealth",
        color: "#16a085",
        image: "https://i.3djuegos.com/juegos/3717/metal_gear_solid_3_snake_eater/fotos/ficha/metal_gear_solid_3_snake_eater-1691944.jpg"
    },
    { 
        id: 8, 
        name: "Resident Evil 4", 
        category: "Survival Horror",
        color: "#7f8c8d",
        image: "https://static1.srcdn.com/wordpress/wp-content/uploads/2022/09/Resident-Evil-4-Classic.jpg"
    }
];

// ===== VARIABLES GLOBALES =====
let votesData = {};
let userVoted = false;
let userId = null;
let totalVotes = 0;
let hasVotedLocally = false;

// ===== FECHA DE CIERRE (14 DÍAS DESDE AHORA) =====
const endDate = new Date();
endDate.setDate(endDate.getDate() + 14);
endDate.setHours(23, 59, 59, 999);

// ===== FUNCIÓN: ACTUALIZAR CONTADOR =====
function updateCountdown() {
    const now = new Date().getTime();
    const distance = endDate.getTime() - now;
    
    if (distance < 0) {
        document.getElementById('countdown').innerHTML = '<div class="countdown-item"><span>ENCUESTA</span><span>CERRADA</span></div>';
        return;
    }
    
    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);
    
    document.getElementById('days').textContent = String(days).padStart(2, '0');
    document.getElementById('hours').textContent = String(hours).padStart(2, '0');
    document.getElementById('minutes').textContent = String(minutes).padStart(2, '0');
    document.getElementById('seconds').textContent = String(seconds).padStart(2, '0');
}

setInterval(updateCountdown, 1000);
updateCountdown();

// ===== FUNCIÓN: OBTENER O CREAR USER ID =====
function getUserId() {
    let id = localStorage.getItem('indomable_user_id');
    if (!id) {
        id = 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
        localStorage.setItem('indomable_user_id', id);
    }
    return id;
}

userId = getUserId();

// ===== FUNCIÓN: VERIFICAR SI EL USUARIO YA VOTÓ =====
async function checkUserVoted() {
    try {
        const voteDoc = await db.collection('encuesta').doc('users').collection('votes').doc(userId).get();
        if (voteDoc.exists) {
            userVoted = true;
            hasVotedLocally = true;
            localStorage.setItem('indomable_has_voted', 'true');
            document.getElementById('alreadyVotedMessage').style.display = 'block';
        } else {
            const localVoted = localStorage.getItem('indomable_has_voted');
            if (localVoted === 'true') {
                userVoted = true;
                hasVotedLocally = true;
                document.getElementById('alreadyVotedMessage').style.display = 'block';
            }
        }
    } catch (error) {
        console.error("Error verificando voto:", error);
        const localVoted = localStorage.getItem('indomable_has_voted');
        if (localVoted === 'true') {
            userVoted = true;
            hasVotedLocally = true;
            document.getElementById('alreadyVotedMessage').style.display = 'block';
        }
    }
}

// ===== FUNCIÓN: CARGAR VOTOS DESDE FIRESTORE =====
async function loadVotes() {
    try {
        const docRef = db.collection('encuesta').doc('votes');
        const doc = await docRef.get();
        
        if (doc.exists) {
            votesData = doc.data();
        } else {
            votesData = {};
            games.forEach(game => {
                votesData[game.id] = 0;
            });
            await docRef.set(votesData);
        }
        
        calculateTotalVotes();
        renderGames();
    } catch (error) {
        console.error("Error cargando votos:", error);
        renderGames();
    }
}

// ===== FUNCIÓN: CALCULAR TOTAL DE VOTOS =====
function calculateTotalVotes() {
    totalVotes = 0;
    for (let gameId in votesData) {
        totalVotes += votesData[gameId];
    }
    const totalElem = document.getElementById('totalVotes');
    if (totalElem) totalElem.textContent = `🎯 Total de votos: ${totalVotes}`;
}

// ===== FUNCIÓN: RENDERIZAR JUEGOS =====
function renderGames() {
    const grid = document.getElementById('gamesGrid');
    if (!grid) return;
    
    grid.innerHTML = '';
    
    const sortedGames = [...games].sort((a, b) => (votesData[b.id] || 0) - (votesData[a.id] || 0));
    
    sortedGames.forEach(game => {
        const votes = votesData[game.id] || 0;
        const percentage = totalVotes > 0 ? (votes / totalVotes) * 100 : 0;
        
        const gameCard = document.createElement('div');
        gameCard.className = 'game-card';
        
        let buttonHtml = '';
        if (userVoted || hasVotedLocally) {
            buttonHtml = `<div class="voted-badge">✅ Ya votaste - Gracias por participar</div>`;
        } else {
            buttonHtml = `<button class="vote-btn" data-game-id="${game.id}" data-game-name="${game.name.replace(/'/g, "\\'")}">
                            🎮 Votar por ${game.name}
                </button>`;
        }
        
        gameCard.innerHTML = `
            <img src="${game.image}" alt="${game.name}" class="game-image" onclick="openImageModal('${game.image}')" onerror="this.src='https://via.placeholder.com/400x250/333/ffd700?text=${encodeURIComponent(game.name)}'">
            <div class="game-info">
                <div class="game-title">${game.name}</div>
                <div class="game-stats">
                    <span class="game-votes">🎯 ${votes} voto${votes !== 1 ? 's' : ''}</span>
                    <span class="game-percentage">📊 ${percentage.toFixed(1)}%</span>
                </div>
                <div class="progress-bar-container">
                    <div class="progress-bar" style="width: ${percentage}%; background: ${game.color}; box-shadow: 0 0 10px ${game.color};"></div>
                </div>
                ${buttonHtml}
            </div>
        `;
        grid.appendChild(gameCard);
    });
    
    const loadingElem = document.getElementById('loading');
    if (loadingElem) loadingElem.style.display = 'none';
    
    if (!userVoted && !hasVotedLocally) {
        document.querySelectorAll('.vote-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const gameId = parseInt(btn.getAttribute('data-game-id'));
                const gameName = btn.getAttribute('data-game-name');
                vote(gameId, gameName);
            });
        });
    }
}

// ===== FUNCIÓN: VOTAR =====
async function vote(gameId, gameName) {
    if (userVoted || hasVotedLocally) {
        showMessage('❌ Ya votaste anteriormente. Solo se permite 1 voto por persona.', '#e74c3c');
        return;
    }
    
    if (new Date() > endDate) {
        showMessage('⏰ La encuesta ya cerró. ¡Gracias por participar!', '#e74c3c');
        return;
    }
    
    // Deshabilitar botones inmediatamente para evitar spam
    document.querySelectorAll('.vote-btn').forEach(btn => {
        btn.disabled = true;
        btn.style.opacity = '0.5';
        btn.textContent = '⏳ Procesando voto...';
    });
    
    try {
        const votesRef = db.collection('encuesta').doc('votes');
        
        await db.runTransaction(async (transaction) => {
            const doc = await transaction.get(votesRef);
            const currentVotes = doc.data() || {};
            const newVotes = { ...currentVotes, [gameId]: (currentVotes[gameId] || 0) + 1 };
            transaction.set(votesRef, newVotes);
        });
        
        await db.collection('encuesta').doc('users').collection('votes').doc(userId).set({
            gameId: gameId,
            timestamp: firebase.firestore.FieldValue.serverTimestamp(),
            gameName: gameName,
            votedAt: new Date().toISOString()
        });
        
        userVoted = true;
        hasVotedLocally = true;
        localStorage.setItem('indomable_has_voted', 'true');
        
        document.getElementById('alreadyVotedMessage').style.display = 'block';
        
        await loadVotes();
        
        showMessage(`✅ ¡VOTO REGISTRADO! Gracias por votar por ${gameName}. 🎮`, '#27ae60');
        
    } catch (error) {
        console.error("Error al votar:", error);
        showMessage('❌ Error al registrar tu voto. Intenta de nuevo.', '#e74c3c');
        
        document.querySelectorAll('.vote-btn').forEach(btn => {
            btn.disabled = false;
            btn.style.opacity = '1';
            const originalText = btn.getAttribute('data-game-name');
            if (originalText) btn.textContent = `🎮 Votar por ${originalText}`;
        });
    }
}

// ===== FUNCIÓN: MOSTRAR MENSAJE =====
function showMessage(message, color) {
    const msgDiv = document.getElementById('voteMessage');
    if (!msgDiv) return;
    
    msgDiv.textContent = message;
    msgDiv.style.background = color;
    msgDiv.style.display = 'block';
    
    setTimeout(() => {
        msgDiv.style.display = 'none';
    }, 4000);
}

// ===== FUNCIÓN: MODAL DE IMAGEN =====
function openImageModal(imageUrl) {
    const modal = document.getElementById('imageModal');
    const modalImg = document.getElementById('modalImage');
    if (modal && modalImg) {
        modalImg.src = imageUrl;
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}

function closeImageModal() {
    const modal = document.getElementById('imageModal');
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = 'auto';
    }
}

// ===== ESCUCHAR CAMBIOS EN TIEMPO REAL =====
function listenToVotes() {
    db.collection('encuesta').doc('votes')
        .onSnapshot((doc) => {
            if (doc.exists) {
                votesData = doc.data();
                calculateTotalVotes();
                renderGames();
            }
        }, (error) => {
            console.error("Error en tiempo real:", error);
        });
}

// ===== INICIALIZACIÓN =====
document.addEventListener('DOMContentLoaded', async () => {
    const modalClose = document.getElementById('modalClose');
    const imageModal = document.getElementById('imageModal');
    
    if (modalClose) modalClose.addEventListener('click', closeImageModal);
    if (imageModal) {
        imageModal.addEventListener('click', (e) => {
            if (e.target === imageModal) closeImageModal();
        });
    }
    
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeImageModal();
    });
    
    await checkUserVoted();
    await loadVotes();
    listenToVotes();
});

window.vote = vote;
window.openImageModal = openImageModal;
window.closeImageModal = closeImageModal;