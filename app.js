// =========================================================
// PyBe: The Birthday Pizza Party (Stage 0 Landing + 8 Stages)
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

  // STAGE 0: Main Landing Page ("Birthday Party" + "Enter")
  if (state.stage === 0) {
    storyCardEl.innerHTML = `
      <div class="landing-box">
        <div class="landing-emoji">🎈🍕🎉</div>
        <h1 class="landing-title">Birthday Party</h1>
        <p class="landing-sub">
          Get ready to plan an awesome pizza party for your friends—and learn a cool Python shortcut along the way!
        </p>
        <button class="enter-btn" type="button" onclick="enterParty()">Enter →</button>
      </div>
    `;
    return;
  }

  // Restore 65% / 35% two-column layout if coming from Stage 0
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
          <g class="wave-arm">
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

  // STAGE 2: Interactive Party Replies (List)
  else if (state.stage === 2) {
    const pickedPizzas = state.pickedFriendIds.map(
      (id) => FRIENDS.find((f) => f.id === id).pizza,
    );
    vEl.innerHTML = `
      <div class="scene-box">
        <div class="scene-banner">
          <span><strong><span class="buzz-icon">📱</span> Party Group Chat</strong> — Tap friends who ARE coming!</span>
          <span class="pill-badge">${state.pickedFriendIds.length} of 4 added</span>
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
          <div class="tray-label">🍕 Order Tray (${pickedPizzas.length} slices)</div>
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
          ${n}, your phone is buzzing! Four friends are coming, and Aman just texted that he's sick.
        </p>
        <p class="story-copy">
          Both Riya and Sneha want Cheese—so we MUST keep <strong>repeats</strong> in order so nobody goes hungry!
        </p>
      </div>
      ${renderQuiz(2, "Which Python tool keeps repeats in order?", [
        { text: "Set { ... }", correct: false },
        { text: "List [ ... ]", correct: true },
        { text: "Dictionary { k: v }", correct: false },
      ])}
    `;
  }

  // STAGE 3: Interactive "Shrink the Loop" Animation
  else if (state.stage === 3) {
    vEl.innerHTML = `
      <div class="anim-stage">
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
            <div class="token-row" style="margin-top: 8px;">
              <span class="token">🧀 Cheese</span><span class="token">🌽 Corn</span><span class="token">🧀 Cheese</span><span class="token">🌶️ Paneer</span>
            </div>
          `
              : `<p class="tile-sub" style="margin-top:6px;">Click the orange button above to watch the 4 lines shrink!</p>`
          }
        </div>
      </div>
    `;

    tEl.innerHTML = `
      <div>
        <div class="eyebrow">PART 1 · 1-LINE LIST</div>
        <h2 class="stage-title">Shrink the Loop!</h2>
        <p class="story-copy">
          You already know how to write that 4-line loop, ${n}. Now click the button on the left to see how Python lets us pack it into <strong>1 neat line</strong>!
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

  // STAGE 4: Interactive Flavor Bowl (Set)
  else if (state.stage === 4) {
    const uniqueFlavors = [
      ...new Set(state.droppedSliceIndices.map((i) => COMING_FRIENDS[i].pizza)),
    ];
    vEl.innerHTML = `
      <div class="scene-box">
        <div class="scene-banner">
          <span><strong><span class="bounce-icon">😋</span> Excited Friend:</strong> "Whoa, yummy! How many DIFFERENT flavors are we tasting?!"</span>
          <span class="pill-badge">${uniqueFlavors.length} unique</span>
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
          <div class="tray-label">🥗 Unique Flavor Bowl (Repeats Merge!)</div>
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
          One of your friends spots the tray and gets super excited, ${n}—they want to know how many <strong>different flavors</strong> everyone gets to taste!
        </p>
        <p class="story-copy">
          Drop the slices into the bowl and watch the extra <code>'Cheese'</code> merge!
        </p>
      </div>
      ${renderQuiz(4, "Which Python tool removes repeats automatically?", [
        { text: "List [ ... ]", correct: false },
        { text: "Set { ... }", correct: true },
        { text: "Dictionary { k: v }", correct: false },
      ])}
    `;
  }

  // STAGE 5: Interactive "Swap Brackets" Animation (Set)
  else if (state.stage === 5) {
    vEl.innerHTML = `
      <div class="anim-stage">
        <div class="anim-card">
          <h4>📦 Your 1-Line List (Has 2 Cheese Slices)</h4>
          <div class="code-snippet">[f["pizza"] for f in friends if f["coming"]]</div>
          <div class="token-row" style="margin-top:8px;">
            <span class="token">🧀 Cheese</span><span class="token">🌽 Corn</span><span class="token">🧀 Cheese</span><span class="token">🌶️ Paneer</span>
          </div>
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
            <div class="token-row" style="margin-top: 8px;">
              <span class="token unique">🧀 Cheese</span><span class="token unique">🌽 Corn</span><span class="token unique">🌶️ Paneer</span>
            </div>
          `
              : `<p class="tile-sub" style="margin-top:6px;">Click the button above to see what changing [ ] to { } does!</p>`
          }
        </div>
      </div>
    `;

    tEl.innerHTML = `
      <div>
        <div class="eyebrow">PART 2 · 1-LINE SET</div>
        <h2 class="stage-title">Just Swap the Brackets!</h2>
        <p class="story-copy">
          Since you already saw how 1-line Lists work, ${n}, you're just one tiny step away from a Set! Click the button on the left to swap <code>[ ]</code> for <code>{ }</code>.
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

  // STAGE 6: Interactive Name Flags (Dictionary)
  else if (state.stage === 6) {
    const usedFlags = Object.values(state.sliceAssignments);
    const assignedCount = Object.keys(state.sliceAssignments).length;
    vEl.innerHTML = `
      <div class="scene-box">
        <div class="scene-banner">
          <span><strong>🚩 Step 1:</strong> Pick a Name Flag &nbsp;·&nbsp; <strong>🍕 Step 2:</strong> Tap their slice!</span>
          <span class="pill-badge">${assignedCount} of 4 flagged</span>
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
          Uh oh, ${n}—the hot pizzas arrived and everyone is staring at the boxes wondering which slice is theirs!
        </p>
        <p class="story-copy">
          Grab the <strong>Name Flags</strong> on the left and stick each friend's name right onto their slice!
        </p>
      </div>
      ${renderQuiz(6, "Which Python tool connects pairs like Name → Pizza?", [
        { text: "List [ ... ]", correct: false },
        { text: "Set { ... }", correct: false },
        { text: "Dictionary { name: pizza }", correct: true },
      ])}
    `;
  }

  // STAGE 7: Interactive "Snap Pairs Together" Animation (Dictionary)
  else if (state.stage === 7) {
    vEl.innerHTML = `
      <div class="anim-stage">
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
            <div class="token-row" style="margin-top: 8px;">
              <span class="token unique">🚩 Riya: Cheese</span>
              <span class="token unique">🚩 Kabir: Corn</span>
              <span class="token unique">🚩 Sneha: Cheese</span>
              <span class="token unique">🚩 Dev: Paneer</span>
            </div>
          `
              : `<p class="tile-sub" style="margin-top:6px;">Click the button above to snap Name Flags & Pizzas into 1 line!</p>`
          }
        </div>
      </div>
    `;

    tEl.innerHTML = `
      <div>
        <div class="eyebrow">PART 3 · 1-LINE DICTIONARY</div>
        <h2 class="stage-title">Pairing in 1 Line</h2>
        <p class="story-copy">
          Just like you snapped flags onto slices, ${n}, Python uses a colon <code>:</code> to snap each <strong>Name</strong> to their <strong>Pizza</strong>!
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

  // STAGE 8: Recap Mini-Game + Locked Replay & Exit
  else if (state.stage === 8) {
    const doneCount = state.matchedPairs.length;
    vEl.innerHTML = `
      <div class="scene-box">
        <div class="scene-banner">
          <span><strong><span class="${doneCount === 3 ? "bounce-icon" : ""}">${doneCount === 3 ? "🎉" : "🎮"}</span> Party Recap Game:</strong> Match each moment to its Python tool!</span>
          <span class="pill-badge">${doneCount} of 3 matched</span>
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
        <div class="status-note ${doneCount === 3 ? "good" : ""}">${state.matchFeedback}</div>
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
      <div class="status-note ${doneCount === 3 ? "good" : ""}">
        ${doneCount === 3 ? "✓ All 3 matched! Exit & Replay are unlocked!" : `Match ${3 - doneCount} more pair(s) to unlock Exit & Replay.`}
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
