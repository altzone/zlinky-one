# ZLinky One

> **Le tableau de bord Linky qui se configure tout seul.**

[![HACS Custom](https://img.shields.io/badge/HACS-Custom-41BDF5.svg)](https://hacs.xyz)
[![Licence MIT](https://img.shields.io/badge/licence-MIT-green.svg)](LICENSE)
[![Validation](https://github.com/altzone/zlinky-one/actions/workflows/validate.yml/badge.svg)](https://github.com/altzone/zlinky-one/actions/workflows/validate.yml)

**ZLinky One** est une *stratégie* Lovelace pour Home Assistant qui génère automatiquement un tableau de bord complet pour votre compteur **Linky**, lu via le module **[LiXee ZLinky_TIC](https://lixee.fr/produits/33-zlinky_tic.html)** et **Zigbee2MQTT**. Zéro YAML à écrire, zéro entité à recopier : la stratégie découvre votre ZLinky dans le registre d'appareils, résout toutes les entités et construit les vues adaptées à **votre** installation — puis se régénère à chaque ouverture, donc chaque mise à jour s'applique instantanément.

## ✨ Fonctionnalités

- 🔍 **Auto-découverte totale** — trouve l'appareil LiXee dans le registre, résout ~40 entités par leur `unique_id` Zigbee2MQTT (insensible aux renommages), aucun identifiant à saisir.
- ⚡ **Monophasé et triphasé** — détection automatique ; en triphasé, une vue « Phases » dédiée (tensions, courants, équilibrage des puissances par phase).
- 🎨 **Tarifs BASE / HC-HP / TEMPO** — détection via NGTF/LTARF ; en TEMPO, les 6 index EASF01–06 sont empilés avec les couleurs Bleu/Blanc/Rouge, et la **couleur Tempo du jour et du lendemain** est décodée en direct depuis le registre de statuts STGE du compteur.
- 🔴⚪🔵 **Intégration RTE Tempo** *(v1.1)* — si l'intégration [RTE Tempo](https://github.com/hekmon/rtetempo) est installée, elle devient la source de vérité Tempo : rangée héros « Aujourd'hui / Demain » en couleurs, puce **HC/HP en direct avec l'heure de la prochaine bascule**, et section « Mon cycle Tempo » (jours placés / quotas 300-43-22, prochaine réinitialisation). Sans elle, le décodage STGE reste le repli.
- 📊 **5 vues générées** — Vue d'ensemble (héros puissance : jauge calibrée + gros chiffre + aire 24 h, héros Tempo ou badge tarif, aujourd'hui/ce mois + records, état du compteur en chips), Puissance (aujourd'hui vs hier, courbe de charge CCASN), Phases (triphasé), Énergie (barres quotidiennes/mensuelles empilées + coût estimé), Compteur (carte d'identité expliquée, cycle Tempo, tarifs, index, STGE décodé, diagnostics).
- 🪪 **Vue Compteur pédagogique** *(v1.1)* — chaque donnée d'identité/contrat (PRM, ADSC, VTIC, PREF, PCOUP, RELAIS, EAST) est **expliquée en clair**, vos tarifs configurés sont affichés avec la **période en cours surlignée**, et les records SMAXSN sont rapportés en % de la puissance souscrite.
- 💶 **Coût mensuel estimé** — renseignez vos prix (y compris les 6 prix TEMPO) et obtenez un graphique de coût par mois, abonnement inclus.
- 🩹 **Dégradation élégante** — mini-graph-card, Plotly, Mushroom et card-mod sont *optionnels* : absents, la stratégie émet des cartes natives équivalentes (tuiles/markdown) sans la moindre clé `card_mod`, jamais de carte rouge « Custom element doesn't exist ».
- 🎨 **Direction artistique v1.2** — accent à la couleur Tempo du jour, puissance et records en gros chiffres (pulsation au-delà de 75 % de PREF), et une **explication en clair sous chaque carte** (fr/en).
- 🧩 **Vue d'ensemble repensée v1.3** — layout *sections* par défaut (heading cards avec icône et badges, `grid_options` sur chaque carte, plus de titre ni de légende orphelins en masonry), jauge **toujours** présente à côté du gros chiffre, graphe « Puissance totale (24 h) » en aire remplie colorée selon l'abonnement, graphe « Conso live (6 h) » à points (SINSTS + CCASN en mono, total + phases en tri), registre de statut STGE en **chips lisibles** (coupure, surpuissance, surtension, cache-bornes, horloge, mode, pointe mobile) et synthèse des relais virtuels.
- 🇫🇷 **Français par défaut**, anglais disponible (`language: en`).

## 📷 Captures d'écran

<!-- docs/screenshots/*.png à ajouter (exigence HACS pour le store par défaut : images dans le README). -->

*Captures à venir — en attendant, installez et ouvrez le tableau de bord : il se génère en quelques secondes.*

## ✅ Prérequis — ce qu'il faut pour que ça tourne

### Obligatoire

| # | Composant | Détail |
|---|---|---|
| 1 | **Home Assistant ≥ 2024.11** | Le tableau de bord utilise le layout *sections* et les *heading cards* avec badges (introduits fin 2024). Testé sur 2026.2. Toute installation (HAOS, Container, Core) convient : la stratégie s'exécute **dans votre navigateur**, aucun composant serveur. |
| 2 | **[HACS](https://hacs.xyz)** | Pour installer et mettre à jour ZLinky One (dépôt personnalisé, catégorie *Dashboard*). Sans HACS, voir l'[installation manuelle](#installation-manuelle-sans-hacs). |
| 3 | **Zigbee2MQTT** + intégration **MQTT** de Home Assistant | Avec la **découverte MQTT** active (défaut). ZLinky One lit les entités créées par Zigbee2MQTT et les reconnaît par leur `unique_id` — vous pouvez renommer l'appareil ou les entités librement. |
| 4 | **LiXee ZLinky_TIC appairé** dans Zigbee2MQTT | Détecté via `manufacturer: LiXee` dans le registre d'appareils. Fonctionne alimenté par le compteur (ou en mode piles / USB). |
| 5 | **Compteur Linky en TIC mode *standard*** | C'est le mode de tous les Linky récents et de tous les compteurs passés en mode standard par Enedis ; dans Zigbee2MQTT, laissez `linky_mode: auto` (ou `standard`). Le mode *historique* (libellés `BASE`, `HCHC`, `PAPP`…) **n'est pas pris en charge** — voir [Dépannage](#-dépannage). |

**Non pris en charge (v1)** : l'intégration **ZHA** (nommage d'entités différent — utilisez Zigbee2MQTT) ; les passerelles TIC autres que le ZLinky (Teleinfo série/USB, ESPHome…), sauf à mapper manuellement chaque entité via l'option `entities`.

### Recommandé (installées en un clic, toutes optionnelles)

Le tableau de bord fonctionne **sans aucune** de ces cartes (cartes natives `gauge`, `tile`, `history-graph`, `statistics-graph`, `markdown` en repli, et jamais de carte rouge « Custom element doesn't exist »). Avec elles, il est nettement plus riche :

| Carte HACS (catégorie *Dashboard*) | Ce qu'elle apporte | Installer |
|---|---|---|
| [mini-graph-card](https://github.com/kalkih/mini-graph-card) | aire « Puissance totale (24 h) », « Conso live (6 h) » à points, sparklines courant / tension | [![Ouvrir dans HACS](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=kalkih&repository=mini-graph-card&category=plugin) |
| [Plotly Graph Card](https://github.com/dbuezas/lovelace-plotly-graph-card) | courbe de charge CCASN, barres d'énergie quotidiennes / mensuelles empilées par période, coût estimé | [![Ouvrir dans HACS](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=dbuezas&repository=lovelace-plotly-graph-card&category=plugin) |
| [Mushroom](https://github.com/piitaya/lovelace-mushroom) | héros Tempo Aujourd'hui / Demain, puce HC/HP en direct, gros chiffre de puissance, chips d'état du compteur (STGE + relais), carte d'identité | [![Ouvrir dans HACS](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=piitaya&repository=lovelace-mushroom&category=plugin) |
| [card-mod](https://github.com/thomasloven/lovelace-card-mod) | accent à la couleur Tempo du jour, gros chiffres, pulsation au-delà de 75 % de PREF, légendes discrètes | [![Ouvrir dans HACS](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=thomasloven&repository=lovelace-card-mod&category=plugin) |

Absentes, une carte d'information sur la vue d'ensemble indique ce que vous gagneriez à les installer.

### Optionnel

- **Abonnés TEMPO** : l'*intégration* [RTE Tempo](https://github.com/hekmon/rtetempo) (HACS, catégorie **Intégration**, `hekmon/rtetempo`) publie les couleurs officielles RTE (`sensor.rte_tempo_couleur_actuelle`, `sensor.rte_tempo_prochaine_couleur`…). ZLinky One la détecte automatiquement et en fait la source Tempo : couleur de **demain** fiable dès ~10 h 40 (le bit STGE est souvent indéfini), état HC/HP en direct avec la prochaine bascule, compteurs de jours du cycle. Si votre entrée de configuration porte un autre nom, réglez `rte_tempo_prefix`.
- **Graphiques d'énergie et de coût** : les index `EASF01…06` / `EAST` doivent avoir des statistiques long terme (`state_class: total_increasing`, le défaut Zigbee2MQTT) et le *recorder* doit être actif (défaut, 10 jours d'historique). Dans Zigbee2MQTT, `kWh_precision: 3` sur l'appareil restitue les décimales des index.

## 📦 Installation (HACS, dépôt personnalisé)

1. HACS → menu **⋮** (en haut à droite) → **Dépôts personnalisés**.
2. URL : `https://github.com/altzone/zlinky-one` — Catégorie : **Dashboard**.
3. Cliquez **Ajouter**, puis cherchez « **ZLinky One Dashboard** » dans HACS et **Téléchargez**.
4. Rafraîchissez votre navigateur (Ctrl+F5). En mode tableau de bord *storage* (par défaut), HACS enregistre la ressource automatiquement.

Ou en un clic : [![Ouvrir dans HACS](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=altzone&repository=zlinky-one&category=plugin)

<details>
<summary>Tableaux de bord en <b>mode YAML</b> ? Déclarez la ressource manuellement</summary>

```yaml
lovelace:
  mode: yaml
  resources:
    - url: /hacsfiles/zlinky-one/zlinky-dashboard.js
      type: module
```
</details>

<details>
<summary id="installation-manuelle-sans-hacs">Installation manuelle (sans HACS)</summary>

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
| `views.energy` / `views.details` | booléen | `true` | Désactive une vue individuelle. |
| `title` | texte | `Linky` | Titre du tableau de bord. |

> 💡 Les cartes de coût ne sont émises que si les prix correspondant à votre tarif sont renseignés, et que les index EASF concernés disposent de statistiques long terme (`state_class: total_increasing`, le défaut Zigbee2MQTT). En tarif Heures Super Creuses (`hchp+`), seuls EASF01/02 sont valorisés (les cadrans 3-6 n'ont pas d'équivalent HC/HP simple).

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

---

# 🇬🇧 English

**ZLinky One** is a Lovelace *dashboard strategy* for Home Assistant that auto-generates a complete dashboard for the French **Linky** smart meter, read through the **LiXee ZLinky_TIC** Zigbee module and **Zigbee2MQTT**. No YAML to write, no entity ids to copy: it discovers your ZLinky in the device registry, resolves every entity via the Zigbee2MQTT `unique_id` (rename-proof), and builds views tailored to **your** meter — single-phase or three-phase, BASE / HC-HP / TEMPO tariffs, with live decoding of today's and tomorrow's TEMPO color from the meter's STGE status register.

### Requirements

**Required**

- **Home Assistant ≥ 2024.11** (sections layout, heading cards with badges; tested on 2026.2). Any install type — the strategy runs in your browser, there is no server-side component.
- **[HACS](https://hacs.xyz)** to install/update (custom repository, category *Dashboard*); a manual install (copy `dist/zlinky-dashboard.js` to `config/www/zlinky-one/` and register `/local/zlinky-one/zlinky-dashboard.js` as a module resource) works too.
- **Zigbee2MQTT** + the Home Assistant **MQTT** integration with discovery enabled, and a paired **LiXee ZLinky_TIC** (detected as `manufacturer: LiXee`; entities are matched by `unique_id`, so renaming is fine).
- The Linky meter in TIC **standard** mode (`linky_mode: auto` or `standard` in Zigbee2MQTT). *Historique* mode is not supported. **ZHA is not supported in v1** — use Zigbee2MQTT.

**Recommended (all optional, HACS *Dashboard* category)** — without them the dashboard falls back to built-in cards and never emits a red "Custom element doesn't exist" card: [mini-graph-card](https://my.home-assistant.io/redirect/hacs_repository/?owner=kalkih&repository=mini-graph-card&category=plugin) (filled 24 h "Total power" area, dotted "Live consumption (6 h)" graph, sparklines), [Plotly Graph Card](https://my.home-assistant.io/redirect/hacs_repository/?owner=dbuezas&repository=lovelace-plotly-graph-card&category=plugin) (load curve, stacked daily/monthly energy bars, cost), [Mushroom](https://my.home-assistant.io/redirect/hacs_repository/?owner=piitaya&repository=lovelace-mushroom&category=plugin) (Tempo hero cards, live HC/HP chip, big power number, readable STGE status chips + relay summary, meter-identity card) and [card-mod](https://my.home-assistant.io/redirect/hacs_repository/?owner=thomasloven&repository=lovelace-card-mod&category=plugin) (today's-Tempo-color accent, big numbers, pulse above 75 % of PREF; `use_card_mod: auto|true|false` — when absent, no `card_mod` key is emitted at all). Views use the *sections* layout by default (`use_sections: false` restores the heading-less masonry layout).

**Optional** — TEMPO subscribers: the [RTE Tempo](https://github.com/hekmon/rtetempo) HACS *integration* (`hekmon/rtetempo`). When its entities are present (`sensor.rte_tempo_couleur_actuelle`…, prefix configurable via `rte_tempo_prefix`) it becomes the Tempo source of truth — reliable tomorrow color, live off-peak state with next-switch time, cycle day counters (300/43/22 quotas) — with the STGE decode kept as fallback. Energy/cost charts need long-term statistics on the `EASF` indexes (`state_class: total_increasing`, the Zigbee2MQTT default) and the recorder (default 10 days).

### Install

HACS → ⋮ → **Custom repositories** → `https://github.com/altzone/zlinky-one`, category **Dashboard** → Download, then hard-refresh your browser. In YAML dashboard mode, register the resource `/hacsfiles/zlinky-one/zlinky-dashboard.js` (`type: module`) yourself.

### Use

Create a new empty dashboard, open its **raw configuration editor**, and paste:

```yaml
strategy:
  type: custom:zlinky
  language: en
views: []
```

All options are optional; see the [configuration table](#%EF%B8%8F-options-de-configuration) above (option names are identical). Set `language: en` for English labels. Cost charts appear once you configure `prices` (for TEMPO: the six per-color HC/HP prices, plus `subscription_monthly`).

### Troubleshooting

See the French section above for details; in short: *historique* TIC mode must be switched to *standard* in Zigbee2MQTT (`linky_mode`), missing entities are listed in a per-view warning card and can be mapped manually with `entities:`, multiple/stale LiXee devices (e.g. a leftover disabled ZHA pairing) are skipped automatically or can be pinned with `device_id`, and slow-loading optional cards get a longer detection wait with `use_mini_graph: true` / `use_plotly: true` / `use_mushroom: true` / `use_card_mod: true` (or `dep_wait_ms`) — no option can force a card whose element is genuinely absent. The overview "mobile peak" chip is only generated on an EJP contract or when STGE bits 28-31 are non-zero at generation time — strategy dashboards are cached per session, so reload the dashboard to pick up a peak notice that appeared later (the full STGE table in the *Meter* view decodes those bits live).

---

## Licence

[MIT](LICENSE) — © ZLinky One contributors.

*Non affilié à Enedis, EDF ou LiXee. / Not affiliated with Enedis, EDF or LiXee.*
