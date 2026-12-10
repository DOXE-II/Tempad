const boutons = document.querySelectorAll(".nav-btn");

boutons.forEach(function (bouton) {
  bouton.addEventListener("click", function () {
    setTimeout(function () {
      const ecranActuel = document.querySelector(".screen.active");
      const ecranCible = document.getElementById(bouton.dataset.target);

      ecranActuel.classList.remove("active");
      ecranCible.classList.add("active");
    }, 800);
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

const missImg = document.getElementById("miss-img");
let regard = 1;
let bras = "Up";

setInterval(function () {
  if (bras === "Up") {
    bras = "Down";
  } else {
    bras = "Up";
  }
  missImg.src = "assets/Miss_Minutes_Hello_" + bras + "_0" + regard + ".png";
}, 500);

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
