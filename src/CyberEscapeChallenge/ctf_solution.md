# Déroulé du CTF — Cyber Escape Challenge

## Vue d'ensemble
Défi web et stéganographie en deux étapes, conçu pour être résolu rapidement via l'inspection de code, l'analyse de métadonnées d'image et le décodage d'encodages classiques (Base64, Brainfuck).

* **Palette graphique** : Fond `#0B162C` / Accents `#EAC431`
* **Stack** : React + TypeScript + Vite

---

## Étape 1 : Inspection & Extraction de mot de passe
* **Point d'entrée** : Page `/cyber` (`PageCyber.tsx`)
* **Indice** : Un commentaire HTML est injecté dans le DOM (`<!-- FLAG{f6bc23780355dfcf245ca12ffeb37adc} -->`).
* **Mécanique** :
  1. Le joueur inspecte le code source / le DOM de la page pour repérer le hash MD5.
  2. Il casse le hash (ou utilise la wordlist Base64 fournie, où se trouve `cHJlbmV6X2xhX3BvcnRlCg==`).
  3. Le mot de passe obtenu en clair est : `prenez_la_porte`.
* **Validation** : La saisie du mot de passe dans le formulaire redirige le joueur vers la page d'accueil (`/`).

---

## Étape 2 : Stéganographie & Décodage
* **Point d'entrée** : Page d'accueil (`/`) affichant l'image `porte.png`.
* **Indice** : Une chaîne en langage **Brainfuck** est dissimulée dans les métadonnées (champ *Description*) de `porte.png`.
* **Mécanique** :
  1. Le joueur télécharge `porte.png` et l'analyse avec `strings`, `exiftool` ou **CyberChef** (opération *Strings*).
  2. Il récupère la chaîne Brainfuck et la décode (via CyberChef ou un interpréteur Brainfuck).
  3. Le décodage révèle la route secrète : `/final-flag`.

---

## Étape 3 : Récompense finale
* **Point d'entrée** : Route `/final-flag` (`PageFinalFlag.tsx`)
* **Résultat** : Le joueur accède manuellement à l'URL découverte et déclenche la vidéo de récompense (`rickroll.mp4`).

---

## Récapitulatif des solutions (Organisateur)

| Étape | Cible | Technique | Solution / Flag |
| :--- | :--- | :--- | :--- |
| **1** | DOM `/cyber` | Inspection HTML + Hash / Base64 | `prenez_la_porte` |
| **2** | `porte.png` | Métadonnées (Description) + Brainfuck | `/final-flag` |
| **3** | `/final-flag` | Navigation directe | Vidéo finale |