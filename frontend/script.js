const tokenAbi = [
  "function balanceOf(address) view returns (uint256)",
  "function transfer(address,uint256) returns (bool)",
  "function approve(address,uint256) returns (bool)",
  "function allowance(address,address) view returns (uint256)",
  "function claim()",
  "function nextClaimTime(address) view returns (uint256)"
];

const nftAbi = [
  "function mint(uint8) returns (uint256)",
  "function price(uint8) view returns (uint256)",
  "function balanceOf(address) view returns (uint256)",
  "function tokenOfOwnerByIndex(address,uint256) view returns (uint256)",
  "function tokenURI(uint256) view returns (string)"
];

const TIERS = [
  { name: "RUNNER", color: "#00f0ff", perk: "Street-level grid access" },
  { name: "HACKER", color: "#ff2bd6", perk: "Corporate firewall bypass" },
  { name: "OVERLORD", color: "#f5ff00", perk: "Full control of the grid" }
];

const $ = (id) => document.getElementById(id);
let provider, signer, account, token, nft, timer;

function toast(msg, bad) {
  const t = $("toast");
  t.textContent = msg;
  t.className = "show" + (bad ? " bad" : "");
  clearTimeout(t._h);
  t._h = setTimeout(() => (t.className = ""), 4500);
}

function short(a) {
  return a.slice(0, 6) + "..." + a.slice(-4);
}

function fmt(v) {
  return Number(ethers.formatEther(v)).toLocaleString(undefined, { maximumFractionDigits: 2 });
}

async function ensureNetwork() {
  const hex = "0x" + CONFIG.chainId.toString(16);
  try {
    await window.ethereum.request({ method: "wallet_switchEthereumChain", params: [{ chainId: hex }] });
  } catch (e) {
    throw new Error("Please switch MetaMask to the Sepolia network");
  }
}

async function connect() {
  if (!window.ethereum) return toast("MetaMask not found. Install it first.", true);
  if (/^0x0+$/.test(CONFIG.token)) return toast("Contracts not deployed. Run the deploy script first.", true);
  try {
    await window.ethereum.request({ method: "eth_requestAccounts" });
    await ensureNetwork();
    provider = new ethers.BrowserProvider(window.ethereum);
    signer = await provider.getSigner();
    account = await signer.getAddress();
    token = new ethers.Contract(CONFIG.token, tokenAbi, signer);
    nft = new ethers.Contract(CONFIG.nft, nftAbi, signer);
    $("connect").textContent = short(account);
    $("account").textContent = account;
    const net = await provider.getNetwork();
    $("network").textContent = net.name === "sepolia" ? "SEPOLIA TESTNET" : "CHAIN " + net.chainId;
    await refresh();
    toast("Wallet connected");
  } catch (e) {
    toast(e.shortMessage || e.message, true);
  }
}

async function run(label, fn) {
  try {
    toast(label + "...");
    const tx = await fn();
    await tx.wait();
    toast(label + " confirmed");
    await refresh();
  } catch (e) {
    toast(e.reason || e.shortMessage || e.message, true);
  }
}

async function refresh() {
  if (!account) return;
  const bal = await token.balanceOf(account);
  $("balance").textContent = fmt(bal) + " NEON";
  startCooldown(Number(await token.nextClaimTime(account)));
  await renderVault();
}

function startCooldown(next) {
  clearInterval(timer);
  const btn = $("claim");
  const label = $("cooldown");
  const tick = () => {
    const left = next - Math.floor(Date.now() / 1000);
    if (left > 0) {
      btn.disabled = true;
      const m = Math.floor(left / 60);
      const s = left % 60;
      label.textContent = "Next claim in " + m + "m " + String(s).padStart(2, "0") + "s";
    } else {
      btn.disabled = false;
      label.textContent = "Faucet ready";
      clearInterval(timer);
    }
  };
  tick();
  timer = setInterval(tick, 1000);
}

function renderShop() {
  const shop = $("shop");
  shop.innerHTML = "";
  const costs = [50, 150, 300];
  TIERS.forEach((t, i) => {
    const el = document.createElement("div");
    el.className = "card";
    el.style.setProperty("--c", t.color);
    el.innerHTML = `<h3>${t.name}</h3><p class="hint">${t.perk}</p><p class="price">${costs[i]} NEON</p><button class="btn">RECRUIT</button>`;
    el.querySelector("button").onclick = () => mintTier(i);
    shop.appendChild(el);
  });
}

async function mintTier(tier) {
  if (!account) return toast("Connect your wallet first", true);
  try {
    const cost = await nft.price(tier);
    if ((await token.balanceOf(account)) < cost) return toast("Not enough NEON. Use the faucet.", true);
    const allowance = await token.allowance(account, CONFIG.nft);
    if (allowance < cost) {
      toast("Step 1/2: approve NEON...");
      const a = await token.approve(CONFIG.nft, cost);
      await a.wait();
    }
    toast("Step 2/2: minting Operative...");
    const tx = await nft.mint(tier);
    await tx.wait();
    toast("Operative recruited");
    await refresh();
  } catch (e) {
    toast(e.reason || e.shortMessage || e.message, true);
  }
}

async function renderVault() {
  const vault = $("vault");
  const n = Number(await nft.balanceOf(account));
  if (n === 0) {
    vault.innerHTML = '<p class="hint">No operatives yet. Recruit one above.</p>';
    return;
  }
  vault.innerHTML = "";
  for (let i = 0; i < n; i++) {
    const id = await nft.tokenOfOwnerByIndex(account, i);
    const uri = await nft.tokenURI(id);
    const meta = JSON.parse(atob(uri.split(",")[1]));
    const tier = TIERS.find((t) => t.name === meta.attributes[0].value);
    const el = document.createElement("div");
    el.className = "card";
    el.style.setProperty("--c", tier.color);
    el.innerHTML = `<img src="${meta.image}" alt="${meta.name}"><h3>${meta.name}</h3>`;
    vault.appendChild(el);
  }
}

$("connect").onclick = connect;

$("claim").onclick = () => {
  if (!account) return toast("Connect your wallet first", true);
  run("Claiming NEON", () => token.claim());
};

$("send").onclick = () => {
  if (!account) return toast("Connect your wallet first", true);
  const to = $("to").value.trim();
  const amt = $("amount").value;
  if (!ethers.isAddress(to)) return toast("Invalid recipient address", true);
  if (!amt || Number(amt) <= 0) return toast("Enter a valid amount", true);
  run("Sending NEON", () => token.transfer(to, ethers.parseEther(amt)));
};

if (window.ethereum) {
  window.ethereum.on("accountsChanged", () => location.reload());
  window.ethereum.on("chainChanged", () => location.reload());
}

renderShop();

(function rain() {
  const c = $("rain");
  const ctx = c.getContext("2d");
  const size = 16;
  let cols, drops;
  function setup() {
    c.width = innerWidth;
    c.height = innerHeight;
    cols = Math.floor(c.width / size);
    drops = Array.from({ length: cols }, () => Math.random() * -50);
  }
  setup();
  addEventListener("resize", setup);
  const chars = "01NEONGRID<>/{}$#";
  setInterval(() => {
    ctx.fillStyle = "rgba(5, 2, 15, 0.12)";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = "#00f0ff";
    ctx.font = size + "px monospace";
    drops.forEach((y, i) => {
      ctx.fillText(chars[Math.floor(Math.random() * chars.length)], i * size, y * size);
      drops[i] = y * size > c.height && Math.random() > 0.975 ? 0 : y + 1;
    });
  }, 60);
})();
