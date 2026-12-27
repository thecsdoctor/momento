(() => {
  "use strict";
  const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const motionDuration = (duration) => motionPreference.matches ? 0 : duration;
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const STORAGE_KEY = "momento-motion-checklist-v1";
  let saved = { tested: [], principles: [] };
  try { saved = { ...saved, ...JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") }; } catch { /* Storage is optional. */ }
  const testedStudies = new Set(saved.tested.map(Number));
  const testedPrinciples = new Set(saved.principles.map(Number));
  function persistChecks() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ tested: [...testedStudies], principles: [...testedPrinciples] })); } catch { /* Keep progress in memory. */ }
  }
  function updateProgress() {
    const count = testedStudies.size;
    const padded = String(count).padStart(2, "0");
    $("#headerProgress").textContent = `${padded} / 20`;
    $("#completionCount").textContent = padded;
    $("#completionFill").style.transform = `scaleX(${count / 20})`;
    const messages = ["Start with one clear thing for the eye to follow.", "The first moves are landing. Keep testing the details.", "Halfway there. Compare the weight, not just the speed.", "The system is taking shape. Stay for the final frame.", "Every moment moved. Revisit any study to refine the feel."];
    $("#completionMessage").textContent = messages[Math.min(4, Math.floor(count / 5))];
  }
  function markTested(number) {
    if (testedStudies.has(number)) return;
    testedStudies.add(number);
    const checkbox = $(`[data-study="${number}"]`);
    if (checkbox) checkbox.checked = true;
    persistChecks(); updateProgress();
    $("#globalStatus").textContent = `Study ${String(number).padStart(2, "0")} marked tested.`;
  }
  function initChecklist() {
    $$('[data-study]').forEach((checkbox) => {
      const number = Number(checkbox.dataset.study);
      checkbox.checked = testedStudies.has(number);
      checkbox.addEventListener("change", () => { if (checkbox.checked) testedStudies.add(number); else testedStudies.delete(number); persistChecks(); updateProgress(); });
    });
    $$('[data-principle]').forEach((checkbox) => {
      const number = Number(checkbox.dataset.principle);
      checkbox.checked = testedPrinciples.has(number);
      checkbox.addEventListener("change", () => { if (checkbox.checked) testedPrinciples.add(number); else testedPrinciples.delete(number); persistChecks(); });
    });
    $("#resetChecks").addEventListener("click", () => {
      testedStudies.clear(); testedPrinciples.clear();
      $$('[data-study], [data-principle]').forEach((checkbox) => { checkbox.checked = false; });
      persistChecks(); updateProgress();
      $("#globalStatus").textContent = "All principle and study checks were reset.";
    });
    updateProgress();
  }
  function animateElement(element, keyframes, options) {
    if (motionPreference.matches || !element.animate) return null;
    return element.animate(keyframes, { easing: "cubic-bezier(.22,1,.36,1)", ...options });
  }
  function initHero() {
    const hero = $(".hero"), image = $("#heroImage"), title = $(".hero-title"), shadow = $(".hero-shadow");
    if (!finePointer.matches || motionPreference.matches) return;
    let targetX = 0, targetY = 0, targetDepth = 0, x = 0, y = 0, depth = 0, vx = 0, vy = 0, vd = 0, frame = 0, previous = 0;
    function tick(time) {
      const delta = previous ? Math.min(2, (time - previous) / 16.667) : 1; previous = time;
      vx = (vx + (targetX - x) * .075 * delta) * Math.pow(.77, delta);
      vy = (vy + (targetY - y) * .075 * delta) * Math.pow(.77, delta);
      vd = (vd + (targetDepth - depth) * .085 * delta) * Math.pow(.76, delta);
      x += vx * delta; y += vy * delta; depth += vd * delta;
      image.style.transform = `translate3d(${x * 12}px, ${y * 8 - depth * 32}px, 0) rotateX(${-y * 4}deg) rotateY(${x * 7}deg) scale(${1 + depth * .018})`;
      title.style.transform = `translate3d(0, ${depth * 54}px, 0)`;
      shadow.style.transform = `translate3d(${x * 5}px, ${depth * 10}px, 0) scale(${1 - depth * .12}, ${1 - depth * .2})`;
      shadow.style.opacity = String(.75 - depth * .3);
      const unsettled = Math.abs(targetX - x) + Math.abs(targetY - y) + Math.abs(targetDepth - depth) > .0005 || Math.abs(vx) + Math.abs(vy) + Math.abs(vd) > .0005;
      if (unsettled) frame = requestAnimationFrame(tick); else { frame = 0; previous = 0; }
    }
    function wake() { if (!frame) frame = requestAnimationFrame(tick); }
    hero.addEventListener("pointermove", (event) => {
      const bounds = hero.getBoundingClientRect();
      targetX = clamp(((event.clientX - bounds.left) / bounds.width - .5) * 2, -1, 1);
      targetY = clamp(((event.clientY - bounds.top) / bounds.height - .5) * 2, -1, 1);
      vx = clamp(vx + event.movementX * .00055, -.1, .1); vy = clamp(vy + event.movementY * .00055, -.1, .1); wake();
    });
    hero.addEventListener("pointerleave", () => { targetX = 0; targetY = 0; wake(); });
    window.addEventListener("scroll", () => { targetDepth = clamp(window.scrollY / Math.max(1, hero.offsetHeight), 0, 1); wake(); }, { passive: true });
    motionPreference.addEventListener("change", (event) => {
      if (!event.matches) return;
      cancelAnimationFrame(frame); image.style.transform = title.style.transform = shadow.style.transform = "none"; shadow.style.opacity = "";
    });
  }
  function initToggle() {
    const button = $("#squashToggle"), knob = $(".toggle-knob", button);
    button.addEventListener("click", () => {
      const next = button.getAttribute("aria-checked") !== "true", from = next ? 0 : 40, to = next ? 40 : 0;
      button.setAttribute("aria-checked", String(next)); $("#toggleState").textContent = next ? "Reminders active" : "Reminders paused";
      animateElement(knob, [
        { transform: `translateX(${from}px) scale(1, 1)`, offset: 0 },
        { transform: `translateX(${from + (to - from) * .62}px) scale(1.34, .84)`, offset: .46 },
        { transform: `translateX(${to + (next ? 4 : -4)}px) scale(.93, 1.07)`, offset: .78 },
        { transform: `translateX(${to}px) scale(1, 1)`, offset: 1 }
      ], { duration: 460 }); markTested(1);
    });
  }
  function initHold() {
    const button = $("#holdButton"), fill = $(".hold-fill", button), label = $(".hold-label", button), status = $("#holdStatus");
    const HOLD_TIME = 1200, DRAIN_TIME = 360;
    let progress = 0, holding = false, complete = false, frame = 0, previous = 0;
    function render() { fill.style.transform = `scaleX(${progress})`; }
    function loop(time) {
      const delta = previous ? time - previous : 16.667; previous = time;
      progress = clamp(progress + (holding ? delta / HOLD_TIME : -delta / DRAIN_TIME), 0, 1); render();
      if (progress >= 1 && holding) {
        holding = false; complete = true; frame = 0; button.classList.add("is-complete"); label.textContent = "Moment archived"; status.textContent = "Confirmed — hold again to replay"; markTested(2); return;
      }
      if ((holding || progress > 0) && !complete) frame = requestAnimationFrame(loop);
      else { frame = 0; previous = 0; if (!complete && !holding) status.textContent = "Pointer, Space or Enter"; }
    }
    function start(event) {
      if (event?.repeat) return;
      if (complete) { complete = false; progress = 0; button.classList.remove("is-complete"); label.textContent = "Hold to archive"; render(); }
      holding = true; status.textContent = "Keep holding…"; if (!frame) frame = requestAnimationFrame(loop);
    }
    function release() { if (!holding) return; holding = false; if (!complete && progress > 0) { status.textContent = "Released early — draining"; markTested(2); } }
    button.addEventListener("pointerdown", (event) => { event.preventDefault(); button.setPointerCapture(event.pointerId); start(event); });
    button.addEventListener("pointerup", release); button.addEventListener("pointercancel", release);
    button.addEventListener("keydown", (event) => { if (event.key !== " " && event.key !== "Enter") return; event.preventDefault(); start(event); });
    button.addEventListener("keyup", (event) => { if (event.key === " " || event.key === "Enter") release(); });
    button.addEventListener("blur", release);
  }
  function initMagnetic() {
    const field = $("#magneticField"), button = $("#magneticButton"), label = $("span", button);
    let tx = 0, ty = 0, x = 0, y = 0, vx = 0, vy = 0, frame = 0, previous = 0;
    function tick(time) {
      const delta = previous ? Math.min(2, (time - previous) / 16.667) : 1; previous = time;
      vx = (vx + (tx - x) * .11 * delta) * Math.pow(.74, delta); vy = (vy + (ty - y) * .11 * delta) * Math.pow(.74, delta); x += vx * delta; y += vy * delta;
      if (!motionPreference.matches && finePointer.matches) { button.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${x * .035}deg)`; label.style.transform = `translate3d(${x * .28}px, ${y * .28}px, 0)`; }
      if (Math.abs(tx - x) + Math.abs(ty - y) + Math.abs(vx) + Math.abs(vy) > .01) frame = requestAnimationFrame(tick); else { frame = 0; previous = 0; }
    }
    function wake() { if (!frame) frame = requestAnimationFrame(tick); }
    field.addEventListener("pointermove", (event) => {
      if (!finePointer.matches || motionPreference.matches) return;
      const rect = button.getBoundingClientRect(), dx = event.clientX - (rect.left + rect.width / 2), dy = event.clientY - (rect.top + rect.height / 2), distance = Math.hypot(dx, dy);
      tx = distance < 240 ? clamp(dx * .24, -28, 28) : 0; ty = distance < 240 ? clamp(dy * .24, -24, 24) : 0;
      if (distance < 160) markTested(3); wake();
    });
    field.addEventListener("pointerleave", () => { tx = 0; ty = 0; wake(); });
    button.addEventListener("click", () => { $("#magneticStatus").textContent = "Moment kept"; markTested(3); window.setTimeout(() => { $("#magneticStatus").textContent = "Move closer"; }, 1400); });
  }
  function initGlide() {
    const nav = $("#glideNav"), buttons = $$('button[role="tab"]', nav), indicator = $(".glide-indicator", nav);
    const captions = ["Your people, one private circle.", "A voice they can keep.", "A gift chosen to fit the person."];
    let left = 0, right = 100, vl = 0, vr = 0, targetLeft = 0, targetRight = 100, frame = 0, previous = 0;
    function metrics(button) { return { left: button.offsetLeft - 5, right: button.offsetLeft - 5 + button.offsetWidth }; }
    function render() { indicator.style.transform = `translateX(${left}px) scaleX(${Math.max(0, right - left) / 100})`; }
    function tick(time) {
      const delta = previous ? Math.min(2, (time - previous) / 16.667) : 1; previous = time;
      const movingRight = targetLeft > left, leftStiffness = movingRight ? .075 : .15, rightStiffness = movingRight ? .15 : .075;
      vl = (vl + (targetLeft - left) * leftStiffness * delta) * Math.pow(.72, delta); vr = (vr + (targetRight - right) * rightStiffness * delta) * Math.pow(.72, delta); left += vl * delta; right += vr * delta; render();
      if (Math.abs(targetLeft - left) + Math.abs(targetRight - right) + Math.abs(vl) + Math.abs(vr) > .02) frame = requestAnimationFrame(tick); else { left = targetLeft; right = targetRight; render(); frame = 0; previous = 0; }
    }
    function select(button) {
      buttons.forEach((item) => item.setAttribute("aria-selected", String(item === button)));
      const next = metrics(button); targetLeft = next.left; targetRight = next.right; $("#glideCaption").textContent = captions[Number(button.dataset.index)];
      if (motionPreference.matches) { left = targetLeft; right = targetRight; render(); } else if (!frame) frame = requestAnimationFrame(tick); markTested(4);
    }
    buttons.forEach((button, index) => {
      button.addEventListener("click", () => select(button));
      button.addEventListener("keydown", (event) => { if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return; event.preventDefault(); const next = buttons[(index + (event.key === "ArrowRight" ? 1 : -1) + buttons.length) % buttons.length]; next.focus(); select(next); });
    });
    requestAnimationFrame(() => { const first = metrics(buttons[0]); left = targetLeft = first.left; right = targetRight = first.right; render(); });
    window.addEventListener("resize", () => { const current = metrics(buttons.find((button) => button.getAttribute("aria-selected") === "true")); left = targetLeft = current.left; right = targetRight = current.right; render(); });
  }
  function initSkeleton() {
    const button = $("#reloadMemory"), skeleton = $("#memorySkeleton"), content = $("#memoryContent");
    button.addEventListener("click", () => {
      button.disabled = true; $("#memoryHandoff").setAttribute("aria-busy", "true"); skeleton.hidden = false; content.style.opacity = "0";
      window.setTimeout(() => {
        const skeletonOut = animateElement(skeleton, [{ opacity: 1 }, { opacity: 0 }], { duration: 180 }); content.hidden = false;
        animateElement(content, [{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "translateY(0)" }], { duration: 260 });
        window.setTimeout(() => { skeleton.hidden = true; skeleton.style.opacity = ""; content.style.opacity = ""; content.style.transform = ""; $("#memoryHandoff").setAttribute("aria-busy", "false"); button.disabled = false; markTested(5); }, skeletonOut ? 200 : 0);
      }, motionPreference.matches ? 250 : 850);
    });
  }
  function initProgress() {
    const button = $("#morphProgress"), fill = $(".morph-fill", button), label = $(".morph-label", button), status = $("#progressStatus"); let running = false;
    button.addEventListener("click", () => {
      if (running) return; running = true; button.disabled = true; button.classList.remove("is-done"); button.classList.add("is-running"); label.textContent = "Sending…"; fill.style.transform = "scaleX(0)";
      const start = performance.now(), duration = motionPreference.matches ? 350 : 1500;
      function step(time) {
        const value = clamp((time - start) / duration, 0, 1), eased = 1 - Math.pow(1 - value, 3); fill.style.transform = `scaleX(${eased})`; status.textContent = value < 1 ? `Sending ${Math.round(eased * 100)}%` : "Card sent";
        if (value < 1) requestAnimationFrame(step); else { button.classList.remove("is-running"); button.classList.add("is-done"); label.textContent = "Card sent — replay"; button.disabled = false; running = false; markTested(6); }
      } requestAnimationFrame(step);
    });
  }
  function initOriginMenu() {
    const stage = $("#originStage"), trigger = $("#originTrigger"), menu = $("#originMenu"), items = $$('button[role="menuitem"]', menu); let open = false;
    function closeMenu(restoreFocus = true) { if (!open) return; open = false; menu.classList.remove("is-open"); trigger.setAttribute("aria-expanded", "false"); window.setTimeout(() => { if (!open) menu.hidden = true; }, motionDuration(180)); if (restoreFocus) trigger.focus(); }
    function openMenu(clientX, clientY) {
      if (open) { closeMenu(false); return; } open = true; menu.hidden = false;
      const stageRect = stage.getBoundingClientRect(), menuWidth = 190, menuHeight = 152, localX = clamp(clientX - stageRect.left, 12, stageRect.width - menuWidth - 12), localY = clamp(clientY - stageRect.top, 12, stageRect.height - menuHeight - 12);
      menu.style.left = `${localX}px`; menu.style.top = `${localY}px`; menu.style.transformOrigin = `${clamp(clientX - stageRect.left - localX, 0, menuWidth)}px ${clamp(clientY - stageRect.top - localY, 0, menuHeight)}px`;
      trigger.setAttribute("aria-expanded", "true"); requestAnimationFrame(() => menu.classList.add("is-open")); items[0].focus(); markTested(7);
    }
    trigger.addEventListener("click", (event) => { const rect = trigger.getBoundingClientRect(); openMenu(event.clientX || rect.left, event.clientY || rect.top + rect.height / 2); });
    stage.addEventListener("contextmenu", (event) => { event.preventDefault(); if (!open) openMenu(event.clientX, event.clientY); });
    items.forEach((item, index) => {
      item.addEventListener("click", () => { $("#originStatus").textContent = item.dataset.action; closeMenu(); });
      item.addEventListener("keydown", (event) => { if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return; event.preventDefault(); items[(index + (event.key === "ArrowDown" ? 1 : -1) + items.length) % items.length].focus(); });
    });
    document.addEventListener("pointerdown", (event) => { if (open && !menu.contains(event.target) && !trigger.contains(event.target)) closeMenu(false); });
    document.addEventListener("keydown", (event) => { if (event.key === "Escape") closeMenu(); });
  }
  function initSearch() {
    const shell = $("#searchShell"), trigger = $("#searchTrigger"), input = $("#searchInput"); let open = false;
    function setOpen(next) {
      open = next; trigger.setAttribute("aria-expanded", String(next));
      if (next) { input.hidden = false; requestAnimationFrame(() => shell.classList.add("is-open")); input.focus(); markTested(8); }
      else { shell.classList.remove("is-open"); trigger.focus(); window.setTimeout(() => { if (!open) input.hidden = true; }, motionDuration(270)); }
    }
    trigger.addEventListener("click", () => setOpen(!open));
    input.addEventListener("input", () => { const query = input.value.trim().toLowerCase(); let matches = 0; $$('#searchResults li').forEach((item) => { const visible = item.dataset.search.includes(query); item.hidden = !visible; if (visible) matches += 1; }); $("#searchResults").setAttribute("aria-label", `${matches} matching memories`); });
    input.addEventListener("keydown", (event) => { if (event.key === "Escape") setOpen(false); });
  }
  function initVelocity() {
    const stage = $("#velocityStage"), bubble = $("#velocityBubble"), readout = $("#velocityReadout");
    let x = 0, y = 0, targetX = 0, targetY = 0, rotation = 0, targetRotation = 0, dragging = false, lastX = 0, lastY = 0, lastTime = 0, frame = 0;
    function bounds() { return { x: Math.max(20, stage.clientWidth / 2 - 72), y: Math.max(20, stage.clientHeight / 2 - 72) }; }
    function render() { bubble.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${rotation}deg)`; readout.textContent = `${Math.round(rotation)}°`; }
    function tick() { x += (targetX - x) * (dragging ? .32 : .12); y += (targetY - y) * (dragging ? .32 : .12); rotation += (targetRotation - rotation) * .18; if (!dragging) targetRotation *= .82; render(); if (dragging || Math.abs(targetX - x) + Math.abs(targetY - y) + Math.abs(rotation) + Math.abs(targetRotation) > .05) frame = requestAnimationFrame(tick); else { frame = 0; rotation = 0; targetRotation = 0; render(); } }
    function wake() { if (!frame) frame = requestAnimationFrame(tick); }
    bubble.addEventListener("pointerdown", (event) => { event.preventDefault(); dragging = true; lastX = event.clientX; lastY = event.clientY; lastTime = event.timeStamp; bubble.setPointerCapture(event.pointerId); wake(); });
    bubble.addEventListener("pointermove", (event) => { if (!dragging) return; const limit = bounds(), elapsed = Math.max(8, event.timeStamp - lastTime), dx = event.clientX - lastX, dy = event.clientY - lastY; targetX = clamp(targetX + dx, -limit.x, limit.x); targetY = clamp(targetY + dy, -limit.y, limit.y); targetRotation = clamp((dx / elapsed) * 32, -30, 30); lastX = event.clientX; lastY = event.clientY; lastTime = event.timeStamp; markTested(9); wake(); });
    function release() { dragging = false; targetRotation = 0; wake(); }
    bubble.addEventListener("pointerup", release); bubble.addEventListener("pointercancel", release);
    bubble.addEventListener("keydown", (event) => { const directions = { ArrowLeft: [-18, 0, -14], ArrowRight: [18, 0, 14], ArrowUp: [0, -18, -5], ArrowDown: [0, 18, 5] }; if (!directions[event.key]) return; event.preventDefault(); const [dx, dy, angle] = directions[event.key], limit = bounds(); targetX = clamp(targetX + dx, -limit.x, limit.x); targetY = clamp(targetY + dy, -limit.y, limit.y); targetRotation = angle; markTested(9); wake(); });
  }
  function initHeart() {
    const button = $("#liquidHeart"), water = $("#heartWater");
    button.addEventListener("click", () => {
      const liked = button.getAttribute("aria-pressed") !== "true"; button.setAttribute("aria-pressed", String(liked)); button.classList.toggle("is-liked", liked); $("#heartStatus").textContent = liked ? "A favourite, held close" : "Keep this one close";
      const animation = animateElement(water, liked ? [{ transform: "translateY(112px)", offset: 0 }, { transform: "translateY(-6px)", offset: .58 }, { transform: "translateY(4px)", offset: .8 }, { transform: "translateY(0)", offset: 1 }] : [{ transform: "translateY(0)" }, { transform: "translateY(112px)" }], { duration: liked ? 1050 : 380 });
      if (animation) animation.finished.then(() => { water.style.transform = liked ? "translateY(0)" : "translateY(112px)"; }).catch(() => {}); else water.style.transform = liked ? "translateY(0)" : "translateY(112px)"; if (liked) markTested(10);
    });
  }
  function initSharedMorph() {
    const trigger = $("#sharedTrigger"), dialog = $("#sharedDialog"), cardImage = $("#sharedCardImage"), detailImage = $("#sharedDetailImage"), close = $("#sharedClose"); let busy = false, operation = 0;
    function flight(fromImage, toImage, reverse = false) {
      if (motionPreference.matches) return Promise.resolve();
      const first = fromImage.getBoundingClientRect(), last = toImage.getBoundingClientRect(); if (!first.width || !last.width) return Promise.resolve();
      const clone = fromImage.cloneNode(false); clone.removeAttribute("id"); clone.className = "shared-flight";
      Object.assign(clone.style, { left: `${first.left}px`, top: `${first.top}px`, width: `${first.width}px`, height: `${first.height}px`, transformOrigin: "top left" }); document.body.appendChild(clone); fromImage.style.opacity = "0"; toImage.style.opacity = "0";
      const dx = last.left - first.left, dy = last.top - first.top;
      const animation = clone.animate([{ transform: "translate(0, 0) scale(1, 1)", borderRadius: "0" }, { transform: `translate(${dx}px, ${dy}px) scale(${last.width / first.width}, ${last.height / first.height})`, borderRadius: "0" }], { duration: reverse ? 340 : 480, easing: "cubic-bezier(.2,.8,.2,1)", fill: "forwards" });
      return animation.finished.catch(() => {}).then(() => { clone.remove(); fromImage.style.opacity = ""; toImage.style.opacity = ""; });
    }
    async function openDialog() {
      if (busy || dialog.open) return; const token = ++operation; busy = true; dialog.showModal();
      if (motionPreference.matches) { busy = false; markTested(11); return; }
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))); if (token !== operation) return;
      await flight(cardImage, detailImage); if (token !== operation) return; busy = false; markTested(11);
    }
    async function closeDialog() {
      if (!dialog.open) return; const token = ++operation; busy = true;
      const detailRect = detailImage.getBoundingClientRect(), cardRect = cardImage.getBoundingClientRect();
      if (motionPreference.matches || !detailRect.width || !cardRect.width) dialog.close();
      else {
        const clone = detailImage.cloneNode(false); clone.removeAttribute("id"); clone.className = "shared-flight";
        Object.assign(clone.style, { left: `${detailRect.left}px`, top: `${detailRect.top}px`, width: `${detailRect.width}px`, height: `${detailRect.height}px`, transformOrigin: "top left" }); document.body.appendChild(clone); cardImage.style.opacity = "0"; dialog.close();
        const animation = clone.animate([{ transform: "translate(0, 0) scale(1, 1)" }, { transform: `translate(${cardRect.left - detailRect.left}px, ${cardRect.top - detailRect.top}px) scale(${cardRect.width / detailRect.width}, ${cardRect.height / detailRect.height})` }], { duration: 340, easing: "cubic-bezier(.22,1,.36,1)", fill: "forwards" });
        await animation.finished.catch(() => {}); clone.remove(); cardImage.style.opacity = "";
      }
      if (token === operation) busy = false; trigger.focus();
    }
    trigger.addEventListener("click", openDialog); close.addEventListener("click", closeDialog);
    dialog.addEventListener("cancel", (event) => { event.preventDefault(); closeDialog(); });
    dialog.addEventListener("click", (event) => { if (event.target === dialog) closeDialog(); });
  }
  function initRubberBand() {
    const viewport = $("#rubberViewport"), content = $("#rubberContent"); let offset = 0, velocity = 0, frame = 0, snapTimer = 0, pointerStart = null;
    function render() { content.style.transform = `translate3d(0, ${offset}px, 0)`; }
    function snap() { cancelAnimationFrame(frame); function tick() { velocity = (velocity + (0 - offset) * .14) * .68; offset += velocity; render(); if (Math.abs(offset) > .05 || Math.abs(velocity) > .05) frame = requestAnimationFrame(tick); else { offset = 0; velocity = 0; render(); frame = 0; } } if (motionPreference.matches) { offset = 0; velocity = 0; render(); } else frame = requestAnimationFrame(tick); }
    function stretch(amount) { offset = clamp(offset + amount, -64, 64); velocity = 0; render(); markTested(12); clearTimeout(snapTimer); snapTimer = window.setTimeout(snap, 90); }
    viewport.addEventListener("wheel", (event) => { const atTop = viewport.scrollTop <= 0, atBottom = viewport.scrollTop >= viewport.scrollHeight - viewport.clientHeight - 1; if ((atTop && event.deltaY < 0) || (atBottom && event.deltaY > 0)) { event.preventDefault(); stretch(-event.deltaY * .26); } }, { passive: false });
    viewport.addEventListener("pointerdown", (event) => { pointerStart = { y: event.clientY, last: event.clientY }; viewport.setPointerCapture(event.pointerId); });
    viewport.addEventListener("pointermove", (event) => { if (!pointerStart) return; const delta = event.clientY - pointerStart.last, atTop = viewport.scrollTop <= 0, atBottom = viewport.scrollTop >= viewport.scrollHeight - viewport.clientHeight - 1; if ((atTop && delta > 0) || (atBottom && delta < 0)) stretch(delta * .3); pointerStart.last = event.clientY; });
    const release = () => { if (pointerStart) { pointerStart = null; snap(); } }; viewport.addEventListener("pointerup", release); viewport.addEventListener("pointercancel", release);
  }
  function initCascade() {
    const rows = $$('#cascadeList li');
    $("#replayCascade").addEventListener("click", () => { rows.forEach((row, index) => { const animation = animateElement(row, [{ opacity: 0, transform: "translateX(-22px)" }, { opacity: 1, transform: "translateX(0)" }], { duration: 280, delay: index * 50, fill: "both" }); if (animation) animation.finished.then(() => animation.cancel()).catch(() => {}); }); markTested(13); });
  }
  function initScrubber() {
    const input = $("#detentScrubber"), track = $("#scrubberTrack"), chapters = ["Date", "Voice", "Gift", "Ship", "Keep"]; let currentChapter = 0, audioContext = null;
    function tick() {
      if (motionPreference.matches) return;
      animateElement(track, [{ transform: "scaleY(1)" }, { transform: "scaleY(1.18)", offset: .4 }, { transform: "scaleY(.94)", offset: .72 }, { transform: "scaleY(1)" }], { duration: 300 });
      try { audioContext ||= new (window.AudioContext || window.webkitAudioContext)(); const oscillator = audioContext.createOscillator(), gain = audioContext.createGain(); oscillator.frequency.value = 520 + currentChapter * 55; gain.gain.setValueAtTime(.035, audioContext.currentTime); gain.gain.exponentialRampToValueAtTime(.0001, audioContext.currentTime + .055); oscillator.connect(gain).connect(audioContext.destination); oscillator.start(); oscillator.stop(audioContext.currentTime + .055); } catch { /* Visual detents remain. */ }
    }
    function update(snap = false) {
      const nearest = clamp(Math.round(Number(input.value) / 25), 0, 4), distance = Math.abs(Number(input.value) - nearest * 25); if (snap || distance <= 3) input.value = String(nearest * 25);
      const settled = Number(input.value) === nearest * 25; $("#chapterName").textContent = settled ? chapters[nearest] : "Between chapters"; input.setAttribute("aria-valuetext", settled ? chapters[nearest] : `Between chapters, ${input.value} percent`); $("#scrubberStatus").textContent = settled ? `Detent ${nearest + 1} of 5` : "Keep dragging toward a chapter";
      if (settled && nearest !== currentChapter) { currentChapter = nearest; tick(); markTested(14); }
    }
    input.addEventListener("input", () => update(false)); input.addEventListener("change", () => update(true));
  }
  function initDirectionalTabs() {
    const tabs = $$('.directional-tabs [role="tab"]'), panel = $("#directionalPanel");
    const content = [{ step: "01 / Record", title: "Say it in fifteen seconds.", text: "Keep the original voice wish attached to the printed card." }, { step: "02 / Transcribe", title: "Give the voice a written form.", text: "The spoken wish becomes a personal message for the page." }, { step: "03 / Print", title: "Make the moment physical.", text: "Paper, ink and audio come together in one keepsake." }]; let active = 0, sequence = 0;
    function render(index) { $("#directionalStep").textContent = content[index].step; $("#directionalTitle").textContent = content[index].title; $("#directionalText").textContent = content[index].text; panel.setAttribute("aria-labelledby", tabs[index].id); }
    async function select(index) {
      if (index === active) return; const direction = index > active ? 1 : -1; active = index; const token = ++sequence; tabs.forEach((tab, tabIndex) => tab.setAttribute("aria-selected", String(tabIndex === index)));
      const exit = animateElement(panel, [{ opacity: 1, transform: "translateX(0)" }, { opacity: 0, transform: `translateX(${-direction * 20}px)` }], { duration: 120, easing: "ease-in" }); if (exit) await exit.finished.catch(() => {}); if (token !== sequence) return; render(index);
      animateElement(panel, [{ opacity: 0, transform: `translateX(${direction * 28}px)` }, { opacity: 1, transform: "translateX(0)" }], { duration: 280 }); markTested(15);
    }
    tabs.forEach((tab, index) => { tab.addEventListener("click", () => select(index)); tab.addEventListener("keydown", (event) => { if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return; event.preventDefault(); const next = (index + (event.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length; tabs[next].focus(); select(next); }); });
  }
  function initToasts() {
    const stage = $("#toastStage"), stackElement = $("#toastStack"), stack = []; let nextId = 1;
    function layout(animateLast = false) {
      stack.forEach((toast, index) => {
        const depth = stack.length - 1 - index, y = -depth * 58, scale = 1 - depth * .055, opacity = 1 - depth * .16; toast.dataset.baseY = String(y); toast.dataset.baseScale = String(scale); toast.style.zIndex = String(index + 1); toast.style.opacity = String(opacity);
        const transform = `translate3d(0, ${y}px, 0) scale(${scale})`;
        if (animateLast && index === stack.length - 1 && !motionPreference.matches) { toast.style.transform = transform; toast.animate([{ opacity: 0, transform: "translate3d(0, 30px, 0) scale(.96)" }, { opacity, transform }], { duration: 300, easing: "cubic-bezier(.22,1,.36,1)" }); } else toast.style.transform = transform;
      });
    }
    function removeToast(toast, velocity = 0, direction = 1) {
      const index = stack.indexOf(toast); if (index === -1) return;
      const finish = () => { const current = stack.indexOf(toast); if (current !== -1) stack.splice(current, 1); toast.remove(); layout(); };
      const animation = animateElement(toast, [{ opacity: Number(toast.style.opacity) || 1, transform: toast.style.transform }, { opacity: 0, transform: `translate3d(${direction * (stage.clientWidth + Math.abs(velocity) * 180)}px, ${toast.dataset.baseY || 0}px, 0) rotate(${direction * 8}deg)` }], { duration: 240, easing: "cubic-bezier(.55,0,1,.45)" }); if (animation) animation.finished.then(finish).catch(finish); else finish();
    }
    function attachSwipe(toast) {
      let startX = 0, dx = 0, lastX = 0, lastTime = 0, velocity = 0, dragging = false;
      toast.addEventListener("pointerdown", (event) => { if (event.target.closest("button")) return; dragging = true; startX = lastX = event.clientX; lastTime = event.timeStamp; dx = 0; velocity = 0; toast.setPointerCapture(event.pointerId); });
      toast.addEventListener("pointermove", (event) => { if (!dragging) return; dx = event.clientX - startX; const elapsed = Math.max(8, event.timeStamp - lastTime); velocity = (event.clientX - lastX) / elapsed; lastX = event.clientX; lastTime = event.timeStamp; toast.style.opacity = "1"; toast.style.transform = `translate3d(${dx}px, ${toast.dataset.baseY || 0}px, 0) rotate(${dx * .018}deg) scale(${toast.dataset.baseScale || 1})`; if (Math.abs(dx) > 12) markTested(16); });
      function release() { if (!dragging) return; dragging = false; if (Math.abs(dx) > 85 || Math.abs(velocity) > .55) removeToast(toast, velocity, Math.sign(dx || velocity) || 1); else { const target = `translate3d(0, ${toast.dataset.baseY || 0}px, 0) scale(${toast.dataset.baseScale || 1})`; const animation = animateElement(toast, [{ transform: toast.style.transform }, { transform: target }], { duration: 320, easing: "cubic-bezier(.2,1.4,.35,1)" }); if (animation) animation.finished.then(() => { toast.style.transform = target; }).catch(() => {}); else toast.style.transform = target; } }
      toast.addEventListener("pointerup", release); toast.addEventListener("pointercancel", release);
    }
    $("#addToast").addEventListener("click", () => {
      const id = nextId++, toast = document.createElement("div"); toast.className = "toast"; toast.innerHTML = `<p>Moment ${String(id).padStart(2, "0")} saved<small>Swipe to dismiss</small></p><button type="button" aria-label="Dismiss moment ${id}">Close</button>`; stack.push(toast); stackElement.appendChild(toast); if (stack.length > 4) removeToast(stack[0], 0, -1); attachSwipe(toast); $("button", toast).addEventListener("click", () => removeToast(toast, 0, 1)); layout(true); markTested(16);
    });
  }
  function initAccordion() {
    const buttons = $$('#motionAccordion h4 button');
    function close(button) { const answer = document.getElementById(button.getAttribute("aria-controls")), text = $("p", answer), height = answer.getBoundingClientRect().height; button.setAttribute("aria-expanded", "false"); const animation = animateElement(answer, [{ height: `${height}px`, opacity: 1 }, { height: "0px", opacity: 0 }], { duration: 190, easing: "ease-in" }); animateElement(text, [{ opacity: 1 }, { opacity: 0 }], { duration: 100 }); if (animation) animation.finished.then(() => { answer.hidden = true; }).catch(() => { answer.hidden = true; }); else answer.hidden = true; }
    function open(button) { const answer = document.getElementById(button.getAttribute("aria-controls")), text = $("p", answer); answer.hidden = false; const height = answer.scrollHeight; button.setAttribute("aria-expanded", "true"); const animation = animateElement(answer, [{ height: "0px", opacity: 0 }, { height: `${height}px`, opacity: 1 }], { duration: 300 }); animateElement(text, [{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "translateY(0)" }], { duration: 240, delay: 110 }); if (animation) animation.finished.then(() => { answer.style.height = "auto"; }).catch(() => {}); else answer.style.height = "auto"; }
    buttons.forEach((button) => { const answer = document.getElementById(button.getAttribute("aria-controls")); answer.hidden = button.getAttribute("aria-expanded") !== "true"; button.addEventListener("click", () => { const expanded = button.getAttribute("aria-expanded") === "true"; if (expanded) close(button); else { buttons.filter((other) => other !== button && other.getAttribute("aria-expanded") === "true").forEach(close); open(button); } markTested(17); }); });
  }
  function initCopy() {
    const button = $("#copyButton"), label = $("#copyLabel"), status = $("#copyStatus"), value = `${window.location.href.split("#")[0]}#study-18`; $("#copyValue").textContent = value; let resetTimer = 0;
    async function copyText(text) { if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(text); const textarea = document.createElement("textarea"); textarea.value = text; textarea.style.position = "fixed"; textarea.style.opacity = "0"; document.body.appendChild(textarea); textarea.select(); const copied = document.execCommand("copy"); textarea.remove(); if (!copied) throw new Error("Copy unavailable"); }
    button.addEventListener("click", async () => { clearTimeout(resetTimer); try { await copyText(value); button.classList.add("is-copied"); label.textContent = "Copied"; status.textContent = "Link copied to the clipboard"; markTested(18); } catch { status.textContent = "Copy unavailable — select the address above"; } resetTimer = window.setTimeout(() => { button.classList.remove("is-copied"); label.textContent = "Copy link"; status.textContent = "The real address of this study"; }, 1600); });
  }
  function initParallax() {
    const scroller = $("#parallaxDemo"), image = $("#parallaxImage"), title = $("#parallaxTitle"); let frame = 0;
    function render() { frame = 0; const max = Math.max(1, scroller.scrollHeight - scroller.clientHeight), progress = clamp(scroller.scrollTop / max, 0, 1); if (!motionPreference.matches) { image.style.transform = `translate3d(0, ${progress * 42}px, 0) scale(${1 - progress * .14})`; image.style.filter = `blur(${progress * 4}px)`; image.style.opacity = String(1 - progress * .35); title.style.transform = `translate3d(0, ${-progress * 52}px, 0)`; title.style.opacity = String(1 - progress * .8); } else { image.style.transform = title.style.transform = "none"; image.style.filter = "none"; image.style.opacity = title.style.opacity = "1"; } if (progress > .08) markTested(19); }
    scroller.addEventListener("scroll", () => { if (!frame) frame = requestAnimationFrame(render); }, { passive: true }); render();
  }
  function initUndo() {
    const reminder = $("#undoReminder"), deleteButton = $("#deleteReminder"), snackbar = $("#undoSnackbar"), undoButton = $("#undoButton"), ring = $("#undoRing"), seconds = $("#undoSeconds"), DURATION = 6000, CIRCUMFERENCE = 113.097; let deleted = false, frame = 0, startTime = 0;
    function restore() { cancelAnimationFrame(frame); deleted = false; snackbar.hidden = true; reminder.classList.remove("is-deleted"); deleteButton.disabled = false; deleteButton.textContent = "Delete reminder"; deleteButton.focus(); }
    function expire() { snackbar.hidden = true; deleteButton.disabled = false; deleteButton.textContent = "Reset demo"; deleteButton.focus(); }
    function countdown(time) { const elapsed = time - startTime, remaining = clamp(DURATION - elapsed, 0, DURATION); seconds.textContent = `${(remaining / 1000).toFixed(1)}s`; ring.style.strokeDashoffset = String(CIRCUMFERENCE * (1 - remaining / DURATION)); if (remaining > 0) frame = requestAnimationFrame(countdown); else expire(); }
    deleteButton.addEventListener("click", () => { if (deleted) { restore(); return; } deleted = true; reminder.classList.add("is-deleted"); deleteButton.disabled = true; snackbar.hidden = false; startTime = performance.now(); ring.style.strokeDashoffset = "0"; seconds.textContent = "6.0s"; frame = requestAnimationFrame(countdown); undoButton.focus(); markTested(20); });
    undoButton.addEventListener("click", restore);
  }
  initChecklist(); initHero(); initToggle(); initHold(); initMagnetic(); initGlide(); initSkeleton(); initProgress(); initOriginMenu(); initSearch(); initVelocity(); initHeart(); initSharedMorph(); initRubberBand(); initCascade(); initScrubber(); initDirectionalTabs(); initToasts(); initAccordion(); initCopy(); initParallax(); initUndo();
})();
