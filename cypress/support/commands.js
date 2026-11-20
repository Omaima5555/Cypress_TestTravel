
// Récupérer le contenu d'un ou plusieurs frames
Cypress.Commands.add("getFrame", (...names) => {
  return cy.get(`frame[name='${names[0]}']`)
    .should("exist")
    .should(($frame) => {
      expect($frame[0].contentDocument).to.exist;
      expect($frame[0].contentDocument.body).to.exist;
    })
    .then(($frame) => {
      let doc = $frame[0].contentDocument;

      names.slice(1).forEach((name) => {
        const frame = doc.querySelector(`frame[name='${name}']`);

        expect(frame, `Frame ${name}`).to.exist;
        expect(frame.contentDocument).to.exist;
        expect(frame.contentDocument.body).to.exist;

        doc = frame.contentDocument;
      });

      return cy.wrap(doc.body);
    });
});

// Accéder aux frames Navbar et Info
Cypress.Commands.add("nav", () => {
  return cy.getFrame("body", "navbar");
});

Cypress.Commands.add("info", () => {
  return cy.getFrame("body", "info");
});

// Se connecter
Cypress.Commands.add("login", (username = "jojo", password = "bean") => {

  cy.nav().find("input[name='username']").should("be.visible").type(username);

  cy.nav().find("input[name='password']").should("be.visible").type(password);

  cy.nav().find("input[name='login']").should("exist").click();

  // Vérifier que la connexion est terminée
  cy.get("frame[name='body']").should(($frame) => {
    const doc = $frame[0].contentDocument;
    const navbar = doc?.querySelector("frame[name='navbar']");

    expect(navbar, "Frame navbar").to.exist;
    expect(navbar.contentDocument).to.exist;
    expect(navbar.contentDocument.body.innerHTML).to.contain("signOff");
  });
});

// Ouvrir la page Itinerary
Cypress.Commands.add("openItinerary", () => {

  cy.nav().then(($body) => {
    const itineraryLink = [...$body.find("a")].find((link) =>
      link.href.includes("page=itinerary")
    );

    expect(itineraryLink, "Lien Itinerary").to.exist;

    itineraryLink.click();
  });

  // Vérifier le chargement de la page Itinerary
  cy.info().should(($body) => {
    expect($body.length).to.be.greaterThan(0);
  });
});

// Accéder à la page Payment en réservant un vol


Cypress.Commands.add("goToPayment", () => {

  // 1. Ouvrir Search Flights
  cy.nav().find("a[href*='page=search']").click();

  // 2. Attendre le formulaire de recherche
  cy.get("frame[name='body']").should(($frame) => {
    const info = $frame[0].contentDocument
      .querySelector("frame[name='info']");

    expect(info?.contentDocument?.body).to.exist;
    expect(
      info.contentDocument.body.querySelector("select[name='depart']")
    ).to.exist;
  });

  // 3. Choisir les villes et renseigner les informations
  cy.info().find("select[name='depart']").select("Denver");
  cy.info().find("select[name='arrive']").select("Paris");
  cy.info().find("input[name='numPassengers']").clear().type("1");

  // 4. Lancer la recherche
  cy.info().find("input[name='findFlights']").click();

  // 5. Attendre les résultats
  cy.get("frame[name='body']").should(($frame) => {
    const info = $frame[0].contentDocument
      .querySelector("frame[name='info']");

    const body = info?.contentDocument?.body;

    expect(body).to.exist;
    expect(body.querySelector("input[name='outboundFlight']")).to.exist;
  });

  // 6. Sélectionner le premier vol
  cy.info().find("input[name='outboundFlight']").first().click();

  // 7. Réserver le vol
  cy.info().find("input[name='reserveFlights']").click();

  // 8. Vérifier l'ouverture de Payment
  cy.get("frame[name='body']").should(($frame) => {
    const info = $frame[0].contentDocument
      .querySelector("frame[name='info']");

    const body = info?.contentDocument?.body;

    expect(body).to.exist;
    expect(body.querySelector("input[name='creditCard']")).to.exist;
  });

});

