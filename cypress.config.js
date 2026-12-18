const { defineConfig } = require("cypress");

module.exports = defineConfig({

  // Activer plusieurs reporters
  reporter: "cypress-multi-reporters",

  reporterOptions: {

    // Activer les rapports HTML et XML
    reporterEnabled:
      "cypress-mochawesome-reporter, mocha-junit-reporter",

    // Rapport HTML Mochawesome
    cypressMochawesomeReporterReporterOptions: {

      reportDir: "cypress/reports/html",
      charts: true,
      reportPageTitle: "Rapport des tests WebTours",
      embeddedScreenshots: true,
      inlineAssets: true,
      saveAllAttempts: false

    },

    // Rapport XML JUnit pour Jenkins
    mochaJunitReporterReporterOptions: {

      mochaFile: "cypress/reports/junit/results-[hash].xml",
      toConsole: false

    }

  },

  // Capturer automatiquement les tests échoués
  screenshotOnRunFailure: true,

  // Désactiver l'enregistrement vidéo
  video: false,

  e2e: {

    // Adresse locale de Web Tours
    baseUrl: "http://127.0.0.1:1080",

    // Configuration du navigateur
    chromeWebSecurity: false,

    // Délai maximal des commandes
    defaultCommandTimeout: 8000,

    // Sélectionner tous les fichiers de tests
    specPattern: "cypress/e2e/*.cy.js",

    // Configurer le plugin Mochawesome
    setupNodeEvents(on, config) {

      require("cypress-mochawesome-reporter/plugin")(on);

      return config;

    }

  }

});