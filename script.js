// --- HAUTEUR DE L'ÉCRAN ---
// Firefox sur Android ne recalcule pas toujours les tailles en dvh après une rotation.
// On mesure donc nous-mêmes 1 % de la hauteur visible, et on la donne au CSS (variable --h),
// au chargement et à chaque changement de taille ou d'orientation.
function mesurerHauteur() {
  document.documentElement.style.setProperty("--h", window.innerHeight / 100 + "px");
}
mesurerHauteur();
window.addEventListener("resize", mesurerHauteur);
screen.orientation.addEventListener("change", function () {
  setTimeout(mesurerHauteur, 300); // petit délai : laisser la rotation se terminer
});

const boutons = document.querySelectorAll(".nav-btn");

boutons.forEach(function (bouton) {
  bouton.addEventListener("click", function () {
    setTimeout(function () {
      const ecranActuel = document.querySelector(".screen.active");
      const ecranCible = document.getElementById(bouton.dataset.target);

      ecranActuel.classList.remove("active");
      ecranCible.classList.add("active");
    }, 150); // court délai : juste le temps de voir le bouton réagir
  });
});

const bootBouton = document.getElementById("boot-btn");

bootBouton.addEventListener("click", function () {
  document.documentElement.requestFullscreen().then(function () {
    screen.orientation.lock("landscape");

    const ecranBoot = document.getElementById("boot");
    const ecranSignIn = document.getElementById("signin");

    ecranBoot.classList.remove("active");
    ecranSignIn.classList.add("active");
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
    document.getElementById("programme").textContent =
      "PROGRAM : " + programmeChoisi;
  });
});

// --- RUN PROGRAM : lance le programme choisi ---
const runBouton = document.getElementById("btn-run");

runBouton.addEventListener("click", function () {
  if (programmeChoisi !== "") {
    croissance = 70;
    document.getElementById("etat-timeline").textContent = "TIMELINE STABLE";
    const ecranActuel = document.querySelector(".screen.active");
    const ecranProgramme = document.getElementById(
      programmeChoisi.toLowerCase(),
    );

    ecranActuel.classList.remove("active");
    ecranProgramme.classList.add("active");
  } else {
    const texteProgramme = document.getElementById("programme");
    texteProgramme.classList.add("alerte");

    setTimeout(function () {
      texteProgramme.classList.remove("alerte");
    }, 900);
  }
});

const cacheBouton = document.getElementById("btn-cache");
cacheBouton.addEventListener("click", function () {
  programmeChoisi = "";
  const texteProgramme = document.getElementById("programme");
  texteProgramme.textContent = "CACHE CLEARED";
  setTimeout(function () {
    texteProgramme.textContent = "SELECT PROGRAM";
  }, 1000);
});

const okBouton = document.getElementById("ok-btn");
okBouton.addEventListener("click", function () {
  const champId = document.getElementById("agent-id");
  if (champId.value === "CANTINA") {
    const ecranLogin = document.getElementById("login");
    const ecranListe = document.getElementById("actionlist");

    ecranLogin.classList.remove("active");
    ecranListe.classList.add("active");
  } else {
    champId.value = "";
  }
});

const timelineCanvas = document.getElementById("timeline-canvas");
const crayon = timelineCanvas.getContext("2d");
let decalage = 0;
let croissance = 70;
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
    document.getElementById("timeline").classList.contains("active")
  ) {
    document.getElementById("etat-timeline").textContent = "BRANCH DETECTED";
    document.getElementById("timeline").classList.remove("active");
    document.getElementById("alerte").classList.add("active");
    croissance = 70;
  }

  dessinerTimeline();
}, 30);

// --- RACCOURCI DE TRAVAIL (pour coder plus vite) ---
// Ajoute # et l'id d'un écran à la fin de l'adresse pour l'ouvrir directement,
// par exemple http://localhost:5500/#timeline
// Live Server garde ce # quand il recharge la page : tu restes sur ton écran à chaque Ctrl+S.
// Sans #, le TemPad démarre normalement par l'écran POWER.
if (location.hash !== "") {
  const ecranDirect = document.getElementById(location.hash.slice(1));
  if (ecranDirect) {
    document.querySelector(".screen.active").classList.remove("active");
    ecranDirect.classList.add("active");
  }
}
