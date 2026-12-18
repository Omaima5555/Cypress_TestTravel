describe("Module Itinerary", () => {

  // Préparer l'application avant chaque test
  beforeEach(() => {

    // Ouvrir Web Tours
    cy.visit("/WebTours/index.htm");

    // Authentifier l'utilisateur
    cy.login("lina", "lili");

  });


  // Générer une date future
  function genererDate(jours) {

    const date = new Date();

    date.setDate(date.getDate() + jours);

    return date.toLocaleDateString("en-US", {
      month: "2-digit",
      day: "2-digit",
      year: "numeric"
    });

  }


  // Attendre le chargement d'une page
  function attendrePage(texte) {

    cy.get("frame[name='body']").should(($frame) => {

      const info = $frame[0].contentDocument
        ?.querySelector("frame[name='info']")
        ?.contentDocument?.body;

      // Vérifier le chargement du contenu
      expect(info).to.exist;

      // Vérifier le texte attendu
      expect(info.innerText).to.include(texte);

    });

  }


  // Effectuer une réservation complète
  function effectuerReservation() {

    // Accéder au module Flights
    cy.openFlights();

    // Sélectionner la ville de départ
    cy.info().find("select[name='depart']")
      .select("Denver");

    // Sélectionner la ville d'arrivée
    cy.info().find("select[name='arrive']")
      .select("Paris");

    // Sélectionner un vol simple
    cy.info().find("input[name='roundtrip']")
      .uncheck();

    // Saisir la date de départ
    cy.info().find("input[name='departDate']")
      .clear()
      .type(genererDate(5));

    // Saisir le nombre de passagers
    cy.info().find("input[name='numPassengers']")
      .clear()
      .type("1");

    // Sélectionner la classe Coach
    cy.info().find("input[name='seatType'][value='Coach']")
      .check();

    // Lancer la recherche
    cy.info().find("input[name='findFlights']")
      .click();

    // Attendre les propositions de vols
    cy.get("frame[name='body']").should(($frame) => {

      const info = $frame[0].contentDocument
        ?.querySelector("frame[name='info']")
        ?.contentDocument?.body;

      expect(
        info?.querySelector(
          "input[type='radio'][name='outboundFlight']"
        )
      ).to.exist;

    });

    // Sélectionner le premier vol disponible
    cy.info().find(
      "input[type='radio'][name='outboundFlight']"
    ).first().check();

    // Continuer vers le paiement
    cy.info().find("input[name='reserveFlights']")
      .click();

    // Vérifier la page de paiement
    attendrePage("Payment Details");

    // Saisir le prénom
    cy.info().find("input[name='firstName']")
      .clear()
      .type("Lina");

    // Saisir le nom
    cy.info().find("input[name='lastName']")
      .clear()
      .type("Lina");

    // Saisir l'adresse
    cy.info().find("input[name='address1']")
      .clear()
      .type("25 Main Street");

    // Saisir la ville et le code postal
    cy.info().find("input[name='address2']")
      .clear()
      .type("Denver CO 80201");

    // Saisir le nom du passager
    cy.info().find("input[name='pass1']")
      .clear()
      .type("Lina Lina");

    // Saisir une carte bancaire fictive
    cy.info().find("input[name='creditCard']")
      .clear()
      .type("4111111111111111", { log: false });

    // Saisir la date d'expiration
    cy.info().find("input[name='expDate']")
      .clear()
      .type("12/29");

    // Ne pas enregistrer la carte
    cy.info().find("input[name='saveCC']")
      .uncheck();

    // Confirmer la réservation
    cy.info().find("input[name='buyFlights']")
      .click();

    // Vérifier la confirmation
    attendrePage("Thank you for booking through Web Tours.");

  }


  // Récupérer les identifiants des réservations
  function lireReservations() {

    // Attendre la page Itinerary
    attendrePage("Itinerary");

    return cy.info().then(($body) => {

      // Extraire les identifiants des réservations
      return $body.find("input[type='checkbox']")
        .map((index, element) => element.value)
        .get();

    });

  }


  // ============================================
  // TEST 1 : FUNCTIONAL TESTING (FT-3100)
  // Réservation, paiement et facture
  // ============================================

  it("RSVA_FT-3100 : réserver un vol et vérifier la facture", () => {

    // Réaliser une réservation complète
    effectuerReservation();

    // Vérifier l'affichage de la facture
    attendrePage("Invoice");

    // Vérifier le trajet réservé
    attendrePage("from Denver to Paris");

    // Vérifier la présence du coût total
    attendrePage("Total Cost");

    // Capturer la facture
    cy.screenshot("FT-3100-facture-reservation");

  });


  // ============================================
  // TEST 2 : FUNCTIONAL TESTING (FT-3101)
  // Vérification d'une nouvelle réservation
  // ============================================

  it("RSVA_FT-3101 : vérifier une nouvelle réservation dans Itinerary", () => {

    // Accéder aux réservations
    cy.openItinerary();

    // Récupérer les réservations initiales
    lireReservations().then((avant) => {

      // Afficher le nombre initial
      cy.log("Réservations avant : " + avant.length);

      // Effectuer une nouvelle réservation
      effectuerReservation();

      // Ouvrir Itinerary
      cy.openItinerary();

      // Vérifier l'ajout de la réservation
      cy.get("frame[name='body']").should(($frame) => {

        const info = $frame[0].contentDocument
          ?.querySelector("frame[name='info']")
          ?.contentDocument?.body;

        // Vérifier le chargement du contenu
        expect(info).to.exist;

        // Récupérer les réservations actualisées
        const apres = Array.from(
          info.querySelectorAll("input[type='checkbox']"),
          element => element.value
        );

        // Vérifier l'ajout d'une réservation
        expect(apres.length).to.equal(avant.length + 1);

        // Vérifier les anciennes réservations
        expect(apres).to.include.members(avant);

      });

      // Capturer la nouvelle réservation
      cy.screenshot("FT-3101-nouvelle-reservation");

    });

  });


  // ============================================
  // TEST 3 : FUNCTIONAL TESTING (FT-3102)
  // Annulation d'une réservation sélectionnée
  // ============================================

  it("RSVA_FT-3102 : annuler une réservation sélectionnée", () => {

    // Consulter les réservations initiales
    cy.openItinerary();

    lireReservations().then((avant) => {

      // Créer une nouvelle réservation
      effectuerReservation();

      // Accéder à Itinerary
      cy.openItinerary();

      // Attendre l'ajout de la réservation
      cy.get("frame[name='body']").should(($frame) => {

        const info = $frame[0].contentDocument
          ?.querySelector("frame[name='info']")
          ?.contentDocument?.body;

        expect(info).to.exist;

        expect(
          info.querySelectorAll("input[type='checkbox']").length
        ).to.equal(avant.length + 1);

      });

      // Récupérer les réservations actualisées
      lireReservations().then((apres) => {

        // Identifier la nouvelle réservation
        const nouvelles = apres.filter(
          id => !avant.includes(id)
        );

        // Vérifier l'ajout d'une réservation unique
        expect(nouvelles.length).to.equal(1);

        const reservationId = nouvelles[0];

        // Désélectionner toutes les réservations
        cy.info().find("input[type='checkbox']")
          .uncheck();

        // Sélectionner uniquement la nouvelle réservation
        cy.info().find("input[type='checkbox']")
          .filter((index, element) =>
            element.value === reservationId
          )
          .should("have.length", 1)
          .check();

        // Capturer la réservation sélectionnée
        cy.screenshot("FT-3102-avant-annulation");

        // Cliquer sur Cancel Checked
        cy.info().find(
          "input[alt='Cancel Checked'], " +
          "input[value='Cancel Checked'], " +
          "input[name='removeFlights']"
        ).should("have.length", 1)
          .click();

        // Vérifier le résultat de l'annulation
        cy.get("frame[name='body']").should(($frame) => {

          const info = $frame[0].contentDocument
            ?.querySelector("frame[name='info']")
            ?.contentDocument?.body;

          expect(info).to.exist;

          // Récupérer les réservations restantes
          const restantes = Array.from(
            info.querySelectorAll("input[type='checkbox']"),
            element => element.value
          );

          // Vérifier la suppression de la réservation
          expect(restantes).to.not.include(reservationId);

          // Vérifier la conservation des autres réservations
          expect(restantes).to.have.members(avant);

        });

        // Capturer le résultat final
        cy.screenshot("FT-3102-apres-annulation");

      });

    });

  });

});