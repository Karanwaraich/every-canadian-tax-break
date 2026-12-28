# Utiliser le répertoire et les calculateurs avec un assistant

[English](README.md)

Le serveur MCP fonctionne sur votre ordinateur avec Python 3.9 ou une version plus récente. Les 13 calculateurs utilisent aussi Node.js 18 ou une version plus récente. Aucun compte, jeton ni module supplémentaire n’est requis. Vous pouvez utiliser les quatre outils du répertoire avec Python seulement.

## Installer le serveur local

1. Téléchargez [server.py](server.py). L’empreinte SHA-256 de cette version figure dans le champ `mcp.scriptSha256` de [l’index](../index.json).
2. Dans un logiciel compatible avec les serveurs MCP locaux, ajoutez la configuration ci-dessous. Remplacez le chemin d’exemple par le chemin complet vers le fichier sur votre ordinateur.
3. Relancez le logiciel. Essayez de dresser une liste de mesures pour une personne locataire au Québec, puis demandez à lire l’une des fiches.

```json
{"mcpServers":{"mesures-fiscales":{"command":"python3","args":["/chemin/complet/vers/server.py"]}}}
```

La connexion utilise l’entrée et la sortie standard, en JSON-RPC, version MCP 2025-06-18. Un champ réservé à l’adresse d’un serveur distant ne permet pas de lancer ce serveur. Si le logiciel ne trouve pas Python, indiquez le chemin complet vers l’exécutable Python 3.

## Consulter le répertoire

| Outil | À quoi il sert |
| --- | --- |
| `search` | Chercher des titres, synonymes et sujets par mot ou expression, province, année et situation. Une recherche peut porter uniquement sur les filtres. |
| `shortlist` | Dresser une liste de fiches pour une situation donnée. On peut préciser la province ou le territoire et l’année. Une liste fédérale vide n’exclut pas une aide provinciale. |
| `get_entry` | Obtenir la fiche complète, ses sources, ses questions de vérification et la période visée à partir de son identifiant. |
| `list_deadlines` | Consulter les échéances par année civile ou par identifiant de fiche. Le texte précise s’il s’agit d’une date limite ou d’un rappel. |

Le code `ALL` inclut tout le Canada. Le code `CA` désigne les mesures fédérales seulement. Un code provincial ou territorial de deux lettres inclut les mesures de cette région et les mesures fédérales. Choisissez `"language":"fr"` pour chercher les termes et les noms de programmes en français, ouvrir les fiches et vérifier les échéances. Le [répertoire des recherches en français](../fr/search/index.json) donne les clés de situation et les noms de thèmes. Le [catalogue complet en français](/fr/fiches.json) et les fiches individuelles en JSON peuvent aussi être consultés sans MCP. Une fiche retenue ne prouve pas l’admissibilité. Vérifiez l’année, les conditions et la source officielle avant de présenter un montant.

Les [filtres bilingues](../filters.json) donnent les codes de type (`kindId`), de thème (`topicId`) et de période (`periodId`). Par exemple, pour chercher les crédits remboursables liés au logement au Québec et au fédéral, utilisez `{"language":"fr","kindId":"refundable-credit","topicId":"housing","scope":"QC"}` avec `search`.

Les recherches sont traitées sur votre ordinateur. Pour lire le répertoire, le serveur télécharge des fichiers publics. Les chemins demandés peuvent indiquer la région, l’année ou la fiche consultée. Pour tout garder hors ligne, ajoutez `"--data-root","/chemin/complet/vers/dist"` aux arguments après avoir décompressé ou généré le site complet.

## Faire un calcul

| Outil | Résultat | Période |
| --- | --- | --- |
| `ccb_estimate` | Allocation canadienne pour enfants, y compris la prestation pour enfants handicapés applicable. | Juillet 2026 à juin 2027, selon le revenu familial net rajusté de 2025. |
| `rrsp_tax_saved` | Économie d’impôt pour une déduction admissible au titre d’un REER ou d’un CELIAPP. | Année d’imposition 2026. |
| `cesg_estimate` | Subvention fédérale versée dans le REEE d’un enfant. | Cotisations de 2026. |

Les autres outils couvrent l’allocation pour l’épicerie (`groceries_benefit_estimate`), les prestations provinciales pour enfants (`provincial_child_benefits`), les autres mesures pour le REEE (`resp_additional_support`), l’allocation pour les travailleurs de 2025 (`canada_workers_benefit`), le délai de modification d’une déclaration (`tax_adjustment_deadline`), le REEI (`rdsp_grants_bonds`), l’impôt et le taux marginal (`income_tax_estimate`), les droits au CELI (`tfsa_room`), la récupération de la Sécurité de la vieillesse (`oas_recovery`) et la comparaison des comptes d’épargne (`savings_accounts_compare`). Lorsqu’un montant ne peut pas être estimé, le résultat en donne la raison. Il ne faut pas interpréter une valeur nulle comme une absence de droit.

Consultez [les paramètres et les exemples](../calculators/index.json) ainsi que [les taux et les sources officielles](../calculators/rates.json). Les calculs se font entièrement sur votre appareil avec les mêmes formules que sur le site. L’option `"language":"fr"` fournit les explications, les sources et le lien vers le calculateur en français.

Si la personne demande un lien, utilisez l’adresse dans `page` ou activez `"includeShareLink":true`. Les deux champs donnent la même adresse publique, sans les renseignements saisis ni le résultat.

**Sans MCP**, téléchargez [calculators.cjs](../calculators/calculators.cjs). Vous trouverez son empreinte SHA-256 dans [l’index des calculateurs](../calculators/index.json). Par exemple, enregistrez les données fictives `{"deposit":2500,"elig":"young","band":"low","language":"fr"}` dans un fichier nommé `exemple.json`, puis exécutez la commande suivante.

```sh
node calculators.cjs cesg_estimate < exemple.json
```

Le résultat indique une subvention fédérale de 600 $. La commande `node calculators.cjs --schema` donne les paramètres acceptés. La commande `node calculators.cjs --rates` affiche les taux utilisés. L’[API HTTP](../openapi.json) fournit les fichiers publics. Elle ne reçoit pas de données personnelles pour faire un calcul.

Pour utiliser les outils du répertoire sans client MCP, transmettez les données en JSON à la commande suivante. Cet exemple cherche le CELIAPP au Québec.

```sh
echo '{"language":"fr","scope":"QC","query":"CELIAPP"}' | python3 server.py --call search
```
