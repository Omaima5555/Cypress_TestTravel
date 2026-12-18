describe("Module Login", () => {

  // Préparer l'environnement avant chaque test
  beforeEach(() => {

    // Intercepter la requête d'authentification
    cy.intercept("POST", "**/login.pl*")
      .as("loginRequest");

    // Ouvrir la page Web Tours
    cy.visit("/WebTours/index.htm");

  });


  // Fonction d'authentification
  function authentifier(username, password) {

    // Saisir le nom d'utilisateur
    cy.nav().find("input[name='username']")
      .should("be.visible")
      .clear()
      .type(username);

    // Saisir le mot de passe sans l'afficher dans les logs
    cy.nav().find("input[name='password']")
      .should("be.visible")
      .clear()
      .type(password, { log: false });

    // Cliquer sur le bouton Login
    cy.nav().find("input[name='login']")
      .click();

    // Attendre la réponse du serveur
    cy.wait("@loginRequest");

  }


  // Fonction de vérification d'une connexion refusée
  function verifierConnexionRefusee() {

    // Accéder au frame principal
    cy.get("frame[name='body']").should(($frame) => {

      // Récupérer le document HTML
      const doc = $frame[0].contentDocument;

      // Récupérer le menu de navigation
      const navbar = doc
        ?.querySelector("frame[name='navbar']")
        ?.contentDocument?.body;

      // Récupérer le contenu principal
      const info = doc
        ?.querySelector("frame[name='info']")
        ?.contentDocument?.body;

      // Vérifier le chargement des frames
      expect(navbar).to.exist;
      expect(info).to.exist;

      // Vérifier la présence du formulaire de connexion
      expect(
        navbar.querySelector("input[name='username']")
      ).to.exist;

      // Vérifier l'absence du menu Flights
      expect(
        navbar.querySelector("a[href*='page=search']")
      ).to.not.exist;

      // Vérifier l'absence du menu Itinerary
      expect(
        navbar.querySelector("a[href*='page=itinerary']")
      ).to.not.exist;

      // Récupérer le texte affiché
      const message = navbar.innerText + " " + info.innerText;

      // Vérifier la présence d'un message d'erreur
      expect(message).to.match(
        /error|incorrect|invalid|failed|not found|try again/i
      );

    });

  }


  // Fonction de vérification d'une connexion réussie
  function verifierConnexionReussie() {

    // Accéder au frame principal
    cy.get("frame[name='body']").should(($frame) => {

      // Récupérer le menu de navigation
      const navbar = $frame[0].contentDocument
        ?.querySelector("frame[name='navbar']")
        ?.contentDocument?.body;

      // Vérifier le chargement du menu
      expect(navbar).to.exist;

      // Vérifier l'accès au menu Flights
      expect(
        navbar.querySelector("a[href*='page=search']")
      ).to.exist;

      // Vérifier l'accès au menu Itinerary
      expect(
        navbar.querySelector("a[href*='page=itinerary']")
      ).to.exist;

      // Vérifier la présence du bouton Sign Off
      expect(navbar.innerHTML)
        .to.match(/sign\s*off/i);

    });

  }


  // ============================================
  // TEST 1 : FUNCTIONAL TESTING (FT)
  // ============================================

it("RSVA_FT-1101 : connexion réussie après erreur et actualisation", () => {

  // Première tentative avec un mot de passe incorrect
  authentifier("lina", "LILI");

  // Vérifier le refus de connexion
  verifierConnexionRefusee();

  // Actualiser la page sans utiliser le cache
  cy.reload(true);

  // Attendre le chargement du formulaire
  cy.get("frame[name='body']").should(($frame) => {

    const doc = $frame[0].contentDocument;

    const navbar = doc
      ?.querySelector("frame[name='navbar']")
      ?.contentDocument?.body;

    const info = doc
      ?.querySelector("frame[name='info']")
      ?.contentDocument?.body;

    expect(navbar).to.exist;
    expect(info).to.exist;

    // Vérifier le retour à la page d'accueil
    expect(info.innerText)
      .to.include("Welcome to the Web Tours site");

    // Vérifier que le formulaire est disponible
    expect(
      navbar.querySelector("input[name='username']")
    ).to.exist;

  });

  // Deuxième tentative avec le bon mot de passe
  authentifier("lina", "lili");

  // Vérifier le succès de la connexion
  verifierConnexionReussie();

});

  // ============================================
  // TEST 2 : ERROR TESTING (ET)
  // ============================================

  it("RSVA_ET-1101 : vérifier la sensibilité du mot de passe à la casse", () => {

    // Saisir le mot de passe en majuscules
    authentifier("lina", "LILI");

    // Vérifier le refus de connexion
    verifierConnexionRefusee();

  });


  // ============================================
  // TEST 3 : ERROR TESTING (ET)
  // ============================================

  it("RSVA_ET-1102 : connexion avec un utilisateur inexistant", () => {

    // Saisir un nom d'utilisateur inexistant
    authentifier("lina999", "lili");

    // Vérifier le refus de connexion
    verifierConnexionRefusee();

  });

});