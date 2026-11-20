describe("Module Logout", () => {
  beforeEach(() => cy.login());

  it("RSVA_FT-1500 : Sign Off ramene au formulaire de connexion", () => {
    cy.signOff();
    cy.nav().find("input[name='username']").should("exist");
    cy.nav().find("input[name='password']").should("exist");
  });

  it("RSVA_PT-1500 : apres Sign Off, le menu Flights n'est plus accessible", () => {
    cy.signOff();
    cy.nav().find("input[name='username']").should("exist");
    cy.nav().find("a").should("not.exist");
  });
});