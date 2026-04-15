const initBtn = document.getElementById('initBtn');
const ageInput = document.getElementById('ageInput');
const setupScreen = document.getElementById('setup-screen');
const stage = document.getElementById('stage');
const cakeSurface = document.getElementById('cake-surface');
const meterFill = document.getElementById('meter-fill');
const statusText = document.getElementById('statusText');
const sparkContainer = document.getElementById('spark-container');

let audioContext;
let analyser;
let dataArray;
let hasCelebrated = false;

initBtn.addEventListener('click', async () => {
    const age = parseInt(ageInput.value) || 21;

    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
        if (audioContext.state === 'suspended') {
            await audioContext.resume();
        }

        setupScreen.classList.add('hidden');
        stage.classList.remove('hidden');

        dropCandles(age);
        listenToBlow(stream);

    } catch (err) {
        alert("We need microphone access to let you blow out the candles!");
        console.error("Mic Error:", err);
    }
});

function dropCandles(count) {
    const ellipseWidth = 340;
    const ellipseHeight = 100;
    const centerX = ellipseWidth / 2;
    const centerY = ellipseHeight / 2;

    for (let i = 0; i < count; i++) {
        const wrapper = document.createElement('div');
        wrapper.className = 'candle-wrapper';

        const radius = Math.sqrt(Math.random()) * 0.85; 
        const angle = Math.random() * 2 * Math.PI;
        
        const x = centerX + (radius * (ellipseWidth / 2) * Math.cos(angle));
        const y = centerY + (radius * (ellipseHeight / 2) * Math.sin(angle));

        wrapper.style.left = `${x - 5}px`; 
        wrapper.style.top = `${y - 50}px`; 

        const fallDuration = 0.8 + Math.random() * 0.7; 
        wrapper.style.setProperty('--fall-duration', `${fallDuration}s`);

        wrapper.innerHTML = `
            <div class="candle-body">
                <div class="flame"></div>
                <div class="smoke"></div>
            </div>
        `;
        
        cakeSurface.appendChild(wrapper);
    }
}

function listenToBlow(stream) {
    const source = audioContext.createMediaStreamSource(stream);
    analyser = audioContext.createAnalyser();
    analyser.fftSize = 512; 
    source.connect(analyser);

    const bufferLength = analyser.frequencyBinCount;
    dataArray = new Uint8Array(bufferLength);

    function checkAudioLevels() {
        if (hasCelebrated) return; // Stop checking mic once done

        analyser.getByteFrequencyData(dataArray);
        
        let sum = 0;
        for (let i = 0; i < bufferLength; i++) {
            sum += dataArray[i];
        }
        let volume = sum / bufferLength;

        meterFill.style.width = `${Math.min(volume * 1.5, 100)}%`;

        if (volume > 45) {
            blowOutCandles();
        }

        requestAnimationFrame(checkAudioLevels);
    }
    
    setTimeout(() => {
        checkAudioLevels();
    }, 1500);
}

function blowOutCandles() {
    const activeFlames = document.querySelectorAll('.flame:not(.out)');
    
    if (activeFlames.length > 0) {
        const count = Math.min(activeFlames.length, Math.floor(Math.random() * 3) + 1);
        
        for (let i = 0; i < count; i++) {
            const index = Math.floor(Math.random() * activeFlames.length);
            activeFlames[index].classList.add('out');
        }

        // Check immediately if we just blew out the last ones
        const remainingFlames = document.querySelectorAll('.flame:not(.out)');
        if (remainingFlames.length === 0 && !hasCelebrated) {
            triggerCelebration();
        }
    }
}

function triggerCelebration() {
    hasCelebrated = true;
    statusText.innerHTML = "🎉 Happy Birthday! 🎉";
    meterFill.style.background = "#e74c3c"; 

    // Create Sparks
    const colors = ['#f1c40f', '#e74c3c', '#3498db', '#2ecc71', '#9b59b6', '#ffffff'];
    const sparkCount = 80;

    for (let i = 0; i < sparkCount; i++) {
        const spark = document.createElement('div');
        spark.classList.add('spark');
        
        // Random color
        spark.style.setProperty('--spark-color', colors[Math.floor(Math.random() * colors.length)]);
        
        // Random direction and distance
        const angle = Math.random() * Math.PI * 2;
        const distance = 100 + Math.random() * 300; // Explode outwards between 100px and 400px
        
        const tx = Math.cos(angle) * distance;
        const ty = Math.sin(angle) * distance;
        
        spark.style.setProperty('--tx', `${tx}px`);
        spark.style.setProperty('--ty', `${ty}px`);
        
        sparkContainer.appendChild(spark);
        
        // Clean up DOM after animation
        setTimeout(() => spark.remove(), 1200);
    }
}