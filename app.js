// =========================================================
// PyBe: The Birthday Pizza Party (Full Animated Edition)
// =========================================================

const FRIENDS = [
  { id: 0, name: "Riya", pizza: "Cheese", emoji: "🧀", coming: true },
  { id: 1, name: "Kabir", pizza: "Corn", emoji: "🌽", coming: true },
  {
    id: 2,
    name: "Aman",
    pizza: "Cheese",
    emoji: "🤒",
    coming: false,
    note: "Sick!",
  },
  { id: 3, name: "Sneha", pizza: "Cheese", emoji: "🧀", coming: true },
  { id: 4, name: "Dev", pizza: "Paneer", emoji: "🌶️", coming: true },
];

const COMING_FRIENDS = FRIENDS.filter((f) => f.coming);

const state = {
  stage: 0, // 0 = Main Landing Box, 1..8 = Lesson Stages
  userName: "Sienna",
  pickedFriendIds: [],
  friendFeedback: "Tap the 4 friends who ARE coming to add their slices.",
  shakeId: null,
  shrunkListAnim: false,
  swappedSetAnim: false,
  snappedDictAnim: false,
  droppedSliceIndices: [],
  bowlFeedback: "Tap all 4 slices to drop them into the Flavor Bowl.",
  activeFlagName: null,
  sliceAssignments: {},
  flagFeedback: "Step 1: Tap a Name Flag above. Step 2: Tap a matching pizza!",
  activeStoryId: null,
  matchedPairs: [],
  matchFeedback:
    "Match each party moment on the left to its Python tool on the right!",
  solvedQuiz: {},
};

const STAGES = [
  { label: "Welcome" },
  { label: "The Party Replies" },
  { label: "Shrink the Loop" },
  { label: "How Many Flavors?" },
  { label: "Swap the Brackets" },
  { label: "Pizza Name Flags" },
  { label: "Snap Pairs Together" },
  { label: "Party Recap" },
];

const storyCardEl = document.querySelector(".story-card");
const progressFillEl = document.getElementById("progress-fill");
const topStageLabelEl = document.getElementById("top-stage-label");
const backBtn = document.getElementById("back-btn");
const indicatorEl = document.getElementById("stage-indicator");

function resetProgressState() {
  state.pickedFriendIds = [];
  state.friendFeedback =
    "Tap the 4 friends who ARE coming to add their slices.";
  state.shrunkListAnim = false;
  state.swappedSetAnim = false;
  state.snappedDictAnim = false;
  state.droppedSliceIndices = [];
  state.bowlFeedback = "Tap all 4 slices to drop them into the Flavor Bowl.";
  state.activeFlagName = null;
  state.sliceAssignments = {};
  state.flagFeedback =
    "Step 1: Tap a Name Flag above. Step 2: Tap a matching pizza!";
  state.activeStoryId = null;
  state.matchedPairs = [];
  state.matchFeedback =
    "Match each party moment on the left to its Python tool on the right!";
  state.solvedQuiz = {};
}

function isStageUnlocked() {
  const s = state.stage;
  if (s <= 1) return true;
  if (s === 2)
    return state.pickedFriendIds.length === 4 && !!state.solvedQuiz[2];
  if (s === 3) return state.shrunkListAnim && !!state.solvedQuiz[3];
  if (s === 4)
    return state.droppedSliceIndices.length === 4 && !!state.solvedQuiz[4];
  if (s === 5) return state.swappedSetAnim && !!state.solvedQuiz[5];
  if (s === 6)
    return (
      Object.keys(state.sliceAssignments).length === 4 && !!state.solvedQuiz[6]
    );
  if (s === 7) return state.snappedDictAnim && !!state.solvedQuiz[7];
  if (s === 8) return state.matchedPairs.length === 3;
  return false;
}

function getFooterActionsWrap() {
  let wrap = document.getElementById("footer-actions");
  if (wrap) return wrap;

  wrap = document.createElement("div");
  wrap.id = "footer-actions";
  wrap.className = "footer-actions";
  const oldNext = document.getElementById("next-btn");
  if (oldNext) {
    oldNext.replaceWith(wrap);
  } else {
    document.querySelector(".bottombar-inner").appendChild(wrap);
  }
  return wrap;
}

function renderProgress() {
  const isLanding = state.stage === 0;
  document.body.classList.toggle("is-landing", isLanding);
  if (isLanding) return;

  const percent = (state.stage / STAGES.length) * 100;
  progressFillEl.style.width = `${percent}%`;
  topStageLabelEl.textContent = `Stage ${state.stage} of ${STAGES.length}`;

  backBtn.disabled = state.stage === 1;
  indicatorEl.textContent = `Stage ${state.stage} of ${STAGES.length} · ${STAGES[state.stage - 1].label}`;

  const actionsWrap = getFooterActionsWrap();
  const disabled = !isStageUnlocked() ? "disabled" : "";

  if (state.stage === STAGES.length) {
    actionsWrap.innerHTML = `
      <button class="exit-btn" type="button" ${disabled} onclick="exitToHome()">Exit</button>
      <button class="next-btn" type="button" ${disabled} onclick="replayParty()">Replay Party ↻</button>
    `;
  } else {
    const label = state.stage === 1 ? "Let's Go →" : "Next →";
    actionsWrap.innerHTML = `
      <button class="next-btn" type="button" ${disabled} onclick="goNext()">${label}</button>
    `;
  }
}

function renderQuiz(stageIdx, prompt, options) {
  const solved = !!state.solvedQuiz[stageIdx];
  return `
    <div class="quiz-box">
      <div class="quiz-prompt">${prompt}</div>
      ${options
        .map((opt, i) => {
          const cls =
            solved && opt.correct ? "choice-btn correct" : "choice-btn";
          return `<button class="${cls}" type="button" onclick="answerQuiz(${stageIdx}, ${i}, ${opt.correct})">${opt.text}</button>`;
        })
        .join("")}
      <div id="quiz-status-${stageIdx}" class="status-note ${solved ? "good" : ""}">
        ${solved ? "✓ Spot on! Click Next to continue." : ""}
      </div>
    </div>
  `;
}

// ---------- Global Handlers ----------
window.enterParty = function () {
  state.stage = 1;
  render();
};
window.exitToHome = function () {
  resetProgressState();
  state.stage = 0;
  render();
};
window.replayParty = function () {
  resetProgressState();
  state.stage = 1;
  render();
};
window.goNext = function () {
  if (state.stage < STAGES.length) {
    state.stage++;
    render();
  }
};

window.updateName = function (val) {
  state.userName = val.trim() || "Sienna";
  const badge = document.getElementById("live-host-name");
  if (badge) badge.textContent = `HOST: ${state.userName.toUpperCase()}`;
};

window.answerQuiz = function (stageIdx, optIdx, isCorrect) {
  if (isCorrect) {
    state.solvedQuiz[stageIdx] = true;
    render();
  } else {
    const note = document.getElementById(`quiz-status-${stageIdx}`);
    note.className = "status-note warn";
    note.textContent = "Not quite — think about what the story needs!";
    const tEl = document.getElementById("text-panel");
    const buttons = tEl.querySelectorAll(".choice-btn");
    if (buttons[optIdx]) buttons[optIdx].classList.add("wrong");
  }
};

window.pickFriend = function (id) {
  const friend = FRIENDS.find((f) => f.id === id);
  if (!friend.coming) {
    state.shakeId = id;
    state.friendFeedback = "Oops! Aman is sick and can't make it today.";
    render();
    setTimeout(() => {
      state.shakeId = null;
    }, 350);
    return;
  }
  if (!state.pickedFriendIds.includes(id)) {
    state.pickedFriendIds.push(id);
    state.friendFeedback =
      state.pickedFriendIds.length === 4
        ? "All 4 friends added! Notice 'Cheese' appears twice!"
        : `Added ${friend.name}'s ${friend.pizza} slice (${state.pickedFriendIds.length} of 4).`;
    render();
  }
};

window.triggerShrink = function () {
  state.shrunkListAnim = true;
  render();
};
window.triggerSwap = function () {
  state.swappedSetAnim = true;
  render();
};
window.triggerSnap = function () {
  state.snappedDictAnim = true;
  render();
};

window.dropSlice = function (idx) {
  if (state.droppedSliceIndices.includes(idx)) return;
  const slice = COMING_FRIENDS[idx];
  const existing = state.droppedSliceIndices.map(
    (i) => COMING_FRIENDS[i].pizza,
  );
  const isRepeat = existing.includes(slice.pizza);
  state.droppedSliceIndices.push(idx);
  state.bowlFeedback = isRepeat
    ? `Repeat '${slice.pizza}' merged! Only unique flavors stay.`
    : `Added '${slice.pizza}' flavor! (${new Set([...existing, slice.pizza]).size} unique so far)`;
  render();
};

window.selectFlag = function (name) {
  if (Object.values(state.sliceAssignments).includes(name)) return;
  state.activeFlagName = name;
  const wanted = FRIENDS.find((f) => f.name === name).pizza;
  state.flagFeedback = `Flag '${name}' picked! Now tap a ${wanted} slice.`;
  render();
};

window.assignSlice = function (sliceIdx) {
  if (!state.activeFlagName) {
    state.flagFeedback = "First tap one of the Name Flags at the top!";
    render();
    return;
  }
  if (state.sliceAssignments[sliceIdx]) return;
  const targetSlice = COMING_FRIENDS[sliceIdx];
  const chosenFriend = FRIENDS.find((f) => f.name === state.activeFlagName);

  if (targetSlice.pizza !== chosenFriend.pizza) {
    state.flagFeedback = `${chosenFriend.name} asked for ${chosenFriend.pizza}, not ${targetSlice.pizza}!`;
    render();
    return;
  }
  state.sliceAssignments[sliceIdx] = chosenFriend.name;
  state.activeFlagName = null;
  const count = Object.keys(state.sliceAssignments).length;
  state.flagFeedback =
    count === 4
      ? "Every slice now has its Name Flag! Zero confusion!"
      : `Flagged ${count} of 4 slices! Pick the next Name Flag.`;
  render();
};

window.pickStoryCard = function (typeId) {
  if (state.matchedPairs.includes(typeId)) return;
  state.activeStoryId = typeId;
  state.matchFeedback = "Now click the matching Python tool on the right!";
  render();
};

window.pickToolCard = function (toolId) {
  if (!state.activeStoryId) {
    state.matchFeedback = "First click a party moment on the left!";
    render();
    return;
  }
  if (state.matchedPairs.includes(toolId)) return;
  if (state.activeStoryId === toolId) {
    state.matchedPairs.push(toolId);
    state.activeStoryId = null;
    state.matchFeedback =
      state.matchedPairs.length === 3
        ? "🎉 Perfect match! Exit and Replay are now unlocked!"
        : `Nice match! (${state.matchedPairs.length} of 3 matched)`;
  } else {
    state.matchFeedback = "Not quite that one—think about repeats or pairs!";
  }
  render();
};

// ---------- Main Render ----------
function render() {
  const n = state.userName;
  renderProgress();

  // STAGE 0: Rich Animated Main Landing Page ("Birthday Party" + "Enter")
  if (state.stage === 0) {
    storyCardEl.innerHTML = `
      <div class="landing-box">
        <svg class="landing-svg" viewBox="0 0 640 230" xmlns="http://www.w3.org/2000/svg">
          <rect x="10" y="6" width="620" height="218" rx="18" fill="#FFF9F2" stroke="#F3DEC9" stroke-width="2"/>
          <!-- Swaying Party Bunting -->
          <g class="anim-sway">
            <path d="M35 20 Q320 58 605 20" fill="none" stroke="#8E3D1E" stroke-width="2.5"/>
            <polygon points="85,28 113,32 99,60" fill="#FF8C42"/>
            <polygon points="165,36 193,39 179,67" fill="#FFD166"/>
            <polygon points="245,42 273,43 259,71" fill="#2F7D4D"/>
            <polygon points="367,43 395,42 381,71" fill="#FF8C42"/>
            <polygon points="447,39 475,36 461,67" fill="#FFD166"/>
            <polygon points="527,32 555,28 541,60" fill="#2F7D4D"/>
          </g>
          <!-- Floating Balloons -->
          <g class="anim-float-1">
            <line x1="78" y1="138" x2="78" y2="198" stroke="#7C685A" stroke-width="2"/>
            <ellipse cx="78" cy="106" rx="24" ry="30" fill="#FF8C42" stroke="#1E1E1E" stroke-width="2"/>
            <ellipse cx="70" cy="96" rx="6" ry="9" fill="#FFD5B8" opacity="0.7"/>
          </g>
          <g class="anim-float-2">
            <line x1="562" y1="138" x2="562" y2="198" stroke="#7C685A" stroke-width="2"/>
            <ellipse cx="562" cy="106" rx="24" ry="30" fill="#FFD166" stroke="#1E1E1E" stroke-width="2"/>
            <ellipse cx="554" cy="96" rx="6" ry="9" fill="#FFF8DC" opacity="0.7"/>
          </g>
          <!-- Left Cheering Mini Character -->
          <g>
            <circle cx="170" cy="128" r="24" fill="#FFD8B8" stroke="#1E1E1E" stroke-width="2"/>
            <circle cx="162" cy="125" r="3" fill="#1E1E1E"/>
            <circle cx="178" cy="125" r="3" fill="#1E1E1E"/>
            <path d="M162 135 Q170 143 178 135" fill="none" stroke="#1E1E1E" stroke-width="2.2" stroke-linecap="round"/>
            <path d="M142 200 Q142 154 170 154 Q198 154 198 200 Z" fill="#2F7D4D" stroke="#1E1E1E" stroke-width="2"/>
            <g class="anim-wave-r">
              <path d="M196 168 Q218 140 222 118" fill="none" stroke="#FFD8B8" stroke-width="10" stroke-linecap="round"/>
              <circle cx="222" cy="116" r="6" fill="#FFD8B8" stroke="#1E1E1E" stroke-width="2"/>
            </g>
          </g>
          <!-- Right Cheering Mini Character -->
          <g>
            <circle cx="470" cy="128" r="24" fill="#F5C6A5" stroke="#1E1E1E" stroke-width="2"/>
            <circle cx="462" cy="125" r="3" fill="#1E1E1E"/>
            <circle cx="478" cy="125" r="3" fill="#1E1E1E"/>
            <path d="M462 135 Q470 143 478 135" fill="none" stroke="#1E1E1E" stroke-width="2.2" stroke-linecap="round"/>
            <path d="M442 200 Q442 154 470 154 Q498 154 498 200 Z" fill="#FF8C42" stroke="#1E1E1E" stroke-width="2"/>
            <g class="anim-wave-l">
              <path d="M444 168 Q422 140 418 118" fill="none" stroke="#F5C6A5" stroke-width="10" stroke-linecap="round"/>
              <circle cx="418" cy="116" r="6" fill="#F5C6A5" stroke="#1E1E1E" stroke-width="2"/>
            </g>
          </g>
          <!-- Center Pizza & Sparkles -->
          <rect x="235" y="182" width="170" height="16" rx="8" fill="#8E3D1E"/>
          <circle cx="320" cy="142" r="46" fill="#F4B942" stroke="#1E1E1E" stroke-width="2.5"/>
          <circle cx="320" cy="142" r="36" fill="#FFE082"/>
          <line x1="320" y1="106" x2="320" y2="178" stroke="#E09F3E" stroke-width="2"/>
          <line x1="284" y1="142" x2="356" y2="142" stroke="#E09F3E" stroke-width="2"/>
          <circle cx="305" cy="126" r="5" fill="#C85A32"/>
          <circle cx="335" cy="128" r="5" fill="#C85A32"/>
          <circle cx="306" cy="158" r="5" fill="#2F7D4D"/>
          <circle cx="336" cy="156" r="5" fill="#C85A32"/>
          <text class="anim-twinkle" x="260" y="96" font-size="18">✨</text>
          <text class="anim-twinkle-delay" x="368" y="96" font-size="18">✨</text>
          <!-- Drifting Confetti -->
          <circle class="confetti-dot" cx="122" cy="78" r="5" fill="#FF8C42"/>
          <circle class="confetti-dot delay" cx="515" cy="78" r="5" fill="#2F7D4D"/>
        </svg>
        <h1 class="landing-title">Birthday Party</h1>
        <p class="landing-sub">
          Plan an awesome pizza party for your friends—with waving guests, buzzing phones, and a cool Python shortcut!
        </p>
        <button class="enter-btn" type="button" onclick="enterParty()">Enter →</button>
      </div>
    `;
    return;
  }

  // Restore 65% / 35% two-column layout
  if (!document.getElementById("visual-panel")) {
    storyCardEl.innerHTML = `
      <div id="visual-panel" class="visual-panel"></div>
      <div id="text-panel" class="text-panel"></div>
    `;
  }
  const vEl = document.getElementById("visual-panel");
  const tEl = document.getElementById("text-panel");

  // STAGE 1: Animated Host Character + Live Nameplate
  if (state.stage === 1) {
    vEl.innerHTML = `
      <div class="host-scene">
        <svg class="host-svg" viewBox="0 0 600 380" xmlns="http://www.w3.org/2000/svg">
          <rect x="12" y="12" width="576" height="356" rx="16" fill="#FFF9F2"/>
          <circle class="confetti-dot" cx="75" cy="70" r="7" fill="#FF8C42"/>
          <circle class="confetti-dot delay" cx="520" cy="65" r="7" fill="#2F7D4D"/>
          <rect class="confetti-dot delay" x="130" y="45" width="12" height="6" rx="3" fill="#E8A54B"/>
          <rect class="confetti-dot" x="460" y="95" width="12" height="6" rx="3" fill="#FF8C42"/>
          <g class="chat-pop-1">
            <rect x="42" y="105" width="135" height="44" rx="22" fill="#FFFFFF" stroke="#F3DEC9" stroke-width="2"/>
            <text x="109" y="132" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="13.5" font-weight="bold" fill="#1E1E1E">On my way! 🚗</text>
          </g>
          <g class="chat-pop-2">
            <rect x="415" y="110" width="145" height="44" rx="22" fill="#FFFFFF" stroke="#F3DEC9" stroke-width="2"/>
            <text x="487" y="137" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="13.5" font-weight="bold" fill="#1E1E1E">So hungry! 😋</text>
          </g>
          <g class="chat-pop-3">
            <rect x="425" y="185" width="138" height="42" rx="21" fill="#FFF3E6" stroke="#FF8C42" stroke-width="2"/>
            <text x="494" y="211" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="13" font-weight="bold" fill="#E06D2B">Save a slice! 🍕</text>
          </g>
          <polygon points="272,102 328,102 300,40" fill="#FF8C42" stroke="#1E1E1E" stroke-width="2.5"/>
          <circle cx="300" cy="36" r="8" fill="#FFD166" stroke="#1E1E1E" stroke-width="2"/>
          <circle cx="300" cy="140" r="40" fill="#FFD8B8" stroke="#1E1E1E" stroke-width="2.5"/>
          <circle cx="286" cy="135" r="4" fill="#1E1E1E"/>
          <circle cx="314" cy="135" r="4" fill="#1E1E1E"/>
          <path d="M285 150 Q300 164 315 150" fill="none" stroke="#1E1E1E" stroke-width="3" stroke-linecap="round"/>
          <g class="anim-wave-r">
            <path d="M338 205 Q378 165 385 135" fill="none" stroke="#FFD8B8" stroke-width="16" stroke-linecap="round"/>
            <path d="M338 205 Q378 165 385 135" fill="none" stroke="#1E1E1E" stroke-width="2.5" stroke-linecap="round"/>
            <circle cx="387" cy="130" r="10" fill="#FFD8B8" stroke="#1E1E1E" stroke-width="2.5"/>
          </g>
          <path d="M260 205 Q232 228 240 255" fill="none" stroke="#FFD8B8" stroke-width="16" stroke-linecap="round"/>
          <path d="M250 265 Q250 185 300 185 Q350 185 350 265 Z" fill="#FF8C42" stroke="#1E1E1E" stroke-width="2.5"/>
          <rect x="130" y="262" width="340" height="82" rx="14" fill="#FFFFFF" stroke="#F3DEC9" stroke-width="2.5"/>
          <rect x="175" y="278" width="250" height="48" rx="10" fill="#1E1E1E"/>
          <text id="live-host-name" x="300" y="308" text-anchor="middle" font-family="Georgia, serif" font-size="18" font-weight="bold" fill="#FF8C42">
            HOST: ${n.toUpperCase()}
          </text>
        </svg>
      </div>
    `;
    tEl.innerHTML = `
      <div>
        <div class="eyebrow">HOST CHECK-IN</div>
        <h2 class="stage-title">Your Party Awaits!</h2>
        <p class="story-copy">
          Your friends are already on their way! Type your name below to put it on your Party Host badge.
        </p>
        <div class="name-input-wrap">
          <label for="learner-name">Host Name</label>
          <input id="learner-name" class="name-input" type="text" value="${n}" oninput="updateName(this.value)" placeholder="Sienna" />
        </div>
      </div>
      <div class="status-note">Watch your badge update on the left, then click "Let's Go →"!</div>
    `;
  }

  // STAGE 2: Big Buzzing Phone SVG + Tap Friends (List)
  else if (state.stage === 2) {
    const pickedPizzas = state.pickedFriendIds.map(
      (id) => FRIENDS.find((f) => f.id === id).pizza,
    );
    vEl.innerHTML = `
      <div class="scene-box">
        <div class="svg-banner-card">
          <svg viewBox="0 0 600 124" xmlns="http://www.w3.org/2000/svg">
            <rect width="600" height="124" fill="#FFFFFF"/>
            <!-- Radiating Signal Waves -->
            <circle class="anim-signal-wave" cx="115" cy="62" r="38" fill="none" stroke="#FF8C42" stroke-width="3"/>
            <circle class="anim-signal-wave" cx="115" cy="62" r="50" fill="none" stroke="#FFD166" stroke-width="2"/>
            <!-- Buzzing Phone -->
            <g class="anim-phone-ring">
              <rect x="88" y="20" width="54" height="84" rx="10" fill="#1E1E1E"/>
              <rect x="94" y="28" width="42" height="62" rx="5" fill="#FFF3E6"/>
              <text x="115" y="64" text-anchor="middle" font-size="22">🍕</text>
              <circle cx="115" cy="96" r="3.5" fill="#FF8C42"/>
            </g>
            <!-- Popping Chat Replies -->
            <g class="chat-pop-1">
              <rect x="180" y="20" width="175" height="36" rx="18" fill="#FFF6EE" stroke="#F3DEC9" stroke-width="2"/>
              <text x="267" y="43" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="13" font-weight="bold" fill="#1E1E1E">Riya: Cheese please! 🧀</text>
            </g>
            <g class="chat-pop-2">
              <rect x="372" y="20" width="195" height="36" rx="18" fill="#EAF6EE" stroke="#B5DFC4" stroke-width="2"/>
              <text x="469" y="43" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="13" font-weight="bold" fill="#24633C">Sneha: Cheese too! 🧀</text>
            </g>
            <g class="chat-pop-3">
              <rect x="215" y="68" width="290" height="36" rx="18" fill="#FDECEB" stroke="#F5C2BE" stroke-width="2"/>
              <text x="360" y="91" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="13" font-weight="bold" fill="#B83A2D">Aman: Sorry, I'm sick 🤒 (Skip me!)</text>
            </g>
          </svg>
        </div>
        <div class="friends-grid">
          ${FRIENDS.map((f) => {
            const picked = state.pickedFriendIds.includes(f.id);
            const cls = [
              "friend-tile",
              picked ? "selected" : "",
              !f.coming ? "sick" : "",
              state.shakeId === f.id ? "shake" : "",
            ].join(" ");
            return `
              <div class="${cls}" onclick="pickFriend(${f.id})">
                <span class="tile-emoji">${f.emoji}</span>
                <div class="tile-name">${f.name}</div>
                <div class="tile-sub">${f.coming ? f.pizza : f.note}</div>
              </div>`;
          }).join("")}
        </div>
        <div class="tray-box">
          <div class="tray-label">🍕 Order Tray (${pickedPizzas.length} of 4 slices)</div>
          <div class="token-row">
            ${pickedPizzas.length ? pickedPizzas.map((p) => `<span class="token">'${p}'</span>`).join("") : `<span class="tile-sub">Tap the 4 coming friends above...</span>`}
          </div>
        </div>
        <div class="status-note ${state.pickedFriendIds.length === 4 ? "good" : ""}">${state.friendFeedback}</div>
      </div>
    `;

    tEl.innerHTML = `
      <div>
        <div class="eyebrow">PART 1 · COUNTING SLICES</div>
        <h2 class="stage-title">The Party Replies</h2>
        <p class="story-copy">
          ${n}, your phone is buzzing non-stop! Four friends are coming, and Aman just texted that he's sick.
        </p>
        <p class="story-copy">
          Both Riya and Sneha want Cheese—so we MUST keep <strong>repeats</strong> in order!
        </p>
      </div>
      ${renderQuiz(2, "Which Python tool keeps repeats in order?", [
        { text: "Set { ... }", correct: false },
        { text: "List [ ... ]", correct: true },
        { text: "Dictionary { k: v }", correct: false },
      ])}
    `;
  }

  // STAGE 3: Animated Loop-Shrinking Machine (List Comprehension)
  else if (state.stage === 3) {
    vEl.innerHTML = `
      <div class="anim-stage">
        <div class="svg-banner-card">
          <svg viewBox="0 0 600 120" xmlns="http://www.w3.org/2000/svg">
            <rect width="600" height="120" fill="#FFFFFF"/>
            <!-- Slow 4-Line Side -->
            <rect x="26" y="22" width="165" height="76" rx="12" fill="#FFF6EE" stroke="#F3DEC9" stroke-width="2"/>
            <text class="anim-float-1" x="108" y="56" text-anchor="middle" font-size="26">🐢</text>
            <text x="108" y="82" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="12.5" font-weight="bold" fill="#7C685A">4-Line Loop</text>
            <!-- Spinning Gear & Arrow -->
            <g class="anim-gear-spin">
              <circle cx="295" cy="60" r="24" fill="#FFF3E6" stroke="#FF8C42" stroke-width="5" stroke-dasharray="10,6"/>
              <circle cx="295" cy="60" r="9" fill="#FF8C42"/>
            </g>
            <path d="M210 60 L255 60" stroke="#FF8C42" stroke-width="4" stroke-linecap="round"/>
            <path d="M335 60 L380 60" stroke="#2F7D4D" stroke-width="4" stroke-linecap="round"/>
            <polygon points="376,50 394,60 376,70" fill="#2F7D4D"/>
            <!-- Fast 1-Line Side -->
            <rect x="405" y="22" width="170" height="76" rx="12" fill="#EAF6EE" stroke="#2F7D4D" stroke-width="2"/>
            <text class="anim-twinkle" x="490" y="56" text-anchor="middle" font-size="26">⚡</text>
            <text x="490" y="82" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="12.5" font-weight="bold" fill="#24633C">1-Line [ List ]</text>
          </svg>
        </div>
        <div class="anim-card">
          <h4>🐢 What You Already Know (4-Line For Loop)</h4>
          <div class="code-snippet">slices = []
for f in friends:
    if f["coming"]:
        slices.append(f["pizza"])</div>
        </div>
        <button class="anim-btn ${state.shrunkListAnim ? "done" : ""}" type="button" onclick="triggerShrink()">
          ${state.shrunkListAnim ? "✓ Shrunk into 1 Line!" : "⚡ Click to Shrink Loop!"}
        </button>
        <div class="anim-card ${state.shrunkListAnim ? "glow" : ""}">
          <h4>✨ 1-Line List Comprehension</h4>
          ${
            state.shrunkListAnim
              ? `
            <div class="piece-row">
              <span class="piece-pill p-dark">[</span>
              <span class="piece-pill p-orange">f["pizza"]</span>
              <span class="piece-pill p-dark">for f in friends</span>
              <span class="piece-pill p-green">if f["coming"]</span>
              <span class="piece-pill p-dark">]</span>
            </div>
          `
              : `<p class="tile-sub" style="margin-top:4px;">Click the orange button above to watch the 4 lines shrink!</p>`
          }
        </div>
      </div>
    `;

    tEl.innerHTML = `
      <div>
        <div class="eyebrow">PART 1 · 1-LINE LIST</div>
        <h2 class="stage-title">Shrink the Loop!</h2>
        <p class="story-copy">
          You already know that 4-line loop, ${n}. Click the button on the left to watch Python pack it into <strong>1 neat line</strong>!
        </p>
      </div>
      ${
        state.shrunkListAnim
          ? renderQuiz(
              3,
              'What does [f["drink"] for f in friends if f["coming"]] give?',
              [
                { text: "A List of drinks, keeping repeats", correct: true },
                { text: "A Set that deletes repeats", correct: false },
              ],
            )
          : `<div class="status-note">👆 Click "Shrink Loop!" on the left first!</div>`
      }
    `;
  }

  // STAGE 4: Jumping Excited Friend Character + Flavor Bowl (Set)
  else if (state.stage === 4) {
    const uniqueFlavors = [
      ...new Set(state.droppedSliceIndices.map((i) => COMING_FRIENDS[i].pizza)),
    ];
    vEl.innerHTML = `
      <div class="scene-box">
        <div class="svg-banner-card">
          <svg viewBox="0 0 600 124" xmlns="http://www.w3.org/2000/svg">
            <rect width="600" height="124" fill="#FFFFFF"/>
            <!-- Jumping Excited Friend Character -->
            <g class="anim-jump-cheer">
              <circle cx="95" cy="46" r="22" fill="#F5C6A5" stroke="#1E1E1E" stroke-width="2.2"/>
              <circle cx="88" cy="42" r="3" fill="#1E1E1E"/>
              <circle cx="102" cy="42" r="3" fill="#1E1E1E"/>
              <path d="M86 52 Q95 62 104 52" fill="#1E1E1E"/>
              <path d="M68 112 Q68 70 95 70 Q122 70 122 112 Z" fill="#2F7D4D" stroke="#1E1E1E" stroke-width="2.2"/>
              <g class="anim-wave-l">
                <path d="M70 84 Q45 55 48 34" fill="none" stroke="#F5C6A5" stroke-width="10" stroke-linecap="round"/>
                <circle cx="48" cy="32" r="6" fill="#F5C6A5" stroke="#1E1E1E" stroke-width="2"/>
              </g>
              <g class="anim-wave-r">
                <path d="M120 84 Q145 55 142 34" fill="none" stroke="#F5C6A5" stroke-width="10" stroke-linecap="round"/>
                <circle cx="142" cy="32" r="6" fill="#F5C6A5" stroke="#1E1E1E" stroke-width="2"/>
              </g>
            </g>
            <!-- Sparkles -->
            <text class="anim-twinkle" x="28" y="42" font-size="18">✨</text>
            <text class="anim-twinkle-delay" x="155" y="42" font-size="18">✨</text>
            <!-- Speech Bubble -->
            <rect x="182" y="20" width="392" height="84" rx="16" fill="#FFF6EE" stroke="#FF8C42" stroke-width="2"/>
            <text x="378" y="54" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="14.5" font-weight="bold" fill="#4A2511">"Whoa, yummy! Look at all those pizzas!</text>
            <text x="378" y="80" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="14.5" font-weight="bold" fill="#E06D2B">How many DIFFERENT flavors are we tasting?!"</text>
          </svg>
        </div>
        <div class="slices-4grid">
          ${COMING_FRIENDS.map((f, idx) => {
            const used = state.droppedSliceIndices.includes(idx);
            return `
              <div class="slice-tile ${used ? "selected" : ""}" onclick="dropSlice(${idx})">
                <span class="tile-emoji">${f.emoji}</span>
                <div class="tile-name">${f.pizza}</div>
                <div class="tile-sub">${used ? "In bowl ✓" : "Tap slice"}</div>
              </div>`;
          }).join("")}
        </div>
        <div class="tray-box">
          <div class="tray-label">🥗 Unique Flavor Bowl (${uniqueFlavors.length} unique flavors)</div>
          <div class="token-row">
            ${uniqueFlavors.length ? uniqueFlavors.map((fl) => `<span class="token unique">'${fl}'</span>`).join("") : `<span class="tile-sub">Tap all 4 slices above...</span>`}
          </div>
        </div>
        <div class="status-note ${state.droppedSliceIndices.length === 4 ? "good" : ""}">${state.bowlFeedback}</div>
      </div>
    `;

    tEl.innerHTML = `
      <div>
        <div class="eyebrow">PART 2 · UNIQUE FLAVORS</div>
        <h2 class="stage-title">How Many Flavors?</h2>
        <p class="story-copy">
          Your excited friend sees the pizza tray, ${n}, and wants to know how many <strong>different flavors</strong> everyone gets to taste!
        </p>
        <p class="story-copy">
          Drop the slices into the bowl and watch the repeat <code>'Cheese'</code> merge!
        </p>
      </div>
      ${renderQuiz(4, "Which Python tool removes repeats automatically?", [
        { text: "List [ ... ]", correct: false },
        { text: "Set { ... }", correct: true },
        { text: "Dictionary { k: v }", correct: false },
      ])}
    `;
  }

  // STAGE 5: Animated Merging Duplicates SVG (Set Comprehension)
  else if (state.stage === 5) {
    vEl.innerHTML = `
      <div class="anim-stage">
        <div class="svg-banner-card">
          <svg viewBox="0 0 600 124" xmlns="http://www.w3.org/2000/svg">
            <rect width="600" height="124" fill="#FFFFFF"/>
            <text x="155" y="28" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="12" font-weight="bold" fill="#7C685A">TWO REPEATS SLIDING IN...</text>
            <g class="anim-merge-left">
              <rect x="45" y="44" width="100" height="44" rx="10" fill="#FFF3E6" stroke="#FF8C42" stroke-width="2"/>
              <text x="95" y="71" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="14" font-weight="bold" fill="#1E1E1E">🧀 Cheese</text>
            </g>
            <g class="anim-merge-right">
              <rect x="165" y="44" width="100" height="44" rx="10" fill="#FFF3E6" stroke="#FF8C42" stroke-width="2" stroke-dasharray="4,3"/>
              <text x="215" y="71" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="14" font-weight="bold" fill="#E06D2B">🧀 Cheese</text>
            </g>
            <path d="M295 66 L345 66" stroke="#FF8C42" stroke-width="4" stroke-linecap="round"/>
            <polygon points="342,56 360,66 342,76" fill="#FF8C42"/>
            <!-- Merged Result -->
            <rect x="378" y="34" width="188" height="62" rx="14" fill="#EAF6EE" stroke="#2F7D4D" stroke-width="2.5"/>
            <text x="472" y="70" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="16" font-weight="bold" fill="#24633C">{ 🧀 1 Cheese! }</text>
            <text class="anim-twinkle" x="550" y="34" font-size="18">✨</text>
          </svg>
        </div>
        <div class="anim-card">
          <h4>📦 Your 1-Line List (Has 2 Cheese Slices)</h4>
          <div class="code-snippet">[f["pizza"] for f in friends if f["coming"]]</div>
        </div>
        <button class="anim-btn ${state.swappedSetAnim ? "done" : ""}" type="button" onclick="triggerSwap()">
          ${state.swappedSetAnim ? "✓ Swapped to { Set }!" : "✨ Swap [ ] to { }!"}
        </button>
        <div class="anim-card ${state.swappedSetAnim ? "glow" : ""}">
          <h4>🥗 1-Line Set Comprehension</h4>
          ${
            state.swappedSetAnim
              ? `
            <div class="piece-row">
              <span class="piece-pill p-orange">{</span>
              <span class="piece-pill p-dark">f["pizza"] for f in friends if f["coming"]</span>
              <span class="piece-pill p-orange">}</span>
            </div>
          `
              : `<p class="tile-sub" style="margin-top:4px;">Click the button above to see what changing [ ] to { } does!</p>`
          }
        </div>
      </div>
    `;

    tEl.innerHTML = `
      <div>
        <div class="eyebrow">PART 2 · 1-LINE SET</div>
        <h2 class="stage-title">Just Swap the Brackets!</h2>
        <p class="story-copy">
          Since you already saw 1-line Lists, ${n}, you're one tiny click away from a Set! Swap <code>[ ]</code> for <code>{ }</code> on the left.
        </p>
      </div>
      ${
        state.swappedSetAnim
          ? renderQuiz(5, "Which full line gives ONLY unique toppings?", [
              { text: "[t for t in toppings]", correct: false },
              { text: "{t for t in toppings}", correct: true },
            ])
          : `<div class="status-note">👆 Click "Swap [ ] to { }!" on the left first!</div>`
      }
    `;
  }

  // STAGE 6: Confused Friends + Fluttering Flag SVG + Interactive Flagging (Dictionary)
  else if (state.stage === 6) {
    const usedFlags = Object.values(state.sliceAssignments);
    const assignedCount = Object.keys(state.sliceAssignments).length;
    vEl.innerHTML = `
      <div class="scene-box">
        <div class="svg-banner-card">
          <svg viewBox="0 0 600 120" xmlns="http://www.w3.org/2000/svg">
            <rect width="600" height="120" fill="#FFFFFF"/>
            <!-- Confused Friend Left -->
            <circle cx="80" cy="48" r="20" fill="#FFD8B8" stroke="#1E1E1E" stroke-width="2"/>
            <text x="80" y="54" text-anchor="middle" font-size="18">😕</text>
            <path d="M55 110 Q55 72 80 72 Q105 72 105 110 Z" fill="#FF8C42" stroke="#1E1E1E" stroke-width="2"/>
            <rect x="112" y="20" width="128" height="34" rx="17" fill="#FFF6EE" stroke="#F3DEC9" stroke-width="2"/>
            <text x="176" y="42" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="12.5" font-weight="bold" fill="#1E1E1E">Which is mine?! 🍕</text>
            <!-- Center Waving Flag Solution -->
            <g class="anim-sway">
              <line x1="300" y1="22" x2="300" y2="100" stroke="#1E1E1E" stroke-width="4" stroke-linecap="round"/>
              <rect x="300" y="22" width="68" height="30" rx="6" fill="#FF8C42"/>
              <text x="334" y="42" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="13" font-weight="bold" fill="#FFFFFF">Name 🚩</text>
            </g>
            <!-- Confused Friend Right -->
            <circle cx="520" cy="48" r="20" fill="#F5C6A5" stroke="#1E1E1E" stroke-width="2"/>
            <text x="520" y="54" text-anchor="middle" font-size="18">🤔</text>
            <path d="M495 110 Q495 72 520 72 Q545 72 545 110 Z" fill="#2F7D4D" stroke="#1E1E1E" stroke-width="2"/>
            <rect x="380" y="64" width="112" height="34" rx="17" fill="#EAF6EE" stroke="#B5DFC4" stroke-width="2"/>
            <text x="436" y="86" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="12.5" font-weight="bold" fill="#24633C">Put flags on! ✓</text>
          </svg>
        </div>
        <div class="flag-rack">
          ${COMING_FRIENDS.map((f) => {
            const used = usedFlags.includes(f.name);
            const active = state.activeFlagName === f.name;
            return `<div class="flag-chip ${active ? "active" : ""} ${used ? "used" : ""}" onclick="selectFlag('${f.name}')">🚩 ${f.name}</div>`;
          }).join("")}
        </div>
        <div class="slices-4grid">
          ${COMING_FRIENDS.map((f, idx) => {
            const owner = state.sliceAssignments[idx];
            return `
              <div class="slice-tile ${owner ? "selected" : ""}" onclick="assignSlice(${idx})">
                <span class="tile-emoji">${f.emoji}</span>
                <div class="tile-name">${f.pizza}</div>
                ${owner ? `<span class="flag-sticker">🚩 ${owner}</span>` : `<div class="tile-sub">Needs flag</div>`}
              </div>`;
          }).join("")}
        </div>
        <div class="status-note ${assignedCount === 4 ? "good" : ""}">${state.flagFeedback}</div>
      </div>
    `;

    tEl.innerHTML = `
      <div>
        <div class="eyebrow">PART 3 · PIZZA NAME FLAGS</div>
        <h2 class="stage-title">Who Gets Which Slice?</h2>
        <p class="story-copy">
          Uh oh, ${n}—the hot pizzas arrived and everyone is confused about which slice is theirs!
        </p>
        <p class="story-copy">
          Tap a <strong>Name Flag</strong>, then tap its matching pizza slice to label it!
        </p>
      </div>
      ${renderQuiz(6, "Which Python tool connects pairs like Name → Pizza?", [
        { text: "List [ ... ]", correct: false },
        { text: "Set { ... }", correct: false },
        { text: "Dictionary { name: pizza }", correct: true },
      ])}
    `;
  }

  // STAGE 7: Animated Pair-Snapper SVG (Dictionary Comprehension)
  else if (state.stage === 7) {
    vEl.innerHTML = `
      <div class="anim-stage">
        <div class="svg-banner-card">
          <svg viewBox="0 0 600 120" xmlns="http://www.w3.org/2000/svg">
            <rect width="600" height="120" fill="#FFFFFF"/>
            <!-- Left Name Flag sliding in -->
            <g class="anim-merge-left">
              <rect x="60" y="34" width="140" height="50" rx="12" fill="#FFF3E6" stroke="#FF8C42" stroke-width="2.5"/>
              <text x="130" y="64" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="16" font-weight="bold" fill="#E06D2B">🚩 "Riya"</text>
            </g>
            <!-- Pulsing Colon Magnet -->
            <g class="anim-magnet-pulse">
              <circle cx="300" cy="59" r="24" fill="#1E1E1E"/>
              <text x="300" y="67" text-anchor="middle" font-family="Consolas, monospace" font-size="28" font-weight="bold" fill="#FF8C42">:</text>
            </g>
            <!-- Right Pizza Slice sliding in -->
            <g class="anim-merge-right">
              <rect x="400" y="34" width="140" height="50" rx="12" fill="#EAF6EE" stroke="#2F7D4D" stroke-width="2.5"/>
              <text x="470" y="64" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="16" font-weight="bold" fill="#24633C">🧀 "Cheese"</text>
            </g>
          </svg>
        </div>
        <div class="anim-card">
          <h4>🐢 4-Line Loop Building Name Tags</h4>
          <div class="code-snippet">tags = {}
for f in friends:
    if f["coming"]:
        tags[f["name"]] = f["pizza"]</div>
        </div>
        <button class="anim-btn ${state.snappedDictAnim ? "done" : ""}" type="button" onclick="triggerSnap()">
          ${state.snappedDictAnim ? "✓ Pairs Snapped into 1 Line!" : "🚩 Snap Pairs into 1 Line!"}
        </button>
        <div class="anim-card ${state.snappedDictAnim ? "glow" : ""}">
          <h4>🚩 1-Line Dictionary Comprehension</h4>
          ${
            state.snappedDictAnim
              ? `
            <div class="piece-row">
              <span class="piece-pill p-dark">{</span>
              <span class="piece-pill p-orange">f["name"] : f["pizza"]</span>
              <span class="piece-pill p-dark">for f in friends</span>
              <span class="piece-pill p-green">if f["coming"]</span>
              <span class="piece-pill p-dark">}</span>
            </div>
          `
              : `<p class="tile-sub" style="margin-top:4px;">Click the button above to snap Name Flags & Pizzas into 1 line!</p>`
          }
        </div>
      </div>
    `;

    tEl.innerHTML = `
      <div>
        <div class="eyebrow">PART 3 · 1-LINE DICTIONARY</div>
        <h2 class="stage-title">Pairing in 1 Line</h2>
        <p class="story-copy">
          Just like snapping flags onto slices, ${n}, Python uses a colon <code>:</code> like a magnet to connect each <strong>Name</strong> to their <strong>Pizza</strong>!
        </p>
      </div>
      ${
        state.snappedDictAnim
          ? renderQuiz(7, 'Why is there a colon ":" inside { }?', [
              {
                text: "To connect each Friend's Name to their Pizza",
                correct: true,
              },
              { text: "To delete all the cheese slices", correct: false },
            ])
          : `<div class="status-note">👆 Click "Snap Pairs into 1 Line!" first!</div>`
      }
    `;
  }

  // STAGE 8: Animated Celebration + Recap Mini-Game + Locked Replay & Exit
  else if (state.stage === 8) {
    const doneCount = state.matchedPairs.length;
    const allDone = doneCount === 3;
    vEl.innerHTML = `
      <div class="scene-box">
        <div class="svg-banner-card">
          <svg viewBox="0 0 600 115" xmlns="http://www.w3.org/2000/svg">
            <rect width="600" height="115" fill="${allDone ? "#EAF6EE" : "#FFFFFF"}"/>
            <!-- Cheering Character -->
            <g class="${allDone ? "anim-jump-cheer" : ""}">
              <circle cx="85" cy="46" r="20" fill="#FFD8B8" stroke="#1E1E1E" stroke-width="2"/>
              <circle cx="79" cy="42" r="2.8" fill="#1E1E1E"/>
              <circle cx="91" cy="42" r="2.8" fill="#1E1E1E"/>
              <path d="M78 51 Q85 58 92 51" fill="none" stroke="#1E1E1E" stroke-width="2.2" stroke-linecap="round"/>
              <path d="M60 105 Q60 68 85 68 Q110 68 110 105 Z" fill="#FF8C42" stroke="#1E1E1E" stroke-width="2"/>
              <g class="anim-wave-r">
                <path d="M108 82 Q130 56 128 36" fill="none" stroke="#FFD8B8" stroke-width="9" stroke-linecap="round"/>
                <circle cx="128" cy="34" r="5.5" fill="#FFD8B8" stroke="#1E1E1E" stroke-width="2"/>
              </g>
            </g>
            <text x="330" y="48" text-anchor="middle" font-family="Georgia, serif" font-size="18" font-weight="bold" fill="#1E1E1E">
              ${allDone ? "🎉 All 3 Matched! You're a Comprehension Pro!" : "🎮 Party Recap Challenge (" + doneCount + " of 3 Matched)"}
            </text>
            <text x="330" y="76" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="13.5" fill="#6B6B6B">
              ${allDone ? "Exit and Replay Party are now unlocked below!" : "Tap a Party Moment on the left, then its Python Tool on the right."}
            </text>
            ${
              allDone
                ? `
              <circle class="confetti-dot" cx="530" cy="30" r="6" fill="#FF8C42"/>
              <circle class="confetti-dot delay" cx="565" cy="70" r="6" fill="#2F7D4D"/>
              <text class="anim-twinkle" x="150" y="34" font-size="18">✨</text>
            `
                : ""
            }
          </svg>
        </div>
        <div class="match-grid">
          <div class="match-col">
            <div class="match-card ${state.activeStoryId === "list" ? "active" : ""} ${state.matchedPairs.includes("list") ? "matched" : ""}" onclick="pickStoryCard('list')">
              <strong>🍕 Order Every Slice</strong><br><span class="tile-sub">Keep repeats in order</span>
            </div>
            <div class="match-card ${state.activeStoryId === "set" ? "active" : ""} ${state.matchedPairs.includes("set") ? "matched" : ""}" onclick="pickStoryCard('set')">
              <strong>🥗 Count Unique Flavors</strong><br><span class="tile-sub">Merge repeat flavors</span>
            </div>
            <div class="match-card ${state.activeStoryId === "dict" ? "active" : ""} ${state.matchedPairs.includes("dict") ? "matched" : ""}" onclick="pickStoryCard('dict')">
              <strong>🚩 Stick Name Flags On</strong><br><span class="tile-sub">Connect Friend → Pizza</span>
            </div>
          </div>
          <div class="match-col">
            <div class="match-card ${state.matchedPairs.includes("set") ? "matched" : ""}" onclick="pickToolCard('set')">
              <strong>{ Set Comprehension }</strong><br><span class="tile-sub">{f["pizza"] for f in friends}</span>
            </div>
            <div class="match-card ${state.matchedPairs.includes("dict") ? "matched" : ""}" onclick="pickToolCard('dict')">
              <strong>{ Dict: Comprehension }</strong><br><span class="tile-sub">{f["name"]: f["pizza"] ...}</span>
            </div>
            <div class="match-card ${state.matchedPairs.includes("list") ? "matched" : ""}" onclick="pickToolCard('list')">
              <strong>[ List Comprehension ]</strong><br><span class="tile-sub">[f["pizza"] for f in friends]</span>
            </div>
          </div>
        </div>
        <div class="status-note ${allDone ? "good" : ""}">${state.matchFeedback}</div>
      </div>
    `;

    tEl.innerHTML = `
      <div>
        <div class="eyebrow">PARTY COMPLETE!</div>
        <h2 class="stage-title">You Nailed It, ${n}! 🎉</h2>
        <p class="story-copy">
          Every friend got their exact slice, and you learned all three 1-line Python comprehensions!
        </p>
        <p class="story-copy">
          Finish the quick recap game on the left to unlock <strong>Exit</strong> and <strong>Replay Party</strong>!
        </p>
      </div>
      <div class="status-note ${allDone ? "good" : ""}">
        ${allDone ? "✓ All 3 matched! Exit & Replay are unlocked!" : `Match ${3 - doneCount} more pair(s) to unlock Exit & Replay.`}
      </div>
    `;
  }
}

backBtn.addEventListener("click", () => {
  if (state.stage > 1) {
    state.stage--;
    render();
  }
});

render();
