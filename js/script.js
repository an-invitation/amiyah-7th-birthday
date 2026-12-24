
const EVENT_CONFIG = {
  celebrant: "Amiyah",
  dateISO: "2027-01-03T12:30:00+08:00",
  endTime: "5:00 PM",
  venueName: "Paraiso Resort and Events Place",
  venueAddress: "Blk 5 Lot 12, F. Tobias Street, Road 32, Congress Village, Barangay 173, North Caloocan",
  mapQuery: "Paraiso Resort and Events Place, Blk 5 Lot 12, F. Tobias Street, Road 32, Congress Village, Barangay 173, North Caloocan, Philippines",
  appsScriptUrl: "https://script.google.com/macros/s/AKfycbzn1MiQzAQJEwq42sanjipROJctyrS3-vtggetgwSTOpNvVe01W1dHrXfG4FwTmKlkRzQ/exec"
};

document.addEventListener("DOMContentLoaded", () => {
  const opening = document.getElementById("opening-screen");
  const envelopeButton = document.getElementById("open-envelope");
  const main = document.getElementById("main-invitation");
  const preview = document.getElementById("invitation-preview");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const backgroundMusic = document.getElementById("background-music");
  const musicControl = document.getElementById("music-control");
  const musicIcon = document.getElementById("music-icon");

  createBubbles(document.getElementById("ambient-bubbles"), 28);

  updateVenueDetails();

  const particles = document.getElementById("rsvp-pop-particles");

  if (particles) {
    particles.replaceChildren();
    particles.hidden = true;
    particles.style.display = "none";
  }

  if (envelopeButton) {
    envelopeButton.addEventListener("click", () => {
      if (opening.classList.contains("is-opening")) return;

      startBackgroundMusic(backgroundMusic, musicControl, musicIcon);

      opening.classList.add("is-opening");
      envelopeButton.disabled = true;

      window.setTimeout(() => {
        opening.classList.add("is-leaving");

        main.hidden = false;
        main.classList.add("is-open");

        requestAnimationFrame(() => {
          preview.classList.add("is-revealed");
        });
      }, reducedMotion ? 100 : 3080);

      window.setTimeout(() => {
        opening.hidden = true;
        envelopeButton.disabled = false;
      }, reducedMotion ? 50 : 3080);
    });
  }

  if (musicControl) {
    musicControl.addEventListener("click", () => {
      toggleBackgroundMusic(backgroundMusic, musicControl, musicIcon);
    });
  }

  initializeGalleryLightbox();
  initializeRSVPBubble();

  const rsvpForm = document.getElementById("rsvp-form");

  if (rsvpForm) {
    rsvpForm.addEventListener("submit", submitRSVP);
  }

  startCountdown();
});


function createBubbles(container, amount = 100) {
  if (!container) return;

  const fragment = document.createDocumentFragment();

  for (let i = 0; i < amount; i += 1) {
    const bubble = document.createElement("span");
    const size = Math.round(10 + Math.random() * 50);

    bubble.className = "bubble";

    bubble.style.left = `${Math.random() * 100}%`;
    bubble.style.top = `${Math.random() * 100}%`;
    bubble.style.bottom = "auto";

    bubble.style.setProperty("--size", `${size}px`);
    bubble.style.setProperty("--duration", `${5 + Math.random() * 15}s`);

    const delay = i < 40 ? 0 : -Math.random() * 28;

    bubble.style.setProperty("--delay", `${delay}s`);

    bubble.style.setProperty(
      "--drift",
      `${Math.round(-45 + Math.random() * 90)}px`
    );

    bubble.setAttribute("role", "button");
    bubble.setAttribute("tabindex", "0");
    bubble.setAttribute("aria-label", "Pop bubble");

    bubble.addEventListener("click", () => {
      popAmbientBubble(bubble);
    });

    bubble.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        popAmbientBubble(bubble);
      }
    });

    fragment.appendChild(bubble);
  }

  container.appendChild(fragment);
}


function playBubblePopSound() {
  const popSound = document.getElementById("bubble-pop-sound");

  if (!popSound) return;

  try {
    popSound.currentTime = 0;

    const soundRequest = popSound.play();

    if (soundRequest && typeof soundRequest.catch === "function") {
      soundRequest.catch(() => {});
    }
  } catch (error) {

  }
}


function popAmbientBubble(bubble) {
  if (!bubble || bubble.dataset.popping === "true") return;

  bubble.dataset.popping = "true";

  const rect = bubble.getBoundingClientRect();

  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;

  playBubblePopSound();

  bubble.remove();

  const particleCount = 14;

  for (let i = 0; i < particleCount; i += 1) {
    const particle = document.createElement("span");

    particle.className = "ambient-firework-particle";

    const angle = (Math.PI * 2 * i) / particleCount;
    const distance = 25 + Math.random() * 30;
    const size = 3 + Math.random() * 4;

    const moveX = Math.cos(angle) * distance;
    const moveY = Math.sin(angle) * distance;

    particle.style.left = `${centerX}px`;
    particle.style.top = `${centerY}px`;

    particle.style.width = `${size}px`;
    particle.style.height = `${size}px`;

    particle.style.setProperty("--move-x", `${moveX}px`);
    particle.style.setProperty("--move-y", `${moveY}px`);

    document.body.appendChild(particle);

    particle.addEventListener("animationend", () => {
      particle.remove();
    });
  }
}


function updateVenueDetails() {
  const name = EVENT_CONFIG.venueName;
  const address = EVENT_CONFIG.venueAddress;
  const query = EVENT_CONFIG.mapQuery || address;

  const directionsURL =
    `https://maps.google.com/?q=${encodeURIComponent(query)}`;

  const venueName = document.getElementById("venue-name");
  const venueAddress = document.getElementById("venue-address");
  const directionsLink = document.getElementById("venue-directions");

  if (venueName) {
    venueName.textContent = name;
  }

  if (venueAddress) {
    venueAddress.textContent = address;
  }

  if (directionsLink) {
    directionsLink.href = directionsURL;
    directionsLink.setAttribute(
      "aria-label",
      `Get directions to ${name}`
    );
  }
}


function startCountdown() {
  const eventTime = new Date(EVENT_CONFIG.dateISO).getTime();

  const fields = {
    days: document.getElementById("count-days"),
    hours: document.getElementById("count-hours"),
    minutes: document.getElementById("count-minutes"),
    seconds: document.getElementById("count-seconds")
  };

  if (Object.values(fields).some((field) => !field)) return;

  function update() {
    const distance = eventTime - Date.now();

    if (distance <= 0) {
      fields.days.textContent = "00";
      fields.hours.textContent = "00";
      fields.minutes.textContent = "00";
      fields.seconds.textContent = "00";

      window.clearInterval(countdownInterval);
      return;
    }

    fields.days.textContent = String(
      Math.floor(distance / 86400000)
    ).padStart(2, "0");

    fields.hours.textContent = String(
      Math.floor((distance % 86400000) / 3600000)
    ).padStart(2, "0");

    fields.minutes.textContent = String(
      Math.floor((distance % 3600000) / 60000)
    ).padStart(2, "0");

    fields.seconds.textContent = String(
      Math.floor((distance % 60000) / 1000)
    ).padStart(2, "0");
  }

  const countdownInterval = window.setInterval(update, 1000);

  update();
}


document.addEventListener("DOMContentLoaded", () => {
  const mermaid = document.querySelector(
    ".envelope-mermaid-move img"
  );

  if (mermaid) {
    mermaid.addEventListener("animationend", function (event) {
      if (event.animationName === "mermaid-first-trip") {
        mermaid.classList.add("mermaid-loop");
      }
    });
  }
});


async function submitRSVP(event) {
  event.preventDefault();

  const form = event.currentTarget;
  const status = document.getElementById("form-status");
  const button = document.getElementById("rsvp-submit");

  const formData = new FormData(form);

  const payload = {
    name: String(formData.get("name") || "").trim(),
    attendance: String(formData.get("attendance") || ""),
    guestCategory: String(formData.get("guestCategory") || ""),
    message: String(formData.get("message") || "").trim(),
    submittedAt: new Date().toISOString(),
    event: `${EVENT_CONFIG.celebrant}'s 7th Birthday`
  };

  status.classList.remove("error");

  if (!payload.name || !payload.attendance || !payload.guestCategory) {
    status.textContent =
      "Please enter your name, choose an attendance response, and select a guest category.";

    status.classList.add("error");
    return;
  }

  if (!EVENT_CONFIG.appsScriptUrl) {
    status.textContent =
      "The RSVP form is ready, but the organizer still needs to connect the Google Sheets URL.";

    status.classList.add("error");
    return;
  }

  button.disabled = true;
  button.textContent = "Sending…";
  status.textContent = "";

  stopBackgroundMusic();

  try {
    await fetch(EVENT_CONFIG.appsScriptUrl, {
      method: "POST",
      mode: "no-cors",
      headers: {
        "Content-Type": "text/plain;charset=utf-8"
      },
      body: JSON.stringify(payload)
    });

    form.reset();

    status.textContent =
      "Thank you! Your RSVP request has been sent.";

    showRSVPConfirmation(payload);

  } catch (error) {
    status.textContent =
      "We couldn't send your response. Please try again or contact the organizer.";

    status.classList.add("error");

  } finally {
    if (status.classList.contains("error")) {
      button.disabled = false;

      button.innerHTML =
        'Send my RSVP <span aria-hidden="true">→</span>';
    }
  }
}


function updateMusicControl(audio, button, icon) {
  if (!audio || !button || !icon) return;

  const isPlaying = !audio.paused;

  icon.textContent = isPlaying ? "Ⅱ" : "▶";

  button.setAttribute(
    "aria-label",
    isPlaying ? "Pause background music" : "Play background music"
  );

  button.title = isPlaying ? "Pause music" : "Play music";
}


function startBackgroundMusic(audio, button, icon) {
  if (!audio || !button || !icon) return;

  button.hidden = false;
  audio.loop = true;

  const playRequest = audio.play();

  if (playRequest && typeof playRequest.then === "function") {
    playRequest
      .then(() => {
        updateMusicControl(audio, button, icon);
      })
      .catch(() => {
        updateMusicControl(audio, button, icon);
      });

  } else {
    updateMusicControl(audio, button, icon);
  }
}


function toggleBackgroundMusic(audio, button, icon) {
  if (!audio || !button || !icon) return;

  if (audio.paused) {
    const playRequest = audio.play();

    if (playRequest && typeof playRequest.then === "function") {
      playRequest
        .then(() => {
          updateMusicControl(audio, button, icon);
        })
        .catch(() => {
          updateMusicControl(audio, button, icon);
        });
    }

  } else {
    audio.pause();
    updateMusicControl(audio, button, icon);
  }
}


function stopBackgroundMusic() {
  const audio = document.getElementById("background-music");
  const button = document.getElementById("music-control");
  const icon = document.getElementById("music-icon");

  if (audio) {
    audio.pause();
    audio.currentTime = 0;
  }

  updateMusicControl(audio, button, icon);
}


function initializeGalleryLightbox() {
  const galleryItems = document.querySelectorAll(".gallery-item");

  const lightbox = document.getElementById("gallery-lightbox");
  const lightboxImage = document.getElementById("gallery-lightbox-image");
  const closeButton = document.getElementById("gallery-lightbox-close");

  if (!lightbox || !lightboxImage || !closeButton) return;

  let lastFocusedItem = null;

  function openLightbox(item) {
    const image = item.querySelector("img");

    if (!image || image.hidden || !image.getAttribute("src")) return;

    lastFocusedItem = item;

    lightboxImage.src = image.currentSrc || image.src;
    lightboxImage.alt = image.alt || "Enlarged gallery photograph";

    lightbox.hidden = false;

    document.body.style.overflow = "hidden";

    closeButton.focus();
  }

  function closeLightbox() {
    lightbox.hidden = true;

    lightboxImage.removeAttribute("src");

    document.body.style.overflow = "";

    if (lastFocusedItem) {
      lastFocusedItem.focus();
    }
  }

  galleryItems.forEach((item) => {
    item.setAttribute("role", "button");
    item.setAttribute("tabindex", "0");

    item.setAttribute(
      "aria-label",
      `Open photo: ${item.querySelector("img")?.alt || "Gallery image"}`
    );

    item.addEventListener("click", () => {
      openLightbox(item);
    });

    item.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openLightbox(item);
      }
    });

    item.addEventListener(
      "touchstart",
      () => item.classList.add("is-pressed"),
      { passive: true }
    );

    ["touchend", "touchcancel"].forEach((eventName) => {
      item.addEventListener(
        eventName,
        () => {
          window.setTimeout(() => {
            item.classList.remove("is-pressed");
          }, 220);
        },
        { passive: true }
      );
    });
  });

  closeButton.addEventListener("click", closeLightbox);

  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) {
      closeLightbox();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !lightbox.hidden) {
      closeLightbox();
    }
  });
}

function initializeRSVPBubble() {
  const bubble = document.getElementById("rsvp-pop-bubble");
  const confirmation = document.getElementById("rsvp-celebration");
  const particles = document.getElementById("rsvp-pop-particles");

  if (!bubble || !confirmation) return;

  if (particles) {
    particles.replaceChildren();
    particles.hidden = true;
    particles.style.display = "none";
  }

  bubble.addEventListener("click", popRSVPBubble);
}


function showRSVPConfirmation(payload) {
  const confirmation = document.getElementById("rsvp-celebration");
  const title = document.getElementById("rsvp-celebration-title");
  const guestName = document.getElementById("rsvp-guest-name");
  const message = document.getElementById("rsvp-celebration-message");
  const particles = document.getElementById("rsvp-pop-particles");

  if (!confirmation || !title || !guestName || !message) return;

  const isAttending = payload.attendance === "Attending";

  title.textContent = isAttending
    ? "You're on the guest list!"
    : "Thank you for letting us know!";

  guestName.textContent = payload.name;

  message.textContent = isAttending
    ? "We're so excited to celebrate with you! Your RSVP has been received."
    : "We're sorry you can't join us. Thank you for sending your response.";

  if (particles) {
    particles.replaceChildren();
    particles.hidden = true;
    particles.style.display = "none";
  }

  confirmation.hidden = false;

  document.body.style.overflow = "hidden";

  document.getElementById("rsvp-pop-bubble")?.focus();
}


function createRSVPParticles(container) {
  if (!container) return;

  container.replaceChildren();

  container.hidden = false;
  container.style.display = "";

  const bubbleCount = 70;

  for (let i = 0; i < bubbleCount; i += 1) {
    const particle = document.createElement("span");

    const angle = (Math.PI * 2 * i) / bubbleCount;
    const distance = 100 + Math.random() * 220;

    particle.style.setProperty(
      "--particle-x",
      `${Math.cos(angle) * distance}px`
    );

    particle.style.setProperty(
      "--particle-y",
      `${Math.sin(angle) * distance}px`
    );

    particle.style.setProperty(
      "--particle-size",
      `${5 + Math.random() * 18}px`
    );

    container.appendChild(particle);
  }
}

function popRSVPBubble() {
  const bubble = document.getElementById("rsvp-pop-bubble");
  const confirmation = document.getElementById("rsvp-celebration");
  const particles = document.getElementById("rsvp-pop-particles");

  if (
    !bubble ||
    !confirmation ||
    bubble.classList.contains("is-popping")
  ) {
    return;
  }

  playBubblePopSound();

  createRSVPParticles(particles);

  bubble.classList.add("is-popping");

  window.setTimeout(() => {
    confirmation.hidden = true;
    bubble.classList.remove("is-popping");

    if (particles) {
      particles.replaceChildren();
      particles.hidden = true;
      particles.style.display = "none";
    }

    resetInvitationToEnvelope();

  }, 1000);
}


function resetInvitationToEnvelope() {
  const opening = document.getElementById("opening-screen");
  const envelopeButton = document.getElementById("open-envelope");
  const main = document.getElementById("main-invitation");
  const preview = document.getElementById("invitation-preview");
  const confirmation = document.getElementById("rsvp-celebration");
  const musicControl = document.getElementById("music-control");
  const particles = document.getElementById("rsvp-pop-particles");

  stopBackgroundMusic();

  if (musicControl) {
    musicControl.hidden = true;
  }

  if (particles) {
    particles.replaceChildren();
    particles.hidden = true;
    particles.style.display = "none";
  }

  if (main) {
    main.classList.remove("is-open");
    main.hidden = true;
  }

  if (preview) {
    preview.classList.remove("is-revealed");
  }

  if (opening) {
    opening.hidden = false;
    opening.classList.remove("is-opening", "is-leaving");
  }

  if (envelopeButton) {
    envelopeButton.disabled = false;
  }

  if (confirmation) {
    confirmation.hidden = true;
  }

  document.body.style.overflow = "";

  window.scrollTo({
    top: 0,
    behavior: "auto"
  });

  envelopeButton?.focus();

  const form = document.getElementById("rsvp-form");
  const status = document.getElementById("form-status");
  const submitButton = document.getElementById("rsvp-submit");

  if (form) {
    form.reset();
  }

  if (status) {
    status.textContent = "";
    status.classList.remove("error");
  }

  if (submitButton) {
    submitButton.disabled = false;

    submitButton.innerHTML =
      'Send my RSVP <span aria-hidden="true">→</span>';
  }
}
