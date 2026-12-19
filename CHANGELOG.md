# Changelog

Toutes les évolutions notables de ce projet sont documentées ici.
Format inspiré de [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/) ; versionnage [SemVer](https://semver.org/lang/fr/).

## [2.0.0] — 2026-12-19 — « Cartes maison »

Première version stable de la série 2.0. Elle réunit les pré-versions beta.1 à beta.11, détaillées plus bas ; rien ne change dans le code depuis la beta.11.

### Ajouté

- **Sept cartes maison** : vue d'ensemble, « À retenir », puissance, énergie, comparateur d'options, état du compteur et, en triphasé, « Mes phases » sont dessinées par ZLinky One. Aucune carte tierce à installer, thème clair ou sombre suivi, mise en page adaptée au téléphone. `own_cards: false` rend l'assemblage de la v1.
- **Comparateur d'options** : ce que votre consommation réelle coûte en option Base, Heures creuses et Tempo au tarif réglementé, abonnement compris.
- **Relais du Linky en clair** : usage recommandé par la CRE, état, et ce que chaque relais fait chez vous d'après l'historique ; option `relay_names`.
- **Triphasé** : pics et abonnement jugés sur la puissance totale, tension suivie sur les trois phases, et carte « Mes phases » (score d'équilibre, répartition de la charge en ce moment et sur 7 jours, chaque phase face à un tiers de l'abonnement, conseil de rééquilibrage).
- **Producteurs** : injection vers le réseau affichée, talon de veille lu la nuit.
- **Sept modèles d'automatisation** (blueprints) : suivre un relais, heures creuses, jour Tempo, puissance souscrite, événements du compteur, compteur muet, déséquilibre des phases.
- **Couleurs Tempo lues dans le compteur**, sans intégration RTE.
- **README** : captures d'écran des cartes, installation en un clic par le Marketplace de Home Assistant (2026.11) ou par HACS.

### Modifié

- **Watts estimés** : ils suivent la courbe VA → W relevée sur votre installation au lieu d'une puissance non active constante.
- **Grille tarifaire** : la mise à jour hebdomadaire lit les données ouvertes de la CRE.

### Corrigé

- Audit complet des calculs : ordre des index heures creuses / heures pleines lu dans le compteur, jours de changement d'heure, cycle Tempo des années bissextiles, périodes sans prix nommées au lieu d'être comptées à 0 €, « depuis minuit » fiable, et les autres points listés dans les pré-versions.

### À savoir

- Le triphasé et le mode producteur sont vérifiés sur des données de démonstration et par les tests du dépôt, pas encore sur un compteur réel : les retours sont bienvenus dans les tickets du dépôt.

## [2.0.0-beta.11] — 2026-12-19 — « Cartes maison »

### Ajouté

- **Carte « Mes phases » (`custom:zlinky-phases-card`)**, en tête de la vue Phases des compteurs triphasés :
  - un **score d'équilibre** en ce moment (100 % quand chaque phase porte un tiers de la charge, 0 % quand une seule porte tout) ;
  - la **répartition de la charge** entre L1, L2 et L3, en ce moment et en moyenne sur 7 jours, avec les repères des tiers ;
  - pour chaque phase : puissance, courant, tension, barre face à **un tiers de l'abonnement** et repère du pic du jour (`SMAXSN1` à `SMAXSN3`) ;
  - deux conseils : la phase qui porte l'essentiel et la charge à reporter sur la moins chargée ; la phase qui approche sa part de l'abonnement. Un déséquilibre n'est signalé comme un avertissement que si la phase chargée approche aussi sa part.
- **Modèle d'alerte `linky_phase_balance.yaml`** : prévient quand une phase porte durablement l'essentiel de la charge (au-dessus d'une charge totale minimale), ou dépasse une puissance fixée par phase.
- Aperçu local : scène `?scene=tri-conso` (triphasé en consommation ; `bal=ok` et `bal=bad` pour les phases équilibrées ou très déséquilibrées).

### Corrigé

- **Triphasé, pics de puissance sans statistiques.** Zigbee2MQTT ne donne pas de classe d'état à la puissance apparente : Home Assistant n'en garde donc pas de statistiques longue durée, et les pics du total lus par les beta.9 et beta.10 restaient vides (« Pic du jour » affichait la valeur du moment). Ils sont maintenant lus dans l'historique (dix jours par défaut).

## [2.0.0-beta.10] — 2026-12-19 — « Cartes maison »

### Corrigé

Constat sur un compteur réel : le pic que retient le compteur (`SMAXSN`) est plus bas que les pointes brèves relevées par le module sur `SINSTS` (2 580 VA retenus un jour où la courbe est montée à 3 404 VA).

- **Carte « Ma puissance », pics et courbe.** Les tuiles « Pic du jour » et « Pic de la veille » semblaient contredire la courbe placée dessous. Une ligne dit désormais d'où viennent les pics : « Pics retenus par le compteur : une pointe brève de la courbe peut monter plus haut. »
- **Triphasé, pic total trop sévère.** Depuis la beta.9 le pic total est lu sur les relevés du module, donc avec leurs pointes brèves : l'abonnement pouvait paraître « juste » sans l'être pour le compteur. Le pic total est maintenant plafonné par la **somme des pics par phase** du compteur (`SMAXSN1` + `SMAXSN2` + `SMAXSN3`, et leurs valeurs de la veille), que le total n'a pas pu dépasser. Le verdict sur l'abonnement porte sur les jours où les trois pics sont connus (l'historique de Home Assistant, dix jours par défaut).

## [2.0.0-beta.9] — 2026-12-19 — « Cartes maison »

### Corrigé

Vérification des cartes maison sur les compteurs **triphasés** et **producteurs** (les vues de la v1 les traitaient déjà ; les nouvelles cartes, non).

- **Triphasé, pics de puissance.** Zigbee2MQTT ne publie en triphasé qu'un pic par phase (`SMAXSN1`, `SMAXSN2`, `SMAXSN3`), jamais celui du total. Les cartes « Ma puissance » et « À retenir » comparaient le pic de la **phase 1** à tout l'abonnement : un 9 kVA chargé à 90 % pouvait se voir suggérer un abonnement inférieur. Le pic du jour, celui de la veille et le verdict sur l'abonnement viennent maintenant de la puissance **totale** (statistiques de `SINSTS`), et la carte le dit.
- **Triphasé, tension.** « Tension normale » ne regardait que la phase 1 ; les trois phases sont suivies.
- **Producteur, injection.** Pendant l'injection le compteur annonce 0 VA soutiré : la vue d'ensemble affiche « Injection en cours : … VA vers le réseau » au lieu d'un « 0 W · 0 % de l'abonnement ».
- **Producteur, talon de veille.** La production masque la consommation en journée : le talon est lu entre minuit et 5 h, et son coût annuel n'est plus extrapolé.
- **Producteur, comparateur d'options** : une note précise que seule l'électricité soutirée est comptée, pas la vente de la production.

### Ajouté

- Aperçu local : scène `?scene=tri` (triphasé producteur en injection).

## [2.0.0-beta.8] — 2026-12-19 — « Cartes maison »

### Corrigé

Fin de l'audit des calculs : cinq points restaient ouverts.

- **Heures creuses / heures pleines : l'ordre des index n'est plus supposé.** Enedis laisse au calendrier du fournisseur le choix de l'index qui compte les heures creuses ; `EASF01` l'est au tarif réglementé, rien ne le garantit ailleurs. Le compteur le dit lui-même (`NTARF` = index en cours de remplissage, `LTARF` = son nom) : quand les deux sont lisibles et contredisent l'ordre habituel, les index sont inversés partout — cartes, coûts, prix repris du tableau Énergie, noms du tableau des index. Sans ces deux informations, l'ordre habituel est conservé.
- **Changement d'heure.** Les journées sont désormais découpées sur le minuit du fuseau de Home Assistant, y compris les deux jours de l'année qui durent 23 h et 25 h : la comparaison « à la même heure les jours précédents » de la carte Énergie ne se décale plus d'une heure pendant la semaine qui suit, et « aujourd'hui » dans la carte d'accueil est le jour de Home Assistant, plus celui du navigateur (tablette ou téléphone réglé sur un autre fuseau).
- **Cycle Tempo** : 301 jours Bleus, et non 300, quand le cycle (1er septembre → 31 août) contient un 29 février.
- **Jauge sans puissance souscrite** (`own_cards: false`) : quand ni `PREF` ni `gauge_max` ne sont connus, 9 000 VA n'est qu'une échelle de dessin. La jauge, le grand chiffre et le graphique n'affichent plus de seuils orange et rouge qui ne correspondaient à aucun contrat.
- **Coût par jour** (`own_cards: false`) : la mention « Prix inconnu pour … : ces consommations ne sont pas comptées » figurait sous le graphique mensuel, pas sous le graphique journalier.

## [2.0.0-beta.7] — 2026-12-19 — « Cartes maison »

### Ajouté

- **Quatre modèles d'alertes** (blueprints, `blueprints/automation/zlinky_one/`), qui lancent l'action de votre choix avec une phrase prête à envoyer dans `{{ message }}` :
  - `linky_tempo_day.yaml` — la couleur Tempo du lendemain est connue et fait partie des couleurs cochées (rouge par défaut) ; lit le registre d'état du compteur (`STGE`, sans service en ligne) ou un capteur RTE Tempo ;
  - `linky_power_limit.yaml` — la puissance appelée reste au-dessus d'un pourcentage de la puissance souscrite (90 % pendant 30 s par défaut), avec un délai entre deux alertes ;
  - `linky_meter_events.yaml` — le compteur a coupé l'alimentation (avec la cause), dépassement de la puissance de référence, surtension, cache-bornes ouvert, horloge dégradée ; retour à la normale en option ;
  - `linky_silent.yaml` — le ZLinky ne donne plus de nouvelles (indisponible, ou aucune nouvelle valeur depuis 30 minutes), puis son retour.
- `test/check_blueprints.py` : banc d'essai des modèles hors Home Assistant (entrées déclarées et utilisées, logique rejouée sur des déclenchements simulés).

## [2.0.0-beta.6] — 2026-12-19 — « Cartes maison »

### Ajouté

- **Comparateur d'options** (`zlinky-compare-card`, vue Énergie) : « Quelle option pour ma consommation ? ». La consommation réellement comptée par le compteur (jusqu'à un an de jours complets) est valorisée au tarif réglementé de chaque option — Base, Heures creuses, Tempo — abonnement compris, avec l'écart par rapport à votre option et celle qui revient le moins cher. Le calcul est exact partout où le compteur sépare lui-même les périodes : un compteur Tempo donne les trois options, un compteur Heures creuses donne Heures creuses et Base. Pour un compteur Base, l'option Heures creuses est une estimation signalée (≈) à partir de la consommation horaire, heures creuses supposées de 22 h à 6 h. Tempo n'est pas simulé pour un compteur qui n'est pas en Tempo : il faudrait la couleur de chaque jour passé. Les prix viennent de la grille déjà chargée ou, à défaut, de la copie embarquée : le comparateur ne déclenche aucun téléchargement.

## [2.0.0-beta.5] — 2026-12-19 — « Cartes maison »

### Ajouté

- **Relais du compteur, en clair** (carte « État du compteur ») : chaque relais porte désormais l'usage que recommande la Commission de régulation de l'énergie (1 eau chaude sanitaire, 2 chauffage principal, 3 chauffage secondaire, 4 climatisation ou pompe à chaleur, 5 recharge de véhicule électrique, 6 stockage et injection ; 7 et 8 sans attribution — fiche SéQuélec n° 17), son état, et **ce qu'il fait réellement chez vous**, lu dans les 10 derniers jours d'historique : « Se ferme chaque jour de 22:00 à 06:00, pendant les heures creuses », avec la journée type dessinée, ou « jamais fermé en 10 jours » (votre offre ne s'en sert pas).
- Option `relay_names` : donnez vos propres noms aux relais (`relay_names: { 1: "Ballon du garage" }`).

## [2.0.0-beta.4] — 2026-12-19 — « Cartes maison »

### Corrigé

- Carte « État du compteur » : « Tempo demain » affichait « pas encore annoncé » alors que la vue d'ensemble donnait déjà la couleur. Le compteur la reçoit plus tard que RTE ne la publie : tant qu'il ne l'a pas, la carte reprend l'annonce RTE et le dit (« Bleu · annoncé par RTE »).
- `scripts/sync_bundled_tariffs.py` conserve les fins de ligne du fichier (il le réécrivait en CRLF sous Windows).

## [2.0.0-beta.3] — 2026-12-19 — « Cartes maison »

### Modifié

- **Grille tarifaire : source CRE** — la mise à jour hebdomadaire lit désormais les données ouvertes de la Commission de régulation de l'énergie (data.gouv.fr) au lieu du PDF d'EDF, dont le site refuse les téléchargements depuis les serveurs de GitHub (HTTP 403 : l'action n'avait jamais abouti). Les prix du kWh sont identiques. L'abonnement est la part fixe annuelle divisée par 12 : il s'écarte de quelques centimes par mois (moins de 1 %) de la grille commerciale EDF. L'option Base n'est publiée que jusqu'à 15 kVA : au-delà, plus de prix automatique (renseignez `prices`). Une nouvelle grille paraît quelques semaines après son entrée en vigueur. Les cartes citent la source (« CRE ») avec un lien vers le jeu de données.
- **Vue Puissance** — la carte « Ma puissance » et « À retenir » occupent toute la largeur en tête de vue (la carte laissait la moitié de l'écran vide).
- Carte « État du compteur » : libellé du relais 1 raccourci (« physique »), il était tronqué sur les tuiles étroites.
- En cas d'échec de la mise à jour tarifaire, la raison apparaît en annotation sur l'exécution GitHub ; toute modification du script le relance en mode vérification.
- Les deux actions planifiées, désactivées par GitHub pour inactivité, repartent sous de nouveaux noms (`tariffs.yml`, `checks.yml`) ; les vérifications tournent aussi sur les branches `v*`.

## [2.0.0-beta.2] — 2026-12-19 — « Cartes maison »

### Ajouté

- `zlinky-insights-card`, « À retenir » (vue d'ensemble et vue Puissance) : ce que les chiffres veulent dire.
  - **Talon de veille** : la puissance que le logement consomme en permanence (niveau plancher de chaque journée sur 30 jours, médiane), en kWh et en € par an d'après le calendrier de votre tarif (8 h creuses par jour ; Tempo : 300 jours Bleus, 43 Blancs, 22 Rouges). Les journées où la mesure est restée figée ne comptent pas.
  - **Abonnement** : adapté, serré (pic à 85 % ou plus), dépassé, ou surdimensionné. Un abonnement inférieur n'est suggéré qu'après une semaine de pics sous 80 % de celui-ci, et toujours « à confirmer sur un hiver complet ».
  - **Tension** : plage relevée sur 10 jours face à la norme 207–253 V.
  - **Jour Rouge Tempo** annoncé ou en cours : prix du kWh en heures pleines et rapport avec un jour Bleu.
- `zlinky-power-card`, « Ma puissance » (vue Puissance) : puissance apparente sur 24 h, 3 jours ou 7 jours avec la puissance active mesurée par le compteur (demi-heure par demi-heure), pics du jour et de la veille en part de l'abonnement, tension et courant. La ligne de l'abonnement apparaît quand un pic s'en approche. En monophasé elle remplace le graphique « Conso live (6 h) » ; en triphasé celui-ci reste, pour ses courbes par phase.

### Corrigé

- Compteur muet : les cartes v1 affichent « — » au lieu de « unavailable » (tarif, contrat, identité, index), et le pourcentage des records n'est calculé que sur un nombre.
- Courbe de charge au pas de 10, 15 ou 60 min : le pas est détecté et l'estimation des watts s'y adapte (elle supposait 30 min).
- Contrat EJP : reconnu comme non pris en charge au lieu d'être traité en Heures Creuses.
- Prix de l'énergie exprimé en c€/kWh ou €/MWh dans le tableau de bord Énergie : converti en €/kWh.
- Une grille tarifaire datée dans le futur n'est plus appliquée tant qu'une autre est en vigueur.
- Avant 6 h, la couleur Tempo « de demain » est libellée « Dès 6 h » : c'est bien elle qui s'applique à partir de 6 h le jour même.
- « Dernière demi-heure mesurée » précise le jour quand la mesure n'est pas d'aujourd'hui.

## [2.0.0-beta.1] — 2026-12-19 — « Cartes maison »

### Ajouté

- **Cartes maison** — ZLinky One dessine désormais ses propres cartes au lieu d'assembler Mushroom, mini-graph et Plotly. Elles suivent le thème de Home Assistant (clair et sombre), s'adaptent à la largeur et ne demandent aucune dépendance. `own_cards: false` rend l'assemblage de la v1.
  - `zlinky-hero-card` (vue d'ensemble) : puissance en direct, part de l'abonnement, consommation et coût depuis minuit, prix du kWh en cours, couleur Tempo du jour et du lendemain, courbe des 24 dernières heures avec le pic.
  - `zlinky-energy-card` (vue Énergie) : aujourd'hui, hier, mois en cours et estimation de fin de mois, comparaison « à cette heure-ci » avec les 7 derniers jours, 30 jours de barres par période tarifaire, en kWh ou en €. Une coupure de mesure est montrée comme telle, pas comme des jours à 0 kWh.
  - `zlinky-meter-card` (vue Compteur) : registre d'état décodé en clair (organe de coupure, surtension, dépassement de puissance, pointe mobile, horloge, liaison CPL) et les 8 relais du compteur, le contact sec physique et les 7 virtuels.
- **Couleurs Tempo lues dans le compteur** — sans intégration RTE, la couleur du jour et celle du lendemain viennent du registre d'état (STGE).
- **Deux blueprints d'automatisation** (`blueprints/automation/zlinky_one/`) : suivre un relais du Linky (physique ou virtuel) pour piloter un appareil, et allumer un appareil pendant les heures creuses annoncées par le compteur, avec choix des couleurs Tempo.
- **Outils de développement** (`dev/`) : aperçu local des cartes avec des données réelles anonymisées, et lancement des tests dans un navigateur.

### Modifié

- **Watts estimés** — le modèle à puissance non active constante sous-estimait la consommation de veille (−15 % mesurés autour de 490 VA). Les watts suivent maintenant la courbe VA → W relevée chez vous, demi-heure par demi-heure : écart médian de 3,5 % contre 7,3 % sur 405 demi-heures réelles. `watts_curve: false` rend l'ancien modèle ; `non_active_var` fixe toujours N à la main.
- Le test d'intégration trouve Python sous Windows (`python`, ou la variable `PYTHON`).

### Corrigé

- La carte de synthèse n'affiche plus de données Tempo sur un contrat Base ou Heures Creuses quand l'intégration RTE Tempo est installée.
- « Depuis minuit » repart de zéro dès minuit, et l'index de départ vient des statistiques : il survit à un capteur muet à 00:00 et à un index immobile depuis longtemps.
- La courbe 24 h garde la dernière valeur connue entre deux relevés (moyennes pondérées par le temps) au lieu de laisser des trous.
- Estimation des watts : une demi-heure republiée après une coupure n'est plus comptée, ni un créneau où le capteur était indisponible ; la validité se juge sur les créneaux réellement utilisés.
- Coûts : la légende ne dit plus « plus l'abonnement » quand il n'est pas compté, et les périodes sans prix sont nommées au lieu d'être comptées à 0 €.
- Graduations de la carte Énergie : « 2,5 / 5 / 7,5 » n'est plus arrondi en « 3 / 5 / 8 ».
- Le conseil `kWh_precision` ne se déclenche plus sur un index qui se termine par un zéro.
- Réinitialisation Tempo : « dans N jours » ne comptait un jour de trop entre minuit et 6 h.
- La légende de « Conso live » parlait d'un relevé toutes les 15 min : c'est une moyenne par quart d'heure.

## [1.4.0] — 2026-09-02 — « Watts, cos φ & tarifs »

### Ajouté

- **Watts estimés** — le Linky ne publie que des **VA** (SINSTS) ; la puissance active en W n'existe qu'en moyenne demi-horaire (CCASN, courbe de charge Enedis). ZLinky One mesure la **puissance non active** de l'installation N = √(S̄² − P²) sur **3 jours d'historique** (un seul appel `history/history_during_period` sur SINSTS + CCASN, `minimal_response` ; par créneau `:00` / `:30` : moyenne des VA **pondérée dans le temps** S̄ face à la moyenne W CCASN, créneau gardé si S̄ ≥ P > 0 ; N = médiane, **valide** si ≥ 6 créneaux et (p75 − p25) / médiane ≤ 0,35, sinon N = 0 et W ≈ VA affiché « ≈ »), puis convertit à la volée : **P̂ = √(max(0, S² − N²))** (Jinja `([ S² − N², 0 ] | max) | sqrt | round`, gardé par `is_number`). Résultat en cache navigateur 12 h (`zlinky_one_nonactive_v1:<device_id>`, 1 h quand invalide), délai 4 s, jamais bloquant ni levant d'erreur (`source` : `option | off | cache | history | error | none`). Convertis : gros chiffre « Ma puissance » (VA, **% de l'abonnement** et marge en sous-titre), records SMAXSN / SMAXSN-1 (Vue d'ensemble et Compteur, VA en sous-titre), courbe de charge « Aujourd'hui vs hier » (axe W, filtre Plotly `map_y_numbers`, ou le capteur W tel quel). La **jauge reste en VA** rapportés à PREF (« c'est ce que voit le disjoncteur », légende `expl.gauge_pct`), comme les cartes natives, mini-graph-card et l'historique long terme. Options `non_active_var` (`auto` | VAR fixe | `0` = conversion désactivée) et `active_power_entity` (capteur W externe, vérifié à la génération : `warn.active_power_entity_missing` s'il n'existe pas) ; auto-détection d'un capteur W par `unique_id` `zlinky_one_active_power` ou nom « Puissance active estimée » / « Estimated active power ».
- **Facteur de puissance (cos φ)** — carte « Facteur de puissance » dans « Ma puissance » : **estimé** en direct √(max(0, 1 − (N/S)²)) (« — » quand S ≤ N) ou **mesuré** P/S avec un capteur W ; sous-titre : dernière demi-heure mesurée (cos φ, heure, W / VA) et valeur typique sur 3 j ; vert ≥ 0,9, orange ≥ 0,7, gris sinon. Non émise sans N valide ni capteur. Repli tuile / markdown sans Mushroom.
- **Section « Ma puissance réelle »** (vue Puissance, après « En direct », Plotly) : « Puissance réelle vs apparente (24 h) » (SINSTS, W estimés ou capteur, CCASN — « les deux doivent se superposer ») et « Facteur de puissance (3 j) » (cos φ **mesuré** par demi-heure = CCASN ÷ S̄, fonction exportée `COS_PHI_FN`, vs cos φ du modèle, axe 0 – 1,05). Carte « **Pour des courbes en W** » : YAML d'un *template sensor* prêt à coller (`unique_id: zlinky_one_active_power`, `device_class: power`, `state_class: measurement`, `availability` gardée par `is_number`) avec **votre** N — mini-graph-card et cartes natives ne convertissent pas ; émise seulement quand N est valide et qu'aucun capteur W n'existe. Triphasé : « Puissance par phase (≈ W) » au prorata des VA de chaque phase (Pᵢ ≈ Sᵢ × P/S).
- **Mon abonnement** (Vue d'ensemble › Mon tarif, carte Mushroom `mdi:file-sign`, repli markdown) : fournisseur · option (Base / Heures Creuses / Heures Super Creuses / Tempo) · kVA, abonnement **€ TTC/mois et €/an**, prix du kWh **de la période en cours** (RTE Tempo > LTARF > NTARF), ligne de source (grille EDF du {date} / grille embarquée / tableau Énergie / `prices`), badge ❓ ambre « fournisseur présumé » ; tap : PDF de la grille ou `/energy`.
- **Résolution des prix** `resolvePrices()` (pure, une seule passe de 4 s en parallèle de la détection des cartes et de l'estimation de N, résultat sérialisé dans chaque vue comme `discovery.pricing`) : `prices` > tableau de bord **Énergie** (`energy/get_prefs`, source réseau sur vos index EASF01…10 / EAST, prix `number_energy_price` ou état de `entity_energy_price`, ancien format `flow_from` (testé sur 2026.2) et format unifié plus récent) > **grille EDF Tarif Bleu** téléchargée depuis le dépôt (`tariffs/fr-edf-tarif-bleu.json`, schéma 1 : options BASE / HCHP / TEMPO × puissance souscrite, `by_kva[PREF]` ; `fetch` `no-store` 4 s max, cache localStorage `zlinky_one_tariffs_v1` 24 h) > **copie embarquée** `BUNDLED_TARIFFS` (la plus récente entre cache périmé et copie) > rien — jamais un « 0 € ». Gardes : la grille n'est utilisée qu'avec `supplier: edf_trv`, ou en `auto` sur un calendrier **TEMPO** (fournisseur présumé) ; `hchp+` n'a pas de grille publique ; sans ligne pour votre PREF, seuls les prix du kWh identiques à toutes les puissances sont repris, sans abonnement (BASE varie selon le kVA → rien). Options **`supplier`** (`auto` | `edf_trv` | `other`), **`tariff_source`** (`auto` | `bundled` | `off`), **`tariff_url`** (URL http(s) absolue d'un fork / miroir) validées par `validateOptions`.
- **Mes coûts** (Énergie, ex-« Le coût ») : chips « Prix du kWh » (Mushroom, période en cours préfixée ⚡, repli markdown), cartes natives `energy-date-selection` + `energy-sources-table` quand vos index sont dans le tableau Énergie, « **Coût par jour (7 j)** » empilé par période (Plotly, abonnement exclu, dernière barre = aujourd'hui), coût mensuel conservé avec la source des prix en légende. Toujours « une estimation, pas une facture ».
- Compteur › **Mes tarifs** : table des prix **résolus** (plus seulement `prices`), source + date de grille avec lien PDF, ligne « fournisseur non identifiable par le compteur (NGTF = …) ».
- **Carte-invitation « Vos tarifs »** (Vue d'ensemble) quand rien n'a pu être valorisé pour une raison corrigeable : BASE / HC-HP en `supplier: auto` → « chez EDF au Tarif Bleu ? `supplier: edf_trv` », `supplier: other` ou `hchp+` → `prices` ou tableau Énergie.
- **Grille EDF Tarif Bleu** `tariffs/fr-edf-tarif-bleu.json` extraite du PDF public par `scripts/update_tariffs.py` (`pdftotext`, extraction stricte : le moindre doute fait échouer le job). Action **`update-tariffs.yml`** hebdomadaire (lundi 06:17 UTC, `workflow_dispatch`) : extraction → `scripts/sync_bundled_tariffs.py` (recopie la grille dans le JS entre `/* @tariffs-start */` et `/* @tariffs-end */`) → `node --check` → commit « tariffs: EDF Tarif Bleu grid applicable from {date} (+ bundled snapshot) ». `sync_bundled_tariffs.py --check` dans validate.yml et release.yml (sortie 1 si désynchronisé, 2 si marqueurs / JSON / schéma invalides).
- i18n fr/en : `expl.watts_model` / `watts_nohistory` / `watts_off` / `watts_option` / `watts_entity`, `expl.gauge_pct`, `expl.cos_phi`, `expl.real_vs_apparent`, `expl.cos_graph`, `expl.phase_watts`, `card.power_factor`, `card.power_factor_3d`, `card.real_vs_apparent`, `card.watts_sensor`, `card.phase_watts`, `cos.*`, `head.real_power`, `trace.active_est` / `active_measured` / `cos_measured` / `cos_model`, `watts_sensor.*`, `warn.active_power_entity_missing`, `card.subscription`, `card.kwh_prices`, `card.energy_table`, `card.daily_cost`, `sub.*`, `expl.subscription_*`, `expl.daily_cost`, `expl.cost_source`, `src.*`, `invite.*`, `price.src_*`, `price.supplier_unknown`.
- Harnais : shims `history/history_during_period`, `energy/get_prefs`, `fetch`, `localStorage` ; fixtures `mono-tempo-grid`, `mono-tempo-energy`, `mono-base-invite` ; blocs v14 (estimateur : pondération temporelle, bornes de créneau, validité IQR, cache et TTL, `non_active_var`, capteur W auto-détecté / explicite / introuvable, cartes W et cos φ, YAML rendu par `test/jinja-render.py`) et v14b (`validateGrid`, `gridPrices` avec / sans ligne PREF, `energyPricesFromPrefs` deux formats, `resolvePrices` pour chaque `reason`, `gridWanted`, fetch → cache → copie embarquée, `tariff_source` / `tariff_url` / `supplier`, cartes abonnement / chips / invitation / coût par jour, délai partagé < 3 s, CI, README, CHANGELOG, options documentées = `KNOWN_OPTIONS`).

### Modifié

- Section « Le coût » → « **Mes coûts** » ; `expl.cost` : « l'énergie de chaque période × le prix du kWh, plus l'abonnement » ; la carte d'information sur les dépendances (`warn.missing_plotly`) mentionne les courbes en W et le facteur de puissance.
- `pricesTableCard` et les cartes de coût lisent les **prix résolus** : compatibilité `prices` inchangée (toujours prioritaire) ; un `prices` mal formé continue de désactiver les coûts (`warn.bad_prices`) sans repli sur les autres sources.
- `getContext` retourne aussi `lang` et `pricing` (les vues autonomes recalculent les prix) ; `ZlinkyDashboardStrategy.generate` lance `detectDeps`, `estimateNonActivePower` et `loadPricing` en `Promise.all`.
- **Graphes mini-graph-card** : trait fin partout (`line_width: 2` par défaut dans `sparklineCard` ; héros « Puissance totale (24 h) » et « Conso live » 3 → 2) ; héros 24 h `points_per_hour: 3` (72 points, ex 6 : les points de survol formaient un bloc).
- Records SMAXSN / SMAXSN-1 : gros chiffre en ≈ W, VA en sous-titre ; courbe de charge « Aujourd'hui vs hier » en W.
- README : sections « ⚡ Watts et cos φ » et « 💶 Tarifs & coûts » (fr + en), table d'options complète.

### Corrigé

- **Période en cours** (Mes tarifs, chips de prix, Mon abonnement) : repli sur **NTARF** (numéro d'index en cours) quand LTARF et RTE Tempo sont absents — auparavant aucune période n'était surlignée.
- « Mes tarifs » : les prix nuls ou négatifs ne sont plus listés ; le prélude Jinja n'est émis que s'il sert à surligner une période.
- Énergie sans Plotly : la note « le coût nécessite Plotly » n'apparaît que si des prix ont réellement été résolus (avant : dès qu'un `prices` existait, même invalide).
- Section « Mes coûts » : plus de carte nulle sérialisée dans la section (`filter(Boolean)`).
- **Relecture v1.4 (round 1)** :
  - `active_power_entity` auto-détecté : les entités du ZLinky lui-même sont **exclues** (l'`active_power` de Zigbee2MQTT est CCASN, moyenne demi-horaire) — la détection ne compare plus les `entity_id` par sous-chaîne, seulement `unique_id` `zlinky_one_active_power` ou le nom exact.
  - Légende « Puissance réelle vs apparente » : trois variantes (capteur W / modèle N / pas de modèle) — plus jamais « N ≈ 0 VAR » ; graphe cos φ : légende « pas de modèle » quand N = 0 ; carte cos φ : « modèle fixé manuellement (`non_active_var`) » au lieu de « aucune demi-heure mesurée ».
  - Jinja W / cos φ : `is_number` partout — un capteur `unavailable` / `unknown` affiche « — » (plus de « 0 W », « ≈ — W » ni « cos φ 0,0 ») ; carte par phase : « — » si la phase, le total ou le capteur W est indisponible ; N² écrit `n * n` (plus d'artefact flottant) ; cos φ en virgule décimale en français.
  - Estimateur N : rattachement des changements CCASN à la borne `:00` / `:30` avec **tolérance 3 min** (publication à `:29:30` → créneau `:30`, dans le JS et dans `COS_PHI_FN`), créneaux P > S̄ marqués `clipped` (cos φ = 1, exclus de N — cohérent avec le graphe), `COS_PHI_FN` n'émet plus deux points pour un même créneau ; `discovery.nonActive` ne sérialise plus les créneaux (`slot_count`), `non_active_var` strictement validé (`abc`, `-5`, `1e3` → avertissement + `auto`).
  - Période en cours (Mes tarifs, chips, Mon abonnement) : LTARF `unknown` / `unavailable` ou drapeau HC de RTE Tempo indisponible ne surlignent **rien** (avant : HP par défaut).
  - Carte-invitation « Vos tarifs » aussi pour `tariff_source: off`, grille injoignable et PREF absente sur une option dont le kWh dépend du kVA (`invite.no_pref`) — plus de silence.
  - `prices` : `{}` (ou abonnement seul) est refusé (`warn.bad_prices`) ; des prix bien formés mais d'un **autre tarif** que celui détecté désactivent les coûts avec `warn.prices_tariff_mismatch` (Vue d'ensemble) au lieu d'être acceptés en silence ; la grille n'est plus téléchargée quand un `prices` (valide ou non) est présent.
  - Cartes natives `energy-sources-table` : légende « les € viennent des prix du tableau Énergie » quand `prices` ou la grille a gagné la résolution.
  - « Mes tarifs » : prix formatés (4 décimales, virgule en français) et abonnement à 2 décimales ; légendes Plotly du coût idem.
  - « Coût par jour (7 j) » : plage `7d` (HA renvoie le jour partiel contenant le début de plage, que `delta` retire) — la carte affichait 8 barres.
  - Formats du tableau Énergie : « ancien `flow_from` / format unifié » sans numéro de version HA inventé ; grille : `HC ET WEEK-END` retiré des calendriers HCHP (offre EDF distincte).
  - Harnais : grille **figée** `test/grid-frozen.json` (les valeurs pinnées ne dépendent plus de la mise à jour hebdomadaire de la grille ; la copie embarquée est comparée à la grille vivante), rendu Jinja des tables de prix.

### TODO v1.5

- Bouton « créer le capteur Puissance active estimée » depuis le tableau de bord (config flow), sans copier-coller de YAML.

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

[1.4.0]: https://github.com/altzone/zlinky-one/releases/tag/v1.4.0
[1.3.0]: https://github.com/altzone/zlinky-one/releases/tag/v1.3.0
[1.2.0]: https://github.com/altzone/zlinky-one/releases/tag/v1.2.0
[1.1.0]: https://github.com/altzone/zlinky-one/releases/tag/v1.1.0
[1.0.0]: https://github.com/altzone/zlinky-one/releases/tag/v1.0.0
