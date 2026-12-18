// Accéder aux frames de Web Tours
Cypress.Commands.add("getFrame", (name, ready) => {
  return cy.get("frame[name='body']")
    .should(($frame) => {
      const doc = $frame[0].contentDocument;

      const frame = doc?.querySelector(
        `frame[name='${name}']`
      );

      expect(frame).to.exist;

      const body = frame?.contentDocument?.body;

      expect(body).to.exist;

      if (typeof ready === "string") {
        expect(body.querySelector(ready)).to.exist;
      }

      if (typeof ready === "function") {
        ready(body);
      }
    })
    .then(($frame) => {
      const body = $frame[0].contentDocument
        .querySelector(`frame[name='${name}']`)
        .contentDocument.body;

      return cy.wrap(body);
    });
});

// Menu de navigation
Cypress.Commands.add("nav", (ready) => {
  return cy.getFrame("navbar", ready);
});

// Contenu principal
Cypress.Commands.add("info", (ready) => {
  return cy.getFrame("info", ready);
});

// Authentification
Cypress.Commands.add("login", (
  username = "jojo",
  password = "bean"
) => {
  cy.nav("input[name='username']")
    .find("input[name='username']")
    .type(username);

  cy.nav().find("input[name='password']")
    .type(password, { log: false });

  cy.nav().find("input[name='login']").click();

  cy.nav("a[href*='page=search']");
});

// Ouvrir Flights
Cypress.Commands.add("openFlights", () => {
  cy.nav("a[href*='page=search']")
    .find("a[href*='page=search']")
    .click();

  cy.info("input[name='departDate']");
});

// Ouvrir Itinerary
Cypress.Commands.add("openItinerary", () => {
  cy.nav("a[href*='page=itinerary']")
    .find("a[href*='page=itinerary']")
    .click();

  cy.info((body) => {
    expect(body.innerText).to.include("Itinerary");
  });
});

// Réaliser une réservation complète
Cypress.Commands.add("bookFlight", () => {
  cy.openFlights();

  cy.info().find("select[name='depart']")
    .select("Denver");

  cy.info().find("select[name='arrive']")
    .select("Paris");

  cy.info().find("input[name='numPassengers']")
    .clear().type("1");

  cy.info().find("input[name='roundtrip']")
    .uncheck();

  cy.info().find("input[name='findFlights']")
    .click();

  cy.info("input[name='outboundFlight']")
    .find("input[name='outboundFlight']")
    .first().check();

  cy.info().find("input[name='reserveFlights']")
    .click();

  // Saisir les informations de paiement fictives
  cy.info("input[name='creditCard']")
    .find("input[name='creditCard']")
    .clear().type("4111111111111111");

  cy.info().find("input[name='expDate']")
    .clear().type("1229");

  cy.info().find("input[name='buyFlights']")
    .click();

  // Vérifier la confirmation du paiement
  cy.info((body) => {
    expect(body.innerText)
      .to.include("Thank you for booking");
  });
});

// Déconnexion
Cypress.Commands.add("signOff", () => {
  cy.nav().find("a").filter((index, element) => {
    const contenu = element.outerHTML;
    return /sign\s*off/i.test(contenu);
  }).first().click();

  cy.nav("input[name='username']");
});