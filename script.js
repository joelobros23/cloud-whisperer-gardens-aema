const CLOUD_FLAVORS = [
    { name: 'Lavender Lemonade Loft', color: 'rgba(230, 190, 255, 0.7)', flavor: 'Sweet & Zesty' },
    { name: 'Spiced Saffron Stratus', color: 'rgba(255, 220, 100, 0.7)', flavor: 'Warm & Earthy' },
    { name: 'Blueberry Basil Billow', color: 'rgba(100, 150, 255, 0.7)', flavor: 'Fresh & Tart' },
    { name: 'Minty Matcha Mist', color: 'rgba(180, 255, 180, 0.7)', flavor: 'Cool & Herbal' }
];

let harvestedCount = 0;
const harvestDisplay = document.createElement('div');

document.addEventListener('DOMContentLoaded', () => {
    setupUI();
    setupNursery();
    animateAmbientClouds();
});

function setupUI() {
    harvestDisplay.id = 'harvest-counter';
    harvestDisplay.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: rgba(255, 255, 255, 0.2);
        backdrop-filter: blur(10px);
        padding: 15px 25px;
        border-radius: 50px;
        font-family: 'Montserrat', sans-serif;
        color: white;
        border: 1px solid rgba(255, 255, 255, 0.3);
        box-shadow: 0 8px 32px rgba(0,0,0,0.1);
        z-index: 1000;
        pointer-events: none;
        transition: transform 0.3s ease;
    `;
    harvestDisplay.innerHTML = `☁️ Clouds Harvested: <span id="count">0</span>`;
    document.body.appendChild(harvestDisplay);

    const style = document.createElement('style');
    style.textContent = `
        .cloud-bloom {
            position: absolute;
            border-radius: 50%;
            cursor: pointer;
            filter: blur(8px);
            transition: transform 0.5s ease, opacity 0.5s ease;
            animation: float 6s ease-in-out infinite;
            z-index: 10;
        }
        .cloud-bloom:hover {
            transform: scale(1.1) translateY(-10px);
            filter: blur(4px);
        }
        @keyframes float {
            0%, 100% { transform: translateY(0px) translateX(0px); }
            50% { transform: translateY(-20px) translateX(10px); }
        }
        .harvest-particle {
            position: fixed;
            pointer-events: none;
            border-radius: 50%;
            animation: fly-to-counter 1s forwards ease-in;
        }
        @keyframes fly-to-counter {
            0% { transform: scale(1); opacity: 1; }
            100% { transform: translate(var(--tx), var(--ty)) scale(0); opacity: 0; }
        }
    `;
    document.head.appendChild(style);
}

function setupNursery() {
    const plants = document.querySelectorAll('.plant-pot');
    plants.forEach(plant => {
        plant.addEventListener('click', (e) => {
            spawnCloud(e.target);
            pulsePlant(e.target);
        });
    });
}

function spawnCloud(sourceElement) {
    const flavor = CLOUD_FLAVORS[Math.floor(Math.random() * CLOUD_FLAVORS.length)];
    const cloud = document.createElement('div');
    const rect = sourceElement.getBoundingClientRect();
    
    const size = 60 + Math.random() * 60;
    cloud.className = 'cloud-bloom';
    cloud.style.width = `${size}px`;
    cloud.style.height = `${size * 0.6}px`;
    cloud.style.backgroundColor = flavor.color;
    cloud.style.left = `${rect.left + (rect.width / 2) - (size / 2)}px`;
    cloud.style.top = `${rect.top - 40}px`;
    cloud.style.boxShadow = `0 0 20px ${flavor.color}`;
    
    // Add internal cloud puffs
    for(let i = 0; i < 3; i++) {
        const puff = document.createElement('div');
        puff.style.cssText = `
            position: absolute;
            width: 70%;
            height: 100%;
            background: inherit;
            border-radius: 50%;
            top: ${Math.random() * -20}px;
            left: ${Math.random() * 40}% ;
        `;
        cloud.appendChild(puff);
    }

    cloud.addEventListener('click', (e) => {
        e.stopPropagation();
        harvestCloud(cloud, flavor);
    });

    document.body.appendChild(cloud);

    // Auto-drift upwards
    let posY = rect.top - 40;
    const drift = setInterval(() => {
        posY -= 0.5;
        cloud.style.top = `${posY}px`;
        if (posY < -100) {
            clearInterval(drift);
            cloud.remove();
        }
    }, 16);
}

function harvestCloud(cloudEl, flavor) {
    const rect = cloudEl.getBoundingClientRect();
    const counterRect = harvestDisplay.getBoundingClientRect();
    
    harvestedCount++;
    document.getElementById('count').innerText = harvestedCount;
    
    // Pulse counter
    harvestDisplay.style.transform = 'scale(1.1)';
    setTimeout(() => harvestDisplay.style.transform = 'scale(1)', 200);

    // Particle effect
    const particle = document.createElement('div');
    particle.className = 'harvest-particle';
    particle.style.cssText = `
        left: ${rect.left}px;
        top: ${rect.top}px;
        width: 20px;
        height: 20px;
        background: ${flavor.color};
        --tx: ${counterRect.left - rect.left}px;
        --ty: ${counterRect.top - rect.top}px;
    `;
    document.body.appendChild(particle);
    
    cloudEl.style.opacity = '0';
    cloudEl.style.transform = 'scale(0)';
    setTimeout(() => {
        cloudEl.remove();
        particle.remove();
    }, 1000);

    showFlavorText(flavor, rect);
}

function showFlavorText(flavor, rect) {
    const text = document.createElement('div');
    text.innerText = `+1 ${flavor.name} (${flavor.flavor})`;
    text.style.cssText = `
        position: fixed;
        left: ${rect.left}px;
        top: ${rect.top}px;
        color: white;
        font-style: italic;
        pointer-events: none;
        animation: fadeUp 1.5s forwards;
        text-shadow: 0 2px 4px rgba(0,0,0,0.3);
        z-index: 1001;
    `;
    
    const keyframes = `
        @keyframes fadeUp {
            0% { opacity: 1; transform: translateY(0); }
            100% { opacity: 0; transform: translateY(-50px); }
        }
    `;
    if (!document.getElementById('fade-anim')) {
        const s = document.createElement('style');
        s.id = 'fade-anim';
        s.textContent = keyframes;
        document.head.appendChild(s);
    }

    document.body.appendChild(text);
    setTimeout(() => text.remove(), 1500);
}

function pulsePlant(el) {
    el.style.transform = 'scale(0.95)';
    setTimeout(() => el.style.transform = 'scale(1)', 100);
}

function animateAmbientClouds() {
    // Periodically spawn decorative background clouds
    setInterval(() => {
        if (document.querySelectorAll('.cloud-bloom').length < 15) {
            const plants = document.querySelectorAll('.plant-pot');
            if (plants.length > 0) {
                const randomPlant = plants[Math.floor(Math.random() * plants.length)];
                spawnCloud(randomPlant);
            }
        }
    }, 4000);
}

// Interactive parallax effect for the nursery floor
document.addEventListener('mousemove', (e) => {
    const x = (window.innerWidth / 2 - e.pageX) / 50;
    const y = (window.innerHeight / 2 - e.pageY) / 50;
    const container = document.querySelector('.nursery-container');
    if (container) {
        container.style.transform = `rotateY(${x}deg) rotateX(${-y}deg)`;
    }
});