const rounds = [
  {
    choices: [["postgresql", "PostgreSQL"], ["mysql", "MySQL"], ["mongodb", "MongoDB"], ["sqlite", "SQLite"]],
    odd: "mongodb",
    why: "MongoDB stores documents. The other three are relational databases."
  },
  {
    choices: [["Kubernetes-Services", "Azure Kubernetes Service"], ["firebase-storage", "Cloud Storage for Firebase"], ["Storage-Accounts", "Azure Storage"], ["s3", "Amazon S3"]],
    odd: "Kubernetes-Services",
    why: "AKS runs Kubernetes clusters. The other three provide cloud storage."
  },
  {
    choices: [["Virtual-Networks", "Virtual Network"], ["Load-Balancers", "Load Balancer"], ["Application-Gateways", "Application Gateway"], ["Key-Vaults", "Key Vault"]],
    odd: "Key-Vaults",
    why: "Key Vault protects secrets, keys and certificates. The other three are Azure networking resources."
  },
  {
    choices: [["Function-Apps", "Azure Functions"], ["ec2", "Amazon EC2"], ["google-cloud-functions", "Google Cloud Functions"], ["lambda", "AWS Lambda"]],
    odd: "ec2",
    why: "EC2 gives you virtual machines. The other three run functions on serverless platforms."
  },
  {
    choices: [["zai", "Z.ai"], ["kimi-color", "Kimi"], ["deepseek-color", "DeepSeek"], ["linear-icon", "Linear"], ["minimax-color", "MiniMax"]],
    odd: "linear-icon",
    why: "Linear tracks projects and issues. The other four represent AI model families or their creators."
  },
  {
    choices: [["llamaindex-color", "LlamaIndex"], ["ollama", "Ollama"], ["langchain-classic", "LangChain"], ["langgraph", "LangGraph", "langgraph-classic.svg"]],
    odd: "ollama",
    why: "Ollama runs and serves models. The other three are frameworks for building AI applications or agents."
  },
  {
    choices: [["react", "React"], ["svelte", "Svelte"], ["angular", "Angular"], ["nextjs", "Next.js"], ["django", "Django"]],
    odd: "django",
    why: "Django is a server-side Python web framework. The other four let you build web interfaces with JavaScript."
  },
  {
    choices: [["go", "Go"], ["haskell", "Haskell"], ["clojure", "Clojure"], ["fsharp", "F#", "fsharp-classic.png"]],
    odd: "go",
    why: "Go is primarily imperative. Haskell, Clojure and F# emphasize functional programming."
  },
  {
    choices: [["infoq", "InfoQ"], ["thoughtworks", "Thoughtworks"], ["martin-fowler", "Martin Fowler", "martin-fowler.jpg"], ["unleash", "Unleash"]],
    odd: "unleash",
    why: "Unleash is a platform for managing feature flags and rolling out features. InfoQ, Thoughtworks and Martin Fowler are sources of software architecture guidance."
  },
  {
    choices: [
      ["TDD", "Test-Driven Development", null],
      ["BDD", "Behavior-Driven Development", null],
      ["RDD", "Résumé-Driven Development", null],
      ["DDD", "Domain-Driven Design", null]
    ],
    odd: "RDD",
    why: 'Résumé-Driven Development is an unorthodox way to pick your tech stack. You choose what looks good on your CV. <a href="https://arxiv.org/abs/2101.12703" target="_blank" rel="noopener">Read the study on arXiv</a>.'
  }
];

const get = selector => document.querySelector(selector);
const deck = get("#deck");

const answers = get("dialog");
const letters = "ABCDE";
let index = 0;
let finished = false;
let picks = [];
let revealed = [];

function start() {
  index = 0;
  finished = false;
  picks = [];
  revealed = [];
  render();
}

function render() {
  const { choices } = rounds[index];
  get("#stage").textContent = "quiz";
  get("#round").innerHTML = '<span>' + (index + 1) + ' / ' + rounds.length + '</span>' +
    rounds.map((_, i) => i <= index ? '<b class="lit"></b>' : '<b></b>').join("");
  get("h1").innerHTML = 'Find the <em>odd one</em>';
  get("#prompt").hidden = true;
  get("#review").hidden = true;
  deck.innerHTML = "";
  deck.classList.toggle("five", choices.length === 5);
  choices.forEach(([key, name, logo = key + ".svg"], i) => {
    const tile = document.createElement("button");
    tile.className = "tile " + key;
    const mark = logo === null
      ? '<span class="acronym">' + key + '</span>'
      : '<img src="logos/' + logo + '" alt="" draggable="false">';
    tile.innerHTML = '<span class="face front">' + mark + '</span>' +
      '<span class="face reverse">' + mark + '<b>' + name + '</b></span>' +
      '<span class="letter">' + letters[i] + '</span>';
    tile.onclick = () => choose(i);
    deck.append(tile);
  });
  get("#controls").innerHTML = (index ? '<button id="back">Previous</button>' : '') +
    '<button id="advance" class="primary"></button>';
  if (index) get("#back").onclick = back;
  get("#advance").onclick = advance;
  updateTiles();
}

function updateTiles() {
  const { choices, odd, why } = rounds[index];
  const answer = choices.findIndex(([key]) => key === odd);
  const open = Boolean(revealed[index]);
  Array.from(deck.children).forEach((tile, i) => {
    const [key, name, logo] = choices[i];
    const label = logo === null ? (open ? key + ", " + name : key) : name;
    tile.setAttribute("aria-label", letters[i] + ". " + label);
    tile.disabled = open;
    tile.classList.toggle("picked", picks[index] === i);
    tile.classList.toggle("winner", open && i === answer);
    tile.classList.toggle("open", open);
    tile.setAttribute("aria-pressed", picks[index] === i);
  });
  get("#result").innerHTML = open
    ? '<strong>' + letters[answer] + ' · ' + choices[answer][1] + '</strong> &nbsp; ' + why
    : picks[index] === undefined ? "" : "Team pick · " + letters[picks[index]];
  if (open && picks[index] !== undefined) {
    const hit = picks[index] === answer;
    const reactions = hit ? ["Nailed it!", "Ship it!", "Clean build!"] : ["Plot twist!", "Rollback!", "Bug spotted!"];
    get("#result").insertAdjacentHTML("afterbegin", "<b>" + reactions[index % 3] + "</b> &nbsp; ");
  }
  get("#advance").textContent = open ? (index === rounds.length - 1 ? "Finish quiz" : "Next round") : "Reveal answer";
}

function choose(i) {
  if (finished || revealed[index] || i >= rounds[index].choices.length) return;
  picks[index] = i;
  updateTiles();
}

function celebrate() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  for (let i = 0; i < 38; i++) {
    const bit = document.createElement("i");
    bit.className = "confetti";
    bit.style.left = Math.random() * 100 + "vw";
    bit.style.background = ["#e0ff65", "#ff79b7", "#fff", "#69edff"][i % 4];
    document.body.append(bit);
    const fall = bit.animate([
      {transform: "translateY(-5vh) rotate(0deg)"},
      {transform: "translateY(105vh) rotate(620deg)"}
    ], {duration: 1100 + Math.random() * 900, delay: Math.random() * 220});
    fall.onfinish = () => bit.remove();
  }
}

function advance() {
  if (finished) return;
  if (!revealed[index]) {
    revealed[index] = true;
    if (rounds[index].choices[picks[index]]?.[0] === rounds[index].odd) celebrate();
    updateTiles();
  } else if (index < rounds.length - 1) {
    index++;
    render();
  } else {
    finished = true;
    const right = rounds.filter((round, i) => round.choices[picks[i]]?.[0] === round.odd).length;
    const answered = picks.filter(Number.isInteger).length;
    const wrong = answered - right;
    const skipped = rounds.length - answered;
    celebrate();
    get("#review").hidden = false;
    get("#prompt").hidden = false;
    get("#stage").textContent = "Done";
    get("#round").textContent = "Quiz complete";
    get("h1").innerHTML = 'That’s a <em>wrap!</em>';
    get("#prompt").textContent = right + " right · " + wrong + " wrong · " + skipped + " skipped";
    deck.innerHTML = "";
    get("#result").textContent = "";
    get("#controls").innerHTML = '<button id="back">Previous</button><button class="primary" id="again">Play again</button>';
    get("#again").onclick = start;
    get("#back").onclick = back;
  }
}

function back() {
  if (!finished && index > 0) index--;
  finished = false;
  render();
}

get("#home").onclick = start;
get("ol").innerHTML = rounds.map(({ choices, odd, why }) => {
  const answer = choices.findIndex(([key]) => key === odd);
  return "<li><strong>" + letters[answer] + " · " + choices[answer][1] + "</strong><br>" + why + "</li>";
}).join("");
get("#review").onclick = () => answers.showModal();
get("#close").onclick = () => answers.close();
get("#full").hidden = !document.fullscreenEnabled;
get("#full").onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
document.onfullscreenchange = () => get("#full").textContent = document.fullscreenElement ? "Exit full screen" : "Full screen";
document.onkeydown = event => {
  if (answers.open || event.repeat || event.metaKey || event.ctrlKey || event.altKey) return;
  const letter = event.key.length === 1 ? letters.indexOf(event.key.toUpperCase()) : -1;
  if (letter >= 0) choose(letter);
  if (event.key === "Enter" && !event.target.closest("button")) advance();
  if (event.key === "ArrowRight") advance();
  if (event.key === "ArrowLeft") back();
};
start();
