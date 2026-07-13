# Projet UEFN

Ce dépôt sert à **stocker et versionner le code d'un projet UEFN** (Unreal Editor for Fortnite) : scripts Verse, configuration et contenu source.

> ⚠️ UEFN est une application de bureau (Windows/Mac). Le dépôt ne « pilote » pas UEFN : il archive ton code et te permet de revenir en arrière, de collaborer et de sauvegarder tes versions.

## Structure recommandée

```
.
├── src/            # Ton code Verse (fichiers .verse)
├── Content/        # Contenu source du projet (optionnel selon ta config)
├── .gitignore      # Ignore les fichiers générés par UEFN
└── README.md
```

## Relier ton projet UEFN à ce dépôt

Sur **ton ordinateur**, une fois UEFN installé et un projet créé :

1. Repère le dossier de ton projet UEFN
   (dans UEFN : menu du projet → localisation du projet sur le disque).

2. Ouvre un terminal dans ce dossier et initialise Git :
   ```bash
   git init
   git remote add origin https://github.com/mamanjolane-blip/cyberatackvscyberdefense-.git
   git add .
   git commit -m "Import initial du projet UEFN"
   git push -u origin main
   ```

3. Ensuite, à chaque changement dans UEFN, sauvegarde tes versions :
   ```bash
   git add .
   git commit -m "Description de ce que j'ai changé"
   git push
   ```

## À propos de Verse

Verse est le langage de programmation d'UEFN. Les scripts sont des fichiers
`.verse` que tu peux éditer dans UEFN (ou VS Code) et versionner ici.
Place-les dans `src/`.
