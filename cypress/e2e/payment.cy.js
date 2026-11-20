describe("Module Payment", () => {

  beforeEach(() => {
    cy.visit("/WebTours/index.htm");
    cy.login();
    cy.goToPayment();
  });

  it("RSVA_FT-1300 : ouvrir la page Payment", () => {

    cy.info()
      .find("input[name='creditCard']")
      .should("exist");

  });

});