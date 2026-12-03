# Proxy Pattern — Site de présentation

Site statique minimaliste prêt à être déployé sur Vercel, affichant `Article.md` tel quel sur la page d'accueil (`/`).

## Tester en local

```sh
python3 -m http.server 8080
```

Puis ouvrir `http://localhost:8080`.

## Déployer sur Vercel

```sh
npx vercel
```

Ou connecter ce dossier/dépôt dans le tableau de bord Vercel (aucune commande de build nécessaire).
