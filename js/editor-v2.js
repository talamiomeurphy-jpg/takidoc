/* Éditeur v2 : gras / italique / souligné et éléments facultatifs.
   Le chargement, le paiement et le téléchargement restent dans editor.js. */
const canvas = document.getElementById('document-canvas');
const cle = 'takidoc:v2:masques:' + location.search;
let masques = [];
try { masques = JSON.parse(localStorage.getItem(cle)) || []; } catch (_) {}

/* ---- Barre de mise en forme ---- */
const barre = document.createElement('div');
barre.className = 'v2-barre';
barre.hidden = true;
[['bold', '<b>G</b>', 'Gras'], ['italic', '<i>I</i>', 'Italique'], ['underline', '<u>S</u>', 'Souligné'],
 ['undo', '↶', 'Annuler'], ['redo', '↷', 'Rétablir']].forEach(([commande, texte, nom]) => {
  const b = document.createElement('button');
  b.type = 'button'; b.innerHTML = texte; b.title = nom; b.setAttribute('aria-label', nom);
  b.addEventListener('pointerdown', e => e.preventDefault()); // garde la sélection
  b.addEventListener('click', () => {
    document.execCommand('styleWithCSS', false, false);
    document.execCommand(commande);
    document.activeElement?.dispatchEvent(new Event('input', { bubbles: true }));
  });
  barre.appendChild(b);
});
document.body.appendChild(barre);
const zoneActive = () => document.activeElement?.closest?.('#document-canvas [contenteditable="true"]');
const majBarre = () => { barre.hidden = !zoneActive(); };
document.addEventListener('focusin', majBarre);
document.addEventListener('focusout', () => setTimeout(majBarre, 150));

/* ---- Éléments facultatifs : <div data-optional="Cadre de la photo"> ---- */
const panneau = document.createElement('div');
panneau.className = 'v2-options';
document.getElementById('tab-design')?.appendChild(panneau);
let signature = '';
function appliquer() {
  const elements = [...canvas.querySelectorAll('[data-optional]')];
  const noms = [...new Set(elements.map(el => el.dataset.optional))];
  elements.forEach(el => {
    const voulu = masques.includes(el.dataset.optional) ? 'none' : '';
    if (el.style.display !== voulu) el.style.display = voulu;
  });
  if (noms.join('|') === signature) return;
  signature = noms.join('|');
  panneau.textContent = '';
  if (!noms.length) return;
  const titre = document.createElement('h4');
  titre.textContent = 'Afficher sur le document';
  panneau.appendChild(titre);
  noms.forEach(nom => {
    const label = document.createElement('label');
    const case_ = document.createElement('input');
    case_.type = 'checkbox';
    case_.checked = !masques.includes(nom);
    case_.addEventListener('change', () => {
      masques = case_.checked ? masques.filter(n => n !== nom) : [...masques, nom];
      try { localStorage.setItem(cle, JSON.stringify(masques)); } catch (_) {}
      appliquer();
    });
    label.append(case_, ' ' + nom);
    panneau.appendChild(label);
  });
}
new MutationObserver(appliquer).observe(canvas, { childList: true, subtree: true });
appliquer();