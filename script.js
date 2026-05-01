// Audio handling
const bgm = document.getElementById('bgm');
const clickSound = document.getElementById('clickSound');
const fireworksSound = document.getElementById('fireworksSound');

// iPhone Tri-Tone Notification Sound via Web Audio API
let audioCtx = null;
function getAudioContext() {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    return audioCtx;
}

function playiPhoneNotification() {
    try {
        const ctx = getAudioContext();
        if (ctx.state === 'suspended') ctx.resume();

        const now = ctx.currentTime;
        
        // iPhone tri-tone: three ascending notes
        const notes = [
            { freq: 1046.50, start: 0,    dur: 0.12 },  // C6
            { freq: 1318.51, start: 0.15, dur: 0.12 },  // E6
            { freq: 1567.98, start: 0.30, dur: 0.18 },  // G6
        ];
        
        notes.forEach(note => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            
            osc.type = 'sine';
            osc.frequency.setValueAtTime(note.freq, now + note.start);
            
            gain.gain.setValueAtTime(0, now + note.start);
            gain.gain.linearRampToValueAtTime(0.35, now + note.start + 0.01);
            gain.gain.setValueAtTime(0.35, now + note.start + note.dur * 0.6);
            gain.gain.exponentialRampToValueAtTime(0.001, now + note.start + note.dur);
            
            osc.connect(gain);
            gain.connect(ctx.destination);
            
            osc.start(now + note.start);
            osc.stop(now + note.start + note.dur + 0.05);
        });
    } catch(e) {
        console.log("Audio synthesis failed:", e);
    }
}

function playClickSound() {
    playiPhoneNotification();
}

// Global click sound effect
document.addEventListener('click', (e) => {
    // Only play notification sound if it's not the book model (which has its own sound)
    if (e.target.closest('.btn') || e.target.closest('input[type="range"]')) {
        playClickSound();
    }
});


// Flow Logic
function startExperience() {
    nextScreen(1);
    
    // Type intro text
    setTimeout(() => {
        typeText("Hai... Aku punya sesuatu buat kamu ❤️", "introText", () => {
            document.getElementById('nextBtn1').classList.remove('hidden');
        });
    }, 1000);
}

function addBirdsToCard(card) {
    if (!card) return;
    // remove any existing birds
    card.querySelectorAll('.bird').forEach(b => b.remove());
    
    // Menggunakan URL GIF burung transparan yang lebih stabil
    const birdSrc = "https://i.pinimg.com/originals/1e/8a/a5/1e8aa5dc3a1de7ba190cf613b53f6c88.gif";
    const fallbackSrc = "https://media.tenor.com/PZ7sXf1mYqgAAAAi/dove-bird.gif";
    
    const birdLeft = document.createElement('div');
    birdLeft.className = 'bird bird-left';
    birdLeft.innerHTML = `<img src="${birdSrc}" onerror="this.onerror=null; this.src='${fallbackSrc}';" alt="Bird" style="width: 65px; height: auto; transform: scaleX(-1); filter: drop-shadow(0 4px 6px rgba(0,0,0,0.3));">`; // Flipped to face right
    
    const birdRight = document.createElement('div');
    birdRight.className = 'bird bird-right';
    birdRight.innerHTML = `<img src="${birdSrc}" onerror="this.onerror=null; this.src='${fallbackSrc}';" alt="Bird" style="width: 65px; height: auto; filter: drop-shadow(0 4px 6px rgba(0,0,0,0.3));">`; // Faces left
    
    card.appendChild(birdLeft);
    card.appendChild(birdRight);
}

function nextScreen(screenId) {
    const screens = Array.from(document.querySelectorAll('.screen'));
    screens.forEach(s => s.classList.remove('active'));
    
    const currentScreen = document.getElementById(`screen-${screenId}`);
    currentScreen.classList.add('active');
    
    // Geser ruang cinta (room slider)
    const index = screens.indexOf(currentScreen);
    if (index !== -1) {
        document.getElementById('roomSlider').style.transform = `translateX(-${index * 100}vw)`;
    }
    
    addBirdsToCard(currentScreen.querySelector('.glass-card'));
    
    if (screenId === 4) {
        bgm.play().catch(e => console.log("Audio play failed:", e));
    }
}

// Typing Effect
function typeText(text, elementId, callback) {
    const el = document.getElementById(elementId);
    el.innerHTML = '';
    let i = 0;
    
    function type() {
        if (i < text.length) {
            el.innerHTML += text.charAt(i);
            i++;
            setTimeout(type, 100);
        } else if (callback) {
            callback();
        }
    }
    type();
}

// "No" Button Logic
const noBtn = document.getElementById('noBtn');
function moveNoBtn() {
    const card = document.querySelector('#screen-2 .glass-card');
    const cardRect = card.getBoundingClientRect();
    const btnRect = noBtn.getBoundingClientRect();

    // Calculate random position within the card boundaries
    const maxX = cardRect.width - btnRect.width - 20;
    const maxY = cardRect.height - btnRect.height - 20;

    const randomX = Math.floor(Math.random() * maxX);
    const randomY = Math.floor(Math.random() * maxY);

    noBtn.style.position = 'absolute';
    noBtn.style.left = `${Math.max(0, randomX)}px`;
    noBtn.style.top = `${Math.max(0, randomY)}px`;
}

// Mobile touch support for "No" button
noBtn.addEventListener('touchstart', (e) => {
    e.preventDefault();
    moveNoBtn();
});

// "Yes" Button Logic
function sayYes() {
    createExplosionOfHearts();
    setTimeout(() => {
        nextScreen(3);
    }, 1500);
}

// Slider Logic
let maxSliderValue = 0;
let warningTimeout;

function updateSlider() {
    const slider = document.getElementById('loveSlider');
    const value = parseInt(slider.value, 10);
    const warning = document.getElementById('sliderWarning');
    
    if (value < maxSliderValue) {
        slider.value = maxSliderValue;
        if (warning) {
            warning.style.opacity = '1';
            clearTimeout(warningTimeout);
            warningTimeout = setTimeout(() => {
                warning.style.opacity = '0';
            }, 2000);
        }
        return;
    }
    
    maxSliderValue = value;
    document.getElementById('sliderValue').innerText = value;
    
    if (value > 0 && value % 10 === 0) {
        createHeart();
    }
    
    if (value == 100) {
        document.getElementById('nextBtn3').classList.remove('hidden');
        if (!slider.dataset.exploded) {
            createExplosionOfHearts();
            slider.dataset.exploded = "true";
        }
    } else {
        document.getElementById('nextBtn3').classList.add('hidden');
        slider.dataset.exploded = "";
    }
}

// Heart Effects
function createHeart() {
    const heart = document.createElement('i');
    heart.classList.add('fa-solid', 'fa-heart', 'heart-particle');
    
    heart.style.left = Math.random() * 100 + 'vw';
    heart.style.animationDuration = (Math.random() * 2 + 3) + 's';
    
    const size = Math.random() * 20 + 10;
    heart.style.fontSize = size + 'px';
    
    document.getElementById('heartsContainer').appendChild(heart);
    
    setTimeout(() => {
        heart.remove();
    }, 5000);
}

// Mobile detection (used for performance throttling)
const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

function createExplosionOfHearts() {
    const count = isMobile ? 20 : 50;
    for (let i = 0; i < count; i++) {
        setTimeout(createHeart, i * 60);
    }
}

// Background falling hearts (throttled for mobile performance)
const heartInterval = isMobile ? 1500 : 800;
const maxHearts = isMobile ? 15 : 40;

setInterval(() => {
    const currentHearts = document.getElementById('heartsContainer').childElementCount;
    if (Math.random() > 0.5 && currentHearts < maxHearts) createHeart();
}, heartInterval);

// Book 3D Logic
const bookSound = document.getElementById('bookSound');
const bookOverlay = document.getElementById('bookOverlay');
const bookModel = document.getElementById('bookModel');
const bookContentPhoto = document.getElementById('bookContentPhoto');

const bookMessages = {
    1: "Terus semangat<br>ya cantik!<br><br>Apapun rintangannya,<br>aku yakin kamu pasti<br>bisa melewatinya.<br><br>You are so strong<br>and amazing! ❤️",
    2: "Jangan pernah lupa<br>kalau kamu itu<br>berharga banget.<br><br>Senyummu adalah<br>alasan terbesarku<br>untuk bahagia tiap hari.<br><br>Keep shining! ✨",
    3: "Masa depan yang indah<br>udah nunggu kita.<br><br>Jangan menyerah<br>dengan mimpimu,<br>aku bakal selalu<br>dukung kamu.<br><br>Semangat terus<br>cintaku! 🥰"
};

const giftAmounts = {
    1: "Rp 1.000.000",
    2: "Rp 500.000",
    3: "Rp 5.000.000"
};

const claimedGifts = new Set();
let currentBookId = 1;

function playBookSound() {
    bookSound.currentTime = 0;
    bookSound.play().catch(e => console.log("Book sound blocked:", e));
}

function playFireworksSound() {
    if(fireworksSound) {
        fireworksSound.currentTime = 0;
        fireworksSound.play().catch(e => console.log("Fireworks sound blocked:", e));
    }
}

function openBookGallery(element, id) {
    playBookSound(); // Play book open sound when clicking the photo
    
    currentBookId = id;
    
    // Hide or show claim button depending on if it has been claimed
    const claimBtn = document.getElementById('claimBtn');
    if (claimedGifts.has(id)) {
        claimBtn.style.display = 'none';
    } else {
        claimBtn.style.display = 'block';
    }
    
    const photoUrl = element.querySelector('.photo-placeholder').style.backgroundImage;
    if (!photoUrl) return;
    
    // Set photo inside book
    bookContentPhoto.style.backgroundImage = photoUrl;
    
    // Set animated message
    document.getElementById('bookMessage').innerHTML = bookMessages[id] || "I love you!";
    
    // Show overlay
    bookOverlay.classList.add('active');
    
    // Ensure book is closed initially
    bookModel.classList.remove('open');
}

function toggleBook() {
    if(!bookModel.classList.contains('open') && !bookModel.classList.contains('untying')) {
        // Start untying animation
        bookModel.classList.add('untying');
        
        // Wait for untie animation to finish, then swing the cover open
        setTimeout(() => {
            playBookSound();
            bookModel.classList.add('open');
            bookModel.classList.remove('untying');
        }, 800);
        
    } else if(bookModel.classList.contains('open')) {
        playBookSound();
        bookModel.classList.remove('open');
    }
}

function claimGift() {
    playClickSound();
    // Reset form
    document.getElementById('bankAccount').value = '';
    document.getElementById('bankName').value = '';
    // Show claim form overlay
    document.getElementById('claimFormOverlay').classList.add('active');
}

function closeClaimForm() {
    playClickSound();
    document.getElementById('claimFormOverlay').classList.remove('active');
}

const providers = {
    'bca': { name: 'm-BCA', color: '#005aa9', sub: 'm-Transfer : BERHASIL' },
    'bri': { name: 'BRImo', color: '#00529c', sub: 'TRANSAKSI BERHASIL' },
    'dana': { name: 'DANA', color: '#118ee9', sub: 'PEMBAYARAN BERHASIL' },
    'gopay': { name: 'go<span style="color: #00a5cf;">pay</span>', color: '#00a5cf', sub: 'Transfer Berhasil' },
    'shopeepay': { name: 'ShopeePay', color: '#ee4d2d', sub: 'Rincian Transfer' },
    'lainnya': { name: 'Transfer Antar Bank', color: '#333', sub: 'Transaksi Sukses' }
};

function processClaim() {
    const accNumber = document.getElementById('bankAccount').value;
    const accName = document.getElementById('bankName').value;
    const providerKey = document.getElementById('bankProvider').value;
    
    // Strict Validation
    if (!accNumber || !accName) {
        alert("Isi nomor rekening/HP dan namamu dulu ya cantik! 😘");
        return;
    }
    
    const accRegex = /^[0-9]{10,16}$/;
    if (!accRegex.test(accNumber)) {
        alert("Ups, nomor rekening atau HP-nya kurang tepat! Pastikan hanya berisi angka (10-16 digit) yaa. 🤭");
        return;
    }

    playClickSound();
    document.getElementById('claimFormOverlay').classList.remove('active');
    
    // Mark as claimed and hide button
    claimedGifts.add(currentBookId);
    document.getElementById('claimBtn').style.display = 'none';
    
    // Configure receipt
    const prov = providers[providerKey];
    document.getElementById('receiptTitle').innerHTML = prov.name;
    document.getElementById('receiptTitle').style.color = prov.color;
    document.getElementById('receiptSubtitle').innerText = prov.sub;
    
    document.getElementById('receiptTargetAcc').innerText = accNumber;
    document.getElementById('receiptTargetName').innerText = accName;
    
    document.getElementById('receiptAmount').innerText = giftAmounts[currentBookId] || "Rp 0";
    document.getElementById('receiptAmount').style.color = prov.color;
    
    document.getElementById('receiptCard').style.borderTopColor = prov.color;
    const closeBtn = document.getElementById('receiptCloseBtn');
    closeBtn.style.background = prov.color;
    closeBtn.style.borderColor = prov.color;
    
    // Set current date with time
    const today = new Date();
    document.getElementById('receiptDate').innerText = today.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) + " " + today.getHours().toString().padStart(2, '0') + ":" + today.getMinutes().toString().padStart(2, '0');
    
    // Show receipt overlay after a tiny delay and trigger fireworks
    setTimeout(() => {
        document.getElementById('receiptOverlay').classList.add('active');
        playFireworksSound();
        
        // Confetti Fireworks
        if (typeof confetti !== 'undefined') {
            const duration = 3 * 1000;
            const animationEnd = Date.now() + duration;
            const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 4000 };

            function randomInRange(min, max) {
                return Math.random() * (max - min) + min;
            }

            const interval = setInterval(function() {
                const timeLeft = animationEnd - Date.now();

                if (timeLeft <= 0) {
                    return clearInterval(interval);
                }

                const particleCount = 50 * (timeLeft / duration);
                confetti(Object.assign({}, defaults, { particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } }));
                confetti(Object.assign({}, defaults, { particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } }));
            }, 250);
        }
    }, 300);
}

function closeReceipt() {
    playClickSound();
    document.getElementById('receiptOverlay').classList.remove('active');
}

function closeBook() {
    if(bookModel.classList.contains('open')) {
        playBookSound();
    }
    bookModel.classList.remove('open');
    setTimeout(() => {
        bookOverlay.classList.remove('active');
    }, 500);
}

// Upload Setup Logic
function handleUpload(input, num) {
    const file = input.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const dataUrl = e.target.result;
            
            // Update upload box UI
            const box = document.getElementById(`uploadBox${num}`);
            box.style.backgroundImage = `url('${dataUrl}')`;
            box.style.backgroundSize = 'cover';
            box.style.backgroundPosition = 'center';
            
            const icon = box.querySelector('i');
            if (icon) {
                icon.className = 'fa-solid fa-check';
                icon.style.color = '#00d26a';
                icon.style.background = 'rgba(255,255,255,0.8)';
                icon.style.borderRadius = '50%';
                icon.style.padding = '5px';
            }
            const span = box.querySelector('span');
            if (span) {
                span.style.display = 'none';
            }
            
            // Update polaroid gallery
            document.getElementById(`polaroidImg${num}`).style.backgroundImage = `url('${dataUrl}')`;
            
            checkUploads();
        }
        reader.readAsDataURL(file);
    }
}

function checkUploads() {
    const f1 = document.getElementById('file1')?.files?.length;
    const f2 = document.getElementById('file2')?.files?.length;
    const f3 = document.getElementById('file3')?.files?.length;
    
    if (f1 && f2 && f3) {
        document.getElementById('finishUploadBtn').classList.remove('hidden');
    }
}

function finishSetup() {
    nextScreen(0);
}

// Magnetic Developer Badge
const devBadge = document.getElementById('devBadge');

// Badge interaction - disable magnetic on mobile (conflicts with CSS animation)
if (devBadge && !(/Android|iPhone|iPad|iPod/i.test(navigator.userAgent))) {
    devBadge.addEventListener('mousemove', (e) => {
        const rect = devBadge.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        devBadge.style.transform = `translateX(-50%) translate(${x * 0.3}px, ${y * 0.3}px) scale(1.05)`;
    });

    devBadge.addEventListener('mouseleave', () => {
        devBadge.style.transform = '';
    });
}

// Add birds to the initial active screen
document.addEventListener('DOMContentLoaded', () => {
    const activeScreen = document.querySelector('.screen.active');
    if (activeScreen) {
        addBirdsToCard(activeScreen.querySelector('.glass-card'));
    }
    
    // Video background fallback
    const video = document.querySelector('.video-bg');
    if (video) {
        video.addEventListener('error', () => {
            const wrapper = document.querySelector('.video-bg-wrapper');
            if (wrapper) {
                wrapper.style.backgroundImage = "url('https://images.unsplash.com/photo-1472214103451-9374bd1c798e?q=80&w=1200&auto=format&fit=crop')";
                wrapper.style.backgroundSize = 'cover';
                wrapper.style.backgroundPosition = 'center';
            }
        });
    }
});
