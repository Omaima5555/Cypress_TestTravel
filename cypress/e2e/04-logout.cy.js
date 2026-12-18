describe("Module Logout", () => {

  // Préparer l'application avant chaque test
  beforeEach(() => {

    // Ouvrir Web Tours
    cy.visit("/WebTours/index.htm");

    // Authentifier l'utilisateur
    cy.login("lina", "lili");

  });


  // Vérifier que l'utilisateur est déconnecté
  function verifierDeconnexion() {

    // Accéder au frame principal
    cy.get("frame[name='body']").should(($frame) => {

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

      // Vérifier le formulaire de connexion
      expect(
        navbar.querySelector("input[name='username']")
      ).to.exist;

      expect(
        navbar.querySelector("input[name='password']")
      ).to.exist;

      expect(
        navbar.querySelector("input[name='login']")
      ).to.exist;

      // Vérifier l'absence du menu Flights
      expect(
        navbar.querySelector("a[href*='page=search']")
      ).to.not.exist;

      // Vérifier l'absence du menu Itinerary
      expect(
        navbar.querySelector("a[href*='page=itinerary']")
      ).to.not.exist;

      // Vérifier l'absence du bouton Sign Off
      expect(
        navbar.querySelector("a[href*='signOff=1']")
      ).to.not.exist;

      // Vérifier le retour à la page publique
      expect(info.innerText)
        .to.include("Welcome to the Web Tours site.");

      // Vérifier la disparition du message personnalisé
      expect(info.innerText)
        .to.not.match(/Welcome,\s*lina/i);

    });

  }


  // Récupérer les documents des frames imbriquées
  function recupererDocuments(doc) {

    const documents = [doc];

    // Parcourir les frames de la page
    doc.querySelectorAll("frame, iframe").forEach((frame) => {

      if (frame.contentDocument) {

        documents.push(
          ...recupererDocuments(frame.contentDocument)
        );

      }

    });

    return documents;

  }


  // ============================================
  // TEST 1 : FUNCTIONAL TESTING (FT-4100)
  // Déconnexion depuis le module Flights
  // ============================================

  it("RSVA_FT-4100 : vérifier la déconnexion depuis Flights", () => {

    // Accéder au module Flights
    cy.openFlights();

    // Vérifier l'affichage du formulaire de recherche
    cy.info().find("input[name='departDate']")
      .should("be.visible");

    // Capturer la session active
    cy.screenshot("FT-4500-avant-deconnexion");

    // Se déconnecter
    cy.signOff();

    // Vérifier la fermeture de la session
    verifierDeconnexion();

    // Capturer la page après déconnexion
    cy.screenshot("FT-4100-apres-deconnexion");

  });


  // ============================================
  // TEST 2 : PERMISSION TESTING (PT-4200)
  // Actualisation après déconnexion
  // ============================================

  it("RSVA_PT-4200 : empêcher la restauration de la session après actualisation", () => {

    // Se déconnecter
    cy.signOff();

    // Vérifier la déconnexion
    verifierDeconnexion();

    // Actualiser la page sans cache
    cy.reload(true);

    // Vérifier que la session reste fermée
    verifierDeconnexion();

    // Vérifier la visibilité du formulaire Login
    cy.nav().find("input[name='login']")
      .should("be.visible");

    // Capturer le résultat
    cy.screenshot("PT-4200-actualisation-apres-deconnexion");

  });

});