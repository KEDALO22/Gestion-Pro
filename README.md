# GESTION PRO

Application web de gestion pour petits commerces (MVP pédagogique).

## Fonctionnalités incluses

- **Connexion** (démo, sans backend)
- **Tableau de bord** : CA, bénéfice, alertes stock, ventes récentes, graphique
- **Produits** : CRUD + recherche + alerte de rupture
- **Ventes** : enregistrement d'une vente, calcul du total, mise à jour automatique du stock
- **Clients** : CRUD + historique des achats
- **Rapports** : graphiques (CA/bénéfice, catégories), top produits, gestion des dépenses

## Stack
0128073039
- React + TypeScript + Vite
- React Router
- Recharts
- Tailwind CSS (CDN dans ce MVP pour simplifier le démarrage)

## Lancer le projet

```bash
npm install
npm run dev
```

Puis ouvrir l'URL affichée (généralement `http://localhost:5173`).

## Structure

```text
src/
  components/   Composants UI réutilisables (layout, cartes...)
  context/      État global (StoreContext) : produits, clients, ventes, dépenses
  data/         Données mock de départ
  layouts/      Layout principal (sidebar + topbar)
  lib/          Utilitaires (formatage monnaie/date)
  pages/        Pages de l'application
  types/        Types TypeScript partagés
```

## Prochaines étapes (apprentissage)

1. Persister les données dans `localStorage`
2. Ajouter la modification/suppression des ventes avec restauration du stock
3. Générer une facture imprimable
4. Connecter un backend PHP + MySQL (API REST)
5. Ajouter une vraie authentification (rôles admin/vendeur)
6. Ajouter les tests
