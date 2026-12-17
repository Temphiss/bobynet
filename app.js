// ---------- Resources ----------
const RESOURCES = [
  ["Math","Khan Academy","Free lessons and practice from arithmetic to calculus.","https://www.khanacademy.org/math"],
  ["Math","Desmos Graphing Calculator","Graph anything, free in the browser.","https://www.desmos.com/calculator"],
  ["Math","Paul's Online Math Notes","Clear calculus and algebra notes with worked examples.","https://tutorial.math.lamar.edu"],
  ["Math","Wolfram|Alpha","Check answers and see step-by-step math.","https://www.wolframalpha.com"],
  ["Science","PhET Simulations","Interactive physics, chemistry and biology sims.","https://phet.colorado.edu"],
  ["Science","OpenStax Textbooks","Free, peer-reviewed college textbooks.","https://openstax.org/subjects"],
  ["Science","CK-12","Free science and math textbooks and practice.","https://www.ck12.org"],
  ["Writing","Purdue OWL","Grammar, essay structure, MLA and APA citations.","https://owl.purdue.edu"],
  ["Writing","Hemingway Editor","Makes your writing clear and direct.","https://hemingwayapp.com"],
  ["Coding","freeCodeCamp","Free courses in web development, Python and data.","https://www.freecodecamp.org"],
  ["Coding","CS50 (Harvard)","Harvard's intro to computer science, free.","https://cs50.harvard.edu/x"],
  ["Coding","W3Schools","Quick references for HTML, CSS, JS, SQL and Python.","https://www.w3schools.com"],
  ["Coding","Kaggle Learn","Short hands-on courses in Python, pandas and ML.","https://www.kaggle.com/learn"],
  ["Test prep","Official SAT Practice","Free SAT practice from College Board and Khan Academy.","https://www.khanacademy.org/digital-sat"],
  ["Test prep","AP Classroom","Official AP videos and practice questions.","https://apstudents.collegeboard.org"],
  ["Test prep","ACT Free Practice","Official free ACT practice tests.","https://www.act.org/content/act/en/products-and-services/the-act/test-preparation.html"],
  ["History","Crash Course","Fast, fun video courses on history and more.","https://thecrashcourse.com"],
  ["History","Library of Congress","Primary sources for research papers.","https://www.loc.gov"],
  ["Languages","Duolingo","Free daily language practice.","https://www.duolingo.com"],
  ["Languages","Madinah Arabic","Free structured Arabic grammar lessons.","https://www.madinaharabic.com"],
  ["College","Federal Student Aid","FAFSA and grants, from the official source.","https://studentaid.gov"],
  ["College","BigFuture","Plan college, find scholarships and compare schools.","https://bigfuture.collegeboard.org"],
];
const grid = document.getElementById("grid"), chips = document.getElementById("chips"),
      q = document.getElementById("q"), empty = document.getElementById("empty");
const subjects = ["All", ...new Set(RESOURCES.map(r => r[0]))];
let subject = "All";

function render(){
  const term = q.value.trim().toLowerCase();
  const list = RESOURCES.filter(([s,n,d]) =>
    (subject === "All" || s === subject) &&
    (!term || (s+" "+n+" "+d).toLowerCase().includes(term)));
  grid.innerHTML = "";
  for (const [s,n,d,u] of list){
    const a = document.createElement("a");
    a.className = "card res"; a.href = u; a.target = "_blank"; a.rel = "noopener";
    a.innerHTML = `<span class="tag"></span><h3></h3><p></p>`;
    a.querySelector(".tag").textContent = s;
    a.querySelector("h3").textContent = n;
    a.querySelector("p").textContent = d;
    grid.appendChild(a);
  }
  empty.hidden = list.length > 0;
}
for (const s of subjects){
  const b = document.createElement("button");
  b.className = "chip" + (s === subject ? " on" : ""); b.textContent = s;
  b.onclick = () => { subject = s; [...chips.children].forEach(c => c.classList.toggle("on", c === b)); render(); };
  chips.appendChild(b);
}
q.addEventListener("input", () => { if (q.value) document.getElementById("resources").scrollIntoView({block:"start"}); render(); });
render();

// ---------- Storage helpers (safe if storage is blocked) ----------
const store = {
  get(k, d){ try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};

// ---------- Focus timer ----------
const tEl = document.getElementById("timer"), mEl = document.getElementById("mode"),
      tStart = document.getElementById("tStart");
const LEN = {Focus: 25*60, Break: 5*60};
let mode = "Focus", left = LEN.Focus, tick = null;
const fmt = s => `${String(Math.floor(s/60)).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`;
function draw(){ tEl.textContent = fmt(left); mEl.textContent = mode; document.title = tick ? `${fmt(left)} · BobyNet` : "BobyNet — Free study resources for students"; }
tStart.onclick = () => {
  if (tick){ clearInterval(tick); tick = null; tStart.textContent = "Start"; draw(); return; }
  tStart.textContent = "Pause";
  tick = setInterval(() => {
    left--;
    if (left < 0){ mode = mode === "Focus" ? "Break" : "Focus"; left = LEN[mode]; }
    draw();
  }, 1000);
  draw();
};
document.getElementById("tReset").onclick = () => { clearInterval(tick); tick = null; mode = "Focus"; left = LEN.Focus; tStart.textContent = "Start"; draw(); };
draw();

// ---------- Flashcards ----------
let cards = store.get("bn_cards", []), ci = 0, showBack = false;
const flash = document.getElementById("flash"), fText = document.getElementById("flashText");
function drawCard(){
  if (!cards.length){ fText.textContent = "Add a card to start"; flash.classList.remove("back"); return; }
  ci = (ci + cards.length) % cards.length;
  fText.textContent = (showBack ? cards[ci].b : cards[ci].f) + `  (${ci+1}/${cards.length})`;
  flash.classList.toggle("back", showBack);
}
const flip = () => { showBack = !showBack; drawCard(); };
flash.onclick = flip;
flash.onkeydown = e => { if (e.key === " " || e.key === "Enter"){ e.preventDefault(); flip(); } };
document.getElementById("fFlip").onclick = flip;
document.getElementById("fPrev").onclick = () => { ci--; showBack = false; drawCard(); };
document.getElementById("fNext").onclick = () => { ci++; showBack = false; drawCard(); };
document.getElementById("fForm").onsubmit = e => {
  e.preventDefault();
  const f = document.getElementById("fFront"), b = document.getElementById("fBack");
  cards.push({f: f.value.trim(), b: b.value.trim()}); store.set("bn_cards", cards);
  ci = cards.length - 1; showBack = false; f.value = b.value = ""; f.focus(); drawCard();
};
document.getElementById("fClear").onclick = () => { if (confirmClear()) { cards = []; store.set("bn_cards", cards); drawCard(); } };
let clearArmed = false;
function confirmClear(){ // two-tap clear, no browser dialog
  const btn = document.getElementById("fClear");
  if (clearArmed){ clearArmed = false; btn.textContent = "Clear all"; return true; }
  clearArmed = true; btn.textContent = "Tap again to clear";
  setTimeout(() => { clearArmed = false; btn.textContent = "Clear all"; }, 2500);
  return false;
}
drawCard();

// ---------- GPA calculator ----------
const GRADES = {"A":4,"A-":3.67,"B+":3.33,"B":3,"B-":2.67,"C+":2.33,"C":2,"C-":1.67,"D+":1.33,"D":1,"F":0};
const rows = document.getElementById("gpaRows");
function addRow(name="", cr=3, g="A"){
  const r = document.createElement("div"); r.className = "gpaRow";
  r.innerHTML = `<input placeholder="Class" aria-label="Class name">
    <input type="number" min="0" step="0.5" aria-label="Credits">
    <select aria-label="Grade">${Object.keys(GRADES).map(k=>`<option>${k}</option>`).join("")}</select>
    <button title="Remove" aria-label="Remove class">×</button>`;
  const [n, c, s] = r.querySelectorAll("input,select");
  n.value = name; c.value = cr; s.value = g;
  r.querySelector("button").onclick = () => { r.remove(); calc(); };
  r.addEventListener("input", calc);
  rows.appendChild(r); calc();
}
function calc(){
  let pts = 0, cr = 0;
  for (const r of rows.children){
    const c = parseFloat(r.querySelector("input[type=number]").value) || 0;
    pts += c * GRADES[r.querySelector("select").value]; cr += c;
  }
  document.getElementById("gpaOut").textContent = cr ? (pts/cr).toFixed(2) : "—";
}
document.getElementById("gAdd").onclick = () => addRow();
addRow("Calculus I", 4, "A-"); addRow("English 101", 3, "B+");

document.getElementById("yr").textContent = new Date().getFullYear();
