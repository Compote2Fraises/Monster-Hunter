# Cyber Escape Challenge : solution

Un CTF web en 3 étapes : inspection du code, stéganographie, décodage.
Stack : React + TypeScript + Vite.

## Étape 1 : le mot de passe caché
- **Où** : page `/cyber`
- **Indice** : un commentaire HTML dans le DOM contient un hash MD5 :
  `<!-- FLAG{f6bc23780355dfcf245ca12ffeb37adc} -->`
- **Solution** : casser le hash (ou le retrouver dans la wordlist fournie, sous forme Base64 : `cHJlbmV6X2xhX3BvcnRlCg==`).
  Mot de passe : `prenez_la_porte`
- **Résultat** : le bon mot de passe redirige vers l'accueil (`/`).

## Étape 2 : l'image piégée
- **Où** : page d'accueil, image `porte.png`
- **Indice** : une chaîne Brainfuck est cachée dans les métadonnées (champ *Description*).
- **Solution** : extraire la chaîne avec `exiftool`, `strings` ou CyberChef, puis la décoder (CyberChef ou interpréteur Brainfuck).
  Route secrète : `/final-flag`

## Étape 3 : la récompense
- **Où** : route `/final-flag`
- **Résultat** : en tapant l'URL à la main, le joueur déclenche la vidéo finale (`rickroll.mp4`).

## Résumé (organisateur)

| Étape | Technique | Solution |
| :--- | :--- | :--- |
| 1 | Inspection HTML + hash / Base64 | `prenez_la_porte` |
| 2 | Métadonnées + Brainfuck | `/final-flag` |
| 3 | Navigation directe | Vidéo finale |