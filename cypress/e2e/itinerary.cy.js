
describe("Module Itinerary", () => {

  // Préparer l'application avant chaque test
  beforeEach(() => {
    cy.visit("/WebTours/index.htm");
    cy.login();
  });

  // Vérifier l'ouverture de la page Itinerary
  it("RSVA_FT-1402 : ouvrir la page Itinerary", () => {
    cy.openItinerary();

    // Vérifier que le contenu de la page est affiché
    cy.info().should("not.be.empty");
  });

});
