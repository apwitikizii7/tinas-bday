
const petalsContainer = document.getElementById("petals");

const petals = ["🌸", "🌷", "✿", "♡"];

function createPetal() {
    const petal = document.createElement("span");

    petal.classList.add("petal");

    petal.textContent =
        petals[Math.floor(Math.random() * petals.length)];

    petal.style.left = Math.random() * 100 + "vw";

    petal.style.animationDuration =
        (5 + Math.random() * 5) + "s";

    petal.style.fontSize =
        (12 + Math.random() * 15) + "px";

    petalsContainer.appendChild(petal);

    setTimeout(() => {
        petal.remove();
    }, 10000);
}

setInterval(createPetal, 800);
const openButton = document.getElementById("open-surprise");
const closeButton = document.getElementById("close-letter");
const letterOverlay = document.getElementById("letter-overlay");

openButton.addEventListener("click", () => {
    letterOverlay.classList.add("show");
    closeButton.focus();
});

closeButton.addEventListener("click", () => {
    letterOverlay.classList.remove("show");
    openButton.focus();
});

letterOverlay.addEventListener("click", (event) => {
    if (event.target === letterOverlay) {
        letterOverlay.classList.remove("show");
        openButton.focus();
    }
});

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && letterOverlay.classList.contains("show")) {
        letterOverlay.classList.remove("show");
        openButton.focus();
    }
});

const cake = document.querySelector(".cake");
const wishForm = document.getElementById("wish-form");
const wishInput = document.getElementById("wish-input");
const wishCount = document.getElementById("wish-count");
const blowCandlesButton = document.getElementById("blow-candles");
const wishStatus = document.getElementById("wish-status");
const celebration = document.getElementById("celebration");
const wishDisplay = document.getElementById("wish-display");

wishInput.addEventListener("input", () => {
    wishCount.textContent = `${wishInput.value.length} / 160`;
    if (wishInput.value.trim()) {
        const wasInvalid = wishInput.getAttribute("aria-invalid") === "true";
        wishInput.setAttribute("aria-invalid", "false");
        if (wasInvalid) {
            wishStatus.textContent = "Your wish is ready when you are.";
        }
    }
});

wishForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const wish = wishInput.value.trim();

    if (!wish) {
        wishInput.setAttribute("aria-invalid", "true");
        wishStatus.textContent = "Type your birthday wish before blowing out the candles.";
        wishInput.focus();
        return;
    }

    wishDisplay.textContent = `“${wish}”`;
    cake.classList.add("is-blown");
    blowCandlesButton.disabled = true;
    blowCandlesButton.textContent = "Wish made! ✨";
    wishStatus.textContent = "Your birthday wish is on its way!";
    celebration.hidden = false;
    celebration.scrollIntoView({ behavior: "smooth", block: "center" });
});

const musicToggle = document.getElementById("music-toggle");
const birthdayMusic = document.getElementById("birthday-music");
const musicStatus = document.getElementById("music-status");

musicToggle.addEventListener("click", async () => {
    if (birthdayMusic.paused) {
        try {
            birthdayMusic.src = birthdayMusic.dataset.src;
            await birthdayMusic.play();
            musicToggle.setAttribute("aria-pressed", "true");
            musicToggle.innerHTML = '<span aria-hidden="true">♫</span> Pause birthday music';
            musicStatus.textContent = "A little music, just for your special day. ♡";
        } catch {
            try {
                birthdayMusic.src = birthdayMusic.dataset.fallbackSrc;
                await birthdayMusic.play();
                musicToggle.setAttribute("aria-pressed", "true");
                musicToggle.innerHTML = '<span aria-hidden="true">♫</span> Pause birthday music';
                musicStatus.textContent = "A little music, just for your special day. ♡";
            } catch {
                musicToggle.setAttribute("aria-pressed", "false");
                musicStatus.textContent = "The sample could not be played. Try a browser that supports Ogg audio.";
            }
        }
    } else {
        birthdayMusic.pause();
        musicToggle.setAttribute("aria-pressed", "false");
        musicToggle.innerHTML = '<span aria-hidden="true">♫</span> Play birthday music';
        musicStatus.textContent = "Music paused.";
    }
});