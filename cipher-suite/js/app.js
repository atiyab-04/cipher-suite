const $ = id => document.getElementById(id);
const select = $("cipher");
const fieldsBox = $("fields");
const keyMsg = $("msg");
const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

// fill the dropdown from the registry
CIPHERS.forEach(c => select.add(new Option(c.name, c.id)));
const current = () => CIPHERS.find(c => c.id === select.value);

/* ---------- key fields ---------- */
function renderFields() {
  const c = current();
  fieldsBox.innerHTML = c.fields.map(f =>
    `<div><label for="f_${f.id}">${f.label}</label>` +
    `<input id="f_${f.id}" type="${f.type}"${f.type === "number" ? ' step="1"' : ""}>` +
    (f.hint ? `<small>${f.hint}</small>` : "") + `</div>`).join("");
  showMsg(keyMsg, "");
  updateTable();
  renderInfo();
}

function readKey() {
  const key = {};
  current().fields.forEach(f => {
    const v = $("f_" + f.id).value;
    key[f.id] = f.type === "number" ? parseInt(v, 10) : v;
  });
  return key;
}

/* ---------- messages ---------- */
function showMsg(el, text) {
  el.textContent = text;
  el.classList.remove("shake");
  void el.offsetWidth;               // restart the animation
  if (text) el.classList.add("shake");
}

/* ---------- encrypt and decrypt ---------- */
function formatOutput(text) {
  if (!$("keepOthers").checked) text = text.replace(/[^A-Za-z]/g, "");
  if ($("upper").checked) text = text.toUpperCase();
  return text;
}

function run(decrypt) {
  const cipher = current();
  const input = $(decrypt ? "decIn" : "encIn");
  const output = $(decrypt ? "decOut" : "encOut");
  const panelMsg = $(decrypt ? "decMsg" : "encMsg");

  const error = cipher.validate(readKey());
  if (error) {
    showMsg(keyMsg, "The key you have entered is invalid please enter the valid key. " + error);
    return;
  }
  showMsg(keyMsg, "");

  if (!input.value.trim()) {
    showMsg(panelMsg, "Please enter some text first.");
    return;
  }
  showMsg(panelMsg, "");

  const key = readKey();
  const result = decrypt ? cipher.decrypt(input.value, key) : cipher.encrypt(input.value, key);
  output.textContent = formatOutput(result);
  output.classList.remove("show");
  void output.offsetWidth;
  output.classList.add("show");
}
$("enc").onclick = () => run(false);
$("dec").onclick = () => run(true);

/* ---------- lookup table ---------- */
function updateTable() {
  const c = current();
  const panel = $("tablePanel");
  panel.style.display = c.showTable ? "" : "none";
  if (!c.showTable) return;

  const key = readKey();
  if (c.validate(key)) {
    $("table").innerHTML = '<tr><td class="note">Enter a valid key to see the table.</td></tr>';
    return;
  }
  const mapped = c.encrypt(ALPHABET, key);
  const top = [...ALPHABET].map(ch => `<td>${ch}</td>`).join("");
  const bottom = [...mapped].map(ch => `<td>${ch}</td>`).join("");
  $("table").innerHTML = `<tr>${top}</tr><tr>${bottom}</tr>`;
}
fieldsBox.addEventListener("input", () => { showMsg(keyMsg, ""); updateTable(); });

/* ---------- about this cipher ---------- */
function renderInfo() {
  const info = current().info;
  const box = $("info");
  $("infoPanel").style.display = info ? "" : "none";
  box.innerHTML = "";
  if (!info) return;
  const items = [
    ["What is the " + current().name + "?", info.about],
    ["How to encrypt?", info.encrypt],
    ["How to decrypt?", info.decrypt],
    ["How secure is it?", info.security]
  ];
  items.forEach(([q, a], i) => {
    if (!a) return;
    const d = document.createElement("details");
    if (i === 0) d.open = true;
    const s = document.createElement("summary");
    s.textContent = q;
    const p = document.createElement("p");
    p.textContent = a;
    d.append(s, p);
    box.appendChild(d);
  });
}

/* ---------- copy and paste buttons ---------- */
const textOf = el => ("value" in el ? el.value : el.textContent);

function flash(button, label) {
  const old = button.dataset.label || button.textContent;
  button.dataset.label = old;
  button.textContent = label;
  button.classList.add("done");
  setTimeout(() => { button.textContent = old; button.classList.remove("done"); }, 1400);
}
function fallbackCopy(text) {
  const t = document.createElement("textarea");
  t.value = text;
  document.body.appendChild(t);
  t.select();
  document.execCommand("copy");
  document.body.removeChild(t);
}
function copyText(text, button) {
  if (!text) { flash(button, "Empty"); return; }
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).then(
      () => flash(button, "Copied"),
      () => { fallbackCopy(text); flash(button, "Copied"); }
    );
  } else {
    fallbackCopy(text);
    flash(button, "Copied");
  }
}

document.querySelectorAll("[data-copy]").forEach(b => {
  b.onclick = () => copyText(textOf($(b.dataset.copy)), b);
});
document.querySelectorAll("[data-paste]").forEach(b => {
  b.onclick = async () => {
    try {
      $(b.dataset.paste).value = await navigator.clipboard.readText();
      flash(b, "Pasted");
    } catch (err) {
      const msg = b.dataset.paste === "decIn" ? $("decMsg") : $("encMsg");
      showMsg(msg, "Your browser blocked the Paste button. Click the box and press Ctrl+V instead.");
    }
  };
});

select.onchange = renderFields;
renderFields();