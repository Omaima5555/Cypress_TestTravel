
describe("Module Flights", () => {

  // Exécuter ces étapes avant chaque test
  beforeEach(() => {

    // Ouvrir la page principale de WebTours
    cy.visit("/WebTours/index.htm");

    // Se connecter avec les identifiants de test
    cy.login();

    // Accéder à la page de recherche des vols
    cy.openFlights();
  });

  // Test : vérifier le comportement avec une date de retour antérieure
  it("RSVA_BT-1201 : date retour < date départ", () => {

    // Saisir la date de départ : 15 novembre 2026
    cy.info()
      .find("input[name='departDate']")
      .clear()
      .type("2026-11-15");

    // Saisir la date de retour : 14 novembre 2026
    cy.info()
      .find("input[name='returnDate']")
      .clear()
      .type("2026-11-14");

    // Cliquer sur Find Flights pour soumettre le formulaire
    cy.info()
      .find("input[name='findFlights']")
      .click();

    // Vérifier qu'aucun vol n'est proposé après la recherche
    cy.info()
      .find("input[name='outboundFlight']")
      .should("not.exist");

  });

});
