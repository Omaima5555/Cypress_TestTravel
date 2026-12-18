pipeline {

    agent any

    options {

        // Éviter les exécutions simultanées
        disableConcurrentBuilds()

        // Éviter un double checkout
        skipDefaultCheckout(true)

    }

    stages {

        stage('Checkout') {

            steps {

                // Nettoyer le workspace Jenkins
                deleteDir()

                // Récupérer le projet GitHub
                checkout scm

            }

        }

        stage('Environment Check') {

            steps {

                // Vérifier Node.js
                bat 'node --version'

                // Vérifier npm
                bat 'npm --version'

                // Vérifier Git
                bat 'git --version'

                // Vérifier la disponibilité de Web Tours
                bat 'curl.exe --fail --silent --show-error --max-time 20 http://127.0.0.1:1080/WebTours/index.htm > NUL'

            }

        }

        stage('Install Dependencies') {

            steps {

                // Installer les dépendances
                bat 'npm ci'

            }

        }

        stage('Cypress Tests') {

            steps {

                // Exécuter tous les tests
                bat 'npm test'

            }

        }

    }

    post {

        always {

            // Archiver les rapports et captures
            archiveArtifacts(
                artifacts: 'cypress/reports/**, cypress/screenshots/**',
                allowEmptyArchive: true
            )

            // Publier les résultats JUnit
            junit(
                testResults: 'cypress/reports/junit/*.xml',
                allowEmptyResults: true
            )

            // Publier le rapport HTML
            publishHTML(target: [
                reportDir: 'cypress/reports/html',
                reportFiles: 'index.html',
                reportName: 'Rapport Cypress WebTours',
                keepAll: true,
                alwaysLinkToLastBuild: true,
                allowMissing: true
            ])

        }

        success {

            echo 'Tous les tests sont réussis.'

        }

        failure {

            echo 'Des tests ou une étape du pipeline ont échoué. Consulter les rapports et les logs.'

        }

        unstable {

            echo 'Attention : des anomalies ont été détectées.'

        }

    }

}