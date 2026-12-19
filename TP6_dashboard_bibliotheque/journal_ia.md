# Journal IA · TP 6 (tableau de bord Iqraa Ma3i)

**Binôme :** 22074 et 22018.

**Outil utilisé :** Claude Code (modèle Claude Opus, Anthropic), intégré dans VS Code.

## Utilisation de l'intelligence artificielle

L'intelligence artificielle a été utilisée comme un outil d'assistance ponctuelle tout au long de la réalisation du TP. Son utilisation s'est principalement limitée à la génération de quelques lignes de code, à la proposition de corrections et à l'aide à la résolution de certains problèmes techniques.

Toutes les propositions générées par l'IA ont été supervisées, relues et vérifiées par les membres du binôme. Le code proposé a été adapté lorsque cela était nécessaire, puis confronté aux données sources et aux tests de validation. Aucune proposition n'a été intégrée sans vérification préalable. Les choix techniques et les décisions finales sont restés à la charge du binôme.

## Détail des interventions de l'IA

| # | Partie | Utilisation de l'IA | Éléments conservés | Vérifications et corrections effectuées par le binôme |
|---|---|---|---|---|
| 1 | Notebook, partie 2 | Assistance à l'écriture de quelques lignes de calcul pour obtenir les dix constats à partir des tables. | Les calculs de la cellule 2.3, après vérification. | Cellule de vérification : 15 contrôles OK. Médiane des durées recalculée à partir de la distribution cumulée (14 jours), 2026 rapportée à 9,55 mois. |
| 2 | Notebook, partie 2 | Aide à l'analyse des différences entre les trois totaux de prêts. | Une explication prudente basée sur les prêts sans catégorie et les prêts sans date de retour. | Écarts recalculés : 2 942 − 2 796 = 146 ; 2 942 − 2 769 = 173. Les explications ont été présentées comme des hypothèses et non comme des faits établis. |
| 3 | Chemin B | Assistance ponctuelle à l'écriture et à la correction de certains éléments du site React et D3. | Le site `site/` (React sans compilation grâce à `htm`, D3 7.9). | Bibliothèques et police copiées en local ; aucune requête vers Internet. |
| 4 | Page 6 | Proposition d'une adaptation JavaScript de la fonction `normaliser()` initialement écrite en Python dans `prep.py`. | La fonction `site/js/normaliser.js`, après adaptation et validation. | Comparaison avec la version Python sur les 6 244 titres et auteurs du catalogue : 0 écart. Tests dans `site/tests.html` : 17/17 réussis. |
| 5 | Toutes les pages | Assistance à la formulation de titres en arabe à partir des données calculées. | Les titres générés à partir des données. | Titres relus et confrontés aux tables. Corrections de l'accord du nom après un nombre (« عنوانان » et non « 2 عنوانا »). Remplacement de « مع 1 029 كتابا فقط », car « فقط » n'avait pas de sens pour la plus grande catégorie. |
| 6 | Page 5 | Aide à l'identification d'une incohérence entre la liste des titres et le nombre affiché. | La liste regroupée après correction. | La liste comptait 63 titres et la tuile en affichait 64, car la table `exemplaires` séparait « البؤساء » et « البوساء ». Le regroupement a été corrigé pour se faire par titre normalisé, comme dans la recherche. |
| 7 | Mise en forme des nombres | Assistance à la correction de l'affichage des nombres dans les textes arabes. | L'utilisation d'espaces insécables et de l'isolation bidirectionnelle de chaque nombre. | Correction de l'affichage des nombres accolés à « و » (exemple : « و2 796 »), qui pouvaient apparaître dans le désordre dans un texte arabe. |
| 8 | Page 7 | Aide à la correction de l'affichage de la carte de chaleur catégorie × motif. | La vue de la carte de chaleur. | Correction du problème de visibilité des chiffres dans les cases foncées, dont la couleur du texte était écrasée par la feuille de style. |
| 9 | Tests | Assistance à la révision du test de la colonne `recherche`. | La version corrigée du test. | Une première version signalait 33 écarts provenant du test lui-même (espaces doubles lorsque l'auteur était vide), et non de la normalisation. Cette version a été rejetée et le test a été corrigé. |
| 10 | Mise à jour | Assistance à la mise en place et à la correction du mécanisme de mise à jour des données. | `mettre_a_jour.py`, `mettre_a_jour.bat` et `LISEZMOI.md`. | Test effectué en supprimant aléatoirement 200 lignes dans une copie de `books.csv` : les 7 pages ont suivi sans modification du code et sans erreur. |
| 11 | Partie 5 | Assistance à la relecture du texte arabe et à l'identification de certaines corrections nécessaires dans les trois tâches du test. | Les résultats des trois tâches, accessibles sur téléphone et ordinateur. | Correction de six tournures arabes (article, accord, « ضعف ») et remplacement d'un titre écrit en dur par un titre calculé à partir des données. |

## Ce que l'IA n'a pas réalisé

L'IA n'a pas pris en charge les étapes nécessitant une validation humaine ou une intervention extérieure. Les éléments suivants sont restés à la responsabilité du binôme :

- La réalisation de la maquette papier validée par l'enseignant.
- Le test croisé avec un autre binôme.
- Le test avec une personne extérieure sachant lire l'arabe.
- La publication du site sur GitHub Pages.

Ces étapes doivent être réalisées par les membres du binôme, et leurs résultats doivent être renseignés dans la partie 5 du notebook.

## Bilan de l'utilisation de l'IA

L'utilisation de l'IA a permis de faciliter certaines tâches de programmation et de correction, sans remplacer le travail de conception, d'analyse et de validation réalisé par les membres du binôme.

Les propositions de l'IA ont été considérées comme des suggestions techniques et non comme des résultats automatiquement fiables. Les calculs, les traitements des données, les corrections linguistiques et les fonctionnalités développées ont fait l'objet de vérifications avant leur intégration définitive.
