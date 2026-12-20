# Blueprint — Hugging Face Space « Vrai ou Synthétique ? »
# Blueprint — Hugging Face Space "Real or Synthetic?"

> **Projet à but non lucratif :** Association **Nuages de Couleurs** (`RNA W763012103`)  
> **Objectif :** Démonstrateur pédagogique gratuit, sans publicité, sans collecte de données et sans compte élève, destiné aux ateliers **L'Œil Critique (2027)** et éligible à une demande de **Hugging Face Community GPU Grant**.

---

## 1. Concept pédagogique
Un quiz visuel sobre et rapide (**5 à 8 paires d'images**) opposant :
- des **photographies ou photogrammes du domaine public** (source, auteur et date crédités), et
- des **images synthétiques ouvertement étiquetées** produites spécifiquement pour la démonstration pédagogique (aucun visage réel, aucune marque).

Après chaque vote, l'interface affiche :
1. La réponse vérifiée (`Photographie réelle` / `Image synthétique`).
2. **2 indices de grammaire visuelle** (lumière, optique, arrière-plan, biais).
3. Le renvoi vers le réflexe correspondant de la [grille des 5 réflexes](../kits-enseignants/grille_5_reflexes_image_ia.md).

## 2. Architecture technique légère (Zero Data / Zero Cost)
- **Framework :** Gradio (`Blocks`, thème monochrome crème/encre) ou interface statique HTML/JS.
- **Jeu de données :** `images/` uniquement en licences libres vérifiées (`CC0` / Domaine public) + manifest JSON (`pairs.json`) documentant chaque source et prompt pédagogique.
- **Confidentialité :** aucun journal utilisateur, aucun cookie tiers, aucun téléversement de photos d'élèves (protection stricte des mineurs).
- **Accessibilité :** `alt` descriptifs FR/EN pour chaque image, navigation clavier complète, contraste WCAG AA.

## 3. Justification Community GPU Grant (si montée en charge)
- **Besoin réel :** génération de paires éducatives multilingues (FR/EN) et sous-titrage accessible (SDH) pour accompagner les **12 ateliers mensuels de Rouen**, **4 conférences à Paris** et **12 épisodes YouTube Nonprofit**.
- **Licence :** code et jeu de données publiés sous **CC BY-SA 4.0** en accès libre.
- **Organisation porteuse :** Nuages de Couleurs (`RNA W763012103` · `SIRET 811 115 997 00017` · https://nuagedescouleurs.org/ · `contact@nuagedescouleurs.org`).
