# Sahbi Service – Trouver le bon prestataire à domicile

Application web mobile-first pour trouver et réserver un prestataire à domicile (plombier, électricien, technicien clim, réparateur d'électroménager, ménage, peintre, menuisier, coiffure, cours particuliers).

Son assistant, **Sahbi**, aide le client à comprendre son problème : il donne les premiers gestes à faire tout de suite, repère les situations dangereuses (gaz, odeur de brûlé, feu), puis recommande les prestataires les plus adaptés selon la ville, l'urgence, la disponibilité et la note.

## Fonctionnalités

| Partie | Ce qu'elle fait |
|---|---|
| Assistant Sahbi | Comprend une description libre en français, en darija (lettres latines) ou en arabe ; identifie la catégorie et le problème ; donne des conseils immédiats ; demande l'urgence et la ville ; propose les 3 meilleurs prestataires ; pré-remplit la réservation avec la description |
| Sécurité | Message d'urgence en cas d'odeur de gaz, de brûlé ou de feu, avec le numéro de la Protection civile (15) |
| Recherche | Catégories, recherche par nom ou compétence, filtres (catégorie, disponibles seulement), tri par note, distance ou prix, choix de la ville |
| Fiche prestataire | Note et nombre d'avis, distance, prix de départ, expérience, compétences, statut (Disponible, Occupé, Bientôt disponible) |
| Réservation | Date, heure, adresse et description ; suivi en 4 étapes (En attente, Confirmée, En route, Terminée) ; annulation |
| Avis | Note de 1 à 5 étoiles après l'intervention, qui met à jour la note du prestataire |
| Sauvegarde | Réservations, avis et ville gardés dans le navigateur (localStorage) |

Exemples de messages que Sahbi comprend :

- « l'eau coule sous l'évier, c'est urgent »
- « le disjoncteur saute tout le temps »
- « kayn ri7at lbouta f lcouzina » (odeur de gaz)
- « التلاجة ما بقاتش كتبرد » (le frigo ne refroidit plus)
- « j'ai besoin d'un prof de maths pour le bac »

## Technologies

| Outil | Usage |
|---|---|
| HTML5 / CSS3 | Structure et interface responsive |
| JavaScript (sans framework) | Logique de l'application et de l'assistant |
| Font Awesome | Icônes |
| localStorage | Sauvegarde des réservations et des avis |

## Structure

```
index.html        Page unique de l'application
css/style.css     Styles (interface au format smartphone)
js/data.js        Catégories, villes, prestataires et base de connaissances de l'assistant
js/chatbot.js     Moteur de l'assistant : détection du problème, des urgences, de la ville, classement des prestataires
js/app.js         Interface : navigation, recherche, réservation, suivi, avis, chat
```

## Lancer le projet

1. Cloner le dépôt :
   ```bash
   git clone https://github.com/mhandibrahim6-del/sahbi-service.git
   ```
2. Ouvrir `index.html` dans un navigateur. Aucune installation n'est nécessaire.

Pour le mettre en ligne gratuitement : dans le dépôt GitHub, **Settings → Pages → Branch : main / (root) → Save**. Le site sera disponible sur `https://mhandibrahim6-del.github.io/sahbi-service/`.

## Limites

- Les prestataires sont des exemples fictifs, et les villes couvertes sont Oujda, Nador, Berkane et Taourirt.
- L'assistant fonctionne par mots-clés : il ne remplace pas un diagnostic sur place.
- Il n'y a pas de serveur : les réservations restent dans le navigateur de l'utilisateur et l'acceptation par le prestataire est simulée.

## Auteur

Brahim MAHANDI – élève ingénieur, Génie des Systèmes Industriels, option Mécatronique, EHEIM Oujda
