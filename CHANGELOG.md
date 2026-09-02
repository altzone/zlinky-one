# Changelog

Toutes les évolutions notables de ce projet sont documentées ici.
Format inspiré de [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/) ; versionnage [SemVer](https://semver.org/lang/fr/).

## [1.3.0] — 2026-09-02 — « Vue d'ensemble repensée »

### Modifié (rupture visuelle, pas de rupture de configuration)

- **Layout `sections` par défaut** (`use_sections: true` ; plancher HA **2024.11** dans `hacs.json`). Le masonry redistribuait les titres markdown loin de leurs cartes (« Mon énergie » / « Mon compteur » semblaient vides, légendes orphelines). Chaque groupe devient une section grille menée par une carte `heading` (`heading_style: title`, icône, **badges natifs**), `max_columns: 3` au niveau vue, `grid_options` sur chaque carte (12 colonnes : `full` pour les graphes et légendes, 6 pour les tuiles côte à côte), lignes `horizontal-stack` / `grid` aplaties en cartes demi-largeur. `use_sections: false` reste disponible pour les HA plus anciens = masonry **sans titres** et sans `grid_options`.
- **Héros « Ma puissance »** : la **jauge revient toujours** (aiguille, 0 → PREF ou `gauge_max`, vert / orange **60 %** / rouge **85 %**), le gros chiffre Mushroom devient un **complément** à côté (part de l'abonnement en sous-titre : « 11 % de votre abonnement 6 kVA · marge 5 337 VA » / « — dépassement de … VA »), puis « **Puissance totale (24 h)** » en aire remplie (mini-graph-card, chiffre centré, dégradé calibré sur le contrat ; repli carte `sensor` native). Badge « Abonnement » (PREF) sur le titre.
- **Seuils** `thresholds()` : 60 % / 85 % de la puissance souscrite (6 kVA → 3 600 / 5 100 VA ; sans PREF → 9 000 / 5 400 / 7 650). La pulsation reste à 75 %.
- **Ordre** : Ma puissance → Mon tarif (badge LTARF) → Mon énergie (badge Index EAST ; absorbe « Mes records ») → Mon compteur.
- **Palette** lisible en thème clair et sombre : total `#d35400`, seconde courbe / phase 2 `#1a8f55`, phase 1 `#4a7fc1`, phase 3 `#8e5ac8`, rampe `#1a8f55` / `#d35400` / `#d64533`.
- Titres : « Ma puissance » (ex-« Ma puissance en direct »), « En direct » (vue Puissance).

### Ajouté

- **Registre de statut en chips** (« Mon compteur », Mushroom `mushroom-chips-card`) : disjoncteur (8 causes de coupure), dépassement de puissance, surtension, cache-bornes, horloge, mode consommateur / producteur (+ injection), **pointe mobile uniquement** sur contrat EJP ou bits non nuls, et une **synthèse relais** sur une ligne (« 8 relais virtuels — aucun activé » / « Relais fermés : R1 Eau chaude, … »). Décodage Jinja `int(base=16, default=-1)` (état inconnu = chip grise, jamais un faux « tout vert »), diviseurs entiers par bit, `tap_action: more-info` explicite. **Repli sans Mushroom** : markdown compact « État du compteur », une ligne emoji par état. Le tableau STGE complet et la liste des 8 relais vivent dans **Détails**.
- **« Conso live (6 h) »** (vue Puissance, et Phases en tri) : mini-graph-card multi-courbes **à points** (`points_per_hour: 4`, lissage, légende, min/max) — mono : puissance apparente (VA) + charge moyenne 30 min CCASN (W) ; tri : total + Phase 1/2/3. Repli `history-graph` 6 h. La sparkline CCASN seule disparaît en mono (conservée en tri).
- Vue **Phases** structurée : « Conso live par phase », « Par phase », « Records par phase ». Vue **Détails** : une section par groupe (identité, contrat, cycle Tempo, tarifs, index, STGE, relais, records, messages, diagnostic).
- i18n fr/en : `head.live_now`, `head.phases_live`, `head.per_phase`, `head.records_phase`, `badge.*`, `card.power_total_24h`, `card.conso_live`, `trace.*`, `power.share` / `power.over` / `power.no_pref`, `expl.power_total` / `expl.conso_live` / `expl.conso_live_tri` / `expl.meter_chips`, `chip.*`.
- Harnais : bloc v1.3 (sections par défaut, aucune section vide ni titre orphelin, `use_sections: false` → masonry sans titres ni `grid_options`, jauge toujours présente avec/sans Mushroom et `gauge_max`, gros chiffre `icon_color` + `color`, héros 24 h gated mini-graph-card, légendes jamais orphelines, chips STGE (variantes STGE `413A4401` et NGTF `EJP`), repli markdown, records relocalisés, schéma des badges, aplatissement des lignes, `grid_options`, ligne d'avertissements, Conso live mono/tri/repli, `thresholds()`, i18n, version / CHANGELOG / README / `hacs.json`).

### Corrigé (revue post-v1.3)

- **i18n** : le nom de série du héros « Puissance totale (24 h) » était codé en dur (« Puissance ») et fuyait dans le tableau de bord anglais (visible au survol dans mini-graph-card) → `trace.sinsts` (« Puissance apparente » / « Apparent power »).
- **STGE inconnu = inconnu, partout** : le prélude partagé `stgeSet` passe à `int(base=16, default=-1)` (comme les chips). Le tableau STGE complet (Détails) affiche « ⚪ État du compteur inconnu » + la valeur brute au lieu d'un décodage tout-OK silencieux quand le registre est `unavailable` / `unknown` / non hexadécimal ; le badge tarif garde « ⚫ ? » (lookups gardés — en Jinja `-1 % 4 == 3` aurait affiché ROUGE) ; la liste des 8 relais (Détails) affiche « ⚪ Relais — état inconnu » au lieu de 8 × « Ouvert ».
- **Chip relais** : l'état inconnu (registre indisponible) prend l'icône `mdi:help-circle-outline` comme les chips STGE, au lieu de l'icône « aucun activé ».
- **Tempo blanc** : les tuiles Mushroom Aujourd'hui / Demain (et les compteurs de cycle) utilisaient `icon_color: white`, invisible en thème clair → `grey` (même choix que l'accent card-mod), inconnu → `disabled`.
- **Jauge seule** : sans Mushroom, la jauge occupe toute la largeur de la section (`columns: full`) au lieu de laisser la moitié droite vide ; demi-largeur uniquement à côté du gros chiffre.
- **Conso live** : `show.extrema: true` (annotations min/max réelles, pas seulement les graduations) ; héros 24 h `font_size: 120` comme l'exemple du brief.
- Repli markdown « État du compteur » : le libellé « Pas de pointe mobile » passe par `jstr` (robuste à une future apostrophe).
- Nettoyage : suppression du builder mort `meterHealthJinja` et des clés orphelines `card.no_fault`, `expl.meter_health`, `expl.power24`, `card.power_24h` (fr + en).
- README : le chip « Pointe mobile » est évalué à la génération (rouvrir le tableau de bord après un préavis apparu plus tard).
- Harnais : fuite « Puissance » en anglais, aucun `default=0` dans aucune vue, gates `stge < 0` / `r < 0` dans Détails, lookups Tempo gardés (badge sans RTE), icône inconnue du chip relais, aucun `'white'` Mushroom, jauge `full` sans Mushroom, `extrema`, et un run **tri + Mushroom + mini-graph-card** (7 chips, gros chiffre à côté de la jauge, héros sur la puissance totale, Conso live 4 courbes).

## [1.2.0] — 2026-08-31 — « Direction artistique »

### Ajouté

- **card-mod** ([thomasloven/lovelace-card-mod](https://github.com/thomasloven/lovelace-card-mod)) en dépendance **optionnelle** supplémentaire (option `use_card_mod: auto|true|false`, détection bornée de l'élément `card-mod` comme les autres). Invariant dur : absente ou désactivée, **aucune clé `card_mod` n'est émise** (vérifié par le harnais). Styles limités à la syntaxe sûre (sélecteurs `ha-card` / `ha-state-icon` de premier niveau + variables CSS, jetons de thème uniquement) ; budget de **2 styles Jinja maximum** en Vue d'ensemble, 0 sur Puissance/Énergie.
- **Héros Tempo accentué** : la carte « Aujourd'hui » (et, sans RTE Tempo, le badge STGE via LTARF) porte un liseré + dégradé à la couleur Tempo du jour (blanc → accent **gris**, un liseré blanc étant invisible en thème clair). « Demain » reste sobre.
- **Puissance en gros chiffres** : carte Mushroom grand format (28 px) à la place de la jauge quand Mushroom est présente (seuils verts/orange/rouge à 70/90 % de PREF), avec **pulsation** de l'icône au-delà de 75 % de PREF (uniquement si PREF est connue) ; la jauge v1.1 reste le repli.
- **« Mes records » en Vue d'ensemble** (mono) : pics SMAXSN / SMAXSN-1 en gros chiffres avec le **% de l'abonnement** (« Pic du jour — 28 % de votre abonnement 6 kVA », seuils 50/80 %) ; repli markdown pédagogique sans Mushroom, libellé seul + icône ambre si PREF inconnue.
- **Explications partout** (fr/en) : chaque carte des vues Vue d'ensemble / Puissance / Énergie est suivie d'une légende discrète 💡 (carte markdown sans chrome via card-mod, markdown italique sinon) — Tempo, index du jour, santé du compteur, courbe de charge CCASN, courant, tension, barres quotidiennes (texte adapté au tarif), coût.
- **Sections titrées** : `wrapView` accepte des groupes `{heading, icon, cards}` — en `use_sections`, une section grille par groupe menée par une carte `heading` (« Mon tarif », « Ma puissance en direct », « Mes records », « Mon énergie », « Mon compteur » ; « Qualité du réseau » ; « Jour par jour », « Mois par mois », « Le coût ») ; en masonry, un titre markdown équivalent.
- Sparkline CCASN retitrée « Consommation moyenne par demi-heure ».
- Harnais : passe card-mod présent/absent (+ `use_card_mod: false`, PREF inconnue, mode sections), invariant « zéro `card_mod` sérialisé quand absent », budget Jinja ≤ 2 par vue, présence fr **et** en de chaque nouvelle chaîne (978 assertions au total).

## [1.1.0] — 2026-08-31 — « Contrat & Tempo »

### Ajouté

- **Intégration RTE Tempo** ([hekmon/rtetempo](https://github.com/hekmon/rtetempo)) : détectée automatiquement via ses entités (`sensor.<préfixe>_couleur_actuelle` + `_prochaine_couleur`, préfixe configurable avec `rte_tempo_prefix`, défaut `rte_tempo`), elle devient la **source de vérité Tempo** — couleurs du jour et de demain, état HC/HP en direct, compteurs du cycle. Le décodage STGE reste le repli et le contre-contrôle.
- **Héros Tempo** en Vue d'ensemble : cartes « Aujourd'hui » / « Demain » aux couleurs Tempo (badge tant que la couleur de demain n'est pas publiée) + **puce HC/HP** avec l'heure locale de la prochaine bascule.
- **Mushroom** ([piitaya/lovelace-mushroom](https://github.com/piitaya/lovelace-mushroom)) en dépendance **optionnelle** supplémentaire (option `use_mushroom: auto|true|false`, détection bornée comme les autres) ; repli tuiles/markdown lorsqu'absente — jamais de carte rouge.
- **Vue Compteur refondue, pédagogique** : « Carte d'identité du compteur » (PRM, ADSC, VTIC, PREF, PCOUP, RELAIS, EAST — chaque champ **expliqué en clair**, fr/en), « Mon cycle Tempo » (jours placés / quotas 300-43-22 en vraies couleurs + prochaine réinitialisation relative), « Mes tarifs » (table des prix configurés avec la **période en cours surlignée**), « Records » SMAXSN/SMAXSN-1 exprimés en **% de la puissance souscrite**.
- Badge tarif BASE / HC-HP restylé en carte Mushroom quand la dépendance est présente.
- Options : `rte_tempo_prefix`, `use_mushroom` (validées par `validateOptions`).

### Corrigé (revue post-v1.1)

- Carte « Aujourd'hui » : même garde que « Demain » contre les états `unknown`/`unavailable` (redémarrage de HA, API RTE indisponible) — repli « indisponible » au lieu du texte brut.
- Compteurs de cycle Tempo : « — / 300 » (et non un faux « 0 / 300 ») quand le capteur est indisponible.
- Heures affichées en **heure locale absolue** (« → Heures Pleines à 22:00 », réinitialisation « 01/09/2026 (dans N jour(s)) ») au lieu de `time_until`, dont HA rend le résultat uniquement en anglais.
- Vue Compteur : les libellés NGTF/LTARF/NTARF/DATE/EAST/EAIT/SINSTI passent par l'i18n (traduits en `language: en`).
- « Mes tarifs » : l'abonnement (€/mois) est affiché sous la table plutôt que dans la colonne €/kWh.
- Découverte RTE Tempo : les capteurs `cycle_jours_restants_*` (valeurs négatives possibles, jamais affichés) ne sont plus résolus ni sérialisés.
- Harnais : nouveau passage `language: en` + Mushroom + RTE Tempo (114 assertions), assertions sur la table HC/HP des tarifs et sur la couleur Tempo dérivée de LTARF.

## [1.0.0] — 2026-08-31

Première version publique. 🎉

### Ajouté

- **Stratégie de tableau de bord** `custom:zlinky` + stratégies de vue autonomes (`custom:zlinky-overview`, `custom:zlinky-power`, `custom:zlinky-phases`, `custom:zlinky-energy`, `custom:zlinky-details`), livrées en un seul module ES sans étape de build (`dist/zlinky-dashboard.js`).
- **Auto-découverte** de l'appareil LiXee ZLinky_TIC (Zigbee2MQTT) dans le registre d'appareils ; résolution des entités par `unique_id` Zigbee2MQTT (`<ieee>_<PROPRIÉTÉ>_zigbee2mqtt`, insensible aux renommages d'entity_id) avec repli sur le suffixe d'entity_id ; les appareils fantômes dont les entités sont désactivées (ex. ancien appairage ZHA) sont ignorés.
- **Détection automatique** monophasé/triphasé, tarif (BASE / HC-HP / TEMPO via NGTF, repli LTARF puis index EASFxx), producteur, et contrôle du TIC mode *standard*.
- **Vue d'ensemble** : jauge de puissance instantanée (seuils dérivés de PREF), consommation du jour et du mois, badge tarif avec **couleurs Tempo du jour et du lendemain** décodées du registre STGE, état compteur (anomalies), relais.
- **Vue Puissance** : aujourd'hui vs hier (Plotly), courbe de charge CCASN 30 min, sparklines courant/tension, records (SMAXSN, UMOY1…).
- **Vue Phases** (triphasé uniquement) : tension, courant et équilibrage de puissance apparente par phase, records par phase.
- **Vue Énergie** : barres quotidiennes et mensuelles empilées par période tarifaire (TEMPO : EASF01–06 aux couleurs Bleu/Blanc/Rouge), **coût mensuel estimé** (prix configurables, dont les 6 prix TEMPO et l'abonnement).
- **Vue Compteur** : identité (ADSC, PRM…), contrat, index fournisseur/distributeur, décodage STGE complet, diagnostics.
- **Dégradation élégante** : mini-graph-card et Plotly Graph Card optionnelles ; en leur absence, cartes natives équivalentes (`sensor`, `history-graph`, `statistics-graph`) et carte d'information — jamais de carte d'erreur rouge.
- **i18n** : français (défaut) et anglais (`language: en`).
- Options : `device_id`, `entities`, `tariff`, `phases`, `use_mini_graph`, `use_plotly`, `gauge_max`, `tempo_entity`, `prices`, `views`, `title`.
- Distribution HACS (catégorie Dashboard), CI de validation (hacs/action, vérification de syntaxe, harnais de tests Node) et workflow de release.

### Limitations connues

- **ZHA non pris en charge** (nommage d'entités différent) — candidat v2.
- TIC mode **historique** non pris en charge (le tableau de bord l'explique et guide la migration vers le mode standard).
- Mise en page classique (masonry) ; disposition « sections » envisagée pour la v2.

[1.3.0]: https://github.com/altzone/zlinky-one/releases/tag/v1.3.0
[1.2.0]: https://github.com/altzone/zlinky-one/releases/tag/v1.2.0
[1.1.0]: https://github.com/altzone/zlinky-one/releases/tag/v1.1.0
[1.0.0]: https://github.com/altzone/zlinky-one/releases/tag/v1.0.0
