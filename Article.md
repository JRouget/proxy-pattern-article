# Le proxy pattern

Le proxy pattern est un pattern de structuration, en français, proxy se traduit en procuration, on peut donc le traduire par pattern de procuration.

## À quoi sert-il ?

Le pattern de procuration agit comme son nom l'indique, de procuration.
De la même maniere, pour ne pas reprendre l'exemple de la carte bancaire que j'ai retrouvé maintes et maintes fois durant mes recherches, qu'une personne ne pouvant pas voter physiquement qui envoie quelqu'un voter à sa place grâce à une procuration : le proxy vote à la place du Sujet mais ne dérive pas du "comportement initial" de Sujet, le proxy ne va pas décider pour qui voter, simplement appliquer ce que le Sujet avait décidé.

## Un point de vue un tout petit peu plus technique

Reprenons l'exemple d'avant, on va avoir : 
- Une classe qui décide pour qui voter -> Sujet
- Une classe bureau de vote -> Action
- Un proxy

L'action va vouloir demander au Sujet de lui retourner sa réponse, problème, elle ne peut pas, le proxy s'interpose entre les deux et retourne lui-même la réponse du Sujet.
Pour que ça fonctionne sans tout casser, le Sujet et le Proxy doivent avoir exactement la même interface. Le bureau de vote doit croire qu'il parle au Sujet.

Un exemple codé : 

```ts 
interface Votant {
  voter(): string;
}

class Sujet implements Votant {
  voter(): string {
    return "Vote pour le candidat A";
  }
}

class ProxyVote implements Votant {
  private sujet: Sujet | null = null; // Pas encore créé pour économiser des ressources

  constructor(private readonly procurationValide: boolean) {}

  voter(): string {
    if (!this.procurationValide) {
      return "Vote refusé";
    }

    if (this.sujet === null) {
      this.sujet = new Sujet();
    }

    return this.sujet.voter();
  }
}

// L'Action (bureau de vote) attend un Votant, sans savoir si c'est le Sujet ou son Proxy
function enregistrerVote(votant: Votant): void {
  console.log(votant.voter());
}

enregistrerVote(new ProxyVote(false)); // "Vote refusé" (Sujet jamais instancié)
enregistrerVote(new ProxyVote(true));  // "Vote pour le candidat A"
```

## Pourquoi le mettre en place

On peut choisir de mettre en place un proxy parce que :
- **Le Sujet est gourmand en ressources et on est pas sûr de devoir l'appeler**
On peut exécuter le proxy avec les données que l'on reçoit et si elles ne sont pas valides, on n'exécute pas le Sujet -> grosse économie de ressources.
- **Le Sujet manipule des données importantes**
On va mettre en place un proxy pour séparer la logique métier de la vérification de données dans le Sujet pour éviter d'encombrer le code du Sujet et garantir une simplicité de maintenabilité du Sujet ainsi que du Proxy.
- **Le Sujet renvoie souvent la même chose**
Si l'appel au Sujet prends beaucoup de temps, le Proxy peut garder la réponse en cache, à la fois suivante, il renverra le résultat sans demander au Sujet -> gain de temps.


## Les limites

Comme à chaque fois qu'on rajoute une couche entre deux éléments dans du code, le proxy rajoute une classe en plus à gérer et à maintenir ce qui peut rendre un code avec plusieurs proxy deux fois plus lourd à gérer.

## Conclusion

En somme, le proxy pattern peut s'avérer fort utile pour gérer des classes qui manipulent des données dangereuses, qui comportent déjà beaucoup de code ou qui sont lourdes à exécuter mais implique de rajouter de la complexité à un code qui l'est peut-être déjà beaucoup.

