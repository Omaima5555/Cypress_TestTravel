describe("Module Flights", () => {

  // Préparer l'application avant chaque test
  beforeEach(() => {

    // Ouvrir Web Tours
    cy.visit("/WebTours/index.htm");

    // Authentifier l'utilisateur
    cy.login("lina", "lili");

    // Accéder au module Flights
    cy.openFlights();

    // Surveiller les requêtes de recherche
    cy.intercept("POST", "**/reservations.pl*")
      .as("searchFlights");

  });


  // Générer une date future au format MM/DD/YYYY
  function genererDate(jours) {

    const date = new Date();

    date.setDate(date.getDate() + jours);

    return date.toLocaleDateString("en-US", {
      month: "2-digit",
      day: "2-digit",
      year: "numeric"
    });

  }


  // Sélectionner les villes du trajet
  function selectionnerTrajet(depart, arrivee) {

    // Sélectionner la ville de départ
    cy.info().find("select[name='depart']")
      .select(depart)
      .should("have.value", depart);

    // Sélectionner la ville d'arrivée
    cy.info().find("select[name='arrive']")
      .select(arrivee)
      .should("have.value", arrivee);

  }


  // Vérifier le refus des données invalides
  function verifierRechercheRefusee(messageBug, erreurAttendue) {

    // Récupérer le contenu actualisé du frame
    cy.get("frame[name='body']").should(($frame) => {

      const info = $frame[0].contentDocument
        ?.querySelector("frame[name='info']")
        ?.contentDocument?.body;

      // Vérifier le chargement du contenu
      expect(info).to.exist;

      // Récupérer les propositions de vols
      const vols = info.querySelectorAll(
        "input[type='radio'][name='outboundFlight']"
      );

      // Vérifier qu'aucun vol n'est proposé
      expect(vols.length, messageBug).to.equal(0);

      // Vérifier l'absence du bouton de réservation
      expect(
        info.querySelector("input[name='reserveFlights']"),
        messageBug
      ).to.not.exist;

      // Vérifier le message d'erreur spécifique
      expect(
        info.innerText,
        "Message de validation attendu"
      ).to.match(erreurAttendue);

    });

  }


  // ============================================
  // TEST 1 : ERROR TESTING (ET-2100)
  // Nombre de passagers négatif
  // ============================================

  it("RSVA_ET-2100 : refuser un nombre négatif de passagers", () => {

    // Sélectionner deux villes différentes
    selectionnerTrajet("Denver", "Paris");

    // Désactiver le vol aller-retour
    cy.info().find("input[name='roundtrip']")
      .uncheck()
      .should("not.be.checked");

    // Saisir une date de départ valide
    cy.info().find("input[name='departDate']")
      .clear()
      .type(genererDate(5));

    // Saisir un nombre négatif de passagers
    cy.info().find("input[name='numPassengers']")
      .clear()
      .type("-10")
      .should("have.value", "-10");

    // Capturer la valeur invalide
    cy.screenshot("ET-2100-passagers-negatifs");

    // Lancer la recherche
    cy.info().find("input[name='findFlights']")
      .should("be.visible")
      .click();

    // Vérifier le refus du nombre négatif
    verifierRechercheRefusee(
      "BUG : des vols sont proposés pour un nombre négatif de passagers",
      /invalid.*passenger|passenger.*invalid|passenger.*positive|at least one passenger|passenger.*greater than/i
    );

  });


  // ============================================
  // TEST 2 : ERROR TESTING (ET-2101)
  // Date retour antérieure à la date de départ
  // ============================================

  it("RSVA_ET-2101 : refuser une date retour antérieure au départ", () => {

    // Générer les dates de test
    const dateDepart = genererDate(10);
    const dateRetour = genererDate(5);

    // Sélectionner deux villes différentes
    selectionnerTrajet("Denver", "Paris");

    // Activer le vol aller-retour
    cy.info().find("input[name='roundtrip']")
      .check()
      .should("be.checked");

    // Saisir la date de départ
    cy.info().find("input[name='departDate']")
      .clear()
      .type(dateDepart)
      .should("have.value", dateDepart);

    // Saisir une date de retour antérieure
    cy.info().find("input[name='returnDate']")
      .clear()
      .type(dateRetour)
      .should("have.value", dateRetour);

    // Saisir un nombre valide de passagers
    cy.info().find("input[name='numPassengers']")
      .clear()
      .type("1")
      .should("have.value", "1");

    // Vérifier les dates avant la soumission
    cy.info().find("input[name='departDate']")
      .should("have.value", dateDepart);

    cy.info().find("input[name='returnDate']")
      .should("have.value", dateRetour);

    // Capturer les données invalides
    cy.screenshot("ET-2101-dates-invalides");

    // Lancer la recherche
    cy.info().find("input[name='findFlights']")
      .should("be.visible")
      .click();

    // Vérifier le refus des dates incohérentes
    verifierRechercheRefusee(
      "BUG : des vols sont proposés pour des dates invalides",
      /invalid date|return date.*before|return date.*after|date.*incorrect/i
    );

  });


  // ============================================
  // TEST 3 : ERROR TESTING (ET-2102)
  // Ville de départ identique à l'arrivée
  // ============================================

  it("RSVA_ET-2102 : refuser un trajet avec deux villes identiques", () => {

    // Sélectionner la même ville
    selectionnerTrajet("London", "London");

    // Désactiver le vol aller-retour
    cy.info().find("input[name='roundtrip']")
      .uncheck()
      .should("not.be.checked");

    // Saisir une date de départ valide
    cy.info().find("input[name='departDate']")
      .clear()
      .type(genererDate(5));

    // Saisir un nombre valide de passagers
    cy.info().find("input[name='numPassengers']")
      .clear()
      .type("1")
      .should("have.value", "1");

    // Capturer le trajet invalide
    cy.screenshot("ET-2102-villes-identiques");

    // Lancer la recherche
    cy.info().find("input[name='findFlights']")
      .should("be.visible")
      .click();

    // Vérifier le refus des villes identiques
    verifierRechercheRefusee(
      "BUG : des vols sont proposés entre deux villes identiques",
      /same city|same.*destination|different.*cit|invalid.*destination/i
    );

  });

});