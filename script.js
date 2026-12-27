(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  const config = window.MOMENTO_CONFIG || {};
  const text = (value) => typeof value === "string" ? value.trim() : "";

  $("#currentYear").textContent = String(new Date().getFullYear());

  ["legalName", "legalAddress", "vatTreatment", "cancellationTerms", "fulfilmentTotal"].forEach((key) => {
    const element = document.getElementById(key);
    if (element && text(config[key])) element.textContent = text(config[key]);
  });

  const contactEmail = text(config.contactEmail);
  if (contactEmail) {
    const link = document.createElement("a");
    link.id = "contactEmail";
    link.href = `mailto:${contactEmail}`;
    link.textContent = contactEmail;
    $("#contactEmail").replaceWith(link);
  }

  $$('[data-legal-link]').forEach((link) => {
    const key = link.dataset.legalLink;
    const url = text(config[key]);
    if (!url) return;
    link.href = url;
    link.textContent = link.textContent.split(" — ")[0];
    link.removeAttribute("aria-disabled");
  });

  ["sender", "recipient", "vault"].forEach((key) => {
    const url = text(config.productImages?.[key]);
    if (!url) return;
    const image = $(`[data-product-image="${key}"]`);
    const frame = $(`[data-ui-frame="${key}"]`);
    image.addEventListener("error", () => {
      image.hidden = true;
      $(".ui-placeholder", frame).hidden = false;
    });
    image.addEventListener("load", () => {
      image.hidden = false;
      $(".ui-placeholder", frame).hidden = true;
    });
    image.src = url;
  });

  if (Array.isArray(config.catalogue) && config.catalogue.length) {
    const rows = config.catalogue.filter((item) => item && typeof item === "object").map((item) => {
      const row = document.createElement("tr");
      const labels = { design: "Design", brand: "Brand", cardAndGift: "Card + gift", shipping: "Shipping", delivery: "Delivery", countries: "Countries" };
      ["design", "brand", "cardAndGift", "shipping", "delivery", "countries"].forEach((key) => {
        const cell = document.createElement("td");
        cell.dataset.label = labels[key];
        cell.textContent = text(item[key]) || "Not supplied";
        row.append(cell);
      });
      return row;
    });
    if (rows.length) $("#catalogueBody").replaceChildren(...rows);
  }

  $$('[data-close-dialog]').forEach((button) => {
    button.addEventListener("click", () => button.closest("dialog")?.close());
  });
  $$("dialog").forEach((dialog) => {
    dialog.addEventListener("click", (event) => {
      if (event.target !== dialog) return;
      const bounds = dialog.getBoundingClientRect();
      const outside = event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom;
      if (outside) dialog.close();
    });
  });

  const waitlistDialog = $("#waitlistDialog");
  const waitlistForm = $("#waitlistForm");
  const waitlistSubmit = $("#waitlistSubmit");
  const waitlistStatus = $("#waitlistStatus");
  const waitlistEndpoint = text(config.waitlistEndpoint);
  const planNames = ["Free", "Momento Plus", "Momento Family", "Momento Teams"];

  if (waitlistEndpoint) {
    $("#waitlistConfig").hidden = true;
    waitlistSubmit.disabled = false;
  }

  function openWaitlist(plan) {
    $("#waitlistFormView").hidden = false;
    $("#waitlistSuccess").hidden = true;
    waitlistStatus.textContent = "";
    waitlistStatus.classList.remove("is-error");
    $("#waitlistPlan").value = planNames.includes(plan) ? plan : "Free";
    if (!waitlistDialog.open) waitlistDialog.showModal();
  }

  $$('[data-open-waitlist]').forEach((button) => {
    button.addEventListener("click", () => openWaitlist(button.dataset.plan));
  });

  waitlistForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    waitlistStatus.textContent = "";
    waitlistStatus.classList.remove("is-error");
    if (!waitlistEndpoint) {
      waitlistStatus.textContent = "A waitlist endpoint is required before this form can submit.";
      waitlistStatus.classList.add("is-error");
      return;
    }

    const data = new FormData(waitlistForm);
    const payload = {
      name: text(data.get("name")),
      email: text(data.get("email")),
      plan: text(data.get("plan")),
      circleName: text(data.get("circleName")),
      consent: data.get("consent") === "on"
    };
    waitlistSubmit.disabled = true;
    waitlistSubmit.textContent = "Joining…";

    try {
      const response = await fetch(waitlistEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!response.ok) throw new Error(`Request failed: ${response.status}`);
      $("#waitlistSuccessCopy").textContent = `${payload.plan} is selected. The confirmation will be sent to ${payload.email}.`;
      $("#waitlistFormView").hidden = true;
      $("#waitlistSuccess").hidden = false;
      $("#waitlistSuccess .form-submit").focus();
      waitlistForm.reset();
    } catch {
      waitlistStatus.textContent = "Your request could not be sent. Check your connection and try again.";
      waitlistStatus.classList.add("is-error");
    } finally {
      waitlistSubmit.disabled = !waitlistEndpoint;
      waitlistSubmit.textContent = "Join the waitlist";
    }
  });

  const employees = $("#employees");
  const employeeCount = $("#employeeCount");
  function updateCalculator() {
    const count = Number(employees.value);
    $("#employeeOutput").textContent = String(count);
    $("#allowanceTotal").textContent = `€${(count * 60).toLocaleString("de-DE")}`;
    $("#allowanceEquation").textContent = `${count} employees × €60 gross`;
  }
  employees.addEventListener("input", updateCalculator);
  updateCalculator();

  const teamsDialog = $("#teamsDialog");
  const teamsForm = $("#teamsForm");
  const teamsSubmit = $("#teamsSubmit");
  const teamsStatus = $("#teamsStatus");
  const teamsEndpoint = text(config.teamsEnquiryEndpoint);
  const teamsEmail = text(config.teamsEmail);
  const teamsConfigured = Boolean(teamsEndpoint || teamsEmail);

  if (teamsConfigured) {
    $("#teamsConfig").hidden = true;
    teamsSubmit.disabled = false;
    teamsSubmit.textContent = teamsEndpoint ? "Send Teams enquiry" : "Open email draft";
  }

  $("#teamsCta").addEventListener("click", () => {
    employeeCount.value = employees.value;
    teamsStatus.textContent = "";
    teamsStatus.classList.remove("is-error");
    teamsDialog.showModal();
  });

  teamsForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    teamsStatus.textContent = "";
    teamsStatus.classList.remove("is-error");
    if (!teamsConfigured) {
      teamsStatus.textContent = "A Teams email address or endpoint is required before this form can submit.";
      teamsStatus.classList.add("is-error");
      return;
    }

    const data = new FormData(teamsForm);
    const payload = {
      name: text(data.get("name")),
      email: text(data.get("email")),
      company: text(data.get("company")),
      employeeCount: Number(data.get("employeeCount")),
      message: text(data.get("message")),
      consent: data.get("consent") === "on"
    };

    if (!teamsEndpoint && teamsEmail) {
      const subject = `Momento Teams enquiry — ${payload.company}`;
      const body = [
        `Name: ${payload.name}`,
        `Work email: ${payload.email}`,
        `Company: ${payload.company}`,
        `Employees: ${payload.employeeCount}`,
        "",
        payload.message || "No additional message."
      ].join("\n");
      teamsStatus.textContent = "Your email application should open with a pre-filled draft. Send that draft to complete your enquiry.";
      window.location.href = `mailto:${teamsEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      return;
    }

    teamsSubmit.disabled = true;
    teamsSubmit.textContent = "Sending…";
    try {
      const response = await fetch(teamsEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!response.ok) throw new Error(`Request failed: ${response.status}`);
      teamsStatus.textContent = "Your Teams enquiry has been sent.";
      teamsForm.reset();
      employeeCount.value = employees.value;
    } catch {
      teamsStatus.textContent = "Your enquiry could not be sent. Check your connection and try again.";
      teamsStatus.classList.add("is-error");
    } finally {
      teamsSubmit.disabled = false;
      teamsSubmit.textContent = "Send Teams enquiry";
    }
  });

  const menuTrigger = $("#menuTrigger");
  const mobileMenu = $("#mobileMenu");
  menuTrigger.addEventListener("click", (event) => {
    mobileMenu.showModal();
    const bounds = mobileMenu.getBoundingClientRect();
    const originX = event.clientX ? event.clientX - bounds.left : bounds.width / 2;
    const originY = event.clientY ? event.clientY - bounds.top : 0;
    mobileMenu.style.setProperty("--menu-x", `${originX}px`);
    mobileMenu.style.setProperty("--menu-y", `${originY}px`);
  });
  $$("a", mobileMenu).forEach((link) => link.addEventListener("click", () => mobileMenu.close()));

  const voiceSampleUrl = text(config.voiceSampleUrl);
  if (voiceSampleUrl) {
    const audio = new Audio();
    audio.preload = "metadata";
    audio.src = voiceSampleUrl;
    const playButton = $("#voicePlay");
    const progress = $("#voiceProgress");
    const track = $("#voiceTrack");
    playButton.disabled = false;
    playButton.textContent = "Play sample";
    playButton.setAttribute("aria-label", "Play 15-second voice wish sample");
    $("#voiceNote").textContent = "A 15-second voice wish, paired with the printed audio card above.";

    const updateVoiceProgress = () => {
      const seconds = clamp(audio.currentTime || 0, 0, 15);
      progress.style.transform = `scaleX(${seconds / 15})`;
      track.setAttribute("aria-valuenow", seconds.toFixed(1));
      $("#voiceTime").textContent = `0:${String(Math.floor(seconds)).padStart(2, "0")} / 0:15`;
    };
    playButton.addEventListener("click", async () => {
      if (audio.paused) {
        try {
          await audio.play();
          playButton.textContent = "Pause sample";
          playButton.setAttribute("aria-label", "Pause voice wish sample");
        } catch {
          $("#voiceNote").textContent = "The audio could not be played. Try again.";
        }
      } else {
        audio.pause();
        playButton.textContent = "Play sample";
        playButton.setAttribute("aria-label", "Play 15-second voice wish sample");
      }
    });
    audio.addEventListener("timeupdate", updateVoiceProgress);
    audio.addEventListener("ended", () => {
      playButton.textContent = "Replay sample";
      playButton.setAttribute("aria-label", "Replay voice wish sample");
    });
    audio.addEventListener("error", () => {
      playButton.disabled = true;
      playButton.textContent = "Audio unavailable";
      $("#voiceNote").textContent = "The configured voice sample could not be loaded.";
    });
  }

  $$(".faq-item").forEach((item) => {
    const button = $("button", item);
    const answer = $(".faq-answer", item);
    button.addEventListener("click", () => {
      const opening = button.getAttribute("aria-expanded") !== "true";
      button.setAttribute("aria-expanded", String(opening));
      if (motionPreference.matches || !answer.animate) {
        answer.hidden = !opening;
        return;
      }
      if (opening) {
        answer.hidden = false;
        const height = answer.scrollHeight;
        const reveal = answer.animate(
          [{ height: "0px", opacity: 0 }, { height: `${height}px`, opacity: 1 }],
          { duration: 320, easing: "cubic-bezier(.22,1,.36,1)" }
        );
        const copy = $("p", answer);
        copy.animate(
          [{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }],
          { duration: 240, delay: 110, fill: "backwards", easing: "ease-out" }
        );
        reveal.onfinish = () => { answer.style.height = "auto"; };
      } else {
        const height = answer.scrollHeight;
        const reveal = answer.animate(
          [{ height: `${height}px`, opacity: 1 }, { height: "0px", opacity: 0 }],
          { duration: 220, easing: "ease-in" }
        );
        reveal.onfinish = () => { answer.hidden = true; };
      }
    });
  });

  const dockCta = $("#dockCta");
  const visiblePrimaryActions = new Set();
  const primaryObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) visiblePrimaryActions.add(entry.target);
      else visiblePrimaryActions.delete(entry.target);
    });
    dockCta.classList.toggle("is-hidden", visiblePrimaryActions.size > 0);
    dockCta.setAttribute("aria-hidden", String(visiblePrimaryActions.size > 0));
    dockCta.tabIndex = visiblePrimaryActions.size > 0 ? -1 : 0;
  }, { threshold: .35 });
  $$(".primary-action").forEach((button) => primaryObserver.observe(button));

  const dockLinks = $$("#controlDock nav a");
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      dockLinks.forEach((link) => {
        if (link.getAttribute("href") === `#${entry.target.id}`) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    });
  }, { rootMargin: "-25% 0px -60% 0px", threshold: 0 });
  ["product", "circles", "teams", "pricing"].forEach((id) => sectionObserver.observe(document.getElementById(id)));

  function springValue(state, target, stiffness, damping, delta) {
    const acceleration = (target - state.value) * stiffness - state.velocity * damping;
    state.velocity += acceleration * delta;
    state.value += state.velocity * delta;
    return state.value;
  }

  const hero = $(".hero");
  const heroProduct = $("#heroProduct");
  const heroShadow = $(".hero-shadow");
  const heroMotion = {
    x: { value: 0, velocity: 0 },
    y: { value: 26, velocity: 0 },
    rotation: { value: -3, velocity: 0 },
    targetX: 0,
    targetY: 0,
    targetRotation: 0,
    frame: 0,
    previous: 0
  };

  function animateHero(timestamp) {
    const delta = Math.min((timestamp - (heroMotion.previous || timestamp)) / 1000, .032);
    heroMotion.previous = timestamp;
    const x = springValue(heroMotion.x, heroMotion.targetX, 105, 15, delta);
    const y = springValue(heroMotion.y, heroMotion.targetY, 105, 15, delta);
    const rotation = springValue(heroMotion.rotation, heroMotion.targetRotation, 90, 14, delta);
    heroProduct.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${rotation}deg)`;
    heroShadow.style.transform = `translate3d(${x * .45}px, ${y * .18}px, 0) rotate(-5deg) scale(${1 + Math.abs(y) * .001})`;
    const unsettled = Math.abs(x - heroMotion.targetX) > .02 || Math.abs(y - heroMotion.targetY) > .02 || Math.abs(rotation - heroMotion.targetRotation) > .01 || Math.abs(heroMotion.x.velocity) > .02 || Math.abs(heroMotion.y.velocity) > .02;
    if (unsettled && !motionPreference.matches) heroMotion.frame = requestAnimationFrame(animateHero);
    else heroMotion.frame = 0;
  }

  function startHeroMotion() {
    if (!heroMotion.frame && !motionPreference.matches) {
      heroMotion.previous = 0;
      heroMotion.frame = requestAnimationFrame(animateHero);
    }
  }

  if (finePointer.matches) {
    hero.addEventListener("pointermove", (event) => {
      if (motionPreference.matches) return;
      const bounds = hero.getBoundingClientRect();
      const normalX = (event.clientX - bounds.left) / bounds.width - .5;
      const normalY = (event.clientY - bounds.top) / Math.min(bounds.height, window.innerHeight) - .5;
      heroMotion.targetX = clamp(normalX * 28, -14, 14);
      heroMotion.targetY = clamp(normalY * 20, -10, 10);
      heroMotion.targetRotation = clamp(normalX * 3, -1.5, 1.5);
      startHeroMotion();
    });
    hero.addEventListener("pointerleave", () => {
      heroMotion.targetX = 0;
      heroMotion.targetY = 0;
      heroMotion.targetRotation = 0;
      startHeroMotion();
    });
  }
  startHeroMotion();

  $$(".magnetic").forEach((button) => {
    const x = { value: 0, velocity: 0 };
    const y = { value: 0, velocity: 0 };
    let targetX = 0;
    let targetY = 0;
    let frame = 0;
    let previous = 0;

    const tick = (timestamp) => {
      const delta = Math.min((timestamp - (previous || timestamp)) / 1000, .032);
      previous = timestamp;
      springValue(x, targetX, 180, 18, delta);
      springValue(y, targetY, 180, 18, delta);
      button.style.transform = `translate3d(${x.value}px, ${y.value}px, 0)`;
      if (Math.abs(x.value - targetX) > .02 || Math.abs(y.value - targetY) > .02 || Math.abs(x.velocity) > .02 || Math.abs(y.velocity) > .02) frame = requestAnimationFrame(tick);
      else frame = 0;
    };
    const start = () => {
      if (!frame && !motionPreference.matches) {
        previous = 0;
        frame = requestAnimationFrame(tick);
      }
    };
    if (finePointer.matches) {
      button.addEventListener("pointermove", (event) => {
        const bounds = button.getBoundingClientRect();
        targetX = clamp((event.clientX - bounds.left - bounds.width / 2) * .16, -10, 10);
        targetY = clamp((event.clientY - bounds.top - bounds.height / 2) * .2, -8, 8);
        start();
      });
      button.addEventListener("pointerleave", () => {
        targetX = 0;
        targetY = 0;
        start();
      });
    }
  });

  motionPreference.addEventListener("change", () => {
    if (!motionPreference.matches) return;
    cancelAnimationFrame(heroMotion.frame);
    heroMotion.frame = 0;
    heroProduct.style.transform = "none";
    heroShadow.style.transform = "none";
    $$(".magnetic").forEach((button) => { button.style.transform = "none"; });
  });
})();
