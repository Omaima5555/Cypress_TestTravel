
describe("Module Login", () => {

  beforeEach(() => {
    cy.visit("/WebTours/index.htm");
  });

it("RSVA_FT-1100 : jojo/bean permet de se connecter", () => {

  // Saisir le nom d'utilisateur
  cy.nav().find("input[name='username']").type("jojo");

  // Saisir le mot de passe
  cy.nav().find("input[name='password']").type("bean");

  // Cliquer sur le bouton Login pour se connecter
  cy.nav().find("input[name='login']").click();

  // Attendre le chargement du menu après connexion
  cy.get("frame[name='body']").should(($frame) => {

    // Récupérer le document du frame principal
    const doc = $frame[0].contentDocument;

    // Récupérer le frame contenant le menu de navigation
    const navbar = doc.querySelector("frame[name='navbar']");

    // Vérifier que le frame navbar existe
    expect(navbar).to.exist;

    // Vérifier que son document est chargé
    expect(navbar.contentDocument).to.exist;

    // Vérifier que le chargement est terminé
    expect(navbar.contentDocument.readyState).to.equal("complete");

    // Récupérer le contenu HTML du menu
    const html = navbar.contentDocument.body.innerHTML;

    // Vérifier la présence de SignOff, qui confirme la connexion
    expect(html).to.contain("SignOff");

  });

});




  it("RSVA_ET-1101 : connexion avec champs vides refusée", () => {

    // Vérifier que le champ username est vide
    cy.nav().find("input[name='username']").should("have.value", "");

    // Vérifier que le champ password est vide
    cy.nav().find("input[name='password']").should("have.value", "");

    // Cliquer sur Login sans saisir d'identifiants
    cy.nav().find("input[name='login']").click();

    // Vérifier que l'utilisateur reste sur la page d'accueil
    cy.info().should((body) => {
      expect(body.textContent)
        .to.contain("Welcome to the Web Tours site.");
    });

    // Vérifier que le champ username est toujours présent
    cy.nav().find("input[name='username']").should("exist");

    // Vérifier que le champ password est toujours présent
    cy.nav().find("input[name='password']").should("exist");

});

});
