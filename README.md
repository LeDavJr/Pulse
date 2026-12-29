# PULSE — Sport & nutrition

Prototype initial d'une application familiale de suivi sportif et nutritionnel.

## Publication
Site statique. Activer GitHub Pages depuis Settings > Pages > Deploy from a branch > main > /(root).

## Fonctionnalités
- Profils multiples dans le navigateur
- Profil physique et objectifs
- Estimation calorique adulte avec formule Mifflin-St Jeor
- Quota manuel facultatif
- Historique des pesées et graphique
- Journal des activités
- Interface responsive

## Limites
Cette première version stocke les données dans localStorage : elles restent sur l'appareil et le navigateur utilisés. Il n'y a pas encore de comptes sécurisés ni de synchronisation familiale. Ne pas saisir de données sensibles et ne pas diffuser comme service familial en production avant l'intégration de Supabase.

Les estimations caloriques sont indicatives et réservées aux adultes. Elles ne constituent pas un avis médical.

## Étapes suivantes
1. Authentification et synchronisation via un projet Supabase indépendant.
2. Droits administrateur et membres, confidentialité par profil.
3. Recettes et menus hebdomadaires personnalisés.
