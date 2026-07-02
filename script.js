// ===== STEP 5A: STORE THE GAME DATA =====
// Variables hold our data. Let = can change. Const = cannot change.

let runs = 0;         // total runs scored
let wickets = 0;      // wickets fallen
let balls = 0;        // legal balls bowled
let maxOvers = 20;    // total overs in the match (T20)

// extras — stored as separate counts
let extras = {
  wide: 0,
  noBall: 0,
  bye: 0,
};

// history stores every ball as an object
// Example: { type: "run", label: "1", runs: 5, wickets: 0, balls: 2, over: 0 }
let history = [];


// ===== STEP 5B: HELPER FUNCTIONS =====
// A function is a block of code you can call by name

// Convert balls to "overs.balls" format
// Example: 13 balls → "2.1"
function formatOvers(totalBalls) {
  let overs = Math.floor(totalBalls / 6);  // how many complete overs
  let rem   = totalBalls % 6;              // leftover balls (remainder)
  return overs + "." + rem;
}

// Calculate run rate (runs per over)
function calcRunRate(r, b) {
  if (b === 0) return "0.00";             // avoid dividing by zero
  let rr = (r / b) * 6;                  // runs per ball × 6 = per over
  return rr.toFixed(2);                   // round to 2 decimal places
}

// Get CSS class for a ball circle based on type
function getBallClass(type) {
  if (type === "wicket")  return "ball ball-wicket";
  if (type === "four")    return "ball ball-four";
  if (type === "six")     return "ball ball-six";
  if (type === "wide")    return "ball ball-extra";
  if (type === "noBall")  return "ball ball-extra";
  if (type === "bye")     return "ball ball-bye";
  return "ball ball-run";    // default: normal run
}

// Get display text for a ball circle
function getBallLabel(entry) {
  if (entry.type === "wicket") return "W";
  if (entry.type === "wide")   return "Wd";
  if (entry.type === "noBall") return "Nb";
  return entry.label;   // "0", "1", "2", "3", "4", "6"
}


// ===== STEP 5C: THE MAIN UPDATE FUNCTION =====
// This runs after every ball and updates everything on screen

function updateDisplay() {
  // 1. Update scoreboard numbers
  document.getElementById("runsDisplay").textContent    = runs;
  document.getElementById("wicketsDisplay").textContent = wickets;
  document.getElementById("oversDisplay").textContent   = formatOvers(balls);
  document.getElementById("rrDisplay").textContent      = calcRunRate(runs, balls);

  // 2. Update extras chips
  document.getElementById("widesDisplay").textContent   = extras.wide;
  document.getElementById("noBallsDisplay").textContent = extras.noBall;
  document.getElementById("byesDisplay").textContent    = extras.bye;

  // 3. Render current over balls
  // Find which over we're in
  let currentOverNum = Math.floor(balls / 6);

  // Filter history to only this over's balls
  let thisOverBalls = history.filter(function(entry) {
    return entry.over === currentOverNum;
  });

  // Get the over balls container element
  let overBallsEl = document.getElementById("overBalls");

  if (thisOverBalls.length === 0) {
    overBallsEl.innerHTML = '<span id="noBallsMsg">No balls yet</span>';
  } else {
    // Build HTML string for each ball circle
    let html = "";
    for (let i = 0; i < thisOverBalls.length; i++) {
      let entry = thisOverBalls[i];
      let cssClass = getBallClass(entry.type);
      let label    = getBallLabel(entry);
      html += '<div class="' + cssClass + '">' + label + '</div>';
    }
    overBallsEl.innerHTML = html;
  }
}


// ===== STEP 5D: BALL RECORDING FUNCTION =====
// Called after every ball to save it to history

function recordBall(type, runsDelta, label, countsBall) {
  let currentOverNum = Math.floor(balls / 6);

  // Add runs
  runs += runsDelta;

  // Only count as a legal ball if not wide or no-ball
  if (countsBall) {
    balls += 1;
  }

  // Save this ball to history
  history.push({
    type:    type,
    label:   label,
    runs:    runs,      // snapshot: total runs AFTER this ball
    wickets: wickets,   // snapshot: wickets AFTER this ball
    balls:   balls,     // snapshot: balls AFTER this ball
    over:    currentOverNum,
  });

  // Refresh the screen
  updateDisplay();
}


// ===== STEP 5E: BUTTON FUNCTIONS =====
// Each button in HTML calls one of these

function addRun(r) {
  // r = 0, 1, 2, or 3
  recordBall("run", r, String(r), true);
}

function addBoundary(r) {
  // r = 4 or 6
  let type = (r === 4) ? "four" : "six";
  recordBall(type, r, String(r), true);
}

function addWicket() {
  wickets += 1;
  recordBall("wicket", 0, "W", true);

  // Check if all out
  if (wickets >= 10) {
    alert("All Out! Final Score: " + runs + "/" + wickets);
  }
}

function addWide() {
  extras.wide += 1;
  recordBall("wide", 1, "Wd", false);   // wide does NOT count as a ball
}

function addNoBall() {
  extras.noBall += 1;
  recordBall("noBall", 1, "Nb", false); // no-ball does NOT count
}

function addBye() {
  extras.bye += 1;
  recordBall("bye", 1, "B", true);      // bye DOES count as a ball
}

function addLegBye() {
  recordBall("bye", 1, "Lb", true);     // leg bye counts as a ball
}

function undoLast() {
  if (history.length === 0) return;     // nothing to undo

  // Remove the last entry
  history.pop();

  // Restore from the new last entry (or zero if empty)
  let prev = history[history.length - 1];
  runs    = prev ? prev.runs    : 0;
  wickets = prev ? prev.wickets : 0;
  balls   = prev ? prev.balls   : 0;

  // Recalculate extras from scratch
  extras = { wide: 0, noBall: 0, bye: 0 };
  for (let i = 0; i < history.length; i++) {
    if (history[i].type === "wide")   extras.wide++;
    if (history[i].type === "noBall") extras.noBall++;
    if (history[i].type === "bye")    extras.bye++;
  }

  updateDisplay();
}


// ===== STEP 5F: RESET FUNCTIONS =====

function showResetConfirm() {
  // Remove "hidden" class to show the modal
  document.getElementById("resetModal").classList.remove("hidden");
}

function closeModal() {
  // Add "hidden" class to hide the modal
  document.getElementById("resetModal").classList.add("hidden");
}

function resetMatch() {
  // Reset all variables to zero
  runs    = 0;
  wickets = 0;
  balls   = 0;
  extras  = { wide: 0, noBall: 0, bye: 0 };
  history = [];

  closeModal();
  updateDisplay();
}


// ===== STEP 5G: RUN ON PAGE LOAD =====
// This runs when the page first opens
updateDisplay();