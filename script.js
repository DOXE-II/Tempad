// --- HAUTEUR DE L'ÉCRAN ---
// Firefox sur Android ne recalcule pas toujours les tailles en dvh après une rotation.
// On mesure donc nous-mêmes 1 % de la hauteur visible, et on la donne au CSS (variable --h),
// au chargement et à chaque changement de taille ou d'orientation.
function mesurerHauteur() {
  document.documentElement.style.setProperty(
    "--h",
    window.innerHeight / 100 + "px",
  );
}
mesurerHauteur();
window.addEventListener("resize", mesurerHauteur);
screen.orientation.addEventListener("change", function () {
  setTimeout(mesurerHauteur, 300); // petit délai : laisser la rotation se terminer
});

// --- CHANGER D'ÉCRAN ---
// le seul endroit du code qui change d'écran : il n'y en a donc jamais deux affichés
function allerVers(id) {
  document.querySelector(".screen.active").classList.remove("active");
  document.getElementById(id).classList.add("active");
}

// la transition commune : le contenu se désagrège, puis l'écran suivant s'affiche.
// Comme dans la série, le décor ne bouge pas : mini icônes, ligne du bas, logo et BACK
const decor = ".mini-icones, .statut, .energie, .logo, .nav-btn, .icones, .liste";

function transitionVers(id) {
  if (document.body.classList.contains("bloque")) {
    return; // une animation est déjà en cours
  }
  document.body.classList.add("bloque"); // les boutons ne répondent plus (voir style.css)
  const ecran = document.querySelector(".screen.active");
  // > = les enfants directs de l'écran ; pour .icones et .liste, on prend ce qu'il y a dedans
  const contenu = ecran.querySelectorAll(
    ":scope > *:not(" + decor + "), .icones > *, .liste > *",
  );
  contenu.forEach(function (element) {
    desagreger(element, 300);
  });
  setTimeout(function () {
    allerVers(id);
    remettre(contenu);
    document.body.classList.remove("bloque");
  }, 350);
}

// les listes DIRECTORY et OPTIONS : la ligne touchée reste, les autres se désagrègent
function choisirLigne(ligne, lignes, id) {
  document.body.classList.add("bloque");
  ligne.classList.add("choisi");
  lignes.forEach(function (autre) {
    if (autre !== ligne) {
      desagreger(autre, 400);
    }
  });
  setTimeout(function () {
    allerVers(id);
    ligne.classList.remove("choisi");
    remettre(lignes);
    document.body.classList.remove("bloque");
  }, 600);
}

const boutons = document.querySelectorAll(".nav-btn");

boutons.forEach(function (bouton) {
  bouton.addEventListener("click", function () {
    setTimeout(function () {
      if (bouton.dataset.target === "login") {
        allerVers("login"); // dans la série, SIGN IN passe au login sans transition
      } else {
        transitionVers(bouton.dataset.target);
      }
    }, 150); // court délai : juste le temps de voir le bouton réagir
  });
});

const bootBouton = document.getElementById("boot-btn");

bootBouton.addEventListener("click", function () {
  document.documentElement.requestFullscreen().then(function () {
    // sur PC, le verrouillage n'existe pas : catch évite l'erreur rouge dans la console
    screen.orientation.lock("landscape").catch(function () {});

    allerVers("signin");
    setTimeout(function () {
      const bulle = document.getElementById("bulle");
      bulle.textContent = "SIGN IN";
      regard = 2;
    }, 2000);
  });
});

// --- Miss Minutes en basse résolution ---
// Le SVG est dessiné dans un tout petit canvas (220 x 156 pixels), comme sur un
// vieil écran à faible résolution. Le CSS l'agrandit ensuite en gardant les gros pixels.
const missCanvas = document.getElementById("miss-canvas");
const ctx = missCanvas.getContext("2d");
const imagesMiss = {}; // les SVG déjà chargés, pour ne pas les recharger à chaque fois

function dessinerMiss(chemin) {
  // charger l'image une seule fois
  if (!imagesMiss[chemin]) {
    imagesMiss[chemin] = new Image();
    imagesMiss[chemin].src = chemin;
  }
  const img = imagesMiss[chemin];

  // si elle n'est pas encore chargée, on réessaie quand elle l'est
  if (!img.complete) {
    img.onload = function () {
      dessinerMiss(chemin);
    };
    return;
  }

  // dessiner le SVG en tout petit
  ctx.clearRect(0, 0, missCanvas.width, missCanvas.height);
  ctx.drawImage(img, 0, 0, missCanvas.width, missCanvas.height);

  // chaque pixel est soit allumé (ambre), soit éteint : pas de demi-teinte,
  // comme un vieil écran. C'est ce qui crée l'escalier et les petits trous.
  const pixels = ctx.getImageData(0, 0, missCanvas.width, missCanvas.height);
  const d = pixels.data; // 4 valeurs par pixel : rouge, vert, bleu, opacité
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] > 150) {
      d[i] = 249; // f9
      d[i + 1] = 149; // 95
      d[i + 2] = 25; // 19
      d[i + 3] = 255;
    } else {
      d[i + 3] = 0;
    }
  }
  ctx.putImageData(pixels, 0, 0);
}

let regard = 1;
let bras = "Up";
dessinerMiss("assets/Miss_Minutes_Hello_Up_01.svg");

setInterval(function () {
  if (bras === "Up") {
    bras = "Down";
  } else {
    bras = "Up";
  }

  dessinerMiss("assets/Miss_Minutes_Hello_" + bras + "_0" + regard + ".svg");
}, 500);

let programmeChoisi = "";
const choix = document.querySelectorAll(".choix");

choix.forEach(function (bouton) {
  bouton.addEventListener("click", function () {
    programmeChoisi = bouton.dataset.programme;
    viderIcones();
    document.getElementById("programme").textContent =
      "PROG: " + programmeChoisi; // court : tient dans la grille (1 lettre = 1 case, 15 cases max)
    choisirLigne(bouton, choix, "actionlist");
  });
});

// --- ICÔNES : un clic en choisit une, RUN PROGRAM la lance ---
const icones = document.querySelectorAll(".icone");

function viderIcones() {
  icones.forEach(function (icone) {
    icone.classList.remove("choisie");
  });
}

icones.forEach(function (icone) {
  icone.addEventListener("click", function () {
    viderIcones();
    icone.classList.add("choisie");
    programmeChoisi = icone.dataset.target;
    document.getElementById("programme").textContent =
      icone.querySelector(".nom").textContent;
  });
});

// --- RUN PROGRAM : lance le programme choisi ---
const runBouton = document.getElementById("btn-run");

runBouton.addEventListener("click", function () {
  if (programmeChoisi !== "") {
    croissance = 70;
    document.getElementById("etat-timeline").textContent = "TIMELINE RESET";
    setTimeout(function () {
      document.getElementById("etat-timeline").textContent = "TIMELINE STABLE";
    }, 2000);
    brancheDetectee = false;

    document.body.classList.add("bloque"); // aucun autre clic pendant l'animation
    const lignes = document.querySelectorAll("#actionlist .liste > *");

    // 1. les icônes non choisies se désagrègent
    setTimeout(function () {
      icones.forEach(function (icone) {
        if (!icone.classList.contains("choisie")) {
          desagreger(icone, 400);
        } else {
          icone.classList.add("zoom");
        }
      });
    }, 100);

    // 2. puis la liste
    setTimeout(function () {
      lignes.forEach(function (ligne) {
        desagreger(ligne, 400);
      });
    }, 400);

    // 3. puis on change d'écran et on remet tout en place pour le retour
    setTimeout(function () {
      allerVers(programmeChoisi.toLowerCase());
      document.body.classList.remove("bloque");
      remettre(icones);
      remettre(lignes);
      position = -30;
      sens = 1;
      trajets = 0;
      if (programmeChoisi === "timedoor") {
        construirePorte();
      }
      if (programmeChoisi === "personne") {
        remplirFiche(missMinutes);
      }
    }, 1000);
  } else {
    const texteProgramme = document.getElementById("programme");
    texteProgramme.classList.add("alerte");

    setTimeout(function () {
      texteProgramme.classList.remove("alerte");
    }, 900);
  }
});

// --- DÉSAGRÉGATION : un élément disparaît en petits blocs de 6 px, comme dans la série ---
function desagreger(element, duree) {
  const blocs = [];
  // un SVG n'a pas d'offsetWidth : || prend alors clientWidth à la place
  const largeur = element.offsetWidth || element.clientWidth;
  const hauteur = element.offsetHeight || element.clientHeight;
  for (let x = 0; x < largeur; x = x + 6) {
    for (let y = 0; y < hauteur; y = y + 6) {
      blocs.push("M" + x + " " + y + "h6v6h-6z"); // un carré de 6 px
    }
  }
  blocs.sort(function () {
    return Math.random() - 0.5; // mélange les blocs
  });
  const parEtape = Math.ceil(blocs.length / 10);
  // le minuteur est rangé dans l'élément : remettre() peut l'arrêter si le téléphone a du retard
  element.minuteur = setInterval(function () {
    blocs.splice(0, parEtape);
    element.style.clipPath = "path('" + blocs.join("") + "')"; // seuls les blocs restants sont visibles
    if (blocs.length === 0) {
      clearInterval(element.minuteur);
      element.style.visibility = "hidden";
    }
  }, duree / 10);
}

function remettre(elements) {
  elements.forEach(function (element) {
    clearInterval(element.minuteur);
    element.style.clipPath = "";
    element.style.visibility = "";
    element.classList.remove("zoom");
  });
}

// --- TIMEDOOR : les barres, puis BUILD (durées de la série) ---
function construirePorte() {
  const barres = document.getElementById("porte-barres");
  const texte = document.getElementById("porte-texte");
  barres.textContent = "///";
  texte.textContent = "";
  setTimeout(function () {
    texte.textContent = "BUILD";
  }, 250);
  setTimeout(function () {
    barres.textContent = "//////";
  }, 330);
}

const cacheBouton = document.getElementById("btn-cache");
cacheBouton.addEventListener("click", function () {
  programmeChoisi = "";
  viderIcones();
  const texteProgramme = document.getElementById("programme");
  texteProgramme.textContent = "CACHE CLEARED";
  setTimeout(function () {
    // seulement si rien n'a été choisi entre-temps
    if (programmeChoisi === "") {
      texteProgramme.textContent = "SELECT PROGRAM";
    }
  }, 1000);
});

// --- LOGIN : l'agent "tape" son ID ---
// on clique d'abord sur un champ, puis n'importe quelle touche y écrit la lettre suivante
let champActif = null; // le champ choisi (aucun au départ)
const champsLogin = [document.getElementById("agent-id"), document.getElementById("password")];

champsLogin.forEach(function (champ) {
  champ.addEventListener("click", function () {
    champsLogin.forEach(function (autre) {
      autre.classList.remove("actif");
    });
    champ.classList.add("actif"); // le champ choisi s'allume
    champActif = champ;
  });
});

function taperLettre() {
  if (champActif === null) {
    return; // aucun champ choisi : rien ne s'écrit
  }
  // AGENT ID reçoit CANTINA, PASSWORD reçoit 6 caractères affichés en points
  const texte = champActif.id === "agent-id" ? "CANTINA" : "******";
  // slice(0, n) = les n premières lettres : "CANTINA".slice(0, 3) donne "CAN"
  champActif.value = texte.slice(0, champActif.value.length + 1);
}

// sur PC : les touches du vrai clavier tapent aussi (seulement sur l'écran login)
document.addEventListener("keydown", function (evenement) {
  if (!document.getElementById("login").classList.contains("active")) {
    return; // pas sur le login : on ne fait rien
  }
  if (evenement.key === "Enter") {
    evenement.preventDefault();
    document.getElementById("ok-btn").click(); // Entrée = appuyer sur OK
  } else if (evenement.key.length === 1 && !evenement.ctrlKey) {
    // key.length === 1 : une lettre ou un chiffre, pas F5, Shift ou F12
    taperLettre();
  }
});

const clavier = document.getElementById("clavier");
// les 3 rangées d'un clavier suisse QWERTZ
const rangees = ["QWERTZUIOP", "ASDFGHJKL", "YXCVBNM"];
for (let r = 0; r < rangees.length; r++) {
  const rangee = document.createElement("div");
  rangee.className = "rangee";
  for (let i = 0; i < rangees[r].length; i++) {
    const touche = document.createElement("button");
    touche.className = "touche";
    touche.textContent = rangees[r][i];
    touche.addEventListener("click", taperLettre);
    rangee.appendChild(touche);
  }
  clavier.appendChild(rangee);
}

const okBouton = document.getElementById("ok-btn");
okBouton.addEventListener("click", function () {
  const champId = document.getElementById("agent-id");
  if (champId.value === "CANTINA") {
    okBouton.classList.add("valide");
    setTimeout(function () {
      allerVers("actionlist");
      okBouton.classList.remove("valide");
    }, 900);
  } else {
    champId.value = "";
  }
});

const timelineCanvas = document.getElementById("timeline-canvas");
const crayon = timelineCanvas.getContext("2d");
let decalage = 0;
let croissance = 70;
let brancheDetectee = false;
function dessinerBranche(depart, sens, ecart) {
  const yDepart = 150 + Math.sin(depart / 100 + decalage) * 20;
  crayon.strokeStyle = "#f99519";
  crayon.lineWidth = 2;
  crayon.beginPath();
  crayon.moveTo(depart, yDepart);
  crayon.quadraticCurveTo(
    depart + 60,
    yDepart,
    depart + 120,
    yDepart + sens * ecart,
  );
  crayon.stroke();
}
function dessinerTimeline() {
  crayon.clearRect(0, 0, 800, 300);
  crayon.strokeStyle = "#c8d4ff";
  crayon.lineWidth = 3;
  crayon.beginPath();
  for (let x = 0; x <= 800; x = x + 10) {
    const y = 150 + Math.sin(x / 100 + decalage) * 20;
    crayon.lineTo(x, y);
  }
  crayon.stroke();
  dessinerBranche(150, -1, 70);
  dessinerBranche(300, 1, 70);
  dessinerBranche(450, -1, 70);
  dessinerBranche(600, 1, 70);
  dessinerBranche(380, -1, croissance);
}

setInterval(function () {
  decalage = decalage + 0.01;
  croissance = croissance + 0.4;
  if (
    croissance > 130 &&
    document.getElementById("timeline").classList.contains("active") &&
    brancheDetectee === false
  ) {
    brancheDetectee = true;
    document.getElementById("etat-timeline").textContent = "BRANCH DETECTED";
    setTimeout(function () {
      // seulement si on est resté sur la timeline : BACK a pu être touché entre-temps
      if (
        document.getElementById("timeline").classList.contains("active") &&
        document.body.classList.contains("bloque") === false &&
        brancheDetectee
      ) {
        allerVers("alerte");
        croissance = 70;
        unites = 1.0; // chaque alerte repart de 1.00
      }
    }, 1500);
  }

  dessinerTimeline();
}, 30);

// --- ÉCRAN ALERTE : le graphique du TemPad ---
const alerteCanvas = document.getElementById("alerte-canvas");
const crayon2 = alerteCanvas.getContext("2d");
let unites = 1.0; // le compteur UNITS, qui monte
let defilement = 0; // position du texte REDLINE IMMINENT, qui défile
// les deux couches du logo TVA (tes SVG), chargées une fois pour être dessinées dans le canvas
const logoFonce = new Image();
logoFonce.src = "assets/Logo_TVA_02.svg";
const logoClair = new Image();
logoClair.src = "assets/Logo_TVA_01.svg";
// les 5 mini icônes de la marge gauche (01 = la plus haute, 05 = la plus basse)
const miniIcones = [];
for (let i = 1; i <= 5; i++) {
  const img = new Image();
  img.src = "assets/Mini_Icone_0" + i + ".svg";
  miniIcones.push(img);
}

// la grille de la série : 33 cases en largeur × 16 en hauteur (comptées par Damien).
// Le canvas fait 384 px de haut, donc une case = 24 px de haut.
// Sa largeur suit le format du téléphone : les cases sont un peu plus larges que hautes (CASE_L).
// Toutes les positions s'écrivent en cases : x en CASE_L, y en CASE.
// 3 * CASE_L = au début de la 4e colonne (on compte à partir de 0).
const CASE = 24;
let CASE_L = 24;

function dessinerAlerte() {
  // le canvas prend le format de l'écran (moins 15px de marge de chaque côté)
  const largeurVoulue = Math.round(
    (16 * CASE * (innerWidth - 30)) / (innerHeight - 30),
  );
  if (alerteCanvas.width !== largeurVoulue) {
    alerteCanvas.width = largeurVoulue; // seulement si le format a changé (rotation, redimensionnement)
  }
  CASE_L = alerteCanvas.width / 33;

  crayon2.clearRect(0, 0, alerteCanvas.width, alerteCanvas.height);
  crayon2.textBaseline = "middle"; // le y d'un texte = le milieu de la ligne : y = 4.5 * CASE centre le texte dans la ligne 4

  // 1. la grille : une ligne à chaque case
  crayon2.strokeStyle = "rgba(249, 149, 25, 0.2)"; // ambre transparent
  crayon2.lineWidth = 1;
  for (let c = 0; c <= 33; c++) {
    const x = Math.round(c * CASE_L);
    crayon2.beginPath();
    crayon2.moveTo(x + 0.5, 0); // + 0.5 : la ligne tombe pile sur un pixel, elle reste nette
    crayon2.lineTo(x + 0.5, 16 * CASE);
    crayon2.stroke();
  }
  for (let y = 0; y <= 16 * CASE; y = y + CASE) {
    crayon2.beginPath();
    crayon2.moveTo(0, y + 0.5);
    crayon2.lineTo(33 * CASE_L, y + 0.5);
    crayon2.stroke();
  }

  // les deux cadres : l'extérieur sur le bord du canvas,
  // celui du graphique de la colonne 3 à la colonne 32, et de la ligne 1 à la ligne 14
  crayon2.strokeStyle = "#f99519";
  crayon2.lineWidth = 2;
  crayon2.strokeRect(1, 1, 33 * CASE_L - 2, 16 * CASE - 2);
  crayon2.lineWidth = 3;
  crayon2.strokeRect(3 * CASE_L, 1 * CASE, 29 * CASE_L, 13 * CASE);

  // 2. le bandeau rouge, avec le texte qui défile (limité au cadre grâce à clip)
  crayon2.save();
  crayon2.beginPath();
  crayon2.rect(3 * CASE_L, 1 * CASE, 29 * CASE_L, 13 * CASE);
  crayon2.clip();
  crayon2.fillStyle = "#e8453c";
  crayon2.font = "34px VT323";
  crayon2.letterSpacing = "4px"; // espace en plus entre les lettres : environ 3/4 de case par lettre, comme dans la série
  crayon2.fillText(
    "REDLINE IMMINENT      REDLINE IMMINENT      REDLINE IMMINENT",
    32 * CASE_L - defilement, // part du bord droit du cadre
    2 * CASE, // centré sur la ligne de grille 2
  );
  // la barre clignote : % donne le reste d'une division (ex. 5 % 2 = 1), donc ici 0 ou 1 en alternance
  // elle occupe la demi-case sous le texte (de 2.5 à 3 cases)
  if (Math.floor(defilement / 20) % 2 === 0) {
    crayon2.fillRect(3 * CASE_L + 2, 2.5 * CASE, 29 * CASE_L - 4, 0.5 * CASE); // avant restore : sinon restore remet l'ancienne couleur (orange)
  }
  crayon2.restore();

  // 3. la timeline de l'individu : une ligne bleue presque plate, vers la ligne 10,
  // avec une bosse vers la colonne 9.5 (Math.exp fait une bosse arrondie, qui retombe à plat de chaque côté)
  crayon2.strokeStyle = "#c8d4ff";
  crayon2.lineWidth = 3;
  crayon2.beginPath();
  for (let x = 3 * CASE_L; x <= 32 * CASE_L; x = x + 8) {
    crayon2.lineTo(
      x,
      9.95 * CASE -
        1.15 * CASE * Math.exp(-(((x - 9.5 * CASE_L) / (5.5 * CASE_L)) ** 2)),
    );
  }
  crayon2.stroke();

  // 4. la branche orange, qui part de la ligne bleue à la colonne 18 et s'éloigne quand les UNITS montent
  const xDepart = 18 * CASE_L;
  const yDepart =
    9.95 * CASE -
    1.15 * CASE * Math.exp(-(((xDepart - 9.5 * CASE_L) / (5.5 * CASE_L)) ** 2));
  crayon2.strokeStyle = "#f99519";
  crayon2.lineWidth = 6;
  crayon2.save();
  crayon2.beginPath();
  crayon2.rect(3 * CASE_L, 3 * CASE, 29 * CASE_L, 11 * CASE); // la branche reste sous la barre rouge
  crayon2.clip();
  crayon2.beginPath();
  crayon2.moveTo(xDepart, yDepart);
  // par UNIT : 6.6 cases vers la droite, 5.75 cases vers le haut (mesuré dans la série) ; part de zéro quand unites = 1
  crayon2.lineTo(
    xDepart + (unites - 1) * 6.6 * CASE_L,
    yDepart - (unites - 1) * 5.75 * CASE,
  );
  crayon2.stroke();
  crayon2.restore(); // enlève le clip

  // 5. le compteur UNITS, en haut à gauche (colonne 3.5, lignes 4 et 5)
  crayon2.fillStyle = "#ffe2b0"; // crème : dans la série, le chiffre est plus clair que l'ambre
  crayon2.font = "36px VT323";
  crayon2.letterSpacing = "4px";
  crayon2.shadowColor = "#f99519"; // la lueur : sa couleur
  crayon2.shadowBlur = 12; // la lueur : la taille du flou
  crayon2.fillText(unites.toFixed(2), 3.5 * CASE_L, 4.5 * CASE); // toFixed(n) : n chiffres après la virgule
  crayon2.shadowBlur = 0; // on coupe la lueur : UNITS et la suite n'en ont pas
  // petit texte : une demi-case par lettre. Une lettre de 20px fait 8 px de large,
  // on ajoute l'espace qui manque pour arriver à une demi-case (4 px quand la case fait 24 px)
  crayon2.font = "20px VT323";
  crayon2.letterSpacing = CASE_L / 2 - 8 + "px";
  crayon2.fillText("UNITS", 3.5 * CASE_L, 5.5 * CASE);

  // 6. les petits textes et les graduations (une demi-case par lettre)
  crayon2.fillStyle = "#f99519"; // on revient à l'ambre
  // bord droit, une ligne sur deux
  crayon2.fillText("02", 30 * CASE_L, 4.5 * CASE);
  crayon2.fillText("03", 30 * CASE_L, 6.5 * CASE);
  crayon2.fillText("04", 30 * CASE_L, 8.5 * CASE);
  // les 9 graduations : toutes sur la ligne 11, sous la ligne bleue, une toutes les 2 cases
  crayon2.fillText("80", 3.5 * CASE_L, 11 * CASE);
  crayon2.fillText("60", 5.5 * CASE_L, 11 * CASE);
  crayon2.fillText("40", 7.5 * CASE_L, 11 * CASE);
  crayon2.fillText("20", 15.5 * CASE_L, 11 * CASE);
  crayon2.fillText("00", 17.5 * CASE_L, 11 * CASE); // pile sous le départ de la branche
  crayon2.fillText("20", 19.5 * CASE_L, 11 * CASE);
  crayon2.fillText("40", 26.5 * CASE_L, 11 * CASE);
  crayon2.fillText("60", 28.5 * CASE_L, 11 * CASE);
  crayon2.fillText("80", 30.5 * CASE_L, 11 * CASE);
  // sous le cadre : la dernière ligne (15)
  crayon2.fillText("04.12.1985", 0.5 * CASE_L, 15.5 * CASE);
  crayon2.fillText("8021.199 // 1122.991", 7.5 * CASE_L, 15.5 * CASE); // 2 cases après la date, comme sur ACTION LIST
  crayon2.fillText("E:90.5Gc", 28.5 * CASE_L, 15.5 * CASE);
  // en bas, dans le cadre : gris-bleu clair, comme dans la série
  crayon2.fillStyle = "#c8d4ff";
  crayon2.fillText("TIMELINE MAG: 03.55.8674.1122", 3.5 * CASE_L, 12 * CASE);
  crayon2.fillText("TIMELINE SEGMENT: 616.432", 3.5 * CASE_L, 13 * CASE);
  crayon2.fillText("906.20 ..", 24.5 * CASE_L, 13 * CASE);
  crayon2.letterSpacing = "0px";

  // 7. le logo TVA, à cheval sur le coin bas-droit du cadre (lignes 13 à 14.5).
  // Sa taille reste en CASE (pas en CASE_L) pour ne pas déformer le logo :
  // il dépasse de 0.7 case à droite du trait du cadre (colonne 32)
  const xLogo = 32 * CASE_L - 2.5 * CASE;
  crayon2.clearRect(xLogo - 0.25 * CASE, 12.75 * CASE, 3.6 * CASE, 2 * CASE); // efface le coin du cadre et la grille derrière le logo
  crayon2.shadowColor = "#9c441c";
  crayon2.shadowBlur = 2;
  crayon2.drawImage(logoFonce, xLogo, 13 * CASE, 3.2 * CASE, 1.5 * CASE); // 3.2 / 1.5 : la proportion du logo (619 / 290)
  crayon2.shadowColor = "#f99519";
  crayon2.shadowBlur = 4;
  crayon2.drawImage(logoClair, xLogo, 13 * CASE, 3.2 * CASE, 1.5 * CASE);
  crayon2.shadowBlur = 0;

  // 8. les 5 mini icônes : colonne 1, lignes 5, 7, 9, 11 et 13 (une case vide entre chaque)
  // chaque icône est carrée (0.7 case) et centrée dans sa case, comme sur ACTION LIST
  for (let i = 0; i < 5; i++) {
    const hauteur = i === 0 ? 0.7 * CASE : 0.7 * CASE * (6 / 7); // l'icône 01 est carrée, les autres font 7 x 6 cases
    crayon2.drawImage(
      miniIcones[i],
      1.5 * CASE_L - 0.35 * CASE,
      (5 + 2 * i) * CASE + (CASE - hauteur) / 2,
      0.7 * CASE,
      hauteur,
    );
  }
}

setInterval(function () {
  // on n'anime que si l'écran ALERTE est affiché
  if (document.getElementById("alerte").classList.contains("active")) {
    unites = unites + 0.005;
    defilement = defilement + 2;
    if (defilement > 1600) {
      defilement = 0; // le texte repart de la droite
    }
    dessinerAlerte();
  }
}, 30);

const resetBouton = document.getElementById("btn-reset");
resetBouton.addEventListener("click", function () {
  croissance = 70;
  brancheDetectee = false;
  allerVers("timeline");
  document.getElementById("etat-timeline").textContent = "TIMELINE RESET";
  setTimeout(function () {
    document.getElementById("etat-timeline").textContent = "TIMELINE STABLE";
  }, 2000);
});

// --- ANALYSIS : les mots apparaissent un par un, dans le désordre (data-delai dans le HTML) ---
const mots = document.querySelectorAll("#objet .mot");

function afficherMots() {
  mots.forEach(function (mot) {
    mot.style.visibility = "hidden";
    setTimeout(function () {
      mot.style.visibility = "visible";
    }, mot.dataset.delai);
  });
}

// --- ÉCRAN SCANNER : le bloc lumineux fait des allers-retours ---
let position = -30; // en %, le bord gauche du bloc
let sens = 1; // 1 = vers la droite, -1 = vers la gauche
let trajets = 0;
const bloc = document.getElementById("bloc-scan");

setInterval(function () {
  // BACK touché = écran bloqué : le scan s'arrête aussi
  if (
    document.getElementById("scanner").classList.contains("active") &&
    document.body.classList.contains("bloque") === false
  ) {
    position = position + 5 * sens;
    bloc.style.left = position + "%";
    bloc.style.transform = "scaleX(" + sens + ")"; // la traînée reste derrière le bloc
    if (position >= 100 || position <= -30) {
      sens = -sens;
      trajets = trajets + 1;
      // après 2 allers-retours, le scan est fini
      if (trajets === 4) {
        allerVers("objet");
        afficherMots();
      }
    }
  }
}, 30);

// --- FICHE PERSONNE : une personne = un objet, remplirFiche() l'affiche dans la page ---
const hunterC20 = {
  nom: "HUNTER C20",
  statut: "DECEASED",
  photo: "",
  date1: "03.15.2050",
  date2: "11.08.1537",
  date3: "07.13.1979",
};

const missMinutes = {
  nom: "MISS MINUTES",
  statut: "ACTIVE",
  photo: "assets/Miss_Minutes_Hello_Up_01.svg",
  date1: "04.12.1985",
  date2: "07.04.1776",
  date3: "10.31.2023",
};

const variant = {
  nom: "LOKI L1130",
  statut: "ESCAPED",
  photo: "",
  date1: "04.12.2012",
  date2: "06.01.1985",
  date3: "03.12.2050",
};

function remplirFiche(personne) {
  document.getElementById("personne-nom").textContent = personne.nom;
  document.getElementById("personne-photo").src = personne.photo;
  document.getElementById("personne-statut").textContent = personne.statut;
  document.getElementById("personne-date1").textContent = personne.date1;
  document.getElementById("personne-date2").textContent = personne.date2;
  document.getElementById("personne-date3").textContent = personne.date3;
}

remplirFiche(missMinutes);

// --- DETECTION : toucher VARIANT DETECTED ouvre la fiche du variant ---
const variantBouton = document.getElementById("btn-variant");
variantBouton.addEventListener("click", function () {
  remplirFiche(variant);
  transitionVers("personne");
});

// --- DIRECTORY : le dossier touché ouvre sa page ---
const dossiers = document.querySelectorAll(".dossier-choix");
dossiers.forEach(function (dossier) {
  dossier.addEventListener("click", function () {
    if (dossier.dataset.target === "personne") {
      remplirFiche(hunterC20);
    }
    choisirLigne(dossier, dossiers, dossier.dataset.target);
  });
});

// --- SKETCH : dessiner au doigt ---
const dessinCanvas = document.getElementById("dessin-canvas");
const crayon3 = dessinCanvas.getContext("2d");

// 1 pixel du canvas = 1 pixel de l'écran : le trait tombe pile sous le doigt
function ajusterDessin() {
  dessinCanvas.width = window.innerWidth - 36;
  dessinCanvas.height = window.innerHeight - 36;
}
ajusterDessin();
window.addEventListener("resize", ajusterDessin);

let dessine = false; // vrai tant que le doigt touche l'écran

// le doigt se pose : on règle le trait (celui de la série) et on commence un tracé
dessinCanvas.addEventListener("pointerdown", function (evenement) {
  dessine = true;
  crayon3.strokeStyle = "#ffb347";
  crayon3.lineWidth = 6;
  crayon3.lineCap = "round";
  crayon3.beginPath();
  crayon3.moveTo(evenement.offsetX, evenement.offsetY);
});

// le doigt glisse : un petit trait jusqu'à sa nouvelle position
dessinCanvas.addEventListener("pointermove", function (evenement) {
  if (dessine) {
    crayon3.lineTo(evenement.offsetX, evenement.offsetY);
    crayon3.stroke();
    // on repart d'ici : sinon tout le tracé est redessiné à chaque mouvement
    crayon3.beginPath();
    crayon3.moveTo(evenement.offsetX, evenement.offsetY);
  }
});

// le doigt se lève (sur window : même s'il est sorti de la toile)
window.addEventListener("pointerup", function () {
  dessine = false;
});

const effacerBouton = document.getElementById("btn-effacer");
effacerBouton.addEventListener("click", function () {
  crayon3.clearRect(0, 0, dessinCanvas.width, dessinCanvas.height);
});

// --- RACCOURCI DE TRAVAIL (pour coder plus vite) ---
// Ajoute # et l'id d'un écran à la fin de l'adresse pour l'ouvrir directement,
// par exemple http://localhost:5500/#timeline
// Live Server garde ce # quand il recharge la page : tu restes sur ton écran à chaque Ctrl+S.
// Sans #, le TemPad démarre normalement par l'écran POWER.
if (location.hash !== "") {
  const idDirect = location.hash.slice(1);
  if (document.getElementById(idDirect)) {
    allerVers(idDirect);
  }
}
