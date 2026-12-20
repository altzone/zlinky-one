# ZLinky One

> **Le tableau de bord Linky qui se configure tout seul.**

<!-- ha-marketplace:exclude-start -->
[![Home Assistant Marketplace](https://img.shields.io/badge/Home%20Assistant-Marketplace-41BDF5.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=altzone&repository=zlinky-one&category=plugin)
<!-- ha-marketplace:exclude-end -->
[![Licence MIT](https://img.shields.io/badge/licence-MIT-green.svg)](LICENSE)
[![Validation](https://github.com/altzone/zlinky-one/actions/workflows/checks.yml/badge.svg)](https://github.com/altzone/zlinky-one/actions/workflows/checks.yml)

🌐 **Site du projet : [zlinky.altzone.net](https://zlinky.altzone.net/)** — présentation et captures d'écran, en thème clair et sombre.

**ZLinky One** est une *stratégie* Lovelace pour Home Assistant qui génère automatiquement un tableau de bord complet pour votre compteur **Linky**, lu via le module **[LiXee ZLinky_TIC](https://lixee.fr/produits/33-zlinky_tic.html)** et **Zigbee2MQTT**. Zéro YAML à écrire, zéro entité à recopier : la stratégie découvre votre ZLinky dans le registre d'appareils, résout toutes les entités et construit les vues adaptées à **votre** installation — puis se régénère à chaque ouverture, donc chaque mise à jour s'applique instantanément.

## ✨ Fonctionnalités

- 🧩 **Sept cartes maison** *(v2.0)* — vue d'ensemble, « À retenir », puissance, énergie, comparateur d'options, état du compteur et, en triphasé, « Mes phases » sont dessinées par ZLinky One : aucune carte tierce à installer, thème clair ou sombre suivi, mise en page adaptée au téléphone.
- ⚖️ **« Quelle option pour ma consommation ? »** *(v2.0)* — ce que votre consommation réelle coûte en option Base, Heures creuses et Tempo au tarif réglementé, abonnement compris.
- 🔌 **Relais du Linky en clair** *(v2.0)* — les 8 relais, l'usage recommandé par la CRE et ce que chacun fait chez vous d'après l'historique ; sept modèles d'automatisation prêts à l'emploi (suivre un relais, heures creuses, jour Tempo, puissance souscrite, événements du compteur, compteur muet, déséquilibre des phases).
- 💡 **« À retenir »** *(v2.0)* — talon de veille et son coût annuel, abonnement adapté ou non aux pics, tension dans la norme ou non, jour Rouge annoncé.
- 🔍 **Auto-découverte totale** — trouve l'appareil LiXee dans le registre, résout ~40 entités par leur `unique_id` Zigbee2MQTT (insensible aux renommages), aucun identifiant à saisir.
- ⚡ **Monophasé et triphasé** — détection automatique ; en triphasé, une vue « Phases » dédiée : la carte « Mes phases » (jauge d'équilibre, répartition de la charge en ce moment et sur 7 jours, charge de chaque phase face à un tiers de l'abonnement, conseil de rééquilibrage), puis tensions, courants et puissances par phase. Les pics et l'abonnement sont jugés sur la **puissance totale** (le compteur triphasé ne publie qu'un pic par phase ; le total relevé par le module est plafonné par la somme des trois), la tension sur les trois phases.
- ☀️ **Producteurs** (compteur en mode injection) — puissance injectée affichée en direct à la place d'un « 0 W », index d'injection et pics injectés dans la vue Compteur, talon de veille lu la nuit, comparateur d'options limité à l'électricité soutirée.
- 🎨 **Tarifs BASE / HC-HP / TEMPO** — détection via NGTF/LTARF ; en TEMPO, les 6 index EASF01–06 sont empilés avec les couleurs Bleu/Blanc/Rouge, et la **couleur Tempo du jour et du lendemain** est décodée en direct depuis le registre de statuts STGE du compteur.
- 🔴⚪🔵 **Intégration RTE Tempo** *(v1.1)* — si l'intégration [RTE Tempo](https://github.com/hekmon/rtetempo) est installée, elle devient la source de vérité Tempo : rangée héros « Aujourd'hui / Demain » en couleurs, puce **HC/HP en direct avec l'heure de la prochaine bascule**, et section « Mon cycle Tempo » (jours placés / quotas 300-43-22, prochaine réinitialisation). Sans elle, le décodage STGE reste le repli.
- 📊 **5 vues générées** — Vue d'ensemble (héros puissance : jauge calibrée + gros chiffre + aire 24 h, héros Tempo ou badge tarif, aujourd'hui/ce mois + records, état du compteur en chips), Puissance (aujourd'hui vs hier en W, courbe de charge CCASN, puissance réelle vs apparente, facteur de puissance sur 3 j), Phases (triphasé), Énergie (barres quotidiennes/mensuelles empilées, prix du kWh, coût par jour et par mois), Compteur (carte d'identité expliquée, cycle Tempo, tarifs, index, STGE décodé, diagnostics).
- 🪪 **Vue Compteur pédagogique** *(v1.1)* — chaque donnée d'identité/contrat (PRM, ADSC, VTIC, PREF, PCOUP, RELAIS, EAST) est **expliquée en clair**, vos tarifs configurés sont affichés avec la **période en cours surlignée**, et les records SMAXSN sont rapportés en % de la puissance souscrite.
- ⚡ **Watts estimés & cos φ** *(v1.4)* — le Linky ne publie que des **VA** ; ZLinky One mesure la puissance non active de votre installation sur 3 jours de courbe de charge (CCASN) et affiche des **watts estimés** (gros chiffre, records, courbe de charge, « réelle vs apparente » 24 h) et un **facteur de puissance** (cos φ estimé en direct, mesuré par demi-heure sur 3 j). Un *template sensor* prêt à coller donne un vrai capteur en W ; tout capteur W externe est accepté (`active_power_entity`). Voir [Watts et cos φ](#-watts-et-cos-φ).
- 💶 **Mon abonnement & mes coûts** *(v1.4)* — abonnement mensuel et prix du kWh résolus automatiquement (`prices` > tableau de bord Énergie > grille **EDF Tarif Bleu** mise à jour chaque semaine > copie embarquée), carte « Mon abonnement », chips de prix avec la **période en cours surlignée**, **coût par jour (7 j) et par mois** (abonnement inclus, les 6 prix TEMPO gérés), cartes Énergie natives quand vos index sont dans le tableau Énergie. Montants **indicatifs, pas une facture**. Voir [Tarifs & coûts](#-tarifs--coûts).
- 🩹 **Cartes tierces facultatives** — mini-graph-card, Plotly, Mushroom et card-mod enrichissent les sections secondaires et l'assemblage v1 (`own_cards: false`) ; absentes, des cartes natives équivalentes prennent le relais, sans la moindre clé `card_mod`, jamais de carte rouge « Custom element doesn't exist ».
- 🇫🇷 **Français par défaut**, anglais disponible (`language: en`).

## 📷 Captures d'écran

**Vue d'ensemble** — puissance en direct, part de l'abonnement, consommation et coût depuis minuit, prix en cours, Tempo aujourd'hui et demain.

![Vue d'ensemble, thème sombre](https://raw.githubusercontent.com/altzone/zlinky-one/main/docs/screenshots/apercu.png)

Le thème clair de Home Assistant est suivi automatiquement, et un jour Rouge proche de la puissance souscrite se voit tout de suite :

![Vue d'ensemble, thème clair](https://raw.githubusercontent.com/altzone/zlinky-one/main/docs/screenshots/apercu-clair.png)

![Vue d'ensemble un jour Rouge](https://raw.githubusercontent.com/altzone/zlinky-one/main/docs/screenshots/apercu-jour-rouge.png)

<img src="https://raw.githubusercontent.com/altzone/zlinky-one/main/docs/screenshots/apercu-mobile.png" alt="Vue d'ensemble sur téléphone" width="320">

**À retenir** — ce que vos données disent, en phrases.

![À retenir](https://raw.githubusercontent.com/altzone/zlinky-one/main/docs/screenshots/a-retenir.png)

**Énergie** — aujourd'hui, hier, le mois, l'estimation de fin de mois et 30 jours par période tarifaire ; une interruption de mesure est signalée au lieu d'être répartie au hasard.

![Ma consommation](https://raw.githubusercontent.com/altzone/zlinky-one/main/docs/screenshots/energie.png)

**Comparateur d'options** — votre consommation réelle, chiffrée en Base, Heures creuses et Tempo.

![Quelle option pour ma consommation ?](https://raw.githubusercontent.com/altzone/zlinky-one/main/docs/screenshots/comparateur.png)

**Puissance** — puissance appelée sur 24 h, 3 jours ou 7 jours, pics face à l'abonnement.

![Ma puissance](https://raw.githubusercontent.com/altzone/zlinky-one/main/docs/screenshots/puissance.png)

**Compteur** — le registre d'état du Linky en clair et ses 8 relais.

![État du compteur et relais](https://raw.githubusercontent.com/altzone/zlinky-one/main/docs/screenshots/compteur.png)

**Mes phases** (compteur triphasé) — l'équilibre des trois phases en ce moment et sur 7 jours, la charge de chaque phase face à un tiers de l'abonnement, et un conseil quand une phase porte l'essentiel :

![Mes phases](https://raw.githubusercontent.com/altzone/zlinky-one/main/docs/screenshots/phases.png)

*Captures produites par `dev/screenshots.mjs` à partir d'une journée réelle rejouée, sans aucun identifiant de compteur.*

## ✅ Prérequis — ce qu'il faut pour que ça tourne

### Obligatoire

| # | Composant | Détail |
|---|---|---|
| 1 | **Home Assistant ≥ 2024.11** | Le tableau de bord utilise le layout *sections* et les *heading cards* avec badges (introduits fin 2024). Testé sur 2026.2. Toute installation (HAOS, Container, Core) convient : la stratégie s'exécute **dans votre navigateur**, aucun composant serveur. |
| 2 | **Marketplace** de Home Assistant (2026.11 et suivants) ou **[HACS](https://hacs.xyz)** (versions antérieures) | Pour installer et mettre à jour ZLinky One. Sans l'un ni l'autre, voir l'[installation manuelle](#installation-manuelle-sans-hacs). |
| 3 | **Zigbee2MQTT** + intégration **MQTT** de Home Assistant | Avec la **découverte MQTT** active (défaut). ZLinky One lit les entités créées par Zigbee2MQTT et les reconnaît par leur `unique_id` — vous pouvez renommer l'appareil ou les entités librement. |
| 4 | **LiXee ZLinky_TIC appairé** dans Zigbee2MQTT | Détecté via `manufacturer: LiXee` dans le registre d'appareils. Fonctionne alimenté par le compteur (ou en mode piles / USB). |
| 5 | **Compteur Linky en TIC mode *standard*** | C'est le mode de tous les Linky récents et de tous les compteurs passés en mode standard par Enedis ; dans Zigbee2MQTT, laissez `linky_mode: auto` (ou `standard`). Le mode *historique* (libellés `BASE`, `HCHC`, `PAPP`…) **n'est pas pris en charge** — voir [Dépannage](#-dépannage). |

**Non pris en charge (v1)** : l'intégration **ZHA** (nommage d'entités différent — utilisez Zigbee2MQTT) ; les passerelles TIC autres que le ZLinky (Teleinfo série/USB, ESPHome…), sauf à mapper manuellement chaque entité via l'option `entities`.

### Facultatif : cartes tierces

Depuis la v2.0, les cartes principales sont dessinées par ZLinky One. Les cartes ci-dessous enrichissent les sections secondaires et l'assemblage v1 (`own_cards: false`). Le tableau de bord fonctionne **sans aucune** d'elles (cartes natives `gauge`, `tile`, `history-graph`, `statistics-graph`, `markdown` en repli, et jamais de carte rouge « Custom element doesn't exist »). Avec elles, il est nettement plus riche :

| Carte (catégorie *Dashboard*) | Ce qu'elle apporte | Installer |
|---|---|---|
| [mini-graph-card](https://github.com/kalkih/mini-graph-card) | aire « Puissance totale (24 h) », « Conso live (6 h) » à points, sparklines courant / tension | [![Ouvrir dans HACS](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=kalkih&repository=mini-graph-card&category=plugin) |
| [Plotly Graph Card](https://github.com/dbuezas/lovelace-plotly-graph-card) | courbe de charge CCASN, barres d'énergie quotidiennes / mensuelles empilées par période, coût estimé, coût par jour (7 j) | [![Ouvrir dans HACS](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=dbuezas&repository=lovelace-plotly-graph-card&category=plugin) |
| [Mushroom](https://github.com/piitaya/lovelace-mushroom) | héros Tempo Aujourd'hui / Demain, puce HC/HP en direct, gros chiffre de puissance, chips d'état du compteur (STGE + relais), carte d'identité, carte Mon abonnement, chips de prix | [![Ouvrir dans HACS](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=piitaya&repository=lovelace-mushroom&category=plugin) |
| [card-mod](https://github.com/thomasloven/lovelace-card-mod) | accent à la couleur Tempo du jour, gros chiffres, pulsation au-delà de 75 % de PREF, légendes discrètes | [![Ouvrir dans HACS](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=thomasloven&repository=lovelace-card-mod&category=plugin) |

Absentes, une carte d'information sur la vue d'ensemble indique ce que vous gagneriez à les installer.

### Optionnel

- **Abonnés TEMPO** : l'*intégration* [RTE Tempo](https://github.com/hekmon/rtetempo) (Marketplace ou HACS, catégorie **Intégration**, `hekmon/rtetempo`) publie les couleurs officielles RTE (`sensor.rte_tempo_couleur_actuelle`, `sensor.rte_tempo_prochaine_couleur`…). ZLinky One la détecte automatiquement et en fait la source Tempo : couleur de **demain** fiable dès ~10 h 40 (le bit STGE est souvent indéfini), état HC/HP en direct avec la prochaine bascule, compteurs de jours du cycle. Si votre entrée de configuration porte un autre nom, réglez `rte_tempo_prefix`.
- **Graphiques d'énergie et de coût** : les index `EASF01…06` / `EAST` doivent avoir des statistiques long terme (`state_class: total_increasing`, le défaut Zigbee2MQTT) et le *recorder* doit être actif (défaut, 10 jours d'historique). Dans Zigbee2MQTT, `kWh_precision: 3` sur l'appareil restitue les décimales des index.

## 📦 Installation

<!-- ha-marketplace:exclude-start -->
[![Ouvrir ZLinky One dans votre Home Assistant](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=altzone&repository=zlinky-one&category=plugin)

1. Cliquez sur le bouton ci-dessus : il ouvre votre Home Assistant sur la page de ZLinky One — dans le **Marketplace** à partir de Home Assistant 2026.11, dans **HACS** sur les versions antérieures — et propose d'ajouter le dépôt s'il n'est pas encore connu.
2. Choisissez **Installer** (HACS : **Télécharger**).
3. Rafraîchissez votre navigateur (Ctrl+F5). Avec des tableaux de bord en mode *storage* (le défaut), la ressource est enregistrée automatiquement.

Sans le bouton, avec HACS : menu **⋮** → **Dépôts personnalisés** → URL `https://github.com/altzone/zlinky-one`, catégorie **Dashboard**.
<!-- ha-marketplace:exclude-end -->

<details>
<summary>Tableaux de bord en <b>mode YAML</b> ? Déclarez la ressource manuellement</summary>

```yaml
lovelace:
  mode: yaml
  resources:
    - url: /local/community/zlinky-one/zlinky-dashboard.js
      type: module
```
</details>

<details>
<summary id="installation-manuelle-sans-hacs">Installation manuelle (sans Marketplace ni HACS)</summary>

1. Téléchargez `zlinky-dashboard.js` depuis la [dernière release](https://github.com/altzone/zlinky-one/releases/latest) (ou `dist/zlinky-dashboard.js` sur `main`).
2. Copiez-le dans `config/www/zlinky-one/zlinky-dashboard.js`.
3. Paramètres → Tableaux de bord → **⋮** → **Ressources** → Ajouter : URL `/local/zlinky-one/zlinky-dashboard.js`, type **Module JavaScript**.
4. Rafraîchissez le navigateur (Ctrl+F5). Les mises à jour sont alors manuelles (remplacer le fichier, puis changer l'URL en `…js?v=2` pour contourner le cache).
</details>

## 🚀 Créer le tableau de bord

**Paramètres → Tableaux de bord → Ajouter un tableau de bord → Nouveau tableau de bord à partir de zéro**, puis ouvrez-le → **✏️ Modifier** → menu **⋮** → **Éditeur de configuration brute**, et remplacez tout par :

```yaml
strategy:
  type: custom:zlinky
views: []
```

Enregistrez. C'est tout — les vues apparaissent, adaptées à votre compteur.

Chaque vue est aussi utilisable seule dans vos propres tableaux de bord (`strategy: { type: custom:zlinky-power }`, `custom:zlinky-energy`, etc.).

## ⚙️ Options de configuration

Toutes les options sont **facultatives** — sans rien, l'auto-découverte fait le travail.

```yaml
strategy:
  type: custom:zlinky
  language: fr
  prices:            # exemple : EDF Tarif Bleu Tempo 6 kVA, grille du 1er août 2026 (TTC)
    tempo:
      hc_bleu: 0.1356
      hp_bleu: 0.1654
      hc_blanc: 0.1536
      hp_blanc: 0.1921
      hc_rouge: 0.1615
      hp_rouge: 0.7295
    subscription_monthly: 15.80
views: []
```

| Option | Type / valeurs | Défaut | Description |
|---|---|---|---|
| `device_id` | id du registre d'appareils | *auto* | Épingle un appareil ZLinky précis (plusieurs compteurs, ou détection à corriger). |
| `entities` | table `propriété: entity_id` | `{}` | Remplacements par propriété, prioritaires sur la découverte. Ex. : `apparent_power: sensor.mon_sinsts`. |
| `language` | `fr` \| `en` | `fr` | Langue des libellés. |
| `tariff` | `auto` \| `base` \| `hchp` \| `hchp+` \| `tempo` | `auto` | Force le tarif si NGTF est inhabituel (`hchp+` = Heures Super Creuses). |
| `phases` | `auto` \| `mono` \| `tri` | `auto` | Force mono/triphasé. |
| `use_mini_graph` | `auto` \| `true` \| `false` | `auto` | Utiliser mini-graph-card (auto = si détectée). `true` allonge l'attente de détection à 10 s ; ne peut **pas** émettre la carte si l'élément est absent. |
| `use_plotly` | `auto` \| `true` \| `false` | `auto` | Utiliser Plotly Graph Card (mêmes règles que `use_mini_graph`). |
| `use_mushroom` | `auto` \| `true` \| `false` | `auto` | Utiliser les cartes Mushroom pour le héros Tempo, la puce HC/HP et la carte d'identité (mêmes règles que `use_mini_graph`). |
| `use_card_mod` | `auto` \| `true` \| `false` | `auto` | Utiliser card-mod pour les accents de couleur et animations (mêmes règles que `use_mini_graph`). Absente/désactivée, aucune clé `card_mod` n'est émise — le tableau de bord reste pleinement fonctionnel, juste plus sobre. |
| `rte_tempo_prefix` | préfixe d'entités | `rte_tempo` | Préfixe des entités de l'intégration RTE Tempo (dérivé du titre de son entrée de configuration) : la détection cherche `sensor.<préfixe>_couleur_actuelle`, etc. |
| `dep_wait_ms` | nombre (ms) | `2500` | Délai maximal d'attente de chargement des cartes optionnelles (prioritaire sur le délai de 10 s de `use_*: true`). |
| `use_sections` | booléen | `true` | Layout *sections* (HA ≥ 2024.11) : heading cards titrées avec icône et badges, `grid_options` sur chaque carte, 3 colonnes max. `use_sections: false` revient au *masonry* historique **sans** titres de rubrique (les cartes sont alors laissées à l'ordre du masonry). |
| `gauge_max` | nombre (VA) | `PREF × 1000` | Maximum de la jauge de puissance. |
| `non_active_var` | `auto` \| nombre ≥ 0 (VAR) | `auto` | *(v1.4)* Puissance **non active** N (VAR) utilisée pour convertir les VA du compteur en **watts** : `auto` = mesurée une fois sur 3 jours d'historique (SINSTS vs courbe de charge CCASN, puis mise en cache 12 h dans le navigateur), un nombre = valeur fixée (la carte cos φ l'indique : « modèle fixé manuellement »), `0` = conversion désactivée (W ≈ VA, pas de carte cos φ). Toute autre valeur (`abc`, `-5`, `1e3`) est refusée : avertissement, retour à `auto`. Voir [Watts et cos φ](#-watts-et-cos-φ). |
| `active_power_entity` | entity_id | *auto* | *(v1.4)* Capteur de puissance active en **W** (le *template sensor* de la section [Watts et cos φ](#-watts-et-cos-φ), ou un capteur externe) : le gros chiffre, la courbe de charge, le graphe « réelle vs apparente » et le **cos φ mesuré** l'utilisent tel quel au lieu du modèle. Détecté automatiquement si son `unique_id` est `zlinky_one_active_power` ou son nom « Puissance active estimée » / « Estimated active power » — jamais une entité du ZLinky lui-même (l'`active_power` de Zigbee2MQTT est CCASN, une moyenne demi-horaire, pas une puissance instantanée) ; s'il est introuvable dans HA, une carte d'avertissement le signale et le modèle reste. |
| `own_cards` | `true` \| `false` | `true` | *(v2.0)* Cartes **maison** de ZLinky One (`zlinky-hero-card` sur la vue d'ensemble, `zlinky-energy-card` sur la vue Énergie) : fournies par le module lui-même, elles ne demandent aucune carte tierce et ont le même rendu partout. `false` = l'assemblage de cartes tierces des versions 1.x (jauge, gros chiffre Mushroom, mini-graph, Plotly). |
| `watts_curve` | `true` | Watts estimés d'après la courbe mesurée chez vous (VA → W, demi-heure par demi-heure). `false` revient au modèle v1.4 à puissance non active constante. |
| `relay_names` | liste de noms | — | *(v2.0)* Le nom que **vous** donnez aux relais du compteur, affiché sur la carte « État du compteur » à la place de l'usage recommandé : `relay_names: { 1: "Ballon du garage", 5: "Borne de recharge" }` (numéros 1 à 8, 32 caractères au plus). |
| `tempo_entity` | entity_id | — | Source alternative pour la couleur Tempo de **demain** dans le badge de repli (sans objet quand l'intégration RTE Tempo est détectée — elle prime). |
| `prices.base` | €/kWh | — | Prix du kWh en tarif BASE. |
| `prices.hc` / `prices.hp` | €/kWh | — | Prix Heures Creuses / Heures Pleines. |
| `prices.tempo.hc_bleu` | €/kWh | — | TEMPO — Heures Creuses jour Bleu (EASF01). |
| `prices.tempo.hp_bleu` | €/kWh | — | TEMPO — Heures Pleines jour Bleu (EASF02). |
| `prices.tempo.hc_blanc` | €/kWh | — | TEMPO — Heures Creuses jour Blanc (EASF03). |
| `prices.tempo.hp_blanc` | €/kWh | — | TEMPO — Heures Pleines jour Blanc (EASF04). |
| `prices.tempo.hc_rouge` | €/kWh | — | TEMPO — Heures Creuses jour Rouge (EASF05). |
| `prices.tempo.hp_rouge` | €/kWh | — | TEMPO — Heures Pleines jour Rouge (EASF06). |
| `prices.subscription_monthly` | € | — | Abonnement mensuel ajouté au total du graphique de coût. |
| `supplier` | `auto` \| `edf_trv` \| `other` | `auto` | *(v1.4)* Fournisseur. `auto` : la grille EDF Tarif Bleu n'est utilisée que pour le calendrier **TEMPO** (fournisseur *présumé*, badge ❓) ; BASE / HC-HP affichent une invitation. `edf_trv` : confirme le Tarif Bleu (grille pour BASE / HC-HP / TEMPO). `other` : jamais la grille (seulement `prices` ou le tableau Énergie). |
| `tariff_source` | `auto` \| `bundled` \| `off` | `auto` | *(v1.4)* `auto` : grille du dépôt (fetch 4 s max, cache navigateur 24 h) puis repli sur la copie embarquée ; `bundled` : copie embarquée uniquement (aucun accès réseau) ; `off` : jamais de grille (seulement `prices` ou le tableau Énergie). |
| `tariff_url` | URL `http(s)://` absolue | grille du dépôt GitHub | *(v1.4)* URL du JSON de grille (schéma 1) pour un fork ou un miroir — par ex. `https://<votre-ha>/local/zlinky/tarifs.json` pour un fichier déposé dans `config/www/`. Un chemin relatif (`/local/…`) ou une valeur invalide est ignoré (avertissement) et l'URL par défaut reprend ; le fichier doit être joignable **depuis le navigateur** (CORS). |
| `views.energy` / `views.details` | booléen | `true` | Désactive une vue individuelle. |
| `title` | texte | `Linky` | Titre du tableau de bord. |

> 💡 Sans `prices`, ZLinky One utilise vos prix du tableau Énergie, puis la grille EDF Tarif Bleu (voir [Tarifs & coûts](#-tarifs--coûts)). Les cartes de coût ne sont émises que si des prix correspondant à votre tarif sont connus, et que les index EASF concernés disposent de statistiques long terme (`state_class: total_increasing`, le défaut Zigbee2MQTT). Un `prices` mal formé (valeur non numérique) désactive les coûts — carte d'avertissement, sans repli sur les autres sources. En tarif Heures Super Creuses (`hchp+`), seuls EASF01/02 sont valorisés (les cadrans 3-6 n'ont pas d'équivalent HC/HP simple) et la grille intégrée ne couvre pas cette option.

## 🧩 Cartes maison (v2.0)

Depuis la v2.0, ZLinky One dessine ses propres cartes : aucune dépendance à installer, thème clair ou sombre suivi automatiquement, mise en page adaptée au téléphone.

| Carte | Vue | Ce qu'elle montre |
|---|---|---|
| `custom:zlinky-hero-card` | Vue d'ensemble | Puissance en direct, part de l'abonnement, consommation et coût depuis minuit, prix en cours, Tempo aujourd'hui et demain, courbe 24 h |
| `custom:zlinky-energy-card` | Énergie | Aujourd'hui, hier, mois en cours, estimation de fin de mois, 30 jours par période tarifaire (kWh ou €) |
| `custom:zlinky-compare-card` | Énergie | « Quelle option pour ma consommation ? » : ce que votre consommation réelle (index du compteur, jusqu'à un an) coûte en option Base, Heures creuses et Tempo au tarif réglementé, abonnement compris, avec l'écart par rapport à votre option. Exact là où le compteur sépare lui-même les périodes ; une option qui demanderait une donnée absente (la couleur Tempo des jours passés pour un compteur Base ou Heures creuses) n'est pas simulée |
| `custom:zlinky-meter-card` | Compteur | Registre d'état du Linky en clair et ses 8 relais : pour chacun l'usage recommandé par la CRE (eau chaude, chauffage, recharge de véhicule…), son état, et ce qu'il fait chez vous d'après l'historique (« se ferme chaque jour de 22:00 à 06:00, pendant les heures creuses ») |
| `custom:zlinky-power-card` | Puissance | Puissance appelée sur 24 h, 3 jours ou 7 jours, watts mesurés par le compteur, pics du jour et de la veille face à l'abonnement |
| `custom:zlinky-phases-card` | Phases (triphasé) | « Mes phases » : équilibre des trois phases en ce moment et sur 7 jours, charge de chaque phase face à un tiers de l'abonnement, pic du jour par phase, conseil de rééquilibrage |
| `custom:zlinky-insights-card` | Vue d'ensemble, Puissance | « À retenir » : talon de veille et son coût annuel, abonnement adapté ou non aux pics, tension dans la norme ou non, jour Rouge Tempo annoncé |

Les cartes sont posées par le tableau de bord ; elles sont aussi proposées dans le sélecteur de cartes de Home Assistant. `own_cards: false` rend l'assemblage Mushroom / mini-graph / Plotly de la v1.

## 🔌 Relais du Linky

Le compteur porte 8 relais que votre fournisseur ferme selon son calendrier (heures creuses, par exemple) :

- **le relais 1 est le contact sec physique** (bornes C1-C2 du compteur), celui qui commande traditionnellement le chauffe-eau ;
- **les relais 2 à 8 sont virtuels** : ils n'existent que dans la télé-information. Une automatisation peut les suivre pour piloter une prise, un contacteur ou une borne de recharge, sans tirer de câble.

Deux modèles d'automatisation (blueprints) sont fournis dans `blueprints/automation/zlinky_one/` :

- **`linky_relay_follow.yaml`** — recopie l'état d'un relais (1 à 8) sur un appareil, avec inversion possible ;
- **`linky_off_peak.yaml`** — allume un appareil pendant les heures creuses annoncées par le compteur ; en Tempo, vous choisissez les couleurs autorisées.

Pour les installer : *Paramètres → Automatisations et scènes → Blueprints → Importer un blueprint*, puis collez l'adresse du fichier sur GitHub.

### 🔔 Alertes

Cinq autres modèles, dans le même dossier, préviennent quand il se passe quelque chose. Chacun lance **l'action de votre choix** (une notification sur le téléphone, une annonce vocale, une lumière…) et lui fournit une phrase prête à envoyer dans `{{ message }}` :

| Modèle | Quand | Ce qu'il faut choisir |
|---|---|---|
| **`linky_tempo_day.yaml`** | La couleur Tempo du lendemain est connue et fait partie des couleurs cochées (par défaut : rouge) | Le registre d'état du ZLinky (`STGE`), ou le capteur « prochaine couleur » d'une intégration RTE Tempo, qui l'annonce plus tôt |
| **`linky_power_limit.yaml`** | La puissance appelée reste au-dessus d'un pourcentage de la puissance souscrite (par défaut 90 % pendant 30 s) | Les capteurs `SINSTS` et `PREF` du ZLinky |
| **`linky_meter_events.yaml`** | Le compteur signale un événement : il a coupé l'alimentation (avec la cause), dépassement de la puissance de référence, surtension, cache-bornes ouvert, horloge dégradée | Le registre d'état du ZLinky (`STGE`) |
| **`linky_phase_balance.yaml`** | Triphasé : une phase porte durablement l'essentiel de la charge (par défaut plus de 65 % pendant 10 min, au-dessus de 2 000 VA au total), ou dépasse une puissance que vous fixez | Les capteurs `SINSTS1`, `SINSTS2` et `SINSTS3` du ZLinky |
| **`linky_silent.yaml`** | Le ZLinky ne donne plus de nouvelles (indisponible, ou aucune nouvelle valeur depuis 30 minutes), puis quand il revient | Un capteur qui bouge sans cesse, comme `SINSTS` |

Aucune alerte ne part au démarrage de Home Assistant ni au simple retour d'un capteur indisponible : seuls les vrais changements comptent. Pour l'alerte de coupure, Home Assistant, le coordinateur Zigbee et la box doivent rester alimentés (onduleur) ; le ZLinky, lui, est alimenté par le compteur.

Le ZLinky relit les relais toutes les 10 minutes par défaut (option Zigbee2MQTT `measurement_poll_interval`). La période tarifaire, elle, est envoyée dès qu'elle change à partir du firmware 16 du ZLinky : pour un déclenchement à l'heure, préférez le blueprint « heures creuses ».

## 💶 Tarifs & coûts

ZLinky One affiche votre **abonnement** (Vue d'ensemble › Mon tarif › carte « Mon abonnement » : fournisseur · option · kVA, €/mois et €/an (TTC pour la grille), prix du kWh de la période en cours, source et date de la grille, badge ❓ si le fournisseur est présumé), vos **prix du kWh** avec la **période en cours surlignée** (chips de la vue Énergie, table « Mes tarifs » de la vue Compteur) et vos **coûts** — « Coût par jour (7 j) » et « Coût mensuel estimé » dans Énergie › Mes coûts (Plotly requis pour ces deux graphiques). Tout repose sur **une seule résolution des prix**, faite à l'ouverture du tableau de bord (4 s maximum, en parallèle de la détection des cartes — jamais bloquante).

**D'où viennent les prix ?** Le premier niveau qui répond gagne :

| # | Source | Quand | Ce qui est affiché |
|---|---|---|---|
| 1 | **`prices`** (vos prix) | dès que l'option est renseignée — toujours prioritaire | vos prix du kWh (+ `subscription_monthly`). Un `prices` mal formé désactive les coûts, sans repli. |
| 2 | **tableau de bord Énergie** de Home Assistant (`energy/get_prefs`) | dès qu'une source « réseau » y utilise vos index EASF01…06 / EAST **avec un prix** (fixe ou entité) — ancien format `flow_from` (testé sur 2026.2) et format unifié plus récent (prix portés par la source) | les prix du tableau Énergie (sans abonnement) ; les cartes natives `energy-date-selection` + `energy-sources-table` s'ajoutent à la vue Énergie (elles s'ajoutent aussi quand `prices` ou la grille gagne la résolution — une légende rappelle alors que leurs € viennent des prix du tableau Énergie, pas de ceux de ZLinky One) |
| 3 | **grille EDF Tarif Bleu** téléchargée depuis ce dépôt (`tariffs/fr-edf-tarif-bleu.json`) | seulement si le fournisseur est **présumé** (calendrier TEMPO en `supplier: auto`) ou **confirmé** (`supplier: edf_trv`) ; `fetch` 4 s max, cache navigateur 24 h | abonnement €/mois de votre puissance souscrite (PREF) + prix du kWh de votre option (BASE / HC-HP / TEMPO), date d'application et lien vers le PDF EDF |
| 4 | **copie embarquée** de la même grille (`BUNDLED_TARIFFS` dans le JS, mise à jour à chaque release) | si le dépôt est injoignable (HA sans Internet, bloqueur, délai dépassé) — la plus récente entre le cache périmé et la copie | idem, marqué « grille embarquée » |
| 5 | rien | tous les niveaux précédents ont échoué (`supplier: other`, `tariff_source: off`, BASE / HC-HP sans `supplier: edf_trv`, `hchp+`, grille injoignable, PREF absente sur une option dont le kWh dépend du kVA…) | **aucune** carte de prix ni de coût — jamais un « 0 € » ; une carte « 💡 Vos tarifs » explique quoi faire dans chacun de ces cas (seul un `prices` mal formé donne à la place une carte d'avertissement) |

Cas particuliers de la grille : sans ligne pour votre puissance souscrite (PREF inconnu ou absent de la grille), seuls les prix du kWh identiques à toutes les puissances sont repris (HC-HP, TEMPO), sans abonnement ; comme le kWh BASE varie selon le kVA, un PREF inconnu en BASE ne donne rien. L'option Heures Super Creuses (`hchp+`) n'est pas dans la grille.

**Pourquoi le compteur ne connaît pas votre fournisseur ?** La TIC ne transporte aucun champ « fournisseur » : NGTF est le nom d'un *calendrier* tarifaire, pas d'une offre. Un calendrier TEMPO n'existe qu'au Tarif Bleu d'EDF (fournisseur *présumé*, badge ❓ sur la carte, `supplier: other` pour le dire) ; un calendrier BASE ou HC/HP est proposé par tous les fournisseurs, donc on vous demande (`supplier: edf_trv`, `prices` ou tableau Énergie).

**Indicatif, pas une facture.** Les montants issus de la grille sont TTC et datés (grille du Tarif Bleu d'EDF en vigueur, lue dans les données ouvertes de la CRE), mais restent une **estimation** : offre réelle si vous n'êtes pas au Tarif Bleu, évolutions de taxes, mensualisation, remises et arrondis de facturation ne sont pas pris en compte ; la légende « Une estimation, pas une facture » et la source des prix sont rappelées sous chaque carte de coût.

**Options** (détail dans la [table](#%EF%B8%8F-options-de-configuration)) : `supplier` (`auto` | `edf_trv` | `other`) dit si la grille peut être utilisée ; `tariff_source` (`auto` | `bundled` | `off`) dit d'où elle vient (`bundled` = aucun accès réseau) ; `tariff_url` remplace l'URL du JSON par celle d'un fork ou d'un miroir (URL `http(s)://` absolue, joignable depuis le navigateur ; le cache est propre à chaque URL, la copie embarquée reste le repli).

**Mise à jour de la grille (Action GitHub hebdomadaire).** Chaque lundi à 06:17 UTC — et à la demande via *Run workflow* — [`tariffs.yml`](.github/workflows/tariffs.yml) :

1. `scripts/update_tariffs.py` lit les [données ouvertes de la CRE](https://www.data.gouv.fr/datasets/historique-des-tarifs-reglementes-de-vente-delectricite-pour-les-consommateurs-residentiels) (tarifs réglementés de vente, un fichier CSV par option) et écrit `tariffs/fr-edf-tarif-bleu.json` (schéma 1 : options BASE / HCHP / TEMPO × puissance souscrite, abonnement €/mois et €/kWh TTC, date d'application). La lecture est **stricte** : au moindre doute le job échoue et rien n'est publié. Les prix du kWh sont ceux de la grille EDF ; l'abonnement est la part fixe annuelle divisée par 12 et peut s'écarter de quelques centimes par mois (moins de 1 %) de la grille commerciale EDF ; l'option Base n'est publiée que jusqu'à 15 kVA (au-delà, renseignez `prices`) ; une nouvelle grille paraît quelques semaines après son entrée en vigueur. Le PDF d'EDF n'est plus utilisé : son site refuse les téléchargements depuis les serveurs de GitHub.
2. `scripts/sync_bundled_tariffs.py` recopie la grille dans `dist/zlinky-dashboard.js` entre les marqueurs `/* @tariffs-start */` et `/* @tariffs-end */` (`BUNDLED_TARIFFS`).
3. `node --check` valide le module, puis le bot commite `tariffs/` + `dist/zlinky-dashboard.js` sur `main` (« tariffs: EDF Tarif Bleu grid applicable from *date* (+ bundled snapshot) ») — seulement si quelque chose a changé.

Le tableau de bord lisant le JSON directement sur `main`, un changement de tarif atteint toutes les installations sous 24 h (durée du cache) **sans nouvelle release** ; la copie embarquée, elle, suit la prochaine mise à jour HACS. En CI, `scripts/sync_bundled_tariffs.py --check` (`checks.yml`, `release.yml`) échoue si le JSON et la copie embarquée divergent.

## ⚡ Watts et cos φ

**Pourquoi VA ≠ W.** Le Linky publie sa puissance instantanée en **volt-ampères** (SINSTS : puissance *apparente*, ce que voit le disjoncteur et ce qui définit votre abonnement en kVA). Ce que vous payez, ce sont des **watts** (puissance *active*, l'énergie réellement consommée) ; l'écart est la puissance *non active* (réactive et déformante) des alimentations à découpage, veilles, moteurs, LED… La TIC ne fournit ni cos φ ni puissance active instantanée : seule **CCASN** donne une puissance active, en **moyenne sur la demi-heure écoulée** (la courbe de charge Enedis, publiée jusqu'à ~10 min après la fin du créneau). Un cos φ fixe ne convient pas (il varie de plus de 20 % selon la charge) ; en revanche, mesurée sur une vraie installation, la puissance non active N est **quasi constante** (sur l'installation de référence : ≈ 420–450 VAR selon les jours, dispersion interquartile ≈ 5 %).

**Le modèle N, mesuré sur votre courbe de charge.** À l'ouverture du tableau de bord, ZLinky One lit **3 jours d'historique** de SINSTS et CCASN (un seul appel `history/history_during_period`, 4 s maximum, jamais bloquant) et, pour chaque demi-heure `:00` / `:30`, compare la moyenne des VA **pondérée dans le temps** S̄ à la moyenne W de CCASN P : N = √(S̄² − P²). Le changement CCASN est rattaché à la borne `:00` / `:30` qui le précède (tolérance 3 min : une publication à `:29:30` compte pour `:30`) ; un créneau où P dépasse S̄ (échantillonnage SINSTS trop lâche) est marqué *écrêté* — cos φ = 1, ignoré pour N. N est la **médiane** des créneaux restants, retenue seulement s'il y a ≥ 6 créneaux et une dispersion interquartile ≤ 35 % de la médiane ; sinon N = 0 et les watts affichés valent les VA (marqués « ≈ », légende « pas encore assez d'historique »). Le résultat est mis en cache 12 h dans le navigateur (1 h s'il est invalide ; clé `zlinky_one_nonactive_v1:<device_id>`, un N par compteur). Les watts sont ensuite estimés en direct : **P̂ = √(max(0, S² − N²))** — pour les grosses charges résistives (chauffage, plaques, chauffe-eau) P̂ ≈ S, ce qui est physiquement juste.

**Ce qui est converti — et ce qui reste en VA.**

- Convertis (≈ W) : le gros chiffre « Ma puissance » (VA, % de l'abonnement et marge en sous-titre), les records SMAXSN / SMAXSN-1 (VA en sous-titre), la courbe de charge « Aujourd'hui vs hier » (Plotly, axe W), « Puissance réelle vs apparente (24 h) » et, en triphasé, « Puissance par phase (≈ W) » (au prorata des VA de chaque phase, Pᵢ ≈ Sᵢ × P/S : le modèle n'est calé que sur le total).
- En VA, volontairement : la **jauge** (rapportée à PREF — c'est ce que voit le disjoncteur, et la jauge native ne sait pas afficher un %), les cartes natives (`history-graph`, `tile`), mini-graph-card (héros 24 h, Conso live, sparklines) et l'historique long terme : ces cartes ne transforment pas une valeur. Pour des courbes en W partout, créez le capteur ci-dessous.

**cos φ.** La carte « Facteur de puissance » (Vue d'ensemble › Ma puissance) affiche cos φ = P / S : **estimé** en direct par le modèle (√(1 − (N/S)²), « — » quand S ≤ N) ou **mesuré** (P / S) dès qu'un capteur W est connu ; en sous-titre, la dernière demi-heure mesurée (CCASN ÷ S̄) et la valeur typique sur 3 jours. Vert ≥ 0,9 (résistif), orange ≥ 0,7, gris en dessous (veilles, électronique, moteurs). Avec Plotly, la vue Puissance ajoute la section « Ma puissance réelle » : « Puissance réelle vs apparente (24 h) » (VA, W estimés, CCASN : les deux courbes doivent se superposer — c'est le contrôle visuel du modèle) et « Facteur de puissance (3 j) » (mesuré par demi-heure vs modèle). Sans N valide ni capteur W, la carte cos φ n'est pas émise.

**Options.**

| Option | Valeur | Effet |
|---|---|---|
| `non_active_var` | `auto` (défaut) | N mesuré sur l'historique comme ci-dessus. |
| `non_active_var` | nombre (VAR), ex. `424` | N fixé — vous connaissez votre installation, ou pas d'historique exploitable (*recorder* sans SINSTS / CCASN). |
| `non_active_var` | `0` | conversion désactivée : W ≈ VA partout, pas de carte cos φ. |
| `active_power_entity` | `sensor.puissance_active_estimee` | un capteur de puissance active en **W** remplace le modèle dans toutes les cartes ; cos φ « mesuré » = P / S. Introuvable dans HA → avertissement, le modèle reste. |

**Un vrai capteur en W.** Pour des watts partout (mini-graph-card, historique long terme, tableau de bord Énergie, automatisations), collez ce *template sensor* dans votre `configuration.yaml` — la carte « Pour des courbes en W » de la vue *Puissance* l'affiche déjà avec **votre** entité SINSTS et **votre** N (remplacez `424` ci-dessous) :

```yaml
template:
  - sensor:
      - name: "Puissance active estimée"
        unique_id: zlinky_one_active_power
        unit_of_measurement: W
        device_class: power
        state_class: measurement
        state: >-
          {{ ([ (states('sensor.compteur_electrique_sinsts') | float(0))**2 - 424**2, 0 ] | max) | sqrt | round }}
        availability: "{{ is_number(states('sensor.compteur_electrique_sinsts')) }}"
```

Après rechargement des *template entities* (Outils de développement → YAML), le capteur est détecté automatiquement (`unique_id` `zlinky_one_active_power`, ou nom « Puissance active estimée » / « Estimated active power » ; sinon `active_power_entity: sensor.puissance_active_estimee`) et remplace le modèle : gros chiffre, courbe de charge, « réelle vs apparente » et cos φ « mesuré » (P / S). Tout autre capteur W (pince ampèremétrique, Shelly EM…) convient aussi.

**Prérequis du modèle** : l'entité CCASN (`active_power` dans Zigbee2MQTT, présente en TIC standard, non filtrée par `tic_command_whitelist`) et le *recorder* actif sur SINSTS et CCASN (défaut, 10 jours). Sans CCASN, pas de modèle : W ≈ VA. Un capteur W externe s'affranchit de ces conditions.

> TODO v1.5 : bouton de création du capteur depuis le tableau de bord (config-flow), sans copier-coller de YAML.

## 🔧 Dépannage

**« Votre ZLinky est en mode *historique* »**
Le tableau de bord requiert le TIC mode **standard** (plus de données, libellés différents). Dans Zigbee2MQTT, ouvrez l'appareil ZLinky → *Settings (specific)* → `linky_mode` → `standard` (le compteur lui-même doit être en TIC standard — c'est le cas par défaut avec Linky sauf demande contraire à Enedis). Attention : le passage renomme les entités ; adaptez vos automatisations existantes.

**Des entités/cartes manquent**
La stratégie n'émet une carte que si son entité existe ; une carte d'information « Entités manquantes » liste sur chaque vue ce qui manque et pourquoi. Causes fréquentes : `tic_command_whitelist` restrictif côté Zigbee2MQTT, tarif qui filtre certains index, entité désactivée dans HA. En dernier recours, mappez manuellement via l'option `entities`.

**Aucun ZLinky trouvé**
La découverte cherche `manufacturer: LiXee` dans le registre d'appareils. Vérifiez que le ZLinky est appairé dans Zigbee2MQTT et que la découverte MQTT est active. Plusieurs candidats ? Épinglez le bon avec `device_id` (l'id est affiché dans la carte d'avertissement). Les appareils dont les entités sont désactivées (ex. un ancien appairage ZHA resté dans le registre) sont ignorés automatiquement.

**ZHA n'est pas pris en charge (v1)**
Le nommage des entités ZHA est entièrement différent de Zigbee2MQTT ; la prise en charge ZHA est à l'étude pour la v2. Utilisez Zigbee2MQTT en attendant.

**« mini-graph-card / Plotly non détectée » alors qu'elle est installée**
Rafraîchissez sans cache (Ctrl+F5) ; vérifiez que la ressource est bien listée (Paramètres → Tableaux de bord → ⋮ → Ressources). Si la carte se charge lentement, `use_mini_graph: true` / `use_plotly: true` / `use_mushroom: true` / `use_card_mod: true` allonge l'attente de détection à 10 s (réglable finement avec `dep_wait_ms`). Aucune option ne peut forcer l'émission d'une carte dont l'élément est réellement absent — la stratégie n'émet jamais de carte rouge « Custom element doesn't exist ».

**Le chip « Pointe mobile » n'apparaît pas (ou reste affiché)**
Sur la vue d'ensemble, le chip pointe mobile / préavis n'est généré que sur un contrat EJP (NGTF contient « EJP ») ou si les bits 28-31 du registre STGE sont non nuls **au moment où le tableau de bord est généré**. Une stratégie est mise en cache par session : après un préavis apparu plus tard, **rouvrez le tableau de bord** (rechargez la page) pour que le chip soit ajouté. Le tableau STGE complet de l'onglet *Compteur* décode ces bits en direct, sans regénération.

**Valeurs kWh arrondies à l'entier**
Dans Zigbee2MQTT, réglez `kWh_precision` (paramètre de l'appareil) à `3` pour retrouver les décimales des index.

**Les watts affichés valent les VA (« ≈ W », légende « pas encore assez d'historique »)**
Le modèle n'a pas trouvé de N valide : moins de 6 demi-heures exploitables sur 3 jours (entité CCASN absente ou désactivée, *recorder* excluant SINSTS / CCASN, ZLinky appairé depuis peu) ou dispersion trop forte (installation dont la puissance non active varie beaucoup : VMC, pompe à chaleur à onduleur…). Le calcul est retenté au plus tard 1 h après (cache court quand invalide). Vous pouvez fixer N vous-même (`non_active_var`, calculé sur une demi-heure calme : N = √(S̄² − P²)) ou désigner un capteur W réel (`active_power_entity`). Le détail du calcul (créneaux, médiane, quartiles) est conservé dans le stockage local du navigateur sous la clé `zlinky_one_nonactive_v1:<device_id>` (outils de développement du navigateur → Application → Local storage).

**Pas de carte « Mon abonnement » ni de coûts**
Le tableau de bord n'affiche jamais un « 0 € » : ouvrez la carte « 💡 Vos tarifs » (Vue d'ensemble › Mon tarif) qui indique quoi faire. En BASE / HC-HP, le compteur ne peut pas identifier votre fournisseur : `supplier: edf_trv` si vous êtes chez EDF au Tarif Bleu, sinon `prices` ou le tableau de bord Énergie (avec un **prix** sur la source réseau — une source « coût » seule ne suffit pas). `supplier: other`, `tariff_source: off` et `hchp+` excluent la grille ; un `prices` mal formé, vide (`prices: {}`) ou d'un autre tarif que celui détecté (`hc` / `hp` sur un compteur TEMPO…) désactive les coûts avec une carte d'avertissement — il n'y a pas de repli sur le tableau Énergie ni sur la grille, `prices` reste prioritaire. Les graphiques de coût demandent en plus Plotly et des statistiques long terme sur les index EASF.

**« grille embarquée » sur la carte abonnement**
Le navigateur n'a pas pu télécharger `tariffs/fr-edf-tarif-bleu.json` depuis GitHub en 4 s (HA sans accès Internet, bloqueur, DNS) : la copie embarquée dans le JS a pris le relais, et un nouvel essai a lieu à chaque ouverture. Si votre HA est volontairement hors ligne, `tariff_source: bundled` supprime l'accès réseau (les prix suivront alors les mises à jour HACS de ZLinky One) ; pour un miroir interne, `tariff_url`.

---

# 🇬🇧 English

🌐 **Project website: [zlinky.altzone.net](https://zlinky.altzone.net/)** (in French, with screenshots).

**ZLinky One** is a Lovelace *dashboard strategy* for Home Assistant that auto-generates a complete dashboard for the French **Linky** smart meter, read through the **LiXee ZLinky_TIC** Zigbee module and **Zigbee2MQTT**. No YAML to write, no entity ids to copy: it discovers your ZLinky in the device registry, resolves every entity via the Zigbee2MQTT `unique_id` (rename-proof), and builds views tailored to **your** meter — single-phase or three-phase, BASE / HC-HP / TEMPO tariffs, with live decoding of today's and tomorrow's TEMPO color from the meter's STGE status register.

**Highlights**

- **Own cards** *(v2.0)* — overview, power, energy, option comparison, meter status with its 8 relays, and key takeaways are drawn by ZLinky One itself: no third-party card to install, light and dark themes, phone layout. Screenshots are [above](#-captures-décran).
- **Zero-config discovery** — the LiXee device is found in the device registry, ~40 entities are resolved by Zigbee2MQTT `unique_id`; single- and three-phase, BASE / HC-HP / TEMPO auto-detected, [RTE Tempo](https://github.com/hekmon/rtetempo) integration used as the Tempo source of truth when present.
- **Five generated views** — Overview (calibrated gauge + big number + 24 h area, Tempo hero, today / this month, records, meter status chips), Power, Phases (three-phase), Energy, Meter (identity explained in plain words, Tempo cycle, prices, indexes, decoded STGE, diagnostics).
- **Estimated watts** *(v1.4)* — the Linky only reports **VA**; the non-active power of your home is measured on 3 days of load curve (CCASN) and the big number, records, load curve and "real vs apparent (24 h)" graph are shown in **estimated W**. A copy-paste template sensor gives you a genuine W sensor; any external W sensor is accepted (`active_power_entity`).
- **Power factor** *(v1.4)* — cos φ estimated live and measured per half-hour over 3 days, with a plain-words explanation.
- **Subscription & kWh prices** *(v1.4)* — resolved automatically: `prices` > Energy dashboard > weekly-updated **EDF Tarif Bleu** grid > bundled snapshot; "My subscription" card, price chips with the current period highlighted.
- **Costs** *(v1.4)* — cost per day (7 d) and per month, native Energy cards when your indexes are in the Energy dashboard. Indicative amounts — an estimate, not a bill.
- **Graceful degradation** — mini-graph-card, Plotly, Mushroom and card-mod are optional; without them, equivalent built-in cards, never a red "Custom element doesn't exist" card. French by default, English with `language: en`.

### Requirements

**Required**

- **Home Assistant ≥ 2024.11** (sections layout, heading cards with badges; tested on 2026.2). Any install type — the strategy runs in your browser, there is no server-side component.
- The Home Assistant **Marketplace** (2026.11 and later) or **[HACS](https://hacs.xyz)** (earlier versions) to install and update; a manual install (copy `dist/zlinky-dashboard.js` to `config/www/zlinky-one/` and register `/local/zlinky-one/zlinky-dashboard.js` as a module resource) works too.
- **Zigbee2MQTT** + the Home Assistant **MQTT** integration with discovery enabled, and a paired **LiXee ZLinky_TIC** (detected as `manufacturer: LiXee`; entities are matched by `unique_id`, so renaming is fine).
- The Linky meter in TIC **standard** mode (`linky_mode: auto` or `standard` in Zigbee2MQTT). *Historique* mode is not supported. **ZHA is not supported in v1** — use Zigbee2MQTT.

**Third-party cards (all optional, *Dashboard* category)** — since v2.0 the main cards are drawn by ZLinky One; these enrich the secondary sections and the v1 assembly (`own_cards: false`). Without them the dashboard falls back to built-in cards and never emits a red "Custom element doesn't exist" card: [mini-graph-card](https://my.home-assistant.io/redirect/hacs_repository/?owner=kalkih&repository=mini-graph-card&category=plugin) (filled 24 h "Total power" area, dotted "Live consumption (6 h)" graph, sparklines), [Plotly Graph Card](https://my.home-assistant.io/redirect/hacs_repository/?owner=dbuezas&repository=lovelace-plotly-graph-card&category=plugin) (load curve, stacked daily/monthly energy bars, cost), [Mushroom](https://my.home-assistant.io/redirect/hacs_repository/?owner=piitaya&repository=lovelace-mushroom&category=plugin) (Tempo hero cards, live HC/HP chip, big power number, readable STGE status chips + relay summary, meter-identity card) and [card-mod](https://my.home-assistant.io/redirect/hacs_repository/?owner=thomasloven&repository=lovelace-card-mod&category=plugin) (today's-Tempo-color accent, big numbers, pulse above 75 % of PREF; `use_card_mod: auto|true|false` — when absent, no `card_mod` key is emitted at all). Views use the *sections* layout by default (`use_sections: false` restores the heading-less masonry layout).

**Optional** — TEMPO subscribers: the [RTE Tempo](https://github.com/hekmon/rtetempo) *integration* (`hekmon/rtetempo`). When its entities are present (`sensor.rte_tempo_couleur_actuelle`…, prefix configurable via `rte_tempo_prefix`) it becomes the Tempo source of truth — reliable tomorrow color, live off-peak state with next-switch time, cycle day counters (300/43/22 quotas) — with the STGE decode kept as fallback. Energy/cost charts need long-term statistics on the `EASF` indexes (`state_class: total_increasing`, the Zigbee2MQTT default) and the recorder (default 10 days).

### Install

<!-- ha-marketplace:exclude-start -->
Open [this link](https://my.home-assistant.io/redirect/hacs_repository/?owner=altzone&repository=zlinky-one&category=plugin) in a browser: it takes you to ZLinky One in the **Marketplace** (Home Assistant 2026.11 and later) or in **HACS** (earlier versions), offering to add the repository first when it is not known yet. Install, then hard-refresh your browser. With HACS you can also add it by hand: ⋮ → **Custom repositories** → `https://github.com/altzone/zlinky-one`, category **Dashboard**.
<!-- ha-marketplace:exclude-end -->

In YAML dashboard mode, register the resource `/local/community/zlinky-one/zlinky-dashboard.js` (`type: module`) yourself.

### Use

Create a new empty dashboard, open its **raw configuration editor**, and paste:

```yaml
strategy:
  type: custom:zlinky
  language: en
views: []
```

All options are optional; see the [configuration table](#%EF%B8%8F-options-de-configuration) above (option names are identical). Set `language: en` for English labels. Cost charts appear once prices are known: your `prices` option (for TEMPO: the six per-color HC/HP prices, plus `subscription_monthly`), else your Energy dashboard prices, else the EDF Tarif Bleu grid (see below).

### Own cards (v2.0)

Since v2.0 ZLinky One draws its own cards (`custom:zlinky-hero-card`, `custom:zlinky-energy-card`, `custom:zlinky-compare-card` — what your real consumption costs under the Base, off-peak and Tempo regulated options —, `custom:zlinky-phases-card` — three-phase meters: balance of the three phases now and over 7 days, load of each phase against a third of the contract —, `custom:zlinky-meter-card`, `custom:zlinky-power-card`, `custom:zlinky-insights-card`): no dependency to install, light and dark themes, phone-friendly layout. `own_cards: false` restores the v1 Mushroom / mini-graph / Plotly assembly.

The **insights card** ("Worth knowing") turns the figures into plain statements: the standby load and what it costs per year on your tariff's own calendar, whether the contract fits the observed peaks, whether the voltage stays within 230 V ± 10 %, and what an announced Tempo red day costs. The **power card** plots the power drawn over 24 h, 3 days or 7 days together with the active power the meter measured.

### Linky relays

The meter carries 8 relays driven by your supplier's calendar. **Relay 1 is the physical dry contact** (terminals C1-C2); **relays 2 to 8 are virtual** and only exist in the tele-information, so an automation can follow them without any wiring. Five alert blueprints sit in the same folder, each running the action of your choice with a ready-to-send `{{ message }}`: `linky_tempo_day.yaml` (tomorrow's Tempo colour is announced, by the meter's status register or an RTE Tempo sensor), `linky_power_limit.yaml` (apparent power stays above a share of the subscribed power), `linky_meter_events.yaml` (the meter cut the supply, reference power exceeded, overvoltage, terminal cover, degraded clock) `linky_phase_balance.yaml` (three-phase: one phase carries most of the load for a while, or exceeds a power you set) and `linky_silent.yaml` (the ZLinky stopped reporting, then came back). Two automation blueprints ship in `blueprints/automation/zlinky_one/`: `linky_relay_follow.yaml` (mirror a relay onto a device) and `linky_off_peak.yaml` (run a device during the off-peak hours announced by the meter, with a choice of Tempo colours). Relays are polled every 10 minutes by default; the tariff period is pushed on change from ZLinky firmware 16.

### Tariffs & costs

The dashboard shows your **subscription** (Overview › My tariff › "My subscription": supplier · option · kVA, € per month and per year, current-period kWh price, price source and grid date), your **kWh prices** with the **current period highlighted** (chips in the Energy view, "My prices" table in the Meter view) and your **costs** — "Cost per day (7 d)" and "Estimated monthly cost" under Energy › My costs (both need Plotly). Everything comes from one price resolution, run when the dashboard is generated (4 s at most, in parallel with card detection, never blocking). Price sources, by priority — the first level that answers wins:

1. **`prices`** (yours, always wins; a malformed `prices` disables costs with a warning, no fallback);
2. your Home Assistant **Energy dashboard** prices (`energy/get_prefs`, when a grid source uses your EASF / EAST entities **with a price**, fixed or entity — legacy `flow_from` format (tested on 2026.2) and the newer unified grid-source format both supported; the native `energy-date-selection` + `energy-sources-table` cards are then added to the Energy view);
3. the public **EDF Tarif Bleu** grid fetched from this repository (`tariffs/fr-edf-tarif-bleu.json`; 4 s fetch, 24 h browser cache) — only when the supplier is *presumed* (TEMPO calendar with `supplier: auto`) or *confirmed* (`supplier: edf_trv`): monthly subscription for your subscribed power (PREF) + kWh prices of your option, grid date and a link to the EDF PDF;
4. the **bundled snapshot** of the same grid (`BUNDLED_TARIFFS` inside the JS) when the repository cannot be reached — the newest of the stale cache and the snapshot, labelled "bundled grid";
5. nothing → no price / cost card at all (never a "0 €"), just an invitation card telling you what to do — whatever the cause (`supplier: other`, `tariff_source: off`, BASE / HC-HP without `supplier: edf_trv`, `hchp+`, unreachable grid, PREF missing on a kVA-dependent option); only a malformed `prices` shows a warning card instead.

Grid corner cases: without a row for your PREF, only kWh prices that are identical for every power are used (HC-HP, TEMPO), with no subscription — BASE kWh prices differ by kVA, so an unknown PREF on BASE yields nothing; the Super Off-Peak option (`hchp+`) is not in the grid. The meter cannot identify your supplier: the TIC has no supplier field and NGTF names a *calendar*, not an offer — TEMPO only exists on EDF's regulated tariff (presumed, ❓ badge, `supplier: other` to say otherwise), BASE / HC-HP are sold by every supplier, so we ask. Grid amounts are indicative: an estimate, not a bill (your actual offer, tax changes, monthly instalments and billing rounding are not modelled); the caption under every cost card says so and names the price source.

| Option | Values | Default | Description |
|---|---|---|---|
| `supplier` | `auto` \| `edf_trv` \| `other` | `auto` | Supplier. `auto`: the EDF Tarif Bleu grid is used only for the **TEMPO** calendar (supplier *presumed*, badge); BASE / HC-HP show an invitation. `edf_trv`: confirms the regulated tariff (grid for BASE / HC-HP / TEMPO). `other`: never the grid (`prices` or Energy dashboard only). |
| `tariff_source` | `auto` \| `bundled` \| `off` | `auto` | `auto`: repository grid (4 s fetch, 24 h cache) then bundled snapshot; `bundled`: snapshot only (no network access); `off`: no grid at all. |
| `tariff_url` | absolute `http(s)://` URL | GitHub repo | Grid JSON URL (schema 1) for forks / mirrors, e.g. `https://<your-ha>/local/zlinky/tariffs.json` for a file under `config/www/`. Relative paths (`/local/…`) or invalid values are ignored (warning) and the default URL is used; the file must be reachable **from the browser** (CORS). The cache is per URL; the bundled snapshot stays the fallback. |

**Weekly grid update.** Every Monday at 06:17 UTC (and on demand) the [`tariffs.yml`](.github/workflows/tariffs.yml) Action runs `scripts/update_tariffs.py` (reads the regulated-tariff open data published by the French energy regulator, CRE, on data.gouv.fr; strict parsing — any doubt fails the job and nothing is committed → `tariffs/fr-edf-tarif-bleu.json`, schema 1; kWh prices equal EDF's price sheet, the subscription is the yearly fixed part divided by 12 and may differ from EDF's sheet by a few cents a month, Base is published up to 15 kVA only, and a new grid shows up a few weeks after it comes into force), then `scripts/sync_bundled_tariffs.py` (copies the grid into `dist/zlinky-dashboard.js` between `/* @tariffs-start */` and `/* @tariffs-end */`), `node --check`, and commits `tariffs/` + `dist/zlinky-dashboard.js` on `main` when something changed. Since the dashboard fetches the JSON straight from `main`, a tariff change reaches every installation within 24 h **without a release**; the bundled snapshot follows with the next HACS update. `sync_bundled_tariffs.py --check` runs in CI (`checks.yml`, `release.yml`) and fails when the JSON and the snapshot diverge.

### Watts and power factor

**Why VA ≠ W.** The Linky reports its instantaneous power in **VA** (SINSTS: *apparent* power — what the breaker sees and what your kVA subscription limits). What you pay for are **watts** (*active* power); the gap is the *non-active* power of switching supplies, standby devices, motors, LEDs… The TIC carries neither cos φ nor instantaneous active power: only **CCASN** gives active power, as the **mean over the last half-hour** (the Enedis load curve). A fixed cos φ is wrong by 20 % or more depending on the load, whereas the non-active power N measured on a real home is **nearly constant** (on the reference home: ≈ 420–450 VAR depending on the day, interquartile spread ≈ 5 %).

**The N model, measured on your load curve.** When the dashboard is generated, ZLinky One reads **3 days of history** of SINSTS and CCASN (one `history/history_during_period` call, 4 s at most, never blocking) and, for every `:00` / `:30` half-hour, compares the **time-weighted** mean of the VA (S̄) with the CCASN mean in W (P): N = √(S̄² − P²). A CCASN change is attached to the `:00` / `:30` boundary before it (3 min tolerance: a publication at `:29:30` counts for `:30`); a slot where P exceeds S̄ (SINSTS sampled too sparsely) is flagged *clipped* — cos φ = 1, ignored for N. N is the **median** over the remaining slots, accepted only with ≥ 6 slots and an interquartile spread ≤ 35 % of the median; otherwise N = 0 and the displayed watts equal the VA (marked "≈", caption "not enough history yet"). The result is cached in the browser for 12 h (1 h when invalid; key `zlinky_one_nonactive_v1:<device_id>`, one N per meter). Watts are then estimated live: **P̂ = √(max(0, S² − N²))** — for big resistive loads (heating, hob, water heater) P̂ ≈ S, which is physically right.

**What is converted, what stays in VA.** Converted (≈ W): the "My power" big number (VA, share of the subscription and margin as subtitle), the SMAXSN / SMAXSN-1 records (VA as subtitle), the "today vs yesterday" load curve (Plotly, W axis), "Real vs apparent power (24 h)" and, on three-phase, "Power per phase (≈ W)" (split in proportion to each phase's VA — the model is only fitted on the total). Deliberately kept in VA: the **gauge** (relative to PREF — what the breaker sees; the built-in gauge cannot show a %), built-in cards (`history-graph`, `tile`), mini-graph-card (24 h hero, live consumption, sparklines) and long-term history: those cards do not transform values. For W curves everywhere, create the sensor below.

**cos φ.** The "Power factor" card (Overview › My power) shows cos φ = P / S: **estimated** live by the model (√(1 − (N/S)²), "—" when S ≤ N) or **measured** (P / S) as soon as a W sensor is known; the subtitle gives the last measured half-hour (CCASN ÷ S̄) and the typical value over 3 days. Green ≥ 0.9 (resistive), orange ≥ 0.7, grey below (standby, electronics, motors). With Plotly, the Power view adds a "My real power" section: "Real vs apparent power (24 h)" (VA, estimated W, CCASN — the two curves should overlap: that is the visual check of the model) and "Power factor (3 d)" (measured per half-hour vs model). Without a valid N or a W sensor, the cos φ card is not emitted.

| Option | Values | Default | Description |
|---|---|---|---|
| `non_active_var` | `auto` \| number ≥ 0 (VAR) | `auto` | Non-active power N used to convert VA into W: `auto` = measured once on 3 days of history (cached 12 h in the browser), a number = fixed N (you know your home, or no usable history — the cos φ card says "fixed manually"), `0` = conversion disabled (W ≈ VA, no cos φ card). Anything else (`abc`, `-5`, `1e3`) is rejected: warning, back to `auto`. |
| `active_power_entity` | entity_id | *auto* | An active-power sensor in **W** (the template sensor below, or any external meter) replaces the model in every card; cos φ becomes "measured" (P / S). Auto-detected when its `unique_id` is `zlinky_one_active_power` or its name is "Estimated active power" / "Puissance active estimée" — never one of the ZLinky's own entities (Zigbee2MQTT's `active_power` is CCASN, a half-hour mean, not instantaneous power); if the entity does not exist in HA, a warning card says so and the model stays. |
| `own_cards` | `true` \| `false` | `true` | *(v2.0)* ZLinky One's **own** cards (`zlinky-hero-card` on the overview, `zlinky-energy-card` on the Energy view): shipped by the module itself, they need no third-party card and look the same everywhere. `false` = the 1.x assembly of third-party cards (gauge, Mushroom big number, mini-graph, Plotly). |
| `watts_curve` | `true` | Watts estimated from the curve measured in your home (VA → W, half-hour by half-hour). `false` restores the v1.4 constant non-active power model. |
| `relay_names` | map of names | — | *(v2.0)* The name **you** give to the meter's relays, shown on the meter card in place of the recommended use: `relay_names: { 1: "Garage water heater", 5: "EV charger" }` (numbers 1 to 8, 32 characters at most). |

**A genuine W sensor.** For watts everywhere (mini-graph-card, long-term history, Energy dashboard, automations), paste this template sensor into `configuration.yaml` — the "For curves in W" card of the *Power* view already shows it with **your** SINSTS entity and **your** N (replace `424` below):

```yaml
template:
  - sensor:
      - name: "Estimated active power"
        unique_id: zlinky_one_active_power
        unit_of_measurement: W
        device_class: power
        state_class: measurement
        state: >-
          {{ ([ (states('sensor.compteur_electrique_sinsts') | float(0))**2 - 424**2, 0 ] | max) | sqrt | round }}
        availability: "{{ is_number(states('sensor.compteur_electrique_sinsts')) }}"
```

After reloading the template entities (Developer tools → YAML), the sensor is auto-detected and replaces the model (big number, load curve, real vs apparent, measured cos φ) — or point `active_power_entity` at it. The model needs the CCASN entity (`active_power` in Zigbee2MQTT, TIC standard mode, not filtered by `tic_command_whitelist`) and the recorder on SINSTS and CCASN (default, 10 days); without CCASN there is no model and W ≈ VA. An external W sensor has none of these requirements.

> TODO v1.5: create the sensor from the dashboard (config flow) instead of pasting YAML.

### Troubleshooting

See the French section above for details; in short: *historique* TIC mode must be switched to *standard* in Zigbee2MQTT (`linky_mode`), missing entities are listed in a per-view warning card and can be mapped manually with `entities:`, multiple/stale LiXee devices (e.g. a leftover disabled ZHA pairing) are skipped automatically or can be pinned with `device_id`, and slow-loading optional cards get a longer detection wait with `use_mini_graph: true` / `use_plotly: true` / `use_mushroom: true` / `use_card_mod: true` (or `dep_wait_ms`) — no option can force a card whose element is genuinely absent. The overview "mobile peak" chip is only generated on an EJP contract or when STGE bits 28-31 are non-zero at generation time — strategy dashboards are cached per session, so reload the dashboard to pick up a peak notice that appeared later (the full STGE table in the *Meter* view decodes those bits live). *(v1.4)* Watts equal to the VA ("≈ W", "not enough history yet") mean the model found no valid N — fewer than 6 usable half-hours over 3 days (CCASN entity missing, recorder excluding SINSTS / CCASN, freshly paired) or a too-variable non-active power — it retries within 1 h; set `non_active_var` yourself or point `active_power_entity` at a real W sensor. No subscription / cost card means nothing could be priced: the "Your tariffs" invitation card says what to do (`supplier: edf_trv` on EDF's regulated tariff, else `prices` or the Energy dashboard with a price on the grid source). "Bundled grid" on the subscription card means the repository could not be fetched within 4 s (offline HA, blocker) — `tariff_source: bundled` silences the network access, `tariff_url` points at an internal mirror.

---

## Licence

[MIT](LICENSE) — © ZLinky One contributors.

*Non affilié à Enedis, EDF ou LiXee. / Not affiliated with Enedis, EDF or LiXee.*
