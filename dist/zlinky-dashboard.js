/**
 * ZLinky One — auto-generated Lovelace dashboard strategy for the LiXee ZLinky_TIC
 * (zigbee2mqtt, TIC "standard" mode, mono + triphasé, BASE / HC-HP / TEMPO aware).
 *
 * Single-file, hand-written ES module. No build step: this file IS the source.
 *
 * Registered custom elements:
 *   ll-strategy-dashboard-zlinky          -> strategy: { type: custom:zlinky }
 *   ll-strategy-view-zlinky-overview      -> custom:zlinky-overview
 *   ll-strategy-view-zlinky-power         -> custom:zlinky-power
 *   ll-strategy-view-zlinky-phases        -> custom:zlinky-phases (tri only)
 *   ll-strategy-view-zlinky-energy        -> custom:zlinky-energy
 *   ll-strategy-view-zlinky-details       -> custom:zlinky-details
 *
 * Design reference: DESIGN.md §3 (discovery), §4 (cards), §5 (options).
 * Ground-truth deviations from DESIGN.md are marked with "DEVIATION:" comments.
 */

export const VERSION = "2.0.0-beta.11";

/* ════════════════════════════════════════════════════════════════════════
 * SECTION 1 — i18n (fr default, en)
 * ════════════════════════════════════════════════════════════════════════ */

export const I18N = {
  fr: {
    "view.overview": "Vue d'ensemble",
    "view.power": "Puissance",
    "view.phases": "Phases",
    "view.energy": "Énergie",
    "view.details": "Compteur",
    "view.setup": "Installation",

    "card.instant_power": "Puissance instantanée",
    "card.today": "Aujourd'hui",
    "card.this_month": "Ce mois",
    "card.daily_energy_7d": "Énergie quotidienne (7 j)",
    "card.meter_state": "État du compteur",
    "card.relays": "Relais virtuels",
    "card.injected_24h": "Puissance injectée (24 h)",
    "card.injected_today": "Injection aujourd'hui",
    "card.power_today_vs_yesterday": "Puissance — aujourd'hui vs hier",
    "card.yesterday": "Hier",
    "card.load_curve": "Courbe de charge (moyenne 30 min, W)",
    "card.current_24h": "Courant (24 h)",
    "card.voltage_24h": "Tension (24 h)",
    "card.records": "Records",
    "card.voltage_by_phase": "Tension par phase",
    "card.current_by_phase": "Courant par phase",
    "card.power_by_phase": "Puissance apparente par phase (équilibrage)",
    "card.records_by_phase": "Records par phase",
    "card.daily_energy": "Consommation quotidienne",
    "card.monthly_energy": "Consommation mensuelle",
    "card.monthly_cost": "Coût mensuel estimé",
    "card.total": "Total",

    "trace.today": "Aujourd'hui",
    "trace.yesterday": "Hier",
    "trace.total": "Total",

    "tariff.hc": "Heures Creuses",
    "tariff.hp": "Heures Pleines",
    "tariff.base": "Consommation",
    "tariff.current_index": "Index en cours",
    "tariff.contract": "Contrat",
    "tariff.today": "Aujourd'hui",
    "tariff.tomorrow": "Demain",
    "tempo.hc_bleu": "HC Bleu",
    "tempo.hp_bleu": "HP Bleu",
    "tempo.hc_blanc": "HC Blanc",
    "tempo.hp_blanc": "HP Blanc",
    "tempo.hc_rouge": "HC Rouge",
    "tempo.hp_rouge": "HP Rouge",

    "hero.tomorrow_unknown": "pas encore annoncée (publiée vers 10 h 40)",
    "hero.today_unknown": "indisponible",
    "hero.in": "dans",
    "hero.at": "à",
    "group.identity_card": "Carte d'identité du compteur",
    "group.tempo_cycle": "Mon cycle Tempo",
    "group.prices": "Mes tarifs",
    "id.prm": "PRM — Point de livraison",
    "expl.prm": "L'identifiant unique (14 chiffres) de votre point de livraison — c'est lui que demande un fournisseur pour reprendre votre contrat.",
    "id.adsc": "ADSC — Numéro de série",
    "expl.adsc": "Le numéro de série du compteur Linky, gravé sur sa face avant.",
    "id.vtic": "VTIC — Version de la TIC",
    "expl.vtic": "La version de la Télé-Information Client émise par le compteur (2 = TIC standard actuelle).",
    "id.pref": "PREF — Puissance souscrite",
    "expl.pref": "La puissance apparente de votre contrat : la dépasser durablement finit par faire disjoncter le compteur.",
    "id.pcoup": "PCOUP — Puissance de coupure",
    "expl.pcoup": "Le seuil au-delà duquel le compteur coupe réellement (en général égal à la puissance souscrite).",
    "id.relais": "RELAIS — Relais virtuels",
    "expl.relais": "L'état des 8 relais virtuels pilotables du compteur (chauffe-eau, chauffage…).",
    "id.east": "EAST — Index total",
    "expl.east": "L'énergie totale soutirée depuis la mise en service — l'index que facture votre fournisseur.",
    "cycle.bleu": "Jours Bleus",
    "cycle.blanc": "Jours Blancs",
    "cycle.rouge": "Jours Rouges",
    "cycle.days_placed": "jours placés",
    "cycle.days": "jour(s)",
    "cycle.reset": "Prochaine réinitialisation",
    "cycle.reset_expl": "Les compteurs de jours repartent de zéro au début du cycle Tempo (1er septembre).",
    "price.current": "en cours",
    "price.period": "Période",
    "price.kwh": "Prix (€/kWh)",
    "price.subscription": "Abonnement (€/mois)",
    "records.explain": "SMAXSN est la pointe de puissance atteinte aujourd'hui (SMAXSN-1 : hier). Rapportée à votre puissance souscrite, elle dit si votre abonnement est bien dimensionné.",
    "records.of_pref": "de la puissance souscrite",

    // v1.2 — section headings, records row, explanation captions
    "head.tariff": "Mon tarif",
    "head.live": "Ma puissance",
    "head.records": "Mes records",

    // v1.3 — sections layout, heading badges, Conso live, STGE chips
    "head.live_now": "En direct",
    "head.phases_live": "Conso live par phase",
    "head.per_phase": "Par phase",
    "head.records_phase": "Records par phase",
    "badge.subscription": "Abonnement",
    "badge.index": "Index",
    "card.power_total_24h": "Puissance totale (24 h)",
    "card.conso_live": "Conso live (6 h)",
    "trace.sinsts": "Puissance apparente",
    "trace.ccasn": "Charge moyenne 30 min",
    "trace.phase": "Phase {n}",
    "power.share": "{pct} % de votre abonnement {kva} kVA · marge {margin} VA",
    "power.over": "{pct} % — dépassement de {over} VA",
    "power.no_pref": "Puissance apparente instantanée",
    "expl.power_total":
      "Votre puissance apparente sur 24 h, colorée selon votre abonnement : vert = à l'aise, orange = au-delà de 60 %, rouge = proche de la coupure (85 %). Le chiffre au centre est la valeur actuelle.",
    "expl.power_card":
      "En bleu, le pic de puissance apparente (VA) de chaque tranche : c'est lui que le compteur compare à votre abonnement. En orange, la puissance active (W) que le compteur a mesurée par demi-heure : c'est elle qui est facturée. Choisissez 24 h, 3 jours ou 7 jours ; survolez la courbe pour lire les valeurs.",
    "expl.power_card_va":
      "Le pic de puissance apparente (VA) de chaque tranche : c'est lui que le compteur compare à votre abonnement. Choisissez 24 h, 3 jours ou 7 jours ; survolez la courbe pour lire les valeurs.",
    "expl.conso_live":
      "Deux courbes sur 6 h : la puissance apparente (VA, moyenne par quart d'heure) et la charge moyenne par demi-heure (W) telle que la voit votre fournisseur. Survolez les points pour lire les valeurs.",
    "expl.conso_live_tri":
      "La puissance totale et celle de chaque phase sur 6 h. Des courbes très différentes signalent un déséquilibre : rééquilibrez les gros appareils entre les phases.",
    "expl.meter_chips":
      "Les états utiles au quotidien décodés depuis le registre de statut du compteur. Le tableau complet est dans l'onglet Détails.",
    "chip.cutoff_labels":
      "['Disjoncteur fermé','Coupure : surpuissance','Coupure : surtension','Coupure : délestage','Coupure : ordre CPL / Euridis','Coupure : surchauffe (courant fort)','Coupure : surchauffe (courant faible)','Coupure : cause inconnue']",
    "chip.cutoff_short": "Disjoncteur",
    "chip.overpower_ok": "Puissance dans le contrat",
    "chip.overpower_alert": "Dépassement de puissance",
    "chip.overpower_short": "Puissance",
    "chip.overvoltage_ok": "Tension normale",
    "chip.overvoltage_alert": "Surtension sur une phase",
    "chip.overvoltage_short": "Tension",
    "chip.cover_ok": "Cache-bornes fermé",
    "chip.cover_alert": "Cache-bornes ouvert",
    "chip.cover_short": "Cache-bornes",
    "chip.clock_ok": "Horloge à l’heure",
    "chip.clock_alert": "Horloge dégradée",
    "chip.clock_short": "Horloge",
    "chip.consumer": "Consommateur",
    "chip.producer": "Producteur",
    "chip.producer_injecting": "Producteur · injection en cours",
    "chip.mode_short": "Mode",
    "chip.peak_none": "Pas de pointe mobile",
    "chip.peak_notice": "Préavis pointe mobile PM{pm}",
    "chip.peak_active": "Pointe mobile PM{pm} en cours",
    "chip.peak_short": "Pointe mobile",
    "chip.unknown": "état inconnu",
    "chip.unknown_all": "État du compteur inconnu — registre STGE indisponible",
    "chip.relays_none": "8 relais virtuels — aucun activé",
    "chip.relays_closed": "Relais fermés : {list}",
    "chip.relays_short": "Relais",
    "head.energy": "Mon énergie",
    "head.meter": "Mon compteur",
    "head.grid_quality": "Qualité du réseau",
    "head.day_by_day": "Jour par jour",
    "head.month_by_month": "Mois par mois",
    "head.cost": "Mes coûts",
    "card.load_curve_human": "Consommation moyenne par demi-heure",
    "records.peak_today": "Pic du jour",
    "records.peak_yesterday": "Pic d'hier",
    "records.of_sub": "de votre abonnement {kva} kVA",
    "records.caption":
      "Le pic, c'est la plus forte puissance appelée sur la journée (SMAXSN). Tant qu'il reste sous 100 %, votre abonnement tient la charge.",
    "expl.sinsts": "La puissance appelée en ce moment (VA) — ce que surveille votre disjoncteur.",
    // v1.4 — watts & cos φ (D0)
    "expl.watts_curve":
      "Le compteur mesure des VA ; vos watts sont estimés d'après ce que le compteur a lui-même mesuré chez vous, demi-heure par demi-heure, sur 3 jours (écart médian {err} %).",
    "expl.watts_model":
      "Le compteur mesure des VA ; vos watts sont estimés à partir de votre courbe de charge (puissance non active ≈ {n} VAR mesurée sur 3 jours).",
    "expl.watts_nohistory":
      "≈ W : le compteur ne mesure que des VA ; pas encore assez d'historique pour affiner (les watts affichés valent les VA).",
    "expl.watts_off": "W ≈ VA : conversion désactivée (`non_active_var: 0`).",
    "expl.watts_option": "Le compteur mesure des VA ; vos watts sont estimés avec la puissance non active fixée à {n} VAR (`non_active_var`).",
    "expl.watts_entity": "Vos watts viennent du capteur {entity} ; le compteur, lui, mesure des VA.",
    "expl.gauge_pct": "La jauge reste en VA rapportés à votre abonnement : c'est ce que voit le disjoncteur.",
    "card.power_factor": "Facteur de puissance",
    "cos.estimated": "estimé",
    "cos.measured": "mesuré",
    "cos.secondary": "dernière demi-heure mesurée : {cos} ({time} · {p} W / {s} VA) · typique 3 j : {median}",
    "cos.secondary_none": "aucune demi-heure mesurée pour l'instant",
    "cos.secondary_manual": "modèle fixé manuellement (`non_active_var`: {n} VAR), historique non consulté",
    "expl.cos_phi":
      "cos φ = puissance active ÷ apparente. Proche de 1 : chauffage, plaques, chauffe-eau (résistif) ; bas : veilles, électronique, moteurs. Enedis facture les kWh actifs, le disjoncteur voit les VA.",
    "head.real_power": "Ma puissance réelle",
    "card.real_vs_apparent": "Puissance réelle vs apparente (24 h)",
    "trace.active_est": "Puissance active (estimée)",
    "trace.active_measured": "Puissance active (capteur)",
    "expl.real_vs_apparent":
      "Vos VA convertis en W par le modèle (puissance non active {n} VAR) face à la courbe de charge Enedis (CCASN, moyenne 30 min) : les deux doivent se superposer.",
    "expl.real_vs_apparent_entity":
      "Votre capteur {entity} (W) face à la courbe de charge Enedis (CCASN, moyenne 30 min) : les deux doivent se superposer.",
    "expl.real_vs_apparent_nohistory":
      "Vos VA bruts (≈ W : pas de modèle pour l'instant) face à la courbe de charge Enedis (CCASN, moyenne 30 min) : l'écart entre les deux, c'est la puissance non active.",
    "card.power_factor_3d": "Facteur de puissance (3 j)",
    "trace.cos_measured": "cos φ mesuré (30 min)",
    "trace.cos_model": "cos φ estimé (modèle)",
    "expl.cos_graph":
      "mesuré = courbe de charge Enedis ÷ moyenne des VA sur la même demi-heure ; estimé = modèle appliqué aux VA instantanés.",
    "expl.cos_graph_nomodel":
      "mesuré = courbe de charge Enedis ÷ moyenne des VA sur la même demi-heure (pas de courbe « modèle » tant que la puissance non active n'est pas estimée).",
    "card.watts_sensor": "Pour des courbes en W",
    "watts_sensor.name": "Puissance active estimée",
    "watts_sensor.body":
      "mini-graph-card et les cartes natives ne convertissent pas : pour des courbes en watts partout, ajoutez ce capteur *template* (puissance non active ≈ {n} VAR, calée sur votre historique) dans `configuration.yaml`, puis rechargez les entités template.",
    "watts_sensor.after":
      "Le tableau de bord le détecte automatiquement (`unique_id` `zlinky_one_active_power` ou nom « Puissance active estimée ») et bascule toutes ses cartes dessus — ou indiquez-le avec `active_power_entity`.",
    "card.phase_watts": "Puissance par phase (≈ W)",
    "expl.phase_watts":
      "Watts par phase estimés au prorata des VA de chaque phase (Pᵢ ≈ Sᵢ × P/S) — le modèle n'est calé que sur le total.",
    "warn.active_power_entity_missing":
      "`active_power_entity` {entity} est introuvable dans Home Assistant — les watts restent estimés par le modèle.",
    "expl.injected":
      "La puissance que votre installation renvoie au réseau en ce moment (production solaire…).",
    "expl.tempo_hero":
      "La couleur Tempo décide du prix du kWh : bleu = pas cher, blanc = moyen, rouge = cher. La couleur de demain est annoncée vers 10 h 40.",
    "expl.energy_today":
      "Ce que le compteur a ajouté à l'index depuis minuit (Aujourd'hui) et depuis le 1er du mois (Ce mois).",
    "expl.power_vs_yesterday":
      "Aujourd'hui (trait plein) contre hier (pointillé), heure par heure — pour voir si la journée démarre plus fort que d'habitude.",
    "expl.load_curve":
      "La « courbe de charge » (CCASN) : la moyenne calculée toutes les 30 minutes par le compteur — celle qu'Enedis enregistre.",
    "expl.current":
      "Le courant (ampères) qui traverse votre installation — le pendant « physique » de la puissance.",
    "expl.voltage":
      "La tension livrée par le réseau : autour de 230 V en temps normal (la norme tolère de 207 à 253 V).",
    "expl.records_power":
      "Vos pointes de puissance et la tension moyenne — comparez SMAXSN à PCOUP pour savoir si votre abonnement est bien taillé.",
    "expl.daily_bars_tempo":
      "Chaque barre = un jour, découpée par couleur et période : votre consommation en heures creuses et pleines de chaque couleur Tempo. Boutons 7j / 30j / 90j pour zoomer.",
    "expl.daily_bars_hchp":
      "Chaque barre = un jour, découpée par période : heures creuses (moins chères) et heures pleines. Boutons 7j / 30j / 90j pour zoomer.",
    "expl.daily_bars_base": "Chaque barre = un jour de consommation. Boutons 7j / 30j / 90j pour zoomer.",
    "expl.monthly_bars": "Chaque barre = un mois. Idéal pour comparer d'une facture à l'autre.",
    "expl.cost_nosub":
      "Une estimation, pas une facture : l'énergie de chaque période × le prix du kWh, hors abonnement.",
    "expl.cost_partial": "Prix inconnu pour {list} : ces consommations ne sont pas comptées.",
    "expl.cost":
      "Une estimation, pas une facture : l'énergie de chaque période × le prix du kWh, plus l'abonnement.",
    "warn.missing_card_mod":
      "- **card-mod** — accents de couleur et animations ([installer via HACS](https://my.home-assistant.io/redirect/hacs_repository/?owner=thomasloven&repository=lovelace-card-mod&category=plugin))",

    "group.identity": "Identité",
    "group.contract": "Contrat",
    "group.supplier_index": "Index fournisseur",
    "group.distributor_index": "Index distributeur",
    "group.producer": "Production",
    "group.stge": "STGE — registre de statuts",
    "group.records": "Records & pointe mobile",
    "group.messages": "Messages",
    "group.diagnostics": "Diagnostics",

    "row.pmax_day": "Max du jour",
    "row.pmax_yesterday": "Max de la veille",
    "row.mean_voltage": "Tension moyenne",
    "row.cutoff_power": "Puissance de coupure",
    "row.ngtf": "Calendrier fournisseur",
    "row.ltarf": "Période tarifaire en cours",
    "row.ntarf": "Index tarifaire en cours",
    "row.date": "Horodate compteur",
    "row.east": "Index total",
    "row.eait": "Index injecté",
    "row.sinsti": "Puissance injectée",

    "warn.title": "⚠️ ZLinky One",
    "warn.missing_cards_intro":
      "Certaines cartes optionnelles ne sont pas installées ; des cartes natives (moins riches) sont utilisées à la place :",
    "warn.missing_mini_graph":
      "- **mini-graph-card** — sparklines avancées ([installer via HACS](https://my.home-assistant.io/redirect/hacs_repository/?owner=kalkih&repository=mini-graph-card&category=plugin))",
    "warn.missing_plotly":
      "- **Plotly Graph Card** — courbes de charge, puissance réelle en W et facteur de puissance, barres d'énergie empilées, carte de coût ([installer via HACS](https://my.home-assistant.io/redirect/hacs_repository/?owner=dbuezas&repository=lovelace-plotly-graph-card&category=plugin))",
    "warn.missing_mushroom":
      "- **Mushroom** — cartes Tempo / identité du compteur plus élégantes ([installer via HACS](https://my.home-assistant.io/redirect/hacs_repository/?owner=piitaya&repository=lovelace-mushroom&category=plugin))",
    "warn.missing_entities": "Entités manquantes",
    "warn.missing_entities_intro":
      "Ces mesures TIC n'ont pas été trouvées sur votre ZLinky (filtrées par le tarif, `tic_command_whitelist`, ou pas encore remontées) :",
    "warn.no_device_title": "## Aucun ZLinky détecté",
    "warn.no_device_body":
      "ZLinky One a cherché dans le registre des appareils un appareil dont le fabricant est **LiXee** " +
      "(ou dont le modèle contient « ZLinky ») avec au moins une entité active — sans succès.\n\n" +
      "1. Vérifiez que votre ZLinky est bien appairé dans **zigbee2mqtt** ;\n" +
      "2. ou indiquez l'appareil manuellement :\n\n" +
      "```yaml\nstrategy:\n  type: custom:zlinky\n  device_id: <id de l'appareil>\n```",
    "warn.historique_title": "## Mode TIC « historique » détecté",
    "warn.historique_body":
      "Votre ZLinky est en mode TIC **historique** ; ce dashboard requiert le mode **standard**.\n\n" +
      "Passez l'option `linky_mode` à `standard` dans les réglages de l'appareil côté zigbee2mqtt " +
      "(⚠️ les entités seront renommées — pensez à adapter vos automatisations), puis rechargez ce dashboard.",
    "warn.multi_device":
      "Plusieurs appareils LiXee actifs ont été trouvés ; celui qui possède le plus d'entités actives a été retenu. " +
      "Pour en choisir un autre, ajoutez `device_id:` à la configuration de la stratégie. Candidats : {list}",
    "warn.unknown_option": "Option de configuration inconnue : {list}",
    "warn.bad_option": "Options ignorées (valeur invalide) : {list}",
    "warn.bad_prices": "Option `prices` mal formée (valeurs non numériques ou aucun prix) : {list} — cartes de coût désactivées.",
    "warn.cost_needs_plotly": "La carte « Coût mensuel estimé » nécessite Plotly Graph Card.",
    "warn.cost_needs_stats":
      "La carte « Coût mensuel estimé » nécessite que tous les index EASF concernés disposent de statistiques long terme " +
      "(`state_class: total_increasing`) — vérifiez que le `recorder` n'exclut pas ces entités.",
    "warn.prices_tariff_mismatch":
      "Les prix configurés ne correspondent pas au tarif détecté (`{tariff}`) — carte de coût non émise. " +
      "En TEMPO, renseignez `prices.tempo.*` ; en HC/HP, `prices.hc`/`prices.hp` ; en BASE, `prices.base`.",
    "warn.pinned_no_entities_title": "## Appareil sans entité active",
    "warn.pinned_no_entities_body":
      "L'appareil épinglé `{id}` n'a **aucune entité active** — c'est probablement l'ancien appairage **ZHA** " +
      "désactivé du même compteur (ou son entrée de configuration est désactivée).\n\n" +
      "Retirez `device_id:` pour laisser l'auto-découverte choisir, ou épinglez un candidat actif : {list}",
    "warn.bad_device_id_title": "## `device_id` introuvable",
    "warn.bad_device_id_body":
      "Aucun appareil `{id}` dans le registre — vérifiez la valeur (faute de frappe ?).\n\n" +
      "Candidats LiXee actifs détectés : {list}",
    "warn.none": "aucun",

    "diag.title": "💡 Diagnostics",
    "diag.precision":
      "- Les index EASF semblent arrondis : passez l'option z2m `kWh_precision` à **3** pour des deltas quotidiens précis.",
    "diag.poll":
      "- Les valeurs « polled » (STGE, RELAIS, LTARF…) sont rafraîchies toutes les `measurement_poll_interval` secondes (600 s par défaut).",
    "diag.missing": "- Propriétés attendues mais absentes : {list} (tarif filtré ou `tic_command_whitelist`).",

    "stge.contact_sec": "Contact sec",
    "stge.open": "ouvert",
    "stge.closed": "fermé",
    "stge.cutoff": "Organe de coupure",
    "stge.cutoff_labels":
      "['fermé','ouvert (surpuissance)','ouvert (surtension)','ouvert (délestage)','ouvert (ordre CPL/Euridis)','ouvert (surchauffe, courant fort)','ouvert (surchauffe, courant faible)','?']",
    "stge.cache_bornes": "Cache-bornes distributeur",
    "stge.overvoltage_row": "Surtension (une des phases)",
    "stge.overpower_row": "Dépassement de la puissance de référence",
    "stge.bool_labels": "['non','oui']",
    "stge.overvoltage": "⚠️ Surtension sur une des phases",
    "stge.overpower": "⚠️ Dépassement de la puissance de référence",
    "stge.clock_degraded": "🕒 Horloge du compteur en mode dégradé",
    "stge.terminal_open": "🔧 Cache-bornes distributeur ouvert",
    "stge.producer": "Fonctionnement",
    "stge.producer_labels": "['consommateur','producteur']",
    "stge.energy_dir": "Sens de l'énergie active",
    "stge.energy_dir_labels": "['positive','négative']",
    "stge.supplier_tariff": "Index tarif fournisseur",
    "stge.distributor_tariff": "Index tarif distributeur",
    "stge.clock": "Horloge",
    "stge.clock_labels": "['correcte','dégradée']",
    "stge.tic_mode": "Sortie TIC",
    "stge.tic_labels": "['historique','standard']",
    "stge.euridis": "Sortie Euridis",
    "stge.euridis_labels": "['désactivée','activée sans sécurité','?','activée avec sécurité']",
    "stge.cpl": "Statut CPL",
    "stge.cpl_labels": "['New/Unlock','New/Lock','Registered','?']",
    "stge.cpl_sync": "Synchro CPL",
    "stge.cpl_sync_labels": "['non synchronisé','synchronisé']",
    "stge.tempo_today": "Couleur Tempo du jour",
    "stge.tempo_tomorrow": "Couleur Tempo de demain",
    "stge.peak_notice": "Préavis pointe mobile",
    "stge.peak": "Pointe mobile",
    "stge.peak_labels": "['aucun','PM1','PM2','PM3']",
    "stge.raw": "STGE brut",

    "relay.assign":
      "['Eau chaude','Chauffage principal','Chauffage secondaire','Climatisation / PAC','Recharge VE','Stockage / injection','Non affecté','Non affecté']",
    "relay.title": "Relais",
    "relay.closed": "Fermé",
    "relay.open": "Ouvert",
    // v1.4 (D1/D2): tariffs & costs
    "card.subscription": "Mon abonnement",
    "card.kwh_prices": "Prix du kWh",
    "card.energy_table": "Détail kWh et € par période",
    "expl.energy_native_prices": "Les € de ce tableau viennent des prix saisis dans le tableau de bord Énergie de Home Assistant, pas de ceux utilisés par ZLinky One pour les cartes ci-dessous.",
    "card.daily_cost": "Coût par jour (7 j)",
    "sub.option_base": "Option Base",
    "sub.option_hchp": "Option Heures Creuses",
    "sub.option_hchp+": "Option Heures Super Creuses",
    "sub.option_tempo": "Option Tempo",
    "sub.option_unknown": "Contrat",
    "sub.title_energy": "Mes prix (tableau Énergie)",
    "sub.title_user": "Mes prix (configurés)",
    "sub.monthly": "{m} € TTC/mois · {y} €/an",
    "sub.monthly_plain": "{m} €/mois · {y} €/an",
    "sub.now": "en ce moment :",
    "sub.per_kwh": "€/kWh",
    "sub.src_grid": "grille du {date} · source {src} · indicatif",
    "sub.src_bundled": "grille embarquée du {date} · indicatif (dépôt injoignable)",
    "sub.src_energy": "prix de votre tableau de bord Énergie",
    "sub.src_user": "prix configurés (`prices`)",
    "sub.assumed": "fournisseur présumé — le compteur ne l'indique pas (`supplier: other` si ce n'est pas EDF)",
    "expl.subscription_grid":
      "Une estimation d'après la grille publique EDF : votre facture réelle peut différer (offre, taxes, mensualisation).",
    "expl.subscription_energy":
      "Ces prix viennent de votre tableau de bord Énergie (Paramètres → Tableaux de bord → Énergie) — modifiez-les là-bas.",
    "expl.subscription_user": "Ces prix viennent de l'option `prices` de la stratégie.",
    "expl.daily_cost":
      "Chaque barre = un jour, découpée par période × prix du kWh (abonnement exclu). La dernière barre est l'estimation d'aujourd'hui.",
    "expl.cost_source": "Prix : {src}.",
    "src.grid": "grille EDF Tarif Bleu du {date}",
    "src.bundled": "grille embarquée du {date}",
    "src.energy": "tableau de bord Énergie",
    "src.user": "option `prices`",
    "invite.trv":
      "Vous êtes chez **EDF au Tarif Bleu** ? Ajoutez `supplier: edf_trv` à la stratégie pour afficher votre abonnement et vos prix du kWh (grille publique, mise à jour automatiquement).\nAutre fournisseur : renseignez l'option `prices` (voir README) ou configurez vos index dans le tableau de bord **Énergie** de Home Assistant.",
    "invite.generic":
      "Pour afficher vos coûts : renseignez l'option `prices` (voir README) ou configurez vos index dans le tableau de bord **Énergie** de Home Assistant.",
    "invite.no_pref":
      "Grille EDF Tarif Bleu trouvée, mais votre **puissance souscrite (PREF)** est absente ou hors grille : impossible de choisir la ligne de prix. Vérifiez l'entité PREF (mode TIC standard) ou renseignez l'option `prices` (voir README).",
    "invite.title": "💡 Vos tarifs",
    "price.src_grid": "Source : grille EDF Tarif Bleu du {date} ([{link}]({url})) · indicatif",
    "price.src_bundled": "Source : grille embarquée du {date} ([{link}]({url})) · indicatif",
    "price.src_energy": "Source : votre tableau de bord Énergie",
    "price.src_user": "Source : option `prices`",
    "price.supplier_unknown":
      "Fournisseur : non identifiable par le compteur (NGTF = {ngtf}) — EDF Tarif Bleu présumé ; sinon `supplier: other`.",
  },
  en: {
    "view.overview": "Overview",
    "view.power": "Power",
    "view.phases": "Phases",
    "view.energy": "Energy",
    "view.details": "Meter",
    "view.setup": "Setup",

    "card.instant_power": "Instantaneous power",
    "card.today": "Today",
    "card.this_month": "This month",
    "card.daily_energy_7d": "Daily energy (7 d)",
    "card.meter_state": "Meter health",
    "card.relays": "Virtual relays",
    "card.injected_24h": "Injected power (24 h)",
    "card.injected_today": "Injected today",
    "card.power_today_vs_yesterday": "Power — today vs yesterday",
    "card.yesterday": "Yesterday",
    "card.load_curve": "Load curve (30-min average, W)",
    "card.current_24h": "Current (24 h)",
    "card.voltage_24h": "Voltage (24 h)",
    "card.records": "Records",
    "card.voltage_by_phase": "Voltage per phase",
    "card.current_by_phase": "Current per phase",
    "card.power_by_phase": "Apparent power per phase (balance)",
    "card.records_by_phase": "Records per phase",
    "card.daily_energy": "Daily consumption",
    "card.monthly_energy": "Monthly consumption",
    "card.monthly_cost": "Estimated monthly cost",
    "card.total": "Total",

    "trace.today": "Today",
    "trace.yesterday": "Yesterday",
    "trace.total": "Total",

    "tariff.hc": "Off-peak hours",
    "tariff.hp": "Peak hours",
    "tariff.base": "Consumption",
    "tariff.current_index": "Active index",
    "tariff.contract": "Contract",
    "tariff.today": "Today",
    "tariff.tomorrow": "Tomorrow",
    "tempo.hc_bleu": "Blue off-peak",
    "tempo.hp_bleu": "Blue peak",
    "tempo.hc_blanc": "White off-peak",
    "tempo.hp_blanc": "White peak",
    "tempo.hc_rouge": "Red off-peak",
    "tempo.hp_rouge": "Red peak",

    "hero.tomorrow_unknown": "not announced yet (published around 10:40)",
    "hero.today_unknown": "unavailable",
    "hero.in": "in",
    "hero.at": "at",
    "group.identity_card": "Meter identity card",
    "group.tempo_cycle": "My Tempo cycle",
    "group.prices": "My prices",
    "id.prm": "PRM — Delivery point",
    "expl.prm": "The unique 14-digit identifier of your delivery point — the number a supplier asks for when taking over your contract.",
    "id.adsc": "ADSC — Serial number",
    "expl.adsc": "The Linky meter's serial number, engraved on its front face.",
    "id.vtic": "VTIC — TIC version",
    "expl.vtic": "The version of the customer tele-information stream the meter emits (2 = current standard TIC).",
    "id.pref": "PREF — Subscribed power",
    "expl.pref": "The apparent power of your contract: exceeding it for long eventually trips the meter.",
    "id.pcoup": "PCOUP — Cut-off power",
    "expl.pcoup": "The threshold above which the meter actually cuts power (usually equal to the subscribed power).",
    "id.relais": "RELAIS — Virtual relays",
    "expl.relais": "The state of the meter's 8 controllable virtual relays (water heater, heating…).",
    "id.east": "EAST — Total index",
    "expl.east": "The total energy drawn since commissioning — the index your supplier bills.",
    "cycle.bleu": "Blue days",
    "cycle.blanc": "White days",
    "cycle.rouge": "Red days",
    "cycle.days_placed": "days placed",
    "cycle.days": "day(s)",
    "cycle.reset": "Next reset",
    "cycle.reset_expl": "The day counters restart from zero at the beginning of the Tempo cycle (September 1st).",
    "price.current": "current",
    "price.period": "Period",
    "price.kwh": "Price (€/kWh)",
    "price.subscription": "Subscription (€/month)",
    "records.explain": "SMAXSN is today's power peak (SMAXSN-1: yesterday's). Compared with your subscribed power, it tells whether your contract is well sized.",
    "records.of_pref": "of the subscribed power",

    // v1.2 — section headings, records row, explanation captions
    "head.tariff": "My tariff",
    "head.live": "My power",
    "head.records": "My records",

    // v1.3 — sections layout, heading badges, Conso live, STGE chips
    "head.live_now": "Live",
    "head.phases_live": "Live consumption per phase",
    "head.per_phase": "Per phase",
    "head.records_phase": "Records per phase",
    "badge.subscription": "Contract",
    "badge.index": "Meter index",
    "card.power_total_24h": "Total power (24 h)",
    "card.conso_live": "Live consumption (6 h)",
    "trace.sinsts": "Apparent power",
    "trace.ccasn": "30-min average load",
    "trace.phase": "Phase {n}",
    "power.share": "{pct} % of your {kva} kVA contract · {margin} VA headroom",
    "power.over": "{pct} % — {over} VA over the contract",
    "power.no_pref": "Instantaneous apparent power",
    "expl.power_total":
      "Your apparent power over 24 h, coloured against your contract: green = comfortable, orange = above 60 %, red = close to a trip (85 %). The centre figure is the current value.",
    "expl.power_card":
      "In blue, the peak apparent power (VA) of each slot: this is what the meter compares to your contract. In orange, the active power (W) the meter measured per half-hour: this is what you are billed for. Pick 24 h, 3 days or 7 days; hover the curve to read values.",
    "expl.power_card_va":
      "The peak apparent power (VA) of each slot: this is what the meter compares to your contract. Pick 24 h, 3 days or 7 days; hover the curve to read values.",
    "expl.conso_live":
      "Two traces over 6 h: the apparent power (VA, 15-minute average) and the 30-minute average load (W) as your supplier sees it. Hover the points to read values.",
    "expl.conso_live_tri":
      "Total power and each phase over 6 h. Very different traces mean an imbalance: move big appliances between phases.",
    "expl.meter_chips":
      "The day-to-day states decoded from the meter's status register. The full table lives in the Details tab.",
    "chip.cutoff_labels":
      "['Breaker closed','Cut-off: over-power','Cut-off: over-voltage','Cut-off: load shedding','Cut-off: PLC / Euridis order','Cut-off: overheating (high current)','Cut-off: overheating (low current)','Cut-off: unknown cause']",
    "chip.cutoff_short": "Breaker",
    "chip.overpower_ok": "Power within contract",
    "chip.overpower_alert": "Power over contract",
    "chip.overpower_short": "Power",
    "chip.overvoltage_ok": "Voltage normal",
    "chip.overvoltage_alert": "Over-voltage on a phase",
    "chip.overvoltage_short": "Voltage",
    "chip.cover_ok": "Terminal cover closed",
    "chip.cover_alert": "Terminal cover open",
    "chip.cover_short": "Terminal cover",
    "chip.clock_ok": "Clock on time",
    "chip.clock_alert": "Clock degraded",
    "chip.clock_short": "Clock",
    "chip.consumer": "Consumer",
    "chip.producer": "Producer",
    "chip.producer_injecting": "Producer · injecting now",
    "chip.mode_short": "Mode",
    "chip.peak_none": "No mobile peak",
    "chip.peak_notice": "Mobile peak notice PM{pm}",
    "chip.peak_active": "Mobile peak PM{pm} active",
    "chip.peak_short": "Mobile peak",
    "chip.unknown": "state unknown",
    "chip.unknown_all": "Meter state unknown — STGE register unavailable",
    "chip.relays_none": "8 virtual relays — none active",
    "chip.relays_closed": "Closed relays: {list}",
    "chip.relays_short": "Relays",
    "head.energy": "My energy",
    "head.meter": "My meter",
    "head.grid_quality": "Grid quality",
    "head.day_by_day": "Day by day",
    "head.month_by_month": "Month by month",
    "head.cost": "My costs",
    "card.load_curve_human": "Average consumption per half-hour",
    "records.peak_today": "Today's peak",
    "records.peak_yesterday": "Yesterday's peak",
    "records.of_sub": "of your {kva} kVA subscription",
    "records.caption":
      "The peak is the highest power drawn over the day (SMAXSN). As long as it stays under 100 %, your subscription can take the load.",
    "expl.sinsts": "The power you are drawing right now (VA) — what your breaker watches.",
    // v1.4 — watts & cos φ (D0)
    "expl.watts_curve":
      "The meter measures VA; your watts are estimated from what the meter itself measured in your home, half-hour by half-hour, over 3 days (median gap {err} %).",
    "expl.watts_model":
      "The meter measures VA; your watts are estimated from your load curve (non-active power ≈ {n} VAR measured over 3 days).",
    "expl.watts_nohistory":
      "≈ W: the meter only measures VA; not enough history yet to refine (the watts shown equal the VA).",
    "expl.watts_off": "W ≈ VA: conversion disabled (`non_active_var: 0`).",
    "expl.watts_option": "The meter measures VA; your watts are estimated with the non-active power fixed at {n} VAR (`non_active_var`).",
    "expl.watts_entity": "Your watts come from the {entity} sensor; the meter itself measures VA.",
    "expl.gauge_pct": "The gauge stays in VA against your contract: that is what the breaker sees.",
    "card.power_factor": "Power factor",
    "cos.estimated": "estimated",
    "cos.measured": "measured",
    "cos.secondary": "last measured half-hour: {cos} ({time} · {p} W / {s} VA) · typical over 3 d: {median}",
    "cos.secondary_none": "no measured half-hour yet",
    "cos.secondary_manual": "model set by hand (`non_active_var`: {n} VAR), history not read",
    "expl.cos_phi":
      "cos φ = active ÷ apparent power. Near 1: heating, hobs, water heater (resistive); low: standby, electronics, motors. Enedis bills active kWh, the breaker sees VA.",
    "head.real_power": "My real power",
    "card.real_vs_apparent": "Real vs apparent power (24 h)",
    "trace.active_est": "Active power (estimated)",
    "trace.active_measured": "Active power (sensor)",
    "expl.real_vs_apparent":
      "Your VA converted to W by the model (non-active power {n} VAR) against the Enedis load curve (CCASN, 30-min mean): both should overlap.",
    "expl.real_vs_apparent_entity":
      "Your {entity} sensor (W) against the Enedis load curve (CCASN, 30-min mean): both should overlap.",
    "expl.real_vs_apparent_nohistory":
      "Your raw VA (≈ W: no model yet) against the Enedis load curve (CCASN, 30-min mean): the gap between the two is the non-active power.",
    "card.power_factor_3d": "Power factor (3 d)",
    "trace.cos_measured": "measured cos φ (30 min)",
    "trace.cos_model": "estimated cos φ (model)",
    "expl.cos_graph":
      "measured = Enedis load curve ÷ mean VA over the same half-hour; estimated = the model applied to instantaneous VA.",
    "expl.cos_graph_nomodel":
      "measured = Enedis load curve ÷ mean VA over the same half-hour (no \"model\" curve until the non-active power is estimated).",
    "card.watts_sensor": "For curves in W",
    "watts_sensor.name": "Estimated active power",
    "watts_sensor.body":
      "mini-graph-card and the built-in cards do not convert: for watt curves everywhere, add this *template* sensor (non-active power ≈ {n} VAR, calibrated on your history) to `configuration.yaml`, then reload the template entities.",
    "watts_sensor.after":
      "The dashboard detects it automatically (`unique_id` `zlinky_one_active_power` or the name \"Estimated active power\") and switches every card to it — or point to it with `active_power_entity`.",
    "card.phase_watts": "Power per phase (≈ W)",
    "expl.phase_watts":
      "Per-phase watts estimated pro rata of each phase's VA (Pᵢ ≈ Sᵢ × P/S) — the model is only calibrated on the total.",
    "warn.active_power_entity_missing":
      "`active_power_entity` {entity} was not found in Home Assistant — watts stay estimated by the model.",
    "expl.injected":
      "The power your installation is feeding back to the grid right now (solar production…).",
    "expl.tempo_hero":
      "The Tempo colour sets the kWh price: blue = cheap, white = medium, red = expensive. Tomorrow's colour is announced around 10:40.",
    "expl.energy_today":
      "What the meter added to the index since midnight (Today) and since the 1st of the month (This month).",
    "expl.power_vs_yesterday":
      "Today (solid line) versus yesterday (dotted), hour by hour — to see whether the day is starting heavier than usual.",
    "expl.load_curve":
      "The \"load curve\" (CCASN): the average the meter computes every 30 minutes — the one Enedis records.",
    "expl.current":
      "The current (amps) flowing through your installation — the \"physical\" side of power.",
    "expl.voltage":
      "The voltage delivered by the grid: around 230 V normally (the standard allows 207 to 253 V).",
    "expl.records_power":
      "Your power peaks and the mean voltage — compare SMAXSN with PCOUP to see whether your subscription is well sized.",
    "expl.daily_bars_tempo":
      "Each bar = one day, split by colour and period: your off-peak and peak consumption for each Tempo colour. Use the 7d / 30d / 90d buttons to zoom.",
    "expl.daily_bars_hchp":
      "Each bar = one day, split by period: off-peak (cheaper) and peak hours. Use the 7d / 30d / 90d buttons to zoom.",
    "expl.daily_bars_base": "Each bar = one day of consumption. Use the 7d / 30d / 90d buttons to zoom.",
    "expl.monthly_bars": "Each bar = one month. Ideal for comparing bill to bill.",
    "expl.cost_nosub":
      "An estimate, not a bill: each period's energy × the kWh price, standing charge not included.",
    "expl.cost_partial": "No price for {list}: that consumption is not counted.",
    "expl.cost":
      "An estimate, not a bill: each period's energy × the kWh price, plus the subscription.",
    "warn.missing_card_mod":
      "- **card-mod** — colour accents and animations ([install via HACS](https://my.home-assistant.io/redirect/hacs_repository/?owner=thomasloven&repository=lovelace-card-mod&category=plugin))",

    "group.identity": "Identity",
    "group.contract": "Contract",
    "group.supplier_index": "Supplier indexes",
    "group.distributor_index": "Distributor indexes",
    "group.producer": "Production",
    "group.stge": "STGE — status register",
    "group.records": "Records & mobile peak",
    "group.messages": "Messages",
    "group.diagnostics": "Diagnostics",

    "row.pmax_day": "Today's max",
    "row.pmax_yesterday": "Yesterday's max",
    "row.mean_voltage": "Mean voltage",
    "row.cutoff_power": "Cut-off power",
    "row.ngtf": "Supplier calendar",
    "row.ltarf": "Current tariff period",
    "row.ntarf": "Current tariff index",
    "row.date": "Meter timestamp",
    "row.east": "Total index",
    "row.eait": "Injected index",
    "row.sinsti": "Injected power",

    "warn.title": "⚠️ ZLinky One",
    "warn.missing_cards_intro":
      "Some optional cards are not installed; built-in (less rich) cards are used instead:",
    "warn.missing_mini_graph":
      "- **mini-graph-card** — advanced sparklines ([install via HACS](https://my.home-assistant.io/redirect/hacs_repository/?owner=kalkih&repository=mini-graph-card&category=plugin))",
    "warn.missing_plotly":
      "- **Plotly Graph Card** — load curves, real power in W and power factor, stacked energy bars, cost card ([install via HACS](https://my.home-assistant.io/redirect/hacs_repository/?owner=dbuezas&repository=lovelace-plotly-graph-card&category=plugin))",
    "warn.missing_mushroom":
      "- **Mushroom** — nicer Tempo / meter-identity cards ([install via HACS](https://my.home-assistant.io/redirect/hacs_repository/?owner=piitaya&repository=lovelace-mushroom&category=plugin))",
    "warn.missing_entities": "Missing entities",
    "warn.missing_entities_intro":
      "These TIC measures were not found on your ZLinky (filtered by tariff, `tic_command_whitelist`, or not reported yet):",
    "warn.no_device_title": "## No ZLinky detected",
    "warn.no_device_body":
      "ZLinky One searched the device registry for a device whose manufacturer is **LiXee** " +
      "(or whose model contains \"ZLinky\") with at least one enabled entity — none was found.\n\n" +
      "1. Check that your ZLinky is paired in **zigbee2mqtt**;\n" +
      "2. or point the strategy at a device manually:\n\n" +
      "```yaml\nstrategy:\n  type: custom:zlinky\n  device_id: <device id>\n```",
    "warn.historique_title": "## TIC \"historique\" mode detected",
    "warn.historique_body":
      "Your ZLinky runs in TIC **historique** mode; this dashboard requires **standard** mode.\n\n" +
      "Set the `linky_mode` option to `standard` in the device settings on the zigbee2mqtt side " +
      "(⚠️ entities will be renamed — adapt your automations), then reload this dashboard.",
    "warn.multi_device":
      "Several active LiXee devices were found; the one with the most enabled entities was used. " +
      "To pick another, add `device_id:` to the strategy configuration. Candidates: {list}",
    "warn.unknown_option": "Unknown configuration option: {list}",
    "warn.bad_option": "Options ignored (invalid value): {list}",
    "warn.bad_prices": "Malformed `prices` option (non-numeric values or no price at all): {list} — cost cards disabled.",
    "warn.cost_needs_plotly": "The \"Estimated monthly cost\" card requires Plotly Graph Card.",
    "warn.cost_needs_stats":
      "The \"Estimated monthly cost\" card requires long-term statistics (`state_class: total_increasing`) " +
      "on every priced EASF index — check that the `recorder` does not exclude those entities.",
    "warn.prices_tariff_mismatch":
      "The configured prices do not match the detected tariff (`{tariff}`) — cost card not emitted. " +
      "For TEMPO set `prices.tempo.*`; for HC/HP set `prices.hc`/`prices.hp`; for BASE set `prices.base`.",
    "warn.pinned_no_entities_title": "## Device has no enabled entities",
    "warn.pinned_no_entities_body":
      "The pinned device `{id}` has **no enabled entity** — most likely the stale, disabled **ZHA** pairing of the " +
      "same meter (or its config entry is disabled).\n\n" +
      "Remove `device_id:` to let auto-discovery choose, or pin an active candidate: {list}",
    "warn.bad_device_id_title": "## `device_id` not found",
    "warn.bad_device_id_body":
      "No device `{id}` exists in the registry — check the value (typo?).\n\n" +
      "Active LiXee candidates detected: {list}",
    "warn.none": "none",

    "diag.title": "💡 Diagnostics",
    "diag.precision":
      "- EASF indexes look rounded: set the z2m option `kWh_precision` to **3** for accurate daily deltas.",
    "diag.poll":
      "- \"Polled\" values (STGE, RELAIS, LTARF…) refresh every `measurement_poll_interval` seconds (default 600 s).",
    "diag.missing": "- Expected but absent properties: {list} (tariff filtering or `tic_command_whitelist`).",

    "stge.contact_sec": "Dry contact",
    "stge.open": "open",
    "stge.closed": "closed",
    "stge.cutoff": "Breaker (organe de coupure)",
    "stge.cutoff_labels":
      "['closed','open (over-power)','open (over-voltage)','open (load shedding)','open (CPL/Euridis order)','open (overheat, high current)','open (overheat, low current)','?']",
    "stge.cache_bornes": "Distributor terminal cover",
    "stge.overvoltage_row": "Over-voltage (any phase)",
    "stge.overpower_row": "Reference power exceeded",
    "stge.bool_labels": "['no','yes']",
    "stge.overvoltage": "⚠️ Over-voltage on one phase",
    "stge.overpower": "⚠️ Reference power exceeded",
    "stge.clock_degraded": "🕒 Meter clock in degraded mode",
    "stge.terminal_open": "🔧 Distributor terminal cover open",
    "stge.producer": "Operating mode",
    "stge.producer_labels": "['consumer','producer']",
    "stge.energy_dir": "Active energy direction",
    "stge.energy_dir_labels": "['positive','negative']",
    "stge.supplier_tariff": "Supplier tariff index",
    "stge.distributor_tariff": "Distributor tariff index",
    "stge.clock": "Clock",
    "stge.clock_labels": "['correct','degraded']",
    "stge.tic_mode": "TIC output",
    "stge.tic_labels": "['historique','standard']",
    "stge.euridis": "Euridis output",
    "stge.euridis_labels": "['disabled','enabled without security','?','enabled with security']",
    "stge.cpl": "PLC (CPL) status",
    "stge.cpl_labels": "['New/Unlock','New/Lock','Registered','?']",
    "stge.cpl_sync": "PLC sync",
    "stge.cpl_sync_labels": "['not synchronized','synchronized']",
    "stge.tempo_today": "Tempo color today",
    "stge.tempo_tomorrow": "Tempo color tomorrow",
    "stge.peak_notice": "Mobile peak notice",
    "stge.peak": "Mobile peak",
    "stge.peak_labels": "['none','PM1','PM2','PM3']",
    "stge.raw": "Raw STGE",

    "relay.assign":
      "['Water heater','Main heating','Secondary heating','AC / heat pump','EV charging','Storage / injection','Unassigned','Unassigned']",
    "relay.title": "Relay",
    "relay.closed": "Closed",
    "relay.open": "Open",
    // v1.4 (D1/D2): tariffs & costs
    "card.subscription": "My subscription",
    "card.kwh_prices": "kWh prices",
    "card.energy_table": "kWh and € per period",
    "expl.energy_native_prices": "The € in this table come from the prices entered in Home Assistant's Energy dashboard, not from the ones ZLinky One uses for the cards below.",
    "card.daily_cost": "Daily cost (7 d)",
    "sub.option_base": "Base option",
    "sub.option_hchp": "Off-peak option",
    "sub.option_hchp+": "Super off-peak option",
    "sub.option_tempo": "Tempo option",
    "sub.option_unknown": "Contract",
    "sub.title_energy": "My prices (Energy dashboard)",
    "sub.title_user": "My prices (configured)",
    "sub.monthly": "{m} €/month incl. VAT · {y} €/year",
    "sub.monthly_plain": "{m} €/month · {y} €/year",
    "sub.now": "right now:",
    "sub.per_kwh": "€/kWh",
    "sub.src_grid": "{src} grid of {date} · indicative",
    "sub.src_bundled": "bundled grid of {date} · indicative (repository unreachable)",
    "sub.src_energy": "prices from your Energy dashboard",
    "sub.src_user": "configured prices (`prices`)",
    "sub.assumed": "supplier presumed — the meter does not report it (`supplier: other` if not EDF)",
    "expl.subscription_grid":
      "An estimate from EDF's public price grid: your actual bill may differ (offer, taxes, instalments).",
    "expl.subscription_energy":
      "These prices come from your Energy dashboard (Settings → Dashboards → Energy) — edit them there.",
    "expl.subscription_user": "These prices come from the strategy's `prices` option.",
    "expl.daily_cost":
      "Each bar = one day, split by period × kWh price (subscription excluded). The last bar is today's estimate.",
    "expl.cost_source": "Prices: {src}.",
    "src.grid": "EDF Tarif Bleu grid of {date}",
    "src.bundled": "bundled grid of {date}",
    "src.energy": "Energy dashboard",
    "src.user": "`prices` option",
    "invite.trv":
      "Are you on **EDF's regulated Tarif Bleu**? Add `supplier: edf_trv` to the strategy to show your subscription and kWh prices (public grid, updated automatically).\nOther supplier: fill in the `prices` option (see README) or configure your indexes in Home Assistant's **Energy** dashboard.",
    "invite.generic":
      "To show your costs: fill in the `prices` option (see README) or configure your indexes in Home Assistant's **Energy** dashboard.",
    "invite.no_pref":
      "EDF Tarif Bleu grid found, but your **subscribed power (PREF)** is missing or outside the grid: no price row can be picked. Check the PREF entity (standard TIC mode) or fill in the `prices` option (see README).",
    "invite.title": "💡 Your prices",
    "price.src_grid": "Source: EDF Tarif Bleu grid of {date} ([{link}]({url})) · indicative",
    "price.src_bundled": "Source: bundled grid of {date} ([{link}]({url})) · indicative",
    "price.src_energy": "Source: your Energy dashboard",
    "price.src_user": "Source: `prices` option",
    "price.supplier_unknown":
      "Supplier: cannot be identified from the meter (NGTF = {ngtf}) — EDF Tarif Bleu presumed; otherwise `supplier: other`.",
  },
};

export function makeT(lang) {
  const dict = I18N[lang] || I18N.fr;
  return (key, subs) => {
    let s = dict[key] ?? I18N.fr[key] ?? key;
    if (subs) for (const [k, v] of Object.entries(subs)) s = s.split(`{${k}}`).join(String(v));
    return s;
  };
}

/* ════════════════════════════════════════════════════════════════════════
 * SECTION 2 — property table
 *
 * Canonical name = z2m property (research-zlinky-tic.md §3–5, from lixee.ts).
 * `aliases` = additional keys observed in the wild:
 *   - Ground truth (live HA 2026.2.3 + current z2m): entity_ids AND unique_id
 *     keys use the lower-cased TIC LABEL for many exposes (sensor.x_sinsts,
 *     unique_id "<ieee>_EAST_zigbee2mqtt") while others keep the z2m property
 *     (sensor.x_current_tarif, unique_id "<ieee>_current_tarif_zigbee2mqtt").
 *   Both spellings are therefore accepted, normalized (lowercase, non-alnum
 *   collapsed to "_") and matched (a) exactly against the unique_id key —
 *   PRIMARY, rename-proof — then (b) as entity_id suffixes (longest-first,
 *   claim set, per DESIGN.md §3.2 to avoid apparent_power⊂total_apparent_power
 *   style mis-binds).
 * ════════════════════════════════════════════════════════════════════════ */

function P(prop, aliases, opts = {}) {
  return { prop, aliases: [prop, ...aliases], phase: opts.phase || "both", producer: !!opts.producer };
}

export const PROPERTIES = [
  // ---- shared (mono + tri), standard mode ----
  P("current_summ_delivered", ["east"]),                      // EAST — total index kWh
  P("current_summ_received", ["eait"], { producer: true }),   // EAIT
  P("current_tier1_summ_delivered", ["easf01"]),
  P("current_tier2_summ_delivered", ["easf02"]),
  P("current_tier3_summ_delivered", ["easf03"]),
  P("current_tier4_summ_delivered", ["easf04"]),
  P("current_tier5_summ_delivered", ["easf05"]),
  P("current_tier6_summ_delivered", ["easf06"]),
  P("current_tier7_summ_delivered", ["easf07"]),
  P("current_tier8_summ_delivered", ["easf08"]),
  P("current_tier9_summ_delivered", ["easf09"]),
  P("current_tier10_summ_delivered", ["easf10"]),
  P("active_energy_out_d01", ["easd01"]),
  P("active_energy_out_d02", ["easd02"]),
  P("active_energy_out_d03", ["easd03"]),
  P("active_energy_out_d04", ["easd04"]),
  P("meter_serial_number", ["adsc"]),
  P("site_id", ["prm"]),
  P("available_power", ["pref"]),                             // kVA
  P("power_threshold", ["pcoup"]),                            // kVA
  P("software_revision", ["vtic"]),
  P("active_power", ["ccasn"]),                               // CCASN — load curve point n (W)
  P("active_power_ph_b", ["ccasn_1"]),                        // CCASN-1 — point n-1, NOT phase-2 power (research §9.3)
  P("rms_voltage", ["urms1"]),
  P("average_rms_voltage_meas_period", ["umoy1"]),
  P("rms_current", ["irms1"]),
  P("total_reactive_power", ["erq1"], { producer: true }),
  P("reactive_power", ["erq2"], { producer: true }),
  P("reactive_power_ph_b", ["erq3"], { producer: true }),
  P("reactive_power_ph_c", ["erq4"], { producer: true }),
  P("injected_v_a", ["sinsti"], { producer: true }),
  P("injected_v_a_max_n", ["smaxin"], { producer: true }),
  P("injected_v_a_max_n1", ["smaxin_1"], { producer: true }),
  P("injected_active_load_n", ["ccain"], { producer: true }),
  P("injected_active_load_n1", ["ccain_1"], { producer: true }),
  P("current_date", ["date"]),
  P("current_index_tarif", ["ntarf"]),
  P("current_price", ["ltarf"]),
  P("current_tarif", ["ngtf"]),
  P("status_register", ["stge"]),
  P("relais", []),
  P("message1", ["msg1"]),
  P("message2", ["msg2"]),
  P("days_number_current_calendar", ["njourf"]),
  P("days_number_next_calendar", ["njourf_1"]),
  P("days_profile_current_calendar", ["pjourf_1"]),           // labels look swapped vs properties: verbatim converter behavior
  P("days_profile_next_calendar", ["ppointe1"]),
  P("start_mobile_point1", ["dpm1"]),
  P("start_mobile_point2", ["dpm2"]),
  P("start_mobile_point3", ["dpm3"]),
  P("stop_mobile_point1", ["fpm1"]),
  P("stop_mobile_point2", ["fpm2"]),
  P("stop_mobile_point3", ["fpm3"]),
  // ---- mono (labels SINSTS / SMAXSN / SMAXSN-1); the smaxsn1* aliases are the
  //      tri LABEL spellings of the same z2m property (SMAXSN1 -> active_power_max)
  P("apparent_power", ["sinsts"], { phase: "mono" }),         // SINSTS mono; SINSTS1 in tri property-naming
  P("active_power_max", ["smaxsn", "smaxsn1"], { phase: "mono" }),
  P("drawn_v_a_max_n1", ["smaxsn_1", "smaxsn1_1"], { phase: "mono" }),
  // ---- tri only ----
  P("total_apparent_power", [], { phase: "tri" }),            // SINSTS (total) in tri property-naming
  P("apparent_power_ph_a", ["sinsts1"], { phase: "tri" }),    // SINSTS1 label-naming only (no z2m property of this name)
  P("apparent_power_ph_b", ["sinsts2"], { phase: "tri" }),
  P("apparent_power_ph_c", ["sinsts3"], { phase: "tri" }),
  P("active_power_max_ph_b", ["smaxsn2"], { phase: "tri" }),
  P("active_power_max_ph_c", ["smaxsn3"], { phase: "tri" }),
  P("drawn_v_a_max_n1_p2", ["smaxsn2_1"], { phase: "tri" }),
  P("drawn_v_a_max_n1_p3", ["smaxsn3_1"], { phase: "tri" }),
  P("rms_voltage_ph_b", ["urms2"], { phase: "tri" }),
  P("rms_voltage_ph_c", ["urms3"], { phase: "tri" }),
  P("rms_current_ph_b", ["irms2"], { phase: "tri" }),
  P("rms_current_ph_c", ["irms3"], { phase: "tri" }),
  P("average_rms_voltage_measure_period_ph_b", ["umoy2"], { phase: "tri" }), // "measure" (not "meas") — verbatim lixee.ts
  P("average_rms_voltage_meas_period_ph_c", ["umoy3"], { phase: "tri" }),
];

/** Normalize a unique_id key / alias: lowercase, every non-alnum run -> "_". */
export function normalizeKey(s) {
  return String(s).toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "");
}

// alias (normalized) -> canonical property; built once.
const ALIAS_TO_PROP = (() => {
  const m = new Map();
  for (const p of PROPERTIES) for (const a of p.aliases) m.set(normalizeKey(a), p.prop);
  return m;
})();

// All (alias, prop) pairs sorted longest-alias-first, for suffix matching.
const SUFFIX_ALIASES = (() => {
  const list = [];
  for (const p of PROPERTIES) for (const a of p.aliases) list.push({ alias: normalizeKey(a), prop: p.prop });
  list.sort((a, b) => b.alias.length - a.alias.length);
  return list;
})();

/* ════════════════════════════════════════════════════════════════════════
 * SECTION 3 — discovery (device registry + unique_id mapping + detections)
 * ════════════════════════════════════════════════════════════════════════ */

/** Extract the property key from a z2m MQTT-discovery unique_id.
 *  Verified live format (gap G2 resolved): "<ieee>_<KEY>_zigbee2mqtt",
 *  e.g. "0x00158d0000c0ffee_EASF01_zigbee2mqtt". Returns null for other
 *  formats (ZHA unique_ids look like "00:15:8d:..-1-1794-.." and won't match).
 */
export function parseUniqueId(uniqueId) {
  const m = /^(0x[0-9a-f]{16})_(.+?)_zigbee2mqtt$/i.exec(String(uniqueId || ""));
  if (!m) return null;
  return { ieee: m[1].toLowerCase(), key: normalizeKey(m[2]) };
}

/** Find the ZLinky device. The real-world hazard is the "disabled ZHA twin"
 *  (gap G8): a stale ZHA registration of the same meter can coexist with the
 *  active z2m one, with (today) every entity disabled_by=config_entry. Ranking
 *  by enabled-entity count DESCENDING (id as tie-break) both skips an
 *  all-disabled twin and keeps preferring the fully-populated z2m device even
 *  if the user re-enables a single stray ZHA diagnostic entity — filtering
 *  on enabledCount>0 then sorting by id alone would flip to the twin.
 *  Always returns the ranked `candidates` list, even when device_id is pinned
 *  (so failure messages can list the active alternatives).
 */
export function findZlinkyDevice(devices, entities, options = {}) {
  const enabledCount = (d) =>
    entities.filter((e) => e.device_id === d.id && !e.disabled_by).length;

  const looksZlinky = (d) =>
    d.manufacturer === "LiXee" ||
    (d.model_id === "ZLinky_TIC") ||
    ((d.model ?? "").includes("ZLinky"));
  const active = devices.filter(looksZlinky).filter((d) => enabledCount(d) > 0);
  active.sort(
    (a, b) => enabledCount(b) - enabledCount(a) || String(a.id).localeCompare(String(b.id))
  );
  const candidates = active.map((d) => d.id);

  if (options.device_id) {
    return { device: devices.find((d) => d.id === options.device_id) ?? null, candidates, pinned: true };
  }
  return { device: active[0] ?? null, candidates, pinned: false };
}

/** Entity-id shape guard — every id we interpolate into Jinja single quotes
 *  must match this (an apostrophe or Jinja braces in a user-supplied override
 *  would otherwise break/inject into the generated templates).
 */
export const ENTITY_ID_RE = /^[a-z0-9_]+\.[a-z0-9_]+$/;

/** Map z2m properties -> entity_ids for one device.
 *  Pass A (PRIMARY, ground truth G2): exact match on the unique_id key —
 *  survives user entity_id renames.
 *  Pass B (fallback, DESIGN.md §3.2): entity_id suffix match, longest alias
 *  first with a claim set (avoids reactive_power claiming total_reactive_power
 *  etc.).
 *  Pass C (tertiary, ground truth G2): original_name carries the TIC label on
 *  many exposes (NGTF, ADSC, PRM…) — covers renamed entities on HA versions
 *  whose entity_registry/list response omits unique_id.
 *  User overrides (options.entities) always win (entity-id-shaped values only;
 *  malformed ones are ignored and reported by validateOptions).
 */
export function mapEntities(deviceEntities, options = {}) {
  const map = {};
  const claimed = new Set();

  // Pass A — unique_id key
  for (const e of deviceEntities) {
    const parsed = parseUniqueId(e.unique_id);
    if (!parsed) continue;
    const prop = ALIAS_TO_PROP.get(parsed.key);
    if (prop && !map[prop]) {
      map[prop] = e.entity_id;
      claimed.add(e.entity_id);
    }
  }

  // Pass B — entity_id suffix, longest-first
  for (const { alias, prop } of SUFFIX_ALIASES) {
    if (map[prop]) continue;
    const hit = deviceEntities.find(
      (e) => !claimed.has(e.entity_id) && e.entity_id.endsWith("_" + alias)
    );
    if (hit) {
      map[prop] = hit.entity_id;
      claimed.add(hit.entity_id);
    }
  }

  // Pass C — original_name TIC label (renamed entity_id AND no unique_id)
  for (const e of deviceEntities) {
    if (claimed.has(e.entity_id) || !e.original_name) continue;
    const prop = ALIAS_TO_PROP.get(normalizeKey(e.original_name));
    if (prop && !map[prop]) {
      map[prop] = e.entity_id;
      claimed.add(e.entity_id);
    }
  }

  // User overrides
  if (options.entities && typeof options.entities === "object") {
    for (const [prop, eid] of Object.entries(options.entities)) {
      if (typeof eid === "string" && ENTITY_ID_RE.test(eid)) map[prop] = eid;
    }
  }
  return map;
}

const KNOWN_TARIFFS = new Set(["base", "hchp", "hchp+", "tempo"]);

/** Tariff detection: NGTF, then LTARF, then non-zero-EASF heuristic (DESIGN §3.3).
 *  A forced options.tariff is honored only when it is a known value — an
 *  unknown string (tariff: banana) would otherwise silently fall through every
 *  switch(d.tariff) default and render a BASE-style dashboard; validateOptions
 *  emits the warning, detection proceeds as "auto".
 */
export function detectTariff(hass, map, options = {}) {
  if (options.tariff && options.tariff !== "auto" && KNOWN_TARIFFS.has(options.tariff)) {
    return options.tariff;
  }
  const st = (eid) => (eid && hass.states[eid] ? String(hass.states[eid].state) : "");
  const ngtf = st(map.current_tarif).toUpperCase();
  if (ngtf.includes("TEMPO")) return "tempo";
  // EJP ("heures normales" / "pointe mobile") has no off-peak hours: calling
  // its two indexes HC and HP would mislabel and misprice them.
  if (ngtf.includes("EJP")) return "unknown";
  if (ngtf.includes("SUPER CREUSES")) return "hchp+";
  if (ngtf.includes("PLEINE") && ngtf.includes("CREUSE")) return "hchp";
  if (ngtf.includes("BASE")) return "base";
  const ltarf = st(map.current_price).toUpperCase();
  if (/BLEU|BLANC|ROUGE/.test(ltarf)) return "tempo";
  // singular AND plural spellings ("HEURE CREUSE" / "HEURES CREUSES") are seen in the wild
  if (/HEURES? (CREUSES?|PLEINES?)|^HC\b|^HP\b/.test(ltarf)) return "hchp";
  if (ltarf.trim() === "BASE") return "base";
  if (/NORMALE|POINTE/.test(ltarf)) return "unknown"; // EJP periods
  const nz = (n) => parseFloat(st(map[`current_tier${n}_summ_delivered`])) > 0;
  // TEMPO is the only common contract using EASF05/06; EASF01-04 alone can be
  // ZEN Flex or SEM WE (research-zlinky-tic §tariff-exclusions) -> "unknown".
  if (nz(5) || nz(6)) return "tempo";
  if (nz(3) || nz(4)) return "unknown";
  if (nz(2)) return "hchp";
  if (nz(1)) return "base";
  return "unknown";
}

/** Which EASF index counts the off-peak hours of an HC/HP contract. Enedis
 *  leaves the order to the supplier's calendar: EASF01 is off-peak on the
 *  regulated tariff, nothing guarantees it elsewhere. The meter says it
 *  itself — NTARF is the index being filled right now, LTARF its name — so
 *  when both can be read and contradict the usual order, the two are swapped.
 *  `checked` is false when the meter could not be asked. */
export function hchpOrder(states, map) {
  const read = (eid) => (eid && states && states[eid] ? String(states[eid].state) : "");
  const label = read(map && map.current_price).toUpperCase();
  const n = Number(read(map && map.current_index_tarif));
  const hc = /CREUSE|^HC\b/.test(label);
  const hp = /PLEINE|^HP\b/.test(label);
  const checked = (n === 1 || n === 2) && hc !== hp;
  const swapped = checked && (hc ? n === 2 : n === 1);
  return { hc: swapped ? 2 : 1, hp: swapped ? 1 : 2, swapped, checked };
}

/** Resolve instantaneous-VA entities, handling both naming schemes in tri:
 *  - property naming: total = total_apparent_power, phase1 = apparent_power (SINSTS1)
 *  - label naming:    total = "sinsts" (lands in apparent_power), phase1 = "sinsts1"
 */
export function resolvePowerEntities(map, isTri) {
  if (!isTri) return { total: map.apparent_power ?? null, phases: [] };
  const p1Label = map.apparent_power_ph_a ?? null; // SINSTS1 (label scheme only)
  if (map.total_apparent_power) {
    return {
      total: map.total_apparent_power,
      phases: [p1Label ?? map.apparent_power ?? null, map.apparent_power_ph_b ?? null, map.apparent_power_ph_c ?? null],
    };
  }
  if (p1Label) {
    // label scheme: SINSTS is the tri TOTAL when SINSTS1 exists separately
    return {
      total: map.apparent_power ?? null,
      phases: [p1Label, map.apparent_power_ph_b ?? null, map.apparent_power_ph_c ?? null],
    };
  }
  // best effort (property scheme without total exposed)
  return {
    total: map.apparent_power ?? null,
    phases: [map.apparent_power ?? null, map.apparent_power_ph_b ?? null, map.apparent_power_ph_c ?? null],
  };
}

/* ── v1.1: RTE Tempo companion-integration discovery (hekmon/rtetempo) ─────
 * The integration's entity prefix derives from the config-entry title (default
 * "rte_tempo"); it is user-configurable via options.rte_tempo_prefix.
 * Presence = at least couleur_actuelle AND prochaine_couleur exist in
 * hass.states. When present it becomes the Tempo source of truth (colors
 * today/tomorrow, live HC/HP + next switch, cycle counters); the STGE decode
 * stays available as fallback and cross-check.
 */
export const RTE_PREFIX_RE = /^[a-z0-9_]+$/;

export function discoverRteTempo(hass, options = {}) {
  const prefix =
    typeof options.rte_tempo_prefix === "string" && RTE_PREFIX_RE.test(options.rte_tempo_prefix)
      ? options.rte_tempo_prefix
      : "rte_tempo";
  const pick = (eid) => (hass.states && hass.states[eid] ? eid : null);
  const entities = {
    couleur: pick(`sensor.${prefix}_couleur_actuelle`),
    couleurVisuel: pick(`sensor.${prefix}_couleur_actuelle_visuel`),
    prochaine: pick(`sensor.${prefix}_prochaine_couleur`),
    prochaineVisuel: pick(`sensor.${prefix}_prochaine_couleur_visuel`),
    prochaineChangement: pick(`sensor.${prefix}_prochaine_couleur_changement`),
    hc: pick(`binary_sensor.${prefix}_heures_creuses`),
    hcChangement: pick(`sensor.${prefix}_heures_creuses_changement`),
    joursPlaces: {
      bleu: pick(`sensor.${prefix}_cycle_jours_deja_places_bleu`),
      blanc: pick(`sensor.${prefix}_cycle_jours_deja_places_blanc`),
      rouge: pick(`sensor.${prefix}_cycle_jours_deja_places_rouge`),
    },
    // NOTE: the cycle_jours_restants_* sensors are deliberately NOT resolved:
    // no card consumes them (the cycle cards show jours_deja_places / quota),
    // and the live integration reports negative values (e.g. -1) that must
    // never render. Keeping them out also keeps the serialized discovery blob
    // (embedded in every nested view-strategy config) smaller.
    reinit: pick(`sensor.${prefix}_cycle_prochaine_reinitialisation`),
    calendar: pick(`calendar.${prefix}_calendrier`),
  };
  return { present: !!(entities.couleur && entities.prochaine), prefix, entities };
}

const HISTORIQUE_SUFFIX_RE =
  /_(warn_d_p_s|adps|tomorrow_color|demain|schedule_h_p_h_c|hhphc|active_register_tier_delivered|ptec)$/;

/** Full discovery. Returns a plain, JSON-serializable DiscoveryResult. */
export async function discover(hass, options = {}) {
  let devices = [];
  let entities = [];
  try {
    [devices, entities] = await Promise.all([
      hass.callWS({ type: "config/device_registry/list" }),
      hass.callWS({ type: "config/entity_registry/list" }),
    ]);
  } catch (err) {
    // Registry unavailable (very old HA / test env): fall back to cached maps.
    devices = Object.values(hass.devices ?? {});
    entities = Object.values(hass.entities ?? {});
  }

  const { device, candidates, pinned } = findZlinkyDevice(devices, entities, options);
  if (!device) {
    // reason distinguishes "nothing paired" from "device_id typo" (pinned id
    // that matches no registry device) for a non-misleading setup message.
    return {
      found: false,
      reason: pinned ? "bad_device_id" : "no_device",
      pinnedId: pinned ? String(options.device_id) : undefined,
      candidates, map: {}, missing: [],
    };
  }

  let deviceEntities = entities.filter((e) => e.device_id === device.id && !e.disabled_by);
  if (!deviceEntities.length) {
    // A pinned (or degenerate) device whose entities are ALL disabled — the
    // real ZHA-twin case (G8). Without this gate we would emit a full 4-view
    // dashboard whose only content is "missing entities" cards.
    return {
      found: false,
      reason: "no_enabled_entities",
      pinnedId: String(device.id),
      candidates, map: {}, missing: [],
    };
  }

  // HA's entity_registry/list response is only verified to carry unique_id on
  // recent HA (checked live on 2026.2.3); older cores may return the partial
  // dict without it. If NO entity of this device has a parseable z2m
  // unique_id, fetch the extended entries (which always carry unique_id) and
  // merge — keeps Pass A (rename-proof matching) alive at the 2024.11 floor.
  if (!deviceEntities.some((e) => parseUniqueId(e.unique_id))) {
    try {
      const extended = await hass.callWS({
        type: "config/entity_registry/get_entries",
        entity_ids: deviceEntities.map((e) => e.entity_id),
      });
      const byId = Array.isArray(extended)
        ? Object.fromEntries(extended.filter(Boolean).map((x) => [x.entity_id, x]))
        : (extended || {});
      deviceEntities = deviceEntities.map((e) =>
        byId[e.entity_id] && byId[e.entity_id].unique_id
          ? { ...e, unique_id: byId[e.entity_id].unique_id }
          : e
      );
    } catch (err) {
      // Command unavailable: Pass B (suffix) + Pass C (original_name) still apply.
    }
  }

  const map = mapEntities(deviceEntities, options);
  const has = (p) => !!map[p];

  // TIC mode sanity: standard-only markers vs historique-only ones.
  // VTIC (software_revision) is also standard-only — used as an extra marker
  // per ground truth ("standard-mode check via VTIC").
  const isStandard =
    has("site_id") || has("current_price") || has("status_register") || has("software_revision");
  const isHistorique =
    !isStandard && deviceEntities.some((e) => HISTORIQUE_SUFFIX_RE.test(e.entity_id));

  let isTri =
    has("rms_voltage_ph_b") || has("total_apparent_power") ||
    has("apparent_power_ph_b") || has("apparent_power_ph_a") || has("rms_current_ph_b");
  if (options.phases === "mono") isTri = false;
  if (options.phases === "tri") isTri = true;

  const isProducer = has("current_summ_received") || has("injected_v_a");
  const tariff = detectTariff(hass, map, options);
  const power = resolvePowerEntities(map, isTri);

  const prefState = map.available_power ? hass.states[map.available_power] : null;
  const prefKVA = prefState ? parseFloat(prefState.state) : NaN;
  const prefVA = Number.isFinite(prefKVA) && prefKVA > 0 ? prefKVA * 1000 : null;

  // Properties we expected for this install shape but did not find (per-view
  // "missing entities" cards).
  const expected = ["apparent_power", "current_summ_delivered", "rms_voltage", "rms_current",
    "current_price", "current_tarif", "status_register", "available_power"];
  if (isTri) expected.push("rms_voltage_ph_b", "rms_voltage_ph_c");
  const missing = expected.filter((p) => !map[p] && !(isTri && p === "apparent_power" && power.total));

  return {
    found: true,
    device_id: device.id,
    device_name: device.name_by_user || device.name || "",
    candidates,
    pinned,
    map,
    rte: discoverRteTempo(hass, options),
    isStandard,
    isHistorique,
    isTri,
    isProducer,
    tariff,
    hchp: tariff === "hchp" ? hchpOrder(hass.states, map) : null,
    prefVA,
    powerEntity: power.total,
    phasePowerEntities: power.phases,
    activePowerEntity: findActivePowerEntity(hass, entities, options, { deviceId: device.id, map }),
    missing,
  };
}

/** v1.4 (D0c): optional user-side "Puissance active estimée" template sensor
 *  (W). `options.active_power_entity` wins (must exist in hass.states);
 *  otherwise auto-detect on the WHOLE entity registry (the template sensor is
 *  not attached to the ZLinky device): unique_id exactly
 *  `zlinky_one_active_power` (what the emitted YAML sets), or original_name /
 *  friendly_name exactly "Puissance active estimée" / "Estimated active
 *  power". Returns an entity_id or null. When set, every card except the
 *  gauge switches to it (D0c).
 *  The ZLinky device's OWN entities are never candidates: with the very
 *  common z2m device name "ZLinky One", z2m names CCASN
 *  `sensor.zlinky_one_active_power` (30-min average, stale) — a substring
 *  match would silently pick it as the "real-time W" sensor. So entities of
 *  the discovered device (device_id / z2m unique_id / mapped entity_ids) are
 *  skipped and entity_id substrings are not matched at all. */
export function findActivePowerEntity(hass, entities, options = {}, own = {}) {
  const opt = options.active_power_entity;
  if (typeof opt === "string" && ENTITY_ID_RE.test(opt)) return hass.states[opt] ? opt : null;
  const NAMES = new Set(["puissance active estimée", "puissance active estimee", "estimated active power"]);
  const nameOf = (e) => String(e.original_name || e.name || "").trim().toLowerCase();
  const ownIds = new Set(Object.values(own.map || {}));
  const isOwn = (e) =>
    (own.deviceId && e.device_id === own.deviceId) || ownIds.has(e.entity_id) || !!parseUniqueId(e.unique_id);
  for (const e of entities || []) {
    if (e.disabled_by || !e.entity_id || !e.entity_id.startsWith("sensor.") || isOwn(e)) continue;
    if (String(e.unique_id || "") === "zlinky_one_active_power" || NAMES.has(nameOf(e))) {
      if (hass.states[e.entity_id]) return e.entity_id;
    }
  }
  for (const eid of Object.keys(hass.states || {})) {
    if (!eid.startsWith("sensor.") || ownIds.has(eid)) continue;
    const fn = String(hass.states[eid]?.attributes?.friendly_name || "").trim().toLowerCase();
    if (NAMES.has(fn)) return eid;
  }
  return null;
}

/* ════════════════════════════════════════════════════════════════════════
 * SECTION 4 — optional-card dependency detection (bounded wait)
 * ════════════════════════════════════════════════════════════════════════ */

export async function waitForElement(tag, timeout = 2500) {
  if (typeof customElements === "undefined") return false;
  if (customElements.get(tag)) return true;
  return Promise.race([
    customElements.whenDefined(tag).then(() => true),
    new Promise((res) => setTimeout(() => res(false), timeout)),
  ]);
}

/** Resolve dependency booleans. Hard rule (DESIGN §3.5): NEVER emit a
 *  custom:X card when X is absent — use_*: true cannot force an absent element
 *  (a red "custom element doesn't exist" card would read as our bug); what it
 *  DOES do is extend the detection wait to 10 s (vs 2.5 s default) for
 *  slow-loading resources. dep_wait_ms overrides both.
 */
export async function detectDeps(options = {}) {
  const base = Number.isFinite(options.dep_wait_ms) ? options.dep_wait_ms : 2500;
  const wants = (v) => v === undefined || v === "auto" || v === true;
  const waitFor = (v) =>
    v === true && !Number.isFinite(options.dep_wait_ms) ? Math.max(base, 10000) : base;
  const [mg, pl, mu, cm] = await Promise.all([
    wants(options.use_mini_graph)
      ? waitForElement("mini-graph-card", waitFor(options.use_mini_graph)) : false,
    wants(options.use_plotly)
      ? waitForElement("plotly-graph", waitFor(options.use_plotly)) : false,
    wants(options.use_mushroom)
      ? waitForElement("mushroom-template-card", waitFor(options.use_mushroom)) : false,
    // v1.2: card-mod DOES register a real custom element
    // (customElements.define("card-mod", CardMod) in src/card-mod.ts) — probed
    // exactly like the other deps; never rely on window.cardMod (doesn't exist).
    // whenDefined inside waitForElement already covers late loading.
    wants(options.use_card_mod)
      ? waitForElement("card-mod", waitFor(options.use_card_mod)) : false,
  ]);
  return {
    miniGraph: options.use_mini_graph === false ? false : mg,
    plotly: options.use_plotly === false ? false : pl,
    mushroom: options.use_mushroom === false ? false : mu,
    cardMod: options.use_card_mod === false ? false : cm,
  };
}

/* ════════════════════════════════════════════════════════════════════════
 * SECTION 5 — small helpers + option validation
 * ════════════════════════════════════════════════════════════════════════ */

function stateClassOf(hass, eid) {
  return (eid && hass.states[eid] && hass.states[eid].attributes
    ? hass.states[eid].attributes.state_class
    : undefined) || null;
}
/** True when the entity produces SUM-capable long-term statistics. Every
 *  consumer of this guard emits statistic:'sum' (Plotly) or stat_type:'change'
 *  (statistic / statistics-graph cards), which need total/total_increasing —
 *  a mere 'measurement' state_class would pass a truthy check yet return an
 *  empty statistics series (empty card).
 */
function hasLongTermStats(hass, eid) {
  const sc = stateClassOf(hass, eid);
  return sc === "total" || sc === "total_increasing";
}
function stateOf(hass, eid) {
  return eid && hass.states[eid] ? hass.states[eid].state : undefined;
}

/* ── v1.4 tariffs & costs (D1) ──────────────────────────────────────────────
 * Price resolution, in priority order (resolvePrices):
 *   1. `options.prices` (user) — a malformed object disables costs (bad_prices)
 *   2. Home Assistant Energy dashboard prices (energy/get_prefs, both storage
 *      formats: legacy `flow_from[]` (core 2026.2 and earlier, checked live)
 *      and the newer unified grid source, prices directly on the source)
 *   3. public EDF Tarif Bleu grid (tariffs/fr-edf-tarif-bleu.json fetched from
 *      the repository, 24 h localStorage cache, bundled snapshot as fallback) —
 *      only when the supplier is confirmed (`supplier: edf_trv`) or presumed
 *      (TEMPO calendar). The meter never reports the supplier (no field in the
 *      TIC), so BASE / HC-HP users get an invitation instead of a guess.
 *   4. nothing → no price / cost card (never « 0 € »).
 * All I/O is bounded by ONE shared deadline (PRICING_TIMEOUT_MS) and injected
 * for tests; every helper here is JSON-only and never throws.
 */
export const DEFAULT_TARIFF_URL =
  "https://raw.githubusercontent.com/altzone/zlinky-one/main/tariffs/fr-edf-tarif-bleu.json";
export const TARIFF_CACHE_KEY = "zlinky_one_tariffs_v1";
const TARIFF_CACHE_TTL_MS = 24 * 3600e3;
const PRICING_TIMEOUT_MS = 4000;
const SUPPLIERS = new Set(["auto", "edf_trv", "other"]);
const TARIFF_SOURCES = new Set(["auto", "bundled", "off"]);
const TARIFF_URL_RE = /^https?:\/\/[^\s'"<>]+$/;
/** discovery.tariff -> grid option key (hchp+ / unknown have no public grid) */
const GRID_OPTION_FOR = { base: "BASE", hchp: "HCHP", tempo: "TEMPO" };
const TEMPO_KEYS = ["hc_bleu", "hp_bleu", "hc_blanc", "hp_blanc", "hc_rouge", "hp_rouge"];
export const EMPTY_PRICING = Object.freeze({
  prices: null, source: null, grid_meta: null, supplier_assumed: false, energy_match: false, reason: "none",
});

/* @tariffs-start */
// Generated by scripts/sync_bundled_tariffs.py from tariffs/*.json — DO NOT EDIT BY HAND.
export const BUNDLED_TARIFFS = {
  "fr-edf-tarif-bleu": {"schema":1,"supplier":"EDF","offer":"Tarif Bleu","regulated":true,"currency":"EUR","taxes_included":true,"publisher":"CRE","source_url":"https://www.data.gouv.fr/datasets/historique-des-tarifs-reglementes-de-vente-delectricite-pour-les-consommateurs-residentiels","applicable_from":"2026-08-01","options":{"BASE":{"ngtf":["BASE"],"index_map":{"EASF01":"BASE"},"by_kva":{"3":{"subscription_eur_month":12.15,"kwh_eur":{"BASE":0.2001}},"6":{"subscription_eur_month":15.9,"kwh_eur":{"BASE":0.2001}},"9":{"subscription_eur_month":19.99,"kwh_eur":{"BASE":0.1985}},"12":{"subscription_eur_month":23.91,"kwh_eur":{"BASE":0.1985}},"15":{"subscription_eur_month":27.55,"kwh_eur":{"BASE":0.1985}}}},"HCHP":{"ngtf":["H PLEINE/CREUSE"],"index_map":{"EASF01":"HC","EASF02":"HP"},"by_kva":{"3":{"subscription_eur_month":12.15,"kwh_eur":{"HP":0.2142,"HC":0.1589}},"6":{"subscription_eur_month":15.9,"kwh_eur":{"HP":0.2142,"HC":0.1589}},"9":{"subscription_eur_month":19.99,"kwh_eur":{"HP":0.2142,"HC":0.1589}},"12":{"subscription_eur_month":23.9,"kwh_eur":{"HP":0.2142,"HC":0.1589}},"15":{"subscription_eur_month":27.55,"kwh_eur":{"HP":0.2142,"HC":0.1589}},"18":{"subscription_eur_month":31.32,"kwh_eur":{"HP":0.2142,"HC":0.1589}},"24":{"subscription_eur_month":39.43,"kwh_eur":{"HP":0.2142,"HC":0.1589}},"30":{"subscription_eur_month":46.79,"kwh_eur":{"HP":0.2142,"HC":0.1589}},"36":{"subscription_eur_month":54.22,"kwh_eur":{"HP":0.2142,"HC":0.1589}}}},"TEMPO":{"ngtf":["TEMPO"],"index_map":{"EASF01":"HC_BLEU","EASF02":"HP_BLEU","EASF03":"HC_BLANC","EASF04":"HP_BLANC","EASF05":"HC_ROUGE","EASF06":"HP_ROUGE"},"by_kva":{"6":{"subscription_eur_month":15.83,"kwh_eur":{"HC_BLEU":0.1356,"HP_BLEU":0.1654,"HC_BLANC":0.1536,"HP_BLANC":0.1921,"HC_ROUGE":0.1615,"HP_ROUGE":0.7295}},"9":{"subscription_eur_month":19.78,"kwh_eur":{"HC_BLEU":0.1356,"HP_BLEU":0.1654,"HC_BLANC":0.1536,"HP_BLANC":0.1921,"HC_ROUGE":0.1615,"HP_ROUGE":0.7295}},"12":{"subscription_eur_month":23.6,"kwh_eur":{"HC_BLEU":0.1356,"HP_BLEU":0.1654,"HC_BLANC":0.1536,"HP_BLANC":0.1921,"HC_ROUGE":0.1615,"HP_ROUGE":0.7295}},"15":{"subscription_eur_month":27.11,"kwh_eur":{"HC_BLEU":0.1356,"HP_BLEU":0.1654,"HC_BLANC":0.1536,"HP_BLANC":0.1921,"HC_ROUGE":0.1615,"HP_ROUGE":0.7295}},"18":{"subscription_eur_month":30.79,"kwh_eur":{"HC_BLEU":0.1356,"HP_BLEU":0.1654,"HC_BLANC":0.1536,"HP_BLANC":0.1921,"HC_ROUGE":0.1615,"HP_ROUGE":0.7295}},"24":{"subscription_eur_month":38.37,"kwh_eur":{"HC_BLEU":0.1356,"HP_BLEU":0.1654,"HC_BLANC":0.1536,"HP_BLANC":0.1921,"HC_ROUGE":0.1615,"HP_ROUGE":0.7295}},"30":{"subscription_eur_month":46.04,"kwh_eur":{"HC_BLEU":0.1356,"HP_BLEU":0.1654,"HC_BLANC":0.1536,"HP_BLANC":0.1921,"HC_ROUGE":0.1615,"HP_ROUGE":0.7295}},"36":{"subscription_eur_month":54.09,"kwh_eur":{"HC_BLEU":0.1356,"HP_BLEU":0.1654,"HC_BLANC":0.1536,"HP_BLANC":0.1921,"HC_ROUGE":0.1615,"HP_ROUGE":0.7295}}}}},"extracted_at":"2026-12-19T18:09:15Z"},
};
/* @tariffs-end */
const BUNDLED_GRID = BUNDLED_TARIFFS["fr-edf-tarif-bleu"];

/** Who published the grid, when the JSON says so ("CRE"); null for the
 *  historical EDF price sheet. The value ends up in markdown: letters,
 *  digits, spaces, dots and dashes only, 24 characters at most. */
export function gridPublisher(g) {
  const p = g && typeof g.publisher === "string" ? g.publisher.trim() : "";
  return /^[A-Za-z0-9][A-Za-z0-9 .-]{0,23}$/.test(p) ? p : null;
}

/** Schema-1 grid validation. Returns true only when every consumer below can
 *  trust the object; anything else is treated as "no grid" (never throws). */
export function validateGrid(g) {
  try {
    if (!g || typeof g !== "object" || g.schema !== 1) return false;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(g.applicable_from))) return false;
    if (typeof g.source_url !== "string" || !TARIFF_URL_RE.test(g.source_url)) return false;
    if (!g.options || typeof g.options !== "object" || !Object.keys(g.options).length) return false;
    for (const opt of Object.values(g.options)) {
      if (!opt || typeof opt.index_map !== "object" || !opt.by_kva || typeof opt.by_kva !== "object") return false;
      const keys = Object.values(opt.index_map);
      if (!keys.length || !keys.every((k) => typeof k === "string")) return false;
      const rows = Object.values(opt.by_kva);
      if (!rows.length) return false;
      for (const row of rows) {
        const sub = Number(row && row.subscription_eur_month);
        if (!(Number.isFinite(sub) && sub > 0)) return false;
        if (!row.kwh_eur || !keys.every((k) => Number.isFinite(Number(row.kwh_eur[k])) && Number(row.kwh_eur[k]) > 0)) return false;
      }
    }
    return true;
  } catch (err) { return false; }
}

/** The regulated prices of the three options for ONE contract power: what
 *  the option comparator applies to the user's consumption. Only the exact
 *  row of that power counts (no borrowed kWh price, no missing subscription);
 *  null with fewer than two options. Tempo prices are flattened:
 *  { base: {base, subscription_monthly}, hchp: {hc, hp, …}, tempo: {hc_bleu, …} }. */
export function compareRates(grid, prefKVA) {
  if (!validateGrid(grid)) return null;
  const options = {};
  let kva = null;
  for (const [tariff, optKey] of Object.entries(GRID_OPTION_FOR)) {
    const gp = gridPrices(grid, optKey, prefKVA);
    if (!gp || !gp.kva || !(Number(gp.prices.subscription_monthly) > 0)) continue;
    options[tariff] = tariff === "tempo" ? { ...gp.prices.tempo, subscription_monthly: gp.prices.subscription_monthly } : { ...gp.prices };
    kva = Number(gp.kva);
  }
  if (Object.keys(options).length < 2) return null;
  return { applicable_from: grid.applicable_from, source_url: grid.source_url, publisher: gridPublisher(grid), kva, options };
}

/** Grid -> `options.prices`-shaped object for one option + PREF (kVA).
 *  Returns null when nothing can be priced. Row match = String(round(prefKVA)).
 *  No row: kWh prices only if identical on every row (BASE differs by kVA:
 *  never guess), no subscription. */
export function gridPrices(grid, optKey, prefKVA) {
  const opt = grid && grid.options && grid.options[optKey];
  if (!opt) return null;
  const rows = opt.by_kva;
  const kvaKey = Number.isFinite(prefKVA) && prefKVA > 0 ? String(Math.round(prefKVA)) : null;
  const row = kvaKey && rows[kvaKey] ? rows[kvaKey] : null;
  const keys = Object.values(opt.index_map);
  let kwh = row ? row.kwh_eur : null;
  if (!kwh) {
    const all = Object.values(rows);
    const first = all[0].kwh_eur;
    const uniform = keys.every((k) => all.every((r) => Number(r.kwh_eur[k]) === Number(first[k])));
    kwh = uniform ? first : null;
  }
  if (!kwh) return null;
  const prices = {};
  const target = optKey === "TEMPO" ? (prices.tempo = {}) : prices;
  for (const k of keys) {
    const v = Number(kwh[k]);
    if (Number.isFinite(v) && v > 0) target[k.toLowerCase()] = v; // HC_BLEU -> hc_bleu, HP -> hp, BASE -> base
  }
  if (!Object.keys(target).length) return null;
  if (row && Number(row.subscription_eur_month) > 0) prices.subscription_monthly = Number(row.subscription_eur_month);
  return { prices, kva: row ? kvaKey : null };
}

/** energy/get_prefs result -> prices for OUR entities (both storage formats).
 *  EAST (current_summ_delivered) is accepted as the BASE source (tier 1 wins).
 *  Returns { prices: object|null, matched: string[] } ; never throws. */
export function energyPricesFromPrefs(prefs, map, tariff, states = {}) {
  const flows = [];
  for (const src of (prefs && Array.isArray(prefs.energy_sources)) ? prefs.energy_sources : []) {
    if (!src || src.type !== "grid") continue;
    if (Array.isArray(src.flow_from)) flows.push(...src.flow_from); // legacy format (core 2026.2, checked live)
    else flows.push(src); // newer unified grid source (prices directly on the source)
  }
  const propOf = {};
  for (let n = 1; n <= 10; n++) if (map[`current_tier${n}_summ_delivered`]) propOf[map[`current_tier${n}_summ_delivered`]] = n;
  if (map.current_summ_delivered) propOf[map.current_summ_delivered] = 0; // EAST
  const priceOf = (f) => {
    if (Number.isFinite(f.number_energy_price) && f.number_energy_price > 0) return f.number_energy_price;
    if (typeof f.entity_energy_price === "string" && states[f.entity_energy_price]) {
      const st = states[f.entity_energy_price];
      const v = parseFloat(st.state) * priceUnitScale(st.attributes && st.attributes.unit_of_measurement);
      if (Number.isFinite(v) && v > 0) return v;
    }
    return null; // stat_cost-only flows carry no €/kWh
  };
  const matched = [];
  const byTier = {};
  for (const f of flows) {
    if (!f || typeof f.stat_energy_from !== "string" || !(f.stat_energy_from in propOf)) continue;
    matched.push(f.stat_energy_from);
    const p = priceOf(f);
    if (p !== null && byTier[propOf[f.stat_energy_from]] === undefined) byTier[propOf[f.stat_energy_from]] = p;
  }
  let prices = null;
  if (tariff === "tempo") {
    const tempo = {};
    TEMPO_KEYS.forEach((k, i) => { if (byTier[i + 1] !== undefined) tempo[k] = byTier[i + 1]; });
    if (Object.keys(tempo).length) prices = { tempo };
  } else if (tariff === "hchp" || tariff === "hchp+") {
    const order = tariff === "hchp" ? hchpOrder(states, map) : { hc: 1, hp: 2 };
    const o = {};
    if (byTier[order.hc] !== undefined) o.hc = byTier[order.hc];
    if (byTier[order.hp] !== undefined) o.hp = byTier[order.hp];
    if (Object.keys(o).length) prices = o;
  } else if (tariff === "base") {
    const v = byTier[1] !== undefined ? byTier[1] : byTier[0];
    if (v !== undefined) prices = { base: v };
  }
  return { prices, matched };
}

/** True when `prices` carries at least one usable (> 0) kWh price for the
 *  detected tariff (tempo.* / hc+hp / base). Unknown tariff: any price key. */
export function pricesCoverTariff(prices, tariff) {
  if (!prices || typeof prices !== "object") return false;
  const ok = (v) => Number.isFinite(Number(v)) && Number(v) > 0;
  const tp = prices.tempo && typeof prices.tempo === "object" ? prices.tempo : {};
  switch (tariff) {
    case "tempo": return TEMPO_KEYS.some((k) => ok(tp[k]));
    case "hchp": case "hchp+": return ok(prices.hc) || ok(prices.hp);
    case "base": return ok(prices.base);
    default: return ok(prices.base) || ok(prices.hc) || ok(prices.hp) || TEMPO_KEYS.some((k) => ok(tp[k]));
  }
}

/** Tariff periods the price list does not cover (their energy would be
 *  counted at 0 €). Empty for an unknown tariff or no prices at all. */
export function missingPriceKeys(prices, tariff) {
  if (!prices || typeof prices !== "object") return [];
  const ok = (v) => Number.isFinite(Number(v)) && Number(v) > 0;
  const tp = prices.tempo && typeof prices.tempo === "object" ? prices.tempo : {};
  if (tariff === "tempo") return TEMPO_KEYS.filter((k) => !ok(tp[k]));
  if (tariff === "hchp") return ["hc", "hp"].filter((k) => !ok(prices[k]));
  if (tariff === "base") return ok(prices.base) ? [] : ["base"];
  return [];
}

/** THE priority resolver (D1). Pure: every I/O result is passed in `sources`.
 *  ctx  = { tariff, prefKVA, options, pricesValid }
 *  sources = { energy: {prices, matched}|null, grid: {json, origin:'fetch'|'cache'|'bundled', fetched_at, stale}|null }
 *  -> { prices, source:'user'|'energy'|'grid'|'bundled'|null, grid_meta, supplier_assumed, energy_match, reason } */
export function resolvePrices(ctx, sources = {}) {
  const { tariff, prefKVA, options = {}, pricesValid } = ctx;
  const energy = sources.energy || { prices: null, matched: [] };
  const energy_match = Array.isArray(energy.matched) && energy.matched.length > 0;
  const base = { grid_meta: null, supplier_assumed: false, energy_match };
  if (options.prices !== undefined && options.prices !== null) {
    if (!pricesValid) return { ...base, prices: null, source: null, reason: "bad_prices" }; // warn.bad_prices promises "costs disabled"
    // fix round 1: well-formed prices for ANOTHER tariff (e.g. hc/hp on a TEMPO
    // meter) are not silently accepted as the winning source — costs disabled
    // with a warning (warn.prices_tariff_mismatch), no fallback (user intent).
    if (!pricesCoverTariff(options.prices, tariff)) return { ...base, prices: null, source: null, reason: "prices_mismatch" };
    return { ...base, prices: options.prices, source: "user", reason: "user" };
  }
  if (energy.prices) return { ...base, prices: energy.prices, source: "energy", reason: "energy" };
  const supplier = SUPPLIERS.has(options.supplier) ? options.supplier : "auto";
  const tsrc = TARIFF_SOURCES.has(options.tariff_source) ? options.tariff_source : "auto";
  if (tsrc === "off") return { ...base, prices: null, source: null, reason: "off" };
  if (supplier === "other") return { ...base, prices: null, source: null, reason: "supplier_other" };
  const optKey = GRID_OPTION_FOR[tariff];
  if (!optKey) return { ...base, prices: null, source: null, reason: "no_grid_option" };
  if (supplier === "auto" && tariff !== "tempo") return { ...base, prices: null, source: null, reason: "supplier_unknown" };
  const grid = sources.grid;
  if (!grid || !validateGrid(grid.json)) return { ...base, prices: null, source: null, reason: "no_grid" };
  const gp = gridPrices(grid.json, optKey, prefKVA);
  if (!gp) return { ...base, prices: null, source: null, reason: "grid_no_prices" };
  return {
    prices: gp.prices,
    source: grid.origin === "bundled" ? "bundled" : "grid",
    grid_meta: {
      applicable_from: grid.json.applicable_from,
      source_url: grid.json.source_url,
      publisher: gridPublisher(grid.json),
      supplier_label: [grid.json.supplier, grid.json.offer].filter(Boolean).join(" "), // "EDF Tarif Bleu"
      taxes_included: grid.json.taxes_included !== false,
      option: optKey,
      kva: gp.kva,
      origin: grid.origin,
      fetched_at: grid.fetched_at ?? null,
      stale: !!grid.stale,
    },
    supplier_assumed: supplier === "auto",
    energy_match,
    reason: "grid",
  };
}

/** Which grid gating would pass — used by the loader to skip the fetch entirely. */
export function gridWanted(options = {}, tariff) {
  const supplier = SUPPLIERS.has(options.supplier) ? options.supplier : "auto";
  const tsrc = TARIFF_SOURCES.has(options.tariff_source) ? options.tariff_source : "auto";
  if (tsrc === "off" || supplier === "other" || !GRID_OPTION_FOR[tariff]) return false;
  return supplier === "edf_trv" || tariff === "tempo";
}

/* Loaders — I/O injected for tests; never throw; bounded by io.timeoutMs. */
/** Newest grid, but one that is not in force yet (dated after `today`,
 *  YYYY-MM-DD) never beats one that is. */
const pickNewest = (a, b, today) => {
  if (!a) return b;
  if (!b) return a;
  const fa = String(a.json.applicable_from);
  const fb = String(b.json.applicable_from);
  const futA = !!today && fa > today;
  const futB = !!today && fb > today;
  if (futA !== futB) return futA ? b : a;
  return fb > fa ? b : a;
};

/** Factor that brings a price entity to currency per kWh, from its unit:
 *  "c€/kWh" or "ct/kWh" ÷ 100, "€/MWh" ÷ 1000, "€/Wh" × 1000. 1 when the
 *  unit is absent or already per kWh. */
export function priceUnitScale(unit) {
  const u = typeof unit === "string" ? unit.trim() : "";
  if (!u.includes("/")) return 1;
  const [money, energy] = u.split("/").map((x) => x.trim());
  const cents = /^(c|ct|cts|cent|cents|¢|c€|ct€|centimes?)$/i.test(money) || /^c(€|eur)/i.test(money) ? 0.01 : 1;
  const e = energy.toLowerCase();
  const per = e === "mwh" ? 0.001 : e === "wh" ? 1000 : 1;
  return cents * per;
}
const tariffUrlOf = (options) =>
  (typeof options.tariff_url === "string" && TARIFF_URL_RE.test(options.tariff_url) ? options.tariff_url : DEFAULT_TARIFF_URL);

function readTariffCache(io, url) {
  try {
    const raw = io.storage ? io.storage.getItem(TARIFF_CACHE_KEY) : null;
    if (!raw) return null;
    const c = JSON.parse(raw);
    if (!c || c.url !== url || !validateGrid(c.json)) return null;
    const age = io.now() - Number(c.fetched_at);
    return { json: c.json, origin: "cache", fetched_at: c.fetched_at, stale: !(age >= 0 && age < TARIFF_CACHE_TTL_MS) };
  } catch (err) { return null; } // localStorage may throw (privacy mode, quota, SecurityError)
}
function writeTariffCache(io, url, json) {
  try { if (io.storage) io.storage.setItem(TARIFF_CACHE_KEY, JSON.stringify({ fetched_at: io.now(), url, json })); } catch (err) { /* ignore */ }
}
/** Synchronous best-effort grid: newest of (cache any age, bundled). Null only if both are unusable. */
function fallbackGrid(io, url) {
  const bundled = validateGrid(io.bundled) ? { json: io.bundled, origin: "bundled", fetched_at: null, stale: false } : null;
  return pickNewest(readTariffCache(io, url), bundled, new Date(io.now()).toISOString().slice(0, 10));
}
async function fetchGrid(io, url, timeoutMs) {
  const ctl = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timer = setTimeout(() => ctl && ctl.abort(), timeoutMs);
  try {
    const res = await io.fetch(url, { cache: "no-store", signal: ctl ? ctl.signal : undefined });
    if (!res || !res.ok) return null;
    const json = await res.json();
    if (!validateGrid(json)) return null;
    writeTariffCache(io, url, json);
    return { json, origin: "fetch", fetched_at: io.now(), stale: false };
  } catch (err) { return null; } finally { clearTimeout(timer); }
}
/** Grid source per tariff_source: bundled | auto (fresh cache -> no fetch; else fetch, fallback newest of cache/bundled). */
async function loadGrid(options, io, timeoutMs) {
  const url = tariffUrlOf(options);
  if (options.tariff_source === "bundled") return { json: io.bundled, origin: "bundled", fetched_at: null, stale: false };
  const cached = readTariffCache(io, url);
  if (cached && !cached.stale) return cached;
  return (await fetchGrid(io, url, timeoutMs)) || fallbackGrid(io, url);
}
function defaultIo() {
  let storage = null;
  try { storage = typeof localStorage !== "undefined" ? localStorage : null; } catch (err) { storage = null; }
  // `bundled` is injectable so the harness can pin a frozen grid (the live
  // bundle is rewritten by the weekly tariff workflow).
  return { fetch: typeof fetch === "function" ? fetch.bind(globalThis) : null, storage, now: Date.now, timeoutMs: PRICING_TIMEOUT_MS, bundled: BUNDLED_GRID };
}

/** Adds `compare` (see compareRates) to a pricing result. The grid already
 *  loaded for the prices is reused; otherwise the cached or bundled copy
 *  serves — the comparator never triggers a download of its own. Nothing
 *  with `tariff_source: off`, or for a tariff the grid does not describe. */
function withCompare(result, grid, ctx, io) {
  try {
    if (ctx.options.tariff_source === "off" || !GRID_OPTION_FOR[ctx.tariff]) return result;
    const g = grid && validateGrid(grid.json) ? grid : fallbackGrid(io, tariffUrlOf(ctx.options));
    const compare = g ? compareRates(g.json, ctx.prefKVA) : null;
    return compare ? { ...result, compare } : result;
  } catch (err) {
    return result;
  }
}

/** Orchestrator — called ONCE by the dashboard strategy (result serialized
 *  into every nested view config as discovery.pricing), or by getContext for
 *  a standalone view. Shared deadline: never longer than io.timeoutMs. */
export async function loadPricing(hass, discovery, options = {}, ioOverrides = {}) {
  const io = { ...defaultIo(), ...ioOverrides };
  const { pricesValid } = validateOptions(options, () => "");
  const ctx = { tariff: discovery.tariff, prefKVA: discovery.prefVA ? discovery.prefVA / 1000 : NaN, options, pricesValid };
  let timer;
  const deadline = new Promise((res) => { timer = setTimeout(() => res(undefined), io.timeoutMs); });
  try {
    const energyP = Promise.race([
      Promise.resolve()
        .then(() => hass.callWS({ type: "energy/get_prefs" }))
        .then((prefs) => energyPricesFromPrefs(prefs, discovery.map, discovery.tariff, hass.states)),
      deadline,
    ]).catch(() => null); // {code:'not_found'} when never configured -> null
    // fix round 1: ANY user `prices` (valid or not) short-circuits the grid in
    // resolvePrices, so never fetch it in that case (was: only when valid).
    const userPrices = options.prices !== undefined && options.prices !== null;
    const gridUseful = gridWanted(options, discovery.tariff) && !userPrices;
    const wantGrid = gridUseful && !!io.fetch;
    const gridP = wantGrid ? Promise.race([loadGrid(options, io, io.timeoutMs), deadline]).catch(() => null) : Promise.resolve(null);
    let [energy, grid] = await Promise.all([energyP, gridP]);
    if (gridUseful && !grid) grid = fallbackGrid(io, tariffUrlOf(options));
    return withCompare(resolvePrices(ctx, { energy, grid }), grid, ctx, io);
  } catch (err) {
    const userPrices = options.prices !== undefined && options.prices !== null;
    return withCompare(resolvePrices(ctx, { energy: null, grid: gridWanted(options, discovery.tariff) && !userPrices ? fallbackGrid(io, tariffUrlOf(options)) : null }), null, ctx, io);
  } finally { clearTimeout(timer); } // MUST clear: a pending 4 s timer keeps Node (harness) alive
}

/* ── v1.4 (D0a / D0-e1): watts from VA — non-active power estimate ─────────
 * The TIC carries no cos φ and no instantaneous active power: SINSTS is VA
 * (instantaneous), CCASN is the mean W over the LAST half-hour (slot bounds
 * :00/:30, published by z2m up to ~10 min after the slot end). Measured on a
 * real 3-day history, the non-active power N = √(S̄² − P²) is quasi constant
 * (median 424 VAR, quartiles 419-441) whereas a fixed cos φ is 21 % off from
 * 600 VA up. So: P̂ = √(max(0, S² − N²)) — converges to P ≈ S for big
 * resistive loads, which is physically right.
 *
 * Per CCASN change: slot end = last :00/:30 boundary ≤ last_changed, S̄ =
 * TIME-WEIGHTED mean of SINSTS (step function) over [end − 30 min, end[ —
 * the initial value is the last SINSTS sample ≤ window start (no sample ⇒
 * slot ignored). Kept when S̄ ≥ P > 0. N = median of the slot values; valid
 * only with ≥ 6 slots AND (p75 − p25) / median ≤ 0.35, else N = 0 (W ≈ VA,
 * shown "≈"). The cos φ MEASURED per slot = min(1, P / S̄) feeds the
 * "Facteur de puissance" card (last slot + 3-day median).
 */
export const NONACTIVE_CACHE_KEY = "zlinky_one_nonactive_v2"; // v2: the cached estimate carries the fitted curve
const NONACTIVE_TTL_MS = 12 * 3600 * 1000; // valid estimate
const NONACTIVE_TTL_INVALID_MS = 3600 * 1000; // not enough history yet: retry hourly
const NONACTIVE_WINDOW_MS = 3 * 24 * 3600 * 1000;
const NONACTIVE_MIN_SLOTS = 6;
const NONACTIVE_MAX_IQR = 0.35;
const SLOT_MS = 30 * 60 * 1000;
/** A CCASN row is published AFTER the slot it describes (+5 s … +10 min seen
 *  live). A clock a few seconds fast (NAS / HA vs meter) would land the row
 *  just BEFORE the :00/:30 boundary and `floor` would bind it to the wrong
 *  slot — so a row inside the last SLOT_SNAP_MS of a slot snaps forward.
 *  Mirrored in COS_PHI_FN so graph and estimator agree. */
const SLOT_SNAP_MS = 3 * 60 * 1000;
const slotEndOf = (t, slot = SLOT_MS) => {
  const r = t % slot;
  return t - r + (r > slot - SLOT_SNAP_MS ? slot : 0);
};

/** The step of the meter's load curve, read from the cadence of the CCASN
 *  changes: 30 min on nearly every meter, but Enedis can set 10, 15 or
 *  60 min. The recorder stores changes only, so the gaps between rows are
 *  multiples of the step: the largest step that explains 90 % of them wins.
 *  30 min when there is too little to tell. */
export function detectSlotMs(ccasnRows) {
  const ts = historyRows(ccasnRows).filter((r) => r.v !== null).map((r) => r.t);
  const gaps = [];
  for (let i = 1; i < ts.length; i++) if (ts[i] - ts[i - 1] > 5 * 60e3) gaps.push(ts[i] - ts[i - 1]);
  if (gaps.length < 8) return SLOT_MS;
  for (const min of [60, 30, 15, 10]) {
    const step = min * 60e3;
    const fit = gaps.filter((g) => Math.abs(g - Math.round(g / step) * step) <= 90e3 && Math.round(g / step) >= 1).length;
    if (fit >= 0.9 * gaps.length) return step;
  }
  return SLOT_MS;
}

/** Normalize history rows — WS compressed `{s, lu, lc?}` (epoch seconds; `lc`
 *  only when last_changed ≠ last_updated) or REST `{state, last_changed,
 *  last_updated}` (ISO) — to ascending `{t: ms, v: number | null}`. */
export function historyRows(rows) {
  const out = [];
  for (const r of Array.isArray(rows) ? rows : []) {
    if (!r || typeof r !== "object") continue;
    const s = r.s !== undefined ? r.s : r.state;
    const raw = r.lc !== undefined ? r.lc
      : r.last_changed !== undefined ? r.last_changed
      : r.lu !== undefined ? r.lu : r.last_updated;
    const t = typeof raw === "number" ? raw * 1000 : Date.parse(raw);
    if (!Number.isFinite(t)) continue;
    const v = typeof s === "number" ? s : (typeof s === "string" && s.trim() !== "" ? Number(s) : NaN);
    out.push({ t, v: Number.isFinite(v) ? v : null });
  }
  return out.sort((a, b) => a.t - b.t);
}

/** Time-weighted mean of a step function (xs ascending ms, ys numeric) over
 *  [start, end[. Initial value = last sample ≤ start; null when there is none. */
export function timeWeightedMean(xs, ys, start, end) {
  if (!(end > start)) return null;
  let cur = null;
  let i = 0;
  for (; i < xs.length && xs[i] <= start; i++) cur = ys[i];
  if (cur === null || !Number.isFinite(cur)) return null;
  let acc = 0;
  let t = start;
  for (; i < xs.length && xs[i] < end; i++) {
    acc += cur * (xs[i] - t);
    t = xs[i];
    cur = ys[i];
  }
  acc += cur * (end - t);
  return acc / (end - start);
}

function percentile(sorted, q) {
  if (!sorted.length) return null;
  const pos = (sorted.length - 1) * q;
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo);
}
const round1 = (x) => Math.round(x * 10) / 10;
const round2 = (x) => Math.round(x * 100) / 100;

/* ── v2.0: watts as a CURVE of the apparent power ─────────────────────────
 * One constant N is wrong at the bottom of the range: measured on a real
 * home, N goes from 360 VAR at 490 VA to 500 VAR above 1 kVA, and
 * √(S² − N²) magnifies that error where S ≈ N (−15 % on the standby load).
 * The half-hours the meter measured (S̄, P) are well described by a straight
 * line P = a·S + b instead (median error 3.5 % against 7.3 %, cross-checked
 * on 405 half-hours). The line is only trusted where it was observed:
 *   S < lo        constant power factor (that of the lowest observed loads)
 *   lo ≤ S ≤ hi   P = min(S, a·S + b)
 *   S > hi        P = √(S² − N_hi²): what comes on top of the largest
 *                 observed loads is mostly resistive (oven, heater, kettle)
 * Robust fit (Theil–Sen: median of the pairwise slopes) so that one odd
 * half-hour cannot tilt it. null when the data cannot carry a line. */
const WATTS_CURVE_MIN_SLOTS = 24;
const WATTS_CURVE_MAX_ERR = 0.15;
export const isWattsCurve = (m) => m !== null && typeof m === "object" && Number.isFinite(m.a);

/** Watts for an apparent power `s` under a model: a fitted curve, a constant
 *  N (number of VAR), or nothing (W ≈ VA). */
export function modelWatts(s, m) {
  if (isWattsCurve(m)) {
    if (s < m.lo) return s * m.c0;
    if (s <= m.hi) return Math.min(s, m.a * s + m.b);
    return Math.sqrt(Math.max(0, s * s - m.nhi2));
  }
  return m > 0 ? Math.sqrt(Math.max(0, s * s - m * m)) : s;
}

export function fitWattsCurve(slots) {
  const pts = (slots || []).filter((x) => !x.clipped && x.p > 0 && x.s_mean > 0 && x.p / x.s_mean >= 0.3);
  if (pts.length < WATTS_CURVE_MIN_SLOTS) return null;
  const asc = (x, y) => x - y;
  const ss = pts.map((x) => x.s_mean).sort(asc);
  const lo = percentile(ss, 0.05);
  const hi = percentile(ss, 0.95);
  if (!(hi >= lo * 1.3)) return null; // too narrow a range to read a slope
  const slopes = [];
  for (let i = 0; i < pts.length; i++) {
    for (let j = i + 1; j < pts.length; j++) {
      const ds = pts[j].s_mean - pts[i].s_mean;
      if (Math.abs(ds) >= 0.02 * lo) slopes.push((pts[j].p - pts[i].p) / ds);
    }
  }
  if (!slopes.length) return null;
  const a = percentile(slopes.sort(asc), 0.5);
  if (!(a >= 0.5 && a <= 1.6)) return null;
  const b = percentile(pts.map((x) => x.p - a * x.s_mean).sort(asc), 0.5);
  const pLo = a * lo + b;
  const pHi = Math.min(hi, a * hi + b);
  if (!(pLo > 0 && pLo <= lo && pHi > pLo)) return null;
  const curve = {
    a: Math.round(a * 1e4) / 1e4,
    b: round1(b),
    lo: Math.round(lo),
    hi: Math.round(hi),
    c0: Math.round((pLo / lo) * 1e4) / 1e4,
    nhi2: Math.round(Math.max(0, hi * hi - pHi * pHi)),
  };
  const errs = pts.map((x) => Math.abs(modelWatts(x.s_mean, curve) - x.p) / x.p).sort(asc);
  curve.err = Math.round(percentile(errs, 0.5) * 1000) / 1000;
  return curve.err <= WATTS_CURVE_MAX_ERR ? curve : null;
}

/** Jinja / JS source of `modelWatts` for a curve; `v` is a numeric expression. */
const curveJinja = (v, m) =>
  `((${v} * ${m.c0}) if ${v} < ${m.lo} else (([${m.a} * ${v} + ${m.b}, ${v}] | min) if ${v} <= ${m.hi} else ((${v}**2 - ${m.nhi2}) | sqrt)))`;
const curveJs = (v, m) =>
  `(${v} < ${m.lo} ? ${v} * ${m.c0} : ${v} <= ${m.hi} ? Math.min(${v}, ${m.a} * ${v} + ${m.b}) : Math.sqrt(Math.max(0, ${v} * ${v} - ${m.nhi2})))`;

/** Pure estimator on raw history rows (SINSTS = VA, CCASN = W). Returns
 *  `{n, valid, slots, last, cos_median, cos_p25, cos_p75, n_median, n_p25,
 *  n_p75}` — `slots` chronological `{end (ISO), p, s_mean, n, cos}`.
 *  A slot whose P exceeds S̄ (noise) is CLIPPED like in COS_PHI_FN — cos = 1,
 *  n = 0, `clipped: true` — and kept in the cos statistics / last slot, but
 *  left out of the N median (a fake 0 VAR would drag N down).
 *  Note: the recorder only stores state CHANGES, so a half-hour whose CCASN
 *  equals the previous one has no row and is simply absent — by design (the
 *  medians do not care); the `changed` dedupe below is therefore only a
 *  guard for duplicated rows, not something to "fix". */
export function computeNonActiveFromHistory(sinstsRows, ccasnRows) {
  const s = historyRows(sinstsRows).filter((r) => r.v !== null);
  const xs = s.map((r) => r.t);
  const ys = s.map((r) => r.v);
  // moments when the VA sensor was unavailable: a slot holding one has no
  // trustworthy mean (the step function would hold a stale value across it)
  const holes = historyRows(sinstsRows).filter((r) => r.v === null).map((r) => r.t);
  const slotMs = detectSlotMs(ccasnRows);
  const bySlot = new Map();
  let prev = null;
  let afterHole = false;
  for (const r of historyRows(ccasnRows)) {
    if (r.v === null) {
      afterHole = true;
      continue;
    }
    // the first value after an outage is the OLD half-hour published again
    const stale = afterHole;
    afterHole = false;
    const changed = r.v !== prev;
    prev = r.v;
    if (stale || !changed || !(r.v > 0)) continue;
    const end = slotEndOf(r.t, slotMs);
    if (holes.some((h) => h > end - slotMs && h < end)) continue;
    const sMean = timeWeightedMean(xs, ys, end - slotMs, end);
    if (sMean === null || !(sMean > 0)) continue;
    const clipped = sMean < r.v;
    bySlot.set(end, {
      end: new Date(end).toISOString(),
      p: r.v,
      s_mean: round1(sMean),
      n: clipped ? 0 : round1(Math.sqrt(sMean * sMean - r.v * r.v)),
      cos: clipped ? 1 : round2(r.v / sMean),
      ...(clipped ? { clipped: true } : {}),
    });
  }
  const slots = [...bySlot.entries()].sort((a, b) => a[0] - b[0]).map(([, v]) => v);
  const ns = slots.filter((x) => !x.clipped).map((x) => x.n).sort((a, b) => a - b);
  const cs = slots.map((x) => x.cos).sort((a, b) => a - b);
  const nMed = percentile(ns, 0.5);
  const nP25 = percentile(ns, 0.25);
  const nP75 = percentile(ns, 0.75);
  // validity is judged on the slots that feed the median (clipped ones do not)
  const valid = ns.length >= NONACTIVE_MIN_SLOTS && nMed > 0 && (nP75 - nP25) / nMed <= NONACTIVE_MAX_IQR;
  const curve = valid ? fitWattsCurve(slots) : null;
  return {
    n: valid ? round1(nMed) : 0,
    valid,
    ...(curve ? { curve } : {}),
    ...(slotMs !== SLOT_MS ? { slot_min: slotMs / 60e3 } : {}),
    slots,
    last: slots.length ? slots[slots.length - 1] : null,
    cos_median: cs.length ? round2(percentile(cs, 0.5)) : null,
    cos_p25: cs.length ? round2(percentile(cs, 0.25)) : null,
    cos_p75: cs.length ? round2(percentile(cs, 0.75)) : null,
    n_median: nMed === null ? null : round1(nMed),
    n_p25: nP25 === null ? null : round1(nP25),
    n_p75: nP75 === null ? null : round1(nP75),
  };
}

/** What travels in the discovery blob (copied into EVERY nested view's
 *  strategy config): cards only read n / source / valid / last / cos_*, so the
 *  per-slot detail (~144 objects over 3 days) stays in the estimator result
 *  and the localStorage cache — `slot_count` is enough for diagnostics. */
export function compactNonActive(na) {
  if (!na || typeof na !== "object") return na;
  const { slots, ...rest } = na;
  return { ...rest, slot_count: Array.isArray(slots) ? slots.length : 0 };
}

function defaultStorage() {
  try {
    return typeof localStorage !== "undefined" ? localStorage : null;
  } catch (err) {
    return null; // some contexts throw on the mere accessor
  }
}

/** `non_active_var` parser shared by validateOptions and the estimator: a
 *  finite number ≥ 0, or a string of plain decimal digits ("424", "424.5").
 *  Anything else (true, null, "0x10", " 12 ", "") → null = invalid. */
export function parseNonActiveVar(opt) {
  if (typeof opt === "number") return Number.isFinite(opt) && opt >= 0 ? opt : null;
  if (typeof opt === "string" && /^\d+(\.\d+)?$/.test(opt)) return Number(opt);
  return null;
}

/** Resolve N for this install — `options.non_active_var` (number ⇒ fixed N,
 *  0 ⇒ W ≈ VA forced), else the localStorage cache (key suffixed by
 *  device_id — several meters ⇒ several N), else ONE history WS call over
 *  the last 3 days (timeout 4 s, try/catch: never blocking, never throwing).
 *  `source`: option | off | cache | history | error | none. */
export async function estimateNonActivePower(hass, ctx, { now = Date.now(), storage, timeoutMs = 4000 } = {}) {
  const d = ctx.discovery || {};
  const options = ctx.options || {};
  const base = { n: 0, source: "none", valid: false, slots: [], last: null,
    cos_median: null, cos_p25: null, cos_p75: null, computed_at: null };
  const opt = options.non_active_var;
  if (opt !== undefined && opt !== "auto") {
    const v = parseNonActiveVar(opt);
    if (v !== null) return { ...base, n: v, valid: v > 0, source: v === 0 ? "off" : "option" };
    // invalid value: validateOptions warns, fall through to auto
  }
  const sinsts = d.powerEntity;
  const ccasn = d.map ? d.map.active_power : null;
  if (!sinsts || !ccasn) return base;
  const store = storage === undefined ? defaultStorage() : storage;
  const key = `${NONACTIVE_CACHE_KEY}:${d.device_id || "default"}`;
  try {
    const raw = store ? store.getItem(key) : null;
    if (raw) {
      const c = JSON.parse(raw);
      const ttl = c && c.valid ? NONACTIVE_TTL_MS : NONACTIVE_TTL_INVALID_MS;
      if (c && Number.isFinite(c.n) && Number.isFinite(c.computed_at) && now >= c.computed_at && now - c.computed_at < ttl) {
        return { ...base, ...c, slots: Array.isArray(c.slots) ? c.slots : [], source: "cache" };
      }
    }
  } catch (err) {
    // unreadable cache: recompute
  }
  let history;
  let timer;
  try {
    history = await Promise.race([
      hass.callWS({
        type: "history/history_during_period",
        start_time: new Date(now - NONACTIVE_WINDOW_MS).toISOString(),
        end_time: new Date(now).toISOString(),
        entity_ids: [sinsts, ccasn],
        minimal_response: true,
        no_attributes: true,
        significant_changes_only: false,
      }),
      new Promise((_, reject) => { timer = setTimeout(() => reject(new Error("history timeout")), timeoutMs); }),
    ]);
  } catch (err) {
    return { ...base, source: "error" };
  } finally {
    clearTimeout(timer);
  }
  const res = computeNonActiveFromHistory(history ? history[sinsts] : null, history ? history[ccasn] : null);
  const out = { ...base, ...res, computed_at: now, source: "history" };
  try {
    if (store) {
      store.setItem(key, JSON.stringify({
        n: out.n, valid: out.valid, computed_at: now, slots: out.slots, last: out.last,
        cos_median: out.cos_median, cos_p25: out.cos_p25, cos_p75: out.cos_p75,
        n_median: out.n_median, n_p25: out.n_p25, n_p75: out.n_p75,
      }));
    }
  } catch (err) {
    // quota / private mode: ignore
  }
  return out;
}

/** N as used by the cards (0 ⇒ W ≈ VA). */
const nonActiveOf = (ctx) => {
  const na = ctx.discovery.nonActive;
  return na && Number.isFinite(na.n) && na.n > 0 ? na.n : 0;
};
/** What the watts formulas take: the fitted curve when the history carries
 *  one, else the constant N (a number, 0 ⇒ W ≈ VA). A hand-set
 *  `non_active_var` always means a constant N. */
const wattsModelOf = (ctx) => {
  const na = ctx.discovery.nonActive;
  const n = nonActiveOf(ctx);
  return n > 0 && ctx.options.watts_curve !== false && na.source !== "option" && isWattsCurve(na.curve) ? na.curve : n;
};

export const KNOWN_OPTIONS = new Set([
  "type", "device_id", "entities", "language", "tariff", "phases",
  "use_mini_graph", "use_plotly", "use_mushroom", "use_card_mod", "gauge_max", "tempo_entity", "prices",
  "rte_tempo_prefix", "views", "title", "use_sections", "dep_wait_ms",
  "non_active_var", "active_power_entity", "own_cards", "watts_curve", "relay_names",
  "supplier", "tariff_url", "tariff_source",
  // internal plumbing keys on nested view-strategy configs:
  "discovery", "deps", "options",
]);

export function validateOptions(options, t) {
  const warnings = [];
  const unknown = Object.keys(options || {}).filter((k) => !KNOWN_OPTIONS.has(k));
  if (unknown.length) warnings.push(t("warn.unknown_option", { list: unknown.join(", ") }));

  // Invalid VALUES on known options: warn once, the consumers ignore them.
  const invalid = [];
  if (options.tariff !== undefined && options.tariff !== "auto" && !KNOWN_TARIFFS.has(options.tariff)) {
    invalid.push("`tariff: " + String(options.tariff) + "`");
  }
  if (options.gauge_max !== undefined &&
      !(Number.isFinite(Number(options.gauge_max)) && Number(options.gauge_max) > 0)) {
    invalid.push("`gauge_max`");
  }
  if (options.dep_wait_ms !== undefined && !Number.isFinite(Number(options.dep_wait_ms))) {
    invalid.push("`dep_wait_ms`");
  }
  if (options.tempo_entity !== undefined &&
      !(typeof options.tempo_entity === "string" && ENTITY_ID_RE.test(options.tempo_entity))) {
    invalid.push("`tempo_entity`");
  }
  // v1.1: rte_tempo_prefix must be entity-id-fragment shaped — it is
  // interpolated into entity ids AND Jinja single quotes (injection guard,
  // same rationale as ENTITY_ID_RE); discoverRteTempo falls back to "rte_tempo".
  if (options.rte_tempo_prefix !== undefined &&
      !(typeof options.rte_tempo_prefix === "string" && RTE_PREFIX_RE.test(options.rte_tempo_prefix))) {
    invalid.push("`rte_tempo_prefix`");
  }
  // v1.1: use_mushroom is auto|true|false like the other use_* switches.
  if (options.use_mushroom !== undefined && ![true, false, "auto"].includes(options.use_mushroom)) {
    invalid.push("`use_mushroom`");
  }
  // v1.2: use_card_mod, same auto|true|false contract.
  if (options.use_card_mod !== undefined && ![true, false, "auto"].includes(options.use_card_mod)) {
    invalid.push("`use_card_mod`");
  }
  if (options.entities && typeof options.entities === "object") {
    for (const [prop, eid] of Object.entries(options.entities)) {
      if (!(typeof eid === "string" && ENTITY_ID_RE.test(eid))) invalid.push(`\`entities.${prop}\``);
    }
  }
  // v1.4: non_active_var = auto | number >= 0 (0 forces W ≈ VA) — a plain
  // number or a plain decimal string only (no booleans, hex, null…)
  if (options.non_active_var !== undefined && options.non_active_var !== "auto" &&
      parseNonActiveVar(options.non_active_var) === null) {
    invalid.push("`non_active_var`");
  }
  // v1.4: active_power_entity must be entity-id shaped (interpolated into Jinja quotes)
  if (options.active_power_entity !== undefined &&
      !(typeof options.active_power_entity === "string" && ENTITY_ID_RE.test(options.active_power_entity))) {
    invalid.push("`active_power_entity`");
  }
  // v1.4: tariff sourcing — invalid values fall back to auto / auto / DEFAULT_TARIFF_URL.
  // tariff_url is never interpolated into Jinja; the grid's source_url IS
  // rendered as a link, hence TARIFF_URL_RE (no quotes, spaces, <>).
  if (options.supplier !== undefined && !SUPPLIERS.has(options.supplier)) invalid.push("`supplier`");
  if (options.tariff_source !== undefined && !TARIFF_SOURCES.has(options.tariff_source)) invalid.push("`tariff_source`");
  if (options.tariff_url !== undefined &&
      !(typeof options.tariff_url === "string" && TARIFF_URL_RE.test(options.tariff_url))) {
    invalid.push("`tariff_url`");
  }
  if (invalid.length) warnings.push(t("warn.bad_option", { list: invalid.join(", ") }));

  const bad = [];
  const p = options.prices;
  if (p && typeof p === "object") {
    for (const [k, v] of Object.entries(p)) {
      if (k === "tempo" && v && typeof v === "object") {
        for (const [tk, tv] of Object.entries(v)) if (!Number.isFinite(Number(tv))) bad.push(`tempo.${tk}`);
      } else if (!Number.isFinite(Number(v))) bad.push(k);
    }
    // fix round 1: `prices: {}` (or subscription only) is not a price list —
    // it would win the resolution and price nothing.
    if (!bad.length && !pricesCoverTariff(p, "unknown")) bad.push("prices");
  } else if (p !== undefined && p !== null) {
    bad.push("prices");
  }
  if (bad.length) warnings.push(t("warn.bad_prices", { list: bad.join(", ") }));
  return { warnings, pricesValid: bad.length === 0 && !!p };
}

/** Shared per-view context resolution; each view strategy is standalone-capable:
 *  when no discovery blob was passed (user embedded custom:zlinky-power in
 *  their own dashboard), it runs discovery + dep detection itself.
 */
async function getContext(config, hass) {
  const options = config?.options ?? config ?? {}; // config may be null when invoked standalone
  config = config ?? {};
  let discovery = config.discovery;
  let deps = config.deps ?? (discovery ? discovery.deps : undefined);
  if (!discovery) discovery = await discover(hass, options);
  if (!deps) deps = await detectDeps(options);
  // v1.4: N estimate travels with the discovery blob (computed once by the
  // dashboard strategy); a standalone view computes it itself.
  if (discovery.found && !discovery.nonActive) {
    discovery.nonActive = compactNonActive(await estimateNonActivePower(hass, { discovery, options }));
  }
  // v1.4: resolved prices travel the same way (computed once by the dashboard
  // strategy, small enough to embed in every nested view config).
  if (!discovery.pricing) {
    discovery.pricing = discovery.found ? await loadPricing(hass, discovery, options) : EMPTY_PRICING;
  }
  const lang = options.language === "en" ? "en" : "fr";
  const t = makeT(lang);
  return { options, discovery, deps, hass, t, lang, pricing: discovery.pricing };
}

/* ── v1.3 layout: sections by default ─────────────────────────────────────
 * B1 (brief): masonry redistributes the `## heading` markdown cards away from
 * their group, so "Mon énergie"/"Mon compteur" looked empty and captions
 * floated alone. The dashboard now emits the `sections` layout by default
 * (HA >= 2024.11 floor for grid_options / heading badges); `use_sections:
 * false` keeps the masonry layout for older HA — WITHOUT heading markdown and
 * WITHOUT grid_options (masonry ignores them).
 */

/** Default grid_options per card type (sections layout only, §0.2).
 *  Builder-provided grid_options always win. Types listed as "element
 *  defaults" in the spec (statistic, tile, entities, other mushroom cards,
 *  stacks) get `{columns: "full"}` which matches their native full-width
 *  rendering and keeps every non-heading card self-describing (§5 #13). */
function defaultGridOptions(card) {
  const type = card.type || "";
  if (type === "gauge") return { columns: 6, rows: 4 };
  if (type === "markdown") return { columns: "full", rows: "auto" };
  return { columns: "full" };
}

const gridCard = (card) =>
  card.type === "heading" || card.grid_options
    ? card
    : { ...card, grid_options: defaultGridOptions(card) };

/** Row flattening (sections only): a top-level horizontal-stack with 2–4
 *  children, or a `type: grid` with `square: false` and an integer `columns`,
 *  is replaced by its children, each given `grid_options.columns = 12 / n`
 *  (merged UNDER the child's own grid_options). Masonry keeps the stacks. */
function sectionCards(card) {
  const kids = Array.isArray(card.cards) ? card.cards.filter(Boolean) : [];
  let n = 0;
  if (card.type === "horizontal-stack" && kids.length >= 2 && kids.length <= 4) n = kids.length;
  else if (card.type === "grid" && card.square === false && Number.isInteger(card.columns) && card.columns >= 2 && card.columns <= 4) n = card.columns;
  if (!n) return [gridCard(card)];
  return kids.map((k) => ({ ...k, grid_options: { columns: 12 / n, ...(k.grid_options || {}) } }));
}

function stripGridOptions(card) {
  if (!card || typeof card !== "object") return card;
  const { grid_options, ...rest } = card;
  if (Array.isArray(rest.cards)) rest.cards = rest.cards.map(stripGridOptions);
  return rest;
}

/** Heading card for a group (HA `heading` card, heading_style title, icon,
 *  optional native `badges` — HA >= 2024.10). Badges omitted when empty. */
function headingCard(g) {
  const card = { type: "heading", heading: g.heading, heading_style: "title" };
  if (g.icon) card.icon = g.icon;
  const badges = (g.badges || []).filter(Boolean);
  if (badges.length) card.badges = badges;
  return card;
}

/** Wrap cards into a view config.
 *
 *  Accepts a flat card array or an array of GROUPS
 *  `{heading?, icon?, badges?, column_span?, cards}` (a heading-less group
 *  carries warnings/leftovers). Empty groups are dropped, so no section is
 *  ever emitted without cards and no heading without following cards.
 *
 *  Sections (default): `{type: "sections", max_columns: 3, sections: [...]}`,
 *  one `type: grid` section per group (heading card first, `column_span`
 *  passed through), rows flattened and grid_options defaults applied.
 *  Masonry (`use_sections: false`): the concatenated cards, headings dropped,
 *  grid_options stripped.
 */
function wrapView(cardsOrGroups, options) {
  const useSections = options.use_sections !== false;
  const items = (cardsOrGroups || []).filter(Boolean);
  const isGroups = items.length > 0 && items.every((g) => !g.type && Array.isArray(g.cards));
  const groups = (isGroups ? items : [{ cards: items }])
    .map((g) => ({ ...g, cards: g.cards.filter(Boolean) }))
    .filter((g) => g.cards.length);
  if (!useSections) {
    const cards = [];
    for (const g of groups) cards.push(...g.cards.map(stripGridOptions));
    return { cards };
  }
  return {
    type: "sections",
    max_columns: 3,
    sections: groups.map((g) => {
      const section = { type: "grid" };
      if (g.column_span) section.column_span = g.column_span;
      const cards = g.heading ? [headingCard(g)] : [];
      for (const c of g.cards) cards.push(...sectionCards(c));
      section.cards = cards;
      return section;
    }),
  };
}

/* ── v1.2 card-mod helpers ────────────────────────────────────────────────
 * Hard invariant: when deps.cardMod is false the serialized view JSON must
 * contain no "card_mod" key anywhere — every styled builder goes through
 * withCardMod. Styles use ONLY catalog-verified syntax: top-level ha-card /
 * ha-state-icon / ha-markdown selectors (all in the card's first shadow root,
 * no `$` shadow chains), self-contained @keyframes, CSS variables, and only
 * theme tokens (mushroom --rgb-* with Material fallback triplets, HA
 * --secondary-text-color).
 */
const withCardMod = (deps, card, style) =>
  card && deps.cardMod ? { ...card, card_mod: { style } } : card;

/** Reusable explanation caption under a non-mushroom card (the "explanation
 *  everywhere" vehicle). card-mod strips the card chrome (font-size/color
 *  inherit through the ha-markdown shadow root — no `$` needed); fallback
 *  without card-mod = a plain italic markdown card.
 */
function captionCard(ctx, text) {
  const card = { type: "markdown", content: ctx.deps.cardMod ? `💡 ${text}` : `*💡 ${text}*` };
  return withCardMod(ctx.deps, card, `
ha-card {
  background: none;
  box-shadow: none;
  border: none;
  padding: 0 4px;
  font-size: 12.5px;
  color: var(--secondary-text-color);
}
ha-markdown {
  /* hui-markdown-card pads its inner ha-markdown ~16px in the same shadow
     root; without this the caption keeps full card padding. !important
     beats the card's own shadow stylesheet. */
  padding: 0 4px !important;
}`);
}

/** [card, caption] pair — caption only when the card itself is emitted. */
const withCaption = (ctx, card, text) => (card ? [card, captionCard(ctx, text)] : []);

/** Tempo accent card_mod style (Jinja): left border + soft gradient in
 *  today's Tempo color. Blanc uses the GREY accent on purpose — a white
 *  border is invisible on a light theme (R3).
 *  Source is either an RTE couleur sensor ("bleu"/"blanc"/"rouge") or LTARF
 *  ("HP BLEU"…, fromLtarf = true).
 */
function tempoAccentCardModStyle(eid, fromLtarf = false) {
  const set = fromLtarf
    ? `{% set l = states('${eid}') | upper %}`
    : `{% set c = states('${eid}') | lower %}`;
  const is = (color) => (fromLtarf ? `'${color.toUpperCase()}' in l` : `c == '${color}'`);
  return `
ha-card {
  ${set}
  {% if ${is("bleu")} %}--zl-accent: var(--rgb-blue, 33,150,243);
  {% elif ${is("blanc")} %}--zl-accent: var(--rgb-grey, 158,158,158);
  {% elif ${is("rouge")} %}--zl-accent: var(--rgb-red, 244,67,54);
  {% else %}--zl-accent: var(--rgb-disabled, 189,189,189);{% endif %}
  border-left: 4px solid rgb(var(--zl-accent));
  background: linear-gradient(135deg, rgba(var(--zl-accent), 0.12), transparent 60%);
}`;
}

/* v1.3 palette (§0.4) — readable on light AND dark themes:
 *   total / SINSTS        #d35400 (burnt orange)
 *   CCASN / second line   #1a8f55 (green)
 *   phases 1 / 2 / 3      #4a7fc1 / #1a8f55 / #8e5ac8
 *   ramp ok / warn / crit #1a8f55 / #d35400 / #d64533 */
const COLOR_TOTAL = "#d35400";
const COLOR_SECOND = "#1a8f55";
const RAMP = { ok: "#1a8f55", warn: "#d35400", crit: "#d64533" };
const PHASE_COLORS = ["#4a7fc1", "#1a8f55", "#8e5ac8"]; // L1, L2, L3

/* ════════════════════════════════════════════════════════════════════════
 * SECTION 6 — STGE Jinja generators
 *
 * Bit layout per Enedis-NOI-CPT_54E / lixee.ts stge breakout (lines 311-449),
 * gap G3: jour = bits 24-25, demain = bits 26-27. Verified against the live
 * value "013A4401": (v>>24)&3 = 1 = BLEU while LTARF was "HP BLEU" (jour ✓)
 * and (v>>26)&3 = 0 = non annoncé — consistent. Jinja lacks bit-shift
 * operators, so bits are extracted with // 2**N % 2**W (DESIGN §4.1).
 * State is plain hex WITHOUT 0x prefix -> int(base=16).
 * ════════════════════════════════════════════════════════════════════════ */

/** Shared STGE prelude. default=-1 (NOT 0): an unavailable / unknown /
 *  non-hex state must never decode as an all-OK 0x00000000 — every consumer
 *  gates on `stge < 0` (the overview chips, the Details table, the tariff
 *  badge). Python semantics: -1 // 2**n == -1 and -1 % 4 == 3, so a field
 *  read on an unguarded -1 would index "ROUGE" — hence the guards. */
function stgeSet(entityId) {
  return `{% set stge = states('${entityId}') | int(base=16, default=-1) %}`;
}
const STGE_BIT = (n) => `(stge // ${2 ** n}) % 2`;
const STGE_FIELD = (n, w) => `(stge // ${2 ** n}) % ${2 ** w}`;

/** Overview "Tarif / Tempo" markdown (Jinja = live updates).
 *  v1.1: skipTempo drops the STGE J/J+1 lines when the RTE Tempo hero already
 *  shows them (the contract/index info line is kept).
 */
/** A raw state shown to a human: "—" instead of "unavailable" / "unknown"
 *  when the meter is silent; prefix and suffix live inside the conditional
 *  (never "n°—" or "— kVA"). */
const shownJinja = (eid, suffix = "", prefix = "") =>
  `{% set v = states('${eid}') %}{{ ('${prefix}' ~ v ~ '${suffix}') if v not in ['unavailable', 'unknown', 'none', ''] else '—' }}`;

function tariffBadgeJinja(ctx, skipTempo = false) {
  const { discovery: d, options, t } = ctx;
  const m = d.map;
  // Only an entity-id-shaped tempo_entity may be interpolated into the Jinja
  // single quotes (an apostrophe would break the template; validateOptions warns).
  const tempoEntity =
    typeof options.tempo_entity === "string" && ENTITY_ID_RE.test(options.tempo_entity)
      ? options.tempo_entity
      : null;
  if (!m.current_price && !m.current_tarif && !(d.tariff === "tempo" && tempoEntity)) return null;
  const lines = [];
  if (m.current_price) lines.push(`## ${shownJinja(m.current_price)}`);
  else if (m.current_tarif) lines.push(`## ${shownJinja(m.current_tarif)}`);
  if (!skipTempo && d.tariff === "tempo" && (m.status_register || tempoEntity)) {
    const parts = [];
    if (m.status_register) {
      lines.push(stgeSet(m.status_register));
      lines.push(`{% set tempo = ['⚫ ?', '🔵 BLEU', '⚪ BLANC', '🔴 ROUGE'] %}`);
      parts.push(`${t("tariff.today")} : **{{ tempo[${STGE_FIELD(24, 2)} if stge >= 0 else 0] }}**`);
    }
    // "Demain": prefer the configured rtetempo/ha_tempo entity — it needs no
    // STGE at all (STGE tempo_demain is often UNDEF, and STGE itself can be
    // filtered by tic_command_whitelist — precisely what tempo_entity is for).
    if (tempoEntity) {
      parts.push(`${t("tariff.tomorrow")} : **{{ states('${tempoEntity}') }}**`);
    } else if (m.status_register) {
      parts.push(`${t("tariff.tomorrow")} : **{{ tempo[${STGE_FIELD(26, 2)} if stge >= 0 else 0] }}**`);
    }
    if (parts.length) lines.push(parts.join(" — "));
  }
  const info = [];
  if (m.current_index_tarif) info.push(`${t("tariff.current_index")} : ${shownJinja(m.current_index_tarif, "", "n°")}`);
  if (m.current_tarif) {
    let c = `${t("tariff.contract")} : ${shownJinja(m.current_tarif)}`;
    // is_number guard: PREF 'unavailable' (meter offline) must not render
    // "(unavailable kVA)" verbatim — drop the suffix instead.
    if (m.available_power) {
      c += `{% if states('${m.available_power}') | is_number %} ({{ states('${m.available_power}') }} kVA){% endif %}`;
    }
    info.push(c);
  }
  if (info.length) lines.push("", info.join(" — "));
  const card = { type: "markdown", content: lines.join("\n") };
  // v1.2: STGE-only tempo fallback (no RTE hero, skipTempo false) carries the
  // today-color accent itself, color source = LTARF. Jinja budget: this is
  // the overview's accent style #1 (the RTE hero has its own when present).
  if (!skipTempo && d.tariff === "tempo" && m.current_price) {
    return withCardMod(ctx.deps, card, tempoAccentCardModStyle(m.current_price, true));
  }
  return card;
}

/* ── v1.1 "Contrat & Tempo" builders ──────────────────────────────────────
 * Mushroom (lovelace-mushroom) is an OPTIONAL dependency detected like the
 * others (customElements 'mushroom-template-card', bounded wait). Hard rule
 * unchanged: never emit a custom:mushroom-* card when the element is absent —
 * every builder below carries a built-in (tile/markdown) fallback.
 */

/** Tempo word ("Bleu"/"Blanc"/"Rouge") -> mushroom icon_color, as Jinja.
 *  Blanc = 'grey' on purpose (mushroom 'white' renders rgb(var(--rgb-white))
 *  on a 20 % white shape — invisible on a light theme), same choice as the
 *  card_mod accent (R3); unknown = 'disabled' so it stays distinct. */
const tempoColorJinjaFromEntity = (eid) =>
  `{% set c = states('${eid}') | lower %}{{ 'blue' if c == 'bleu' else 'grey' if c == 'blanc' else 'red' if c == 'rouge' else 'disabled' }}`;

/** LTARF ("HP BLEU"…) -> mushroom icon_color, as Jinja (STGE-less cross-check). */
const tempoColorJinjaFromLtarf = (eid) =>
  `{% set l = states('${eid}') | upper %}{{ 'blue' if 'BLEU' in l else 'grey' if 'BLANC' in l else 'red' if 'ROUGE' in l else 'disabled' }}`;

const TEMPO_KNOWN_JINJA = `['bleu', 'blanc', 'rouge']`;

/** Overview Tempo hero row (tempo tariff + RTE Tempo present only):
 *  Aujourd'hui + Demain color cards and a live HC/HP chip with the next
 *  switch time. Mushroom template cards when available; markdown + tile
 *  fallback otherwise. Returns an array of cards or null.
 */
function tempoHeroCards(ctx) {
  const { discovery: d, deps, t } = ctx;
  const rte = d.rte;
  if (d.tariff !== "tempo" || !rte || !rte.present) return null;
  const e = rte.entities;
  const cards = [];
  if (deps.mushroom) {
    // Same unknown-guard as the "Demain" card: on HA restart / RTE API outage
    // couleur_actuelle is 'unknown'/'unavailable' and must not render verbatim.
    const todayVal = e.couleurVisuel
      ? `{{ states('${e.couleurVisuel}') }} {{ states('${e.couleur}') }}`
      : `{{ states('${e.couleur}') }}`;
    const secToday =
      `{% if states('${e.couleur}') | lower in ${TEMPO_KNOWN_JINJA} %}${todayVal}` +
      `{% else %}${t("hero.today_unknown")}{% endif %}`;
    const tomorrowVal = e.prochaineVisuel
      ? `{{ states('${e.prochaineVisuel}') }} {{ states('${e.prochaine}') }}`
      : `{{ states('${e.prochaine}') }}`;
    const today = {
      type: "custom:mushroom-template-card",
      entity: e.couleur,
      primary: t("tariff.today"),
      secondary: secToday,
      icon: "mdi:lightning-bolt",
      icon_color: tempoColorJinjaFromEntity(e.couleur),
      tap_action: { action: "more-info" },
    };
    const tomorrow = {
      type: "custom:mushroom-template-card",
      entity: e.prochaine,
      primary: t("tariff.tomorrow"),
      secondary:
        `{% if states('${e.prochaine}') | lower in ${TEMPO_KNOWN_JINJA} %}${tomorrowVal}` +
        `{% else %}${t("hero.tomorrow_unknown")}{% endif %}`,
      icon: "mdi:calendar",
      icon_color: tempoColorJinjaFromEntity(e.prochaine),
      // badge only while RTE has not published tomorrow's color yet (~10:40)
      badge_icon: `{% if states('${e.prochaine}') | lower not in ${TEMPO_KNOWN_JINJA} %}mdi:help{% endif %}`,
      badge_color: "grey",
      tap_action: { action: "more-info" },
    };
    // v1.2: today's Tempo color as a card accent — on "Aujourd'hui" ONLY
    // (tomorrow stays plain — restraint). Jinja card_mod style #1 of the
    // overview budget (R2).
    cards.push({
      type: "horizontal-stack",
      cards: [withCardMod(deps, today, tempoAccentCardModStyle(e.couleur)), tomorrow],
    });
    if (e.hc) {
      const other = `{{ '${t("tariff.hp")}' if is_state('${e.hc}', 'on') else '${t("tariff.hc")}' }}`;
      cards.push({
        type: "custom:mushroom-template-card",
        entity: e.hc,
        primary: `{{ '${t("tariff.hc")}' if is_state('${e.hc}', 'on') else '${t("tariff.hp")}' }}`,
        // absolute local time, not time_until(): HA renders time_until in
        // English only ("2 hours"), which reads wrong on a French dashboard.
        secondary: e.hcChangement
          ? `{% set nxt = states('${e.hcChangement}') | as_datetime %}` +
            `{% if nxt %}→ ${other} ${t("hero.at")} {{ (nxt | as_local).strftime('%H:%M') }}{% endif %}`
          : "",
        icon: `{{ 'mdi:weather-night' if is_state('${e.hc}', 'on') else 'mdi:weather-sunny' }}`,
        icon_color: `{{ 'teal' if is_state('${e.hc}', 'on') else 'amber' }}`,
        tap_action: { action: "more-info" },
      });
    }
    return cards;
  }
  // Fallback (mushroom absent): live markdown + a tile chip for HC/HP.
  const lines = [];
  const vToday = e.couleurVisuel ? `{{ states('${e.couleurVisuel}') }} ` : "";
  lines.push(
    `## ${t("tariff.today")} : {% if states('${e.couleur}') | lower in ${TEMPO_KNOWN_JINJA} %}` +
    `${vToday}**{{ states('${e.couleur}') }}**{% else %}${t("hero.today_unknown")}{% endif %}`
  );
  const vTom = e.prochaineVisuel ? `{{ states('${e.prochaineVisuel}') }} ` : "";
  lines.push(
    `${t("tariff.tomorrow")} : {% if states('${e.prochaine}') | lower in ${TEMPO_KNOWN_JINJA} %}` +
    `${vTom}**{{ states('${e.prochaine}') }}**{% else %}${t("hero.tomorrow_unknown")}{% endif %}`
  );
  if (e.hc) {
    let l = `{{ '${t("tariff.hc")}' if is_state('${e.hc}', 'on') else '${t("tariff.hp")}' }}`;
    if (e.hcChangement) {
      l +=
        `{% set nxt = states('${e.hcChangement}') | as_datetime %}{% if nxt %} — ` +
        `→ {{ '${t("tariff.hp")}' if is_state('${e.hc}', 'on') else '${t("tariff.hc")}' }} ` +
        `${t("hero.at")} {{ (nxt | as_local).strftime('%H:%M') }}{% endif %}`;
    }
    lines.push("", l);
  }
  cards.push({ type: "markdown", content: lines.join("\n") });
  if (e.hc) {
    cards.push({ type: "tile", entity: e.hc, name: `${t("tariff.hc")} / ${t("tariff.hp")}`, color: "teal" });
  }
  return cards;
}

/** Mushroom restyle of the tariff badge (LTARF primary, contract info
 *  secondary, tariff-aware icon color). Null when no LTARF/NGTF resolved.
 */
function mushroomContractCard(ctx) {
  const { discovery: d, deps, t } = ctx;
  // Self-guard like every other mushroom-emitting builder — call sites also
  // guard, but the invariant (never emit custom:mushroom-* when the element
  // is absent) must not depend on them.
  if (!deps.mushroom) return null;
  const m = d.map;
  const eid = m.current_price ?? m.current_tarif;
  if (!eid) return null;
  const info = [];
  if (m.current_tarif) {
    let c = `${t("tariff.contract")} : ${shownJinja(m.current_tarif)}`;
    // is_number guard: PREF 'unavailable' (meter offline) must not render
    // "(unavailable kVA)" verbatim — drop the suffix instead.
    if (m.available_power) {
      c += `{% if states('${m.available_power}') | is_number %} ({{ states('${m.available_power}') }} kVA){% endif %}`;
    }
    info.push(c);
  }
  if (m.current_index_tarif) info.push(`${t("tariff.current_index")} ${shownJinja(m.current_index_tarif, "", "n°")}`);
  let iconColor = "blue";
  if (d.tariff === "tempo") iconColor = tempoColorJinjaFromLtarf(eid);
  else if (d.tariff === "hchp" || d.tariff === "hchp+") {
    iconColor = `{% set l = states('${eid}') | upper %}{{ 'teal' if 'HC' in l or 'CREUSE' in l else 'amber' }}`;
  }
  return {
    type: "custom:mushroom-template-card",
    entity: eid,
    primary: shownJinja(eid),
    secondary: info.join(" — "),
    icon: "mdi:transmission-tower",
    icon_color: iconColor,
    tap_action: { action: "more-info" },
  };
}

/** Details "Carte d'identité du compteur": every identity/contract field with
 *  a human explanation (i18n). Mushroom template cards when available, a
 *  markdown fact sheet otherwise.
 */
function identityCards(ctx) {
  const { discovery: d, deps, t } = ctx;
  const m = d.map;
  const fields = [
    { prop: "site_id", label: t("id.prm"), expl: t("expl.prm"), icon: "mdi:identifier", color: "blue" },
    { prop: "meter_serial_number", label: t("id.adsc"), expl: t("expl.adsc"), icon: "mdi:barcode", color: "blue-grey" },
    { prop: "software_revision", label: t("id.vtic"), expl: t("expl.vtic"), icon: "mdi:chip", color: "purple" },
    { prop: "available_power", label: t("id.pref"), expl: t("expl.pref"), icon: "mdi:speedometer", color: "amber", unit: " kVA" },
    { prop: "power_threshold", label: t("id.pcoup"), expl: t("expl.pcoup"), icon: "mdi:flash-off", color: "red", unit: " kVA" },
    { prop: "relais", label: t("id.relais"), expl: t("expl.relais"), icon: "mdi:electric-switch", color: "teal" },
    { prop: "current_summ_delivered", label: t("id.east"), expl: t("expl.east"), icon: "mdi:counter", color: "green", unit: " kWh" },
  ].filter((f) => m[f.prop]);
  if (!fields.length) return null;
  if (deps.mushroom) {
    return {
      type: "vertical-stack",
      cards: [
        { type: "markdown", content: `## 🪪 ${t("group.identity_card")}` },
        ...fields.map((f) => ({
          type: "custom:mushroom-template-card",
          entity: m[f.prop],
          primary: f.label,
          secondary: `${shownJinja(m[f.prop], f.unit ?? "")}\n${f.expl}`,
          multiline_secondary: true,
          icon: f.icon,
          icon_color: f.color,
          tap_action: { action: "more-info" },
        })),
      ],
    };
  }
  const lines = [];
  for (const f of fields) {
    lines.push(`**${f.label}** : ${shownJinja(m[f.prop], f.unit ?? "")}  `);
    lines.push(`*${f.expl}*`, "");
  }
  return { type: "markdown", title: `🪪 ${t("group.identity_card")}`, content: lines.join("\n") };
}

/** Blue days of the Tempo cycle (1 September -> 31 August) that holds `now`:
 *  22 red and 43 white days are fixed and blue takes the rest — 300, or 301
 *  when the cycle holds a 29 February. */
export function tempoBlueDays(now = Date.now()) {
  const d = new Date(now);
  const endYear = d.getMonth() >= 8 ? d.getFullYear() + 1 : d.getFullYear();
  return (endYear % 4 === 0 && endYear % 100 !== 0) || endYear % 400 === 0 ? 301 : 300;
}

/** Details "Mon cycle Tempo" (tempo + RTE Tempo only): days placed vs the
 *  official yearly quotas (300 or 301 blue / 43 white / 22 red, cycle
 *  Sep 1 -> Aug 31) with true colors, plus the next cycle reset as a
 *  relative date.
 */
function tempoCycleCard(ctx) {
  const { discovery: d, deps, t } = ctx;
  const rte = d.rte;
  if (d.tariff !== "tempo" || !rte || !rte.present) return null;
  const e = rte.entities;
  const QUOTA = { bleu: tempoBlueDays(ctx.now), blanc: 43, rouge: 22 };
  const MUSH_COLOR = { bleu: "blue", blanc: "grey", rouge: "red" };
  const EMOJI = { bleu: "🔵", blanc: "⚪", rouge: "🔴" };
  const colors = ["bleu", "blanc", "rouge"].filter((c) => e.joursPlaces[c]);
  if (!colors.length && !e.reinit) return null;
  // Absolute date + a localized "dans N jour(s)" — time_until() is skipped on
  // purpose: HA renders its output in English only ("2 days" on a fr UI).
  const reinitJinja = e.reinit
    ? `{% set r = states('${e.reinit}') | as_datetime %}` +
      `{% if r %}{{ (r | as_local).strftime('%d/%m/%Y') }}` +
      `{% set dj = ((r | as_local).date() - now().date()).days %}` +
      `{% if dj > 0 %} (${t("hero.in")} {{ dj }} ${t("cycle.days")}){% endif %}{% endif %}`
    : null;
  // "—" (not "0") when a counter is unknown/unavailable: `| int(0)` would make
  // missing data read like real start-of-cycle data.
  const placedJinja = (eid) =>
    `{% if states('${eid}') | is_number %}{{ states('${eid}') | int }}{% else %}—{% endif %}`;
  if (deps.mushroom) {
    const cards = [{ type: "markdown", content: `## 🗓️ ${t("group.tempo_cycle")}` }];
    for (const c of colors) {
      cards.push({
        type: "custom:mushroom-template-card",
        entity: e.joursPlaces[c],
        primary: t(`cycle.${c}`),
        secondary: `${placedJinja(e.joursPlaces[c])} / ${QUOTA[c]} ${t("cycle.days_placed")}`,
        icon: "mdi:circle",
        icon_color: MUSH_COLOR[c],
        tap_action: { action: "more-info" },
      });
    }
    if (reinitJinja) {
      cards.push({
        type: "custom:mushroom-template-card",
        entity: e.reinit,
        primary: t("cycle.reset"),
        secondary: reinitJinja,
        icon: "mdi:calendar-refresh",
        icon_color: "grey",
        tap_action: { action: "more-info" },
      });
    }
    return { type: "vertical-stack", cards };
  }
  const lines = [`| | |`, `|---|---|`];
  for (const c of colors) {
    lines.push(
      `| ${EMOJI[c]} ${t(`cycle.${c}`)} | ${placedJinja(e.joursPlaces[c])} / ${QUOTA[c]} ${t("cycle.days_placed")} |`
    );
  }
  const extra = [];
  if (reinitJinja) extra.push(`${t("cycle.reset")} : ${reinitJinja}`);
  extra.push(`*${t("cycle.reset_expl")}*`);
  return {
    type: "markdown",
    title: `🗓️ ${t("group.tempo_cycle")}`,
    content: [...lines, "", ...extra].join("\n"),
  };
}

/** Details "Mes tarifs": markdown table of the CONFIGURED prices with the
 *  currently-billed period highlighted (bold + ⚡). Current-period source:
 *  RTE Tempo (color + HC/HP binary) when present, LTARF otherwise.
 */
/* ── v1.4 (D1/D2) price presentation helpers ─────────────────────────── */
const fmtNum = (n, lang, digits) => {
  const s = Number(n).toFixed(digits);
  return lang === "fr" ? s.replace(".", ",") : s;
};
const fmtDate = (iso, lang) =>
  (lang === "fr" && /^\d{4}-\d{2}-\d{2}$/.test(String(iso)) ? String(iso).split("-").reverse().join("/") : String(iso));

/** Flat [{key, label, price}] rows of the resolved prices for the detected
 *  tariff (tempo keys, hc/hp, base). Only finite, positive prices survive. */
function priceRows(ctx) {
  const { discovery: d, t } = ctx;
  const p = ctx.pricing && ctx.pricing.prices;
  if (!p || typeof p !== "object") return [];
  const ok = (v) => Number.isFinite(Number(v)) && Number(v) > 0;
  if (d.tariff === "tempo") {
    const tp = p.tempo || {};
    return TEMPO_KEYS.filter((k) => ok(tp[k])).map((k) => ({ key: k, label: t(`tempo.${k}`), price: Number(tp[k]) }));
  }
  if (d.tariff === "hchp" || d.tariff === "hchp+") {
    return [
      { key: "hc", label: t("tariff.hc"), price: Number(p.hc) },
      { key: "hp", label: t("tariff.hp"), price: Number(p.hp) },
    ].filter((r) => ok(r.price));
  }
  return ok(p.base) ? [{ key: "base", label: t("tariff.base"), price: Number(p.base) }] : [];
}

/** Current-period Jinja: { setup, condFor(key) } — RTE (tempo) > LTARF > NTARF > null.
 *  Shared by the subscription card, the price chips and the Details table. */
function currentPeriodJinja(ctx) {
  const { discovery: d } = ctx;
  const m = d.map;
  const rte = d.rte && d.rte.present ? d.rte.entities : null;
  // fix round 1: an unknown / unavailable period source highlights NOTHING
  // (`hcok` / `lok` guards) — before, HP was shown as current by default.
  if (d.tariff === "tempo" && rte && rte.couleur && rte.hc) {
    return {
      setup: `{% set c = states('${rte.couleur}') | lower %}{% set hc = is_state('${rte.hc}', 'on') %}{% set hcok = states('${rte.hc}') in ['on', 'off'] %}`,
      condFor: (k) => { const [h, c] = k.split("_"); return `c == '${c}' and hcok and ${h === "hc" ? "hc" : "not hc"}`; },
    };
  }
  if (m.current_price) {
    const setup = `{% set l = states('${m.current_price}') | upper %}{% set lok = l not in ['UNKNOWN', 'UNAVAILABLE', ''] %}{% set lhc = 'HC' in l or 'CREUSE' in l %}`;
    if (d.tariff === "tempo") {
      return { setup, condFor: (k) => { const [h, c] = k.split("_"); return `'${c.toUpperCase()}' in l and ${h === "hc" ? "lhc" : "not lhc"}`; } };
    }
    if (d.tariff === "hchp" || d.tariff === "hchp+") return { setup, condFor: (k) => (k === "hc" ? "lhc" : "lok and not lhc") };
    return { setup: "", condFor: () => "true" };
  }
  if (m.current_index_tarif && d.tariff !== "base") {
    const idx = d.tariff === "tempo" ? TEMPO_KEYS : ["hc", "hp"];
    return { setup: `{% set n = states('${m.current_index_tarif}') | int(0) %}`, condFor: (k) => `n == ${idx.indexOf(k) + 1}` };
  }
  return d.tariff === "base" ? { setup: "", condFor: () => "true" } : { setup: "", condFor: null };
}

/** Entity a price template should re-render on: LTARF, else RTE colour, else PREF. */
function priceTemplateEntity(ctx) {
  const d = ctx.discovery;
  const m = d.map;
  const rte = d.rte && d.rte.present ? d.rte.entities : null;
  return m.current_price || (d.tariff === "tempo" && rte && rte.couleur) || m.available_power || null;
}

/** Details « Mes tarifs »: table of resolved prices with the current period
 *  highlighted, subscription below the table, then source and supplier lines. */
function pricesTableCard(ctx) {
  const { discovery: d, t, lang, pricing, hass } = ctx;
  const p = pricing && pricing.prices;
  if (!p) return null;
  const m = d.map;
  const { setup, condFor } = currentPeriodJinja(ctx);
  const rows = priceRows(ctx).map((r) => ({ ...r, cond: condFor ? condFor(r.key) : null }));
  if (!rows.length) return null;

  const lines = [];
  if (setup && condFor) lines.push(setup);
  lines.push(`| ${t("price.period")} | ${t("price.kwh")} |`, `|---|---|`);
  for (const r of rows) {
    const cell =
      r.cond === "true"
        ? `**⚡ ${r.label} — ${t("price.current")}**`
        : r.cond
          ? `{% if ${r.cond} %}**⚡ ${r.label} — ${t("price.current")}**{% else %}${r.label}{% endif %}`
          : r.label;
    lines.push(`| ${cell} | ${fmtNum(r.price, lang, 4)} |`);
  }
  // Below the table, not as a row: the value column is headed €/kWh and the
  // subscription is €/month — a table row would sit under the wrong unit.
  const sub = Number(p.subscription_monthly);
  if (Number.isFinite(sub) && sub > 0) lines.push("", `${t("price.subscription")} : **${fmtNum(sub, lang, 2)}**`);
  // v1.4: provenance (grid date + PDF link / Energy dashboard / `prices`).
  const gm = pricing.grid_meta;
  if ((pricing.source === "grid" || pricing.source === "bundled") && gm) {
    lines.push("", t(pricing.source === "grid" ? "price.src_grid" : "price.src_bundled",
      { date: fmtDate(gm.applicable_from, lang), url: gm.source_url, link: gm.publisher || "PDF" }));
  } else if (pricing.source === "energy") lines.push("", t("price.src_energy"));
  else if (pricing.source === "user") lines.push("", t("price.src_user"));
  if (pricing.supplier_assumed) {
    const ngtf = stateOf(hass, m.current_tarif);
    lines.push("", t("price.supplier_unknown", { ngtf: ngtf && ngtf !== "unknown" && ngtf !== "unavailable" ? ngtf : "?" }));
  }
  return { type: "markdown", title: `💶 ${t("group.prices")}`, content: lines.join("\n") };
}

/** Overview « Mon abonnement » (v1.4 D2a): supplier · option · kVA, monthly
 *  and yearly subscription, current-period kWh price (Jinja), source line and
 *  the « supplier presumed » notice. Mushroom template card, markdown fallback. */
function subscriptionCard(ctx) {
  const { discovery: d, deps, t, lang, pricing } = ctx;
  const p = pricing && pricing.prices;
  if (!p) return null;
  const gm = pricing.grid_meta;
  const fromGrid = (pricing.source === "grid" || pricing.source === "bundled") && gm;
  const hasOptionLabel = !!GRID_OPTION_FOR[d.tariff] || d.tariff === "hchp+";
  const optionLabel = t(hasOptionLabel ? `sub.option_${d.tariff}` : "sub.option_unknown");
  const kva = fromGrid ? (gm.kva ? `${gm.kva} kVA` : null)
    : (d.prefVA ? `${Math.round(d.prefVA / 1000)} kVA` : null);
  const title = fromGrid
    ? [gm.supplier_label, optionLabel, kva].filter(Boolean).join(" · ")
    : [t(pricing.source === "energy" ? "sub.title_energy" : "sub.title_user"), optionLabel, kva].filter(Boolean).join(" · ");

  const lines = [];
  const sub = Number(p.subscription_monthly);
  if (Number.isFinite(sub) && sub > 0) {
    const vals = { m: fmtNum(sub, lang, 2), y: fmtNum(sub * 12, lang, 2) };
    lines.push(t(fromGrid && gm.taxes_included ? "sub.monthly" : "sub.monthly_plain", vals));
  }
  const rows = priceRows(ctx);
  const { setup, condFor } = currentPeriodJinja(ctx);
  const priceText = (r) => `${r.label} → ${fmtNum(r.price, lang, 4)} ${t("sub.per_kwh")}`;
  if (rows.length === 1 && rows[0].key === "base") {
    lines.push(`${t("sub.now")} ${priceText(rows[0])}`);
  } else if (condFor && rows.length) {
    const branches = rows.map((r, i) => `{% ${i ? "elif" : "if"} ${condFor(r.key)} %}${priceText(r)}`).join("");
    lines.push(`${setup}${t("sub.now")} ${branches}{% else %}—{% endif %}`);
  }
  let srcLine = "";
  let srcMd = "";
  if (fromGrid) {
    const date = fmtDate(gm.applicable_from, lang);
    const src = gm.publisher || "EDF";
    srcLine = t(pricing.source === "grid" ? "sub.src_grid" : "sub.src_bundled", { date, src });
    // markdown variant: turn « source EDF » into a link to the published grid
    const linked = (w) => `[${w}](${gm.source_url})`;
    srcMd = pricing.source === "grid"
      ? srcLine.replace(`source ${src}`, linked).replace(`${src} grid`, linked)
      : `[${srcLine}](${gm.source_url})`;
  } else {
    srcLine = t(pricing.source === "energy" ? "sub.src_energy" : "sub.src_user");
    srcMd = srcLine;
  }
  lines.push(srcLine);
  if (pricing.supplier_assumed) lines.push(t("sub.assumed"));

  if (deps.mushroom) {
    const card = {
      type: "custom:mushroom-template-card",
      primary: title,
      secondary: lines.join("\n"),
      multiline_secondary: true,
      icon: "mdi:file-sign",
      icon_color: "blue",
    };
    const eid = priceTemplateEntity(ctx);
    if (eid) card.entity = eid;
    if (pricing.supplier_assumed) {
      card.badge_icon = "mdi:help-circle-outline";
      card.badge_color = "amber";
    }
    card.tap_action = fromGrid
      ? { action: "url", url_path: gm.source_url }
      : pricing.source === "energy"
        ? { action: "navigate", navigation_path: "/energy" }
        : { action: "none" };
    return card;
  }
  const md = [`**${title}**`];
  // markdown: the same lines, the source and the notice in italics
  const body = lines.slice(0, lines.length - (pricing.supplier_assumed ? 2 : 1));
  md.push(...body, `*${srcMd}*`);
  if (pricing.supplier_assumed) md.push(`*${t("sub.assumed")}*`);
  return { type: "markdown", title: `💶 ${t("card.subscription")}`, content: md.join("\n\n") };
}
function subscriptionCaption(ctx) {
  const src = ctx.pricing && ctx.pricing.source;
  if (!src) return "";
  return ctx.t(src === "energy" ? "expl.subscription_energy" : src === "user" ? "expl.subscription_user" : "expl.subscription_grid");
}

/** Overview invitation when nothing could be priced for a reason the user can
 *  fix (supplier unknown on BASE / HC-HP, no public grid, `supplier: other`,
 *  `tariff_source: off`, PREF missing on a per-kVA grid). Only `bad_prices`
 *  (already a warning card) and `none` stay silent. */
const INVITE_KEY_FOR_REASON = {
  supplier_unknown: "invite.trv",
  no_grid_option: "invite.generic",
  supplier_other: "invite.generic",
  off: "invite.generic",
  no_grid: "invite.generic",
  grid_no_prices: "invite.no_pref",
};
function invitationCard(ctx) {
  const { t, pricing, discovery: d } = ctx;
  if (!pricing || pricing.source !== null) return null;
  if (pricing.reason === "prices_mismatch") return markdownWarning(t, t("warn.prices_tariff_mismatch", { tariff: d.tariff }));
  const key = INVITE_KEY_FOR_REASON[pricing.reason];
  if (!key) return null;
  return { type: "markdown", title: t("invite.title"), content: t(key) };
}

/** Energy view « Prix du kWh » chips (v1.4 D2b): one chip per period, the
 *  current one prefixed with ⚡. Mushroom chips card, markdown fallback. */
const PRICE_CHIP_COLOR = {
  hc_bleu: "blue", hp_bleu: "blue", hc_blanc: "grey", hp_blanc: "grey", hc_rouge: "red", hp_rouge: "red",
  hc: "teal", hp: "amber", base: "blue",
};
function priceChipsCard(ctx) {
  const { deps, t, lang } = ctx;
  const rows = priceRows(ctx);
  if (!rows.length) return null;
  const { setup, condFor } = currentPeriodJinja(ctx);
  const label = (r) => `${r.label} ${fmtNum(r.price, lang, 4)} €`;
  const cond = (r) => (condFor ? condFor(r.key) : null);
  if (deps.mushroom) {
    const eid = priceTemplateEntity(ctx);
    return {
      type: "custom:mushroom-chips-card",
      alignment: "start",
      chips: rows.map((r) => {
        const c = cond(r);
        const chip = {
          type: "template",
          content: c === "true" ? `⚡ ${label(r)}` : c ? `${setup}{{ '⚡ ' if (${c}) else '' }}${label(r)}` : label(r),
          icon: "mdi:circle",
          icon_color: PRICE_CHIP_COLOR[r.key] || "blue",
          tap_action: { action: "more-info" },
        };
        if (eid) chip.entity = eid;
        return chip;
      }),
    };
  }
  const parts = rows.map((r) => {
    const c = cond(r);
    if (c === "true") return `**⚡ ${label(r)}**`;
    return c ? `{% if ${c} %}**⚡ ${label(r)}**{% else %}${label(r)}{% endif %}` : label(r);
  });
  return { type: "markdown", title: `💶 ${t("card.kwh_prices")}`, content: `${condFor ? setup : ""}${parts.join(" · ")}` };
}

/** Details "Records" (mono): SMAXSN / SMAXSN-1 with their share of the
 *  subscribed power (PREF) and a plain-words explanation.
 */
function recordsPedagogicCard(ctx) {
  const { discovery: d, t } = ctx;
  if (d.isTri) return null;
  const m = d.map;
  if (!m.active_power_max && !m.drawn_v_a_max_n1) return null;
  const lines = [];
  const n = wattsModelOf(ctx);
  if (m.available_power) lines.push(`{% set pref = states('${m.available_power}') | float(0) * 1000 %}`);
  const rec = (eid, label) =>
    `**${label}** : ${wattsVaLabelJinja(eid, n)}` +
    (m.available_power
      ? `{% if pref > 0 and is_number(states('${eid}')) %} — {{ (100 * states('${eid}') | float(0) / pref) | round }} % ${t("records.of_pref")}{% endif %}`
      : "");
  if (m.active_power_max) lines.push(rec(m.active_power_max, `SMAXSN — ${t("row.pmax_day")}`), "");
  if (m.drawn_v_a_max_n1) lines.push(rec(m.drawn_v_a_max_n1, `SMAXSN-1 — ${t("row.pmax_yesterday")}`), "");
  lines.push(`*${t("records.explain")}*`);
  return { type: "markdown", title: t("card.records"), content: lines.join("\n") };
}

/** Overview relays markdown (RELAIS bitfield, 8 virtual dry contacts). */
function relaysJinja(ctx) {
  const m = ctx.discovery.map;
  const t = ctx.t;
  if (!m.relais) return null;
  const lines = [
    `{% set r = states('${m.relais}') | int(default=-1) %}`,
    `{% set names = ${t("relay.assign")} %}`,
    `{% if r < 0 %}⚪ ${t("chip.relays_short")} — ${t("chip.unknown")}{% else %}`,
    `{% for i in range(8) %}`,
    `**${t("relay.title")} {{ i + 1 }}** ({{ names[i] }}) : {{ '${t("relay.closed")}' if (r // 2**i) % 2 else '${t("relay.open")}' }}`,
    `{% endfor %}`,
    `{% endif %}`,
  ].join("\n");
  return { type: "markdown", title: t("card.relays"), content: lines };
}

/** Details view: full STGE decode. The whole table sits behind the
 *  `stge < 0` gate (same -1 prelude as the overview chips): an unavailable
 *  register shows one ⚪ "état inconnu" line + the raw state instead of a
 *  silent all-OK decode. */
function stgeFullDecodeJinja(ctx) {
  const m = ctx.discovery.map;
  const t = ctx.t;
  if (!m.status_register) return null;
  const row = (label, expr) => `| ${label} | ${expr} |`;
  const content = [
    stgeSet(m.status_register),
    `{% if stge < 0 %}⚪ ${t("chip.unknown_all")}`,
    ``,
    `${t("stge.raw")} : \`{{ states('${m.status_register}') }}\``,
    `{% else %}`,
    `{% set tempo = ['—', '🔵 BLEU', '⚪ BLANC', '🔴 ROUGE'] %}`,
    `| | |`,
    `|---|---|`,
    row(t("stge.contact_sec"), `{{ '${t("stge.open")}' if ${STGE_BIT(0)} else '${t("stge.closed")}' }}`),
    row(t("stge.cutoff"), `{{ ${t("stge.cutoff_labels")}[${STGE_FIELD(1, 3)}] }}`),
    row(t("stge.cache_bornes"), `{{ '${t("stge.open")}' if ${STGE_BIT(4)} else '${t("stge.closed")}' }}`),
    row(t("stge.overvoltage_row"), `{{ ${t("stge.bool_labels")}[${STGE_BIT(6)}] }}`),
    row(t("stge.overpower_row"), `{{ ${t("stge.bool_labels")}[${STGE_BIT(7)}] }}`),
    row(t("stge.producer"), `{{ ${t("stge.producer_labels")}[${STGE_BIT(8)}] }}`),
    row(t("stge.energy_dir"), `{{ ${t("stge.energy_dir_labels")}[${STGE_BIT(9)}] }}`),
    row(t("stge.supplier_tariff"), `index {{ ${STGE_FIELD(10, 4)} + 1 }}`),
    row(t("stge.distributor_tariff"), `index {{ ${STGE_FIELD(14, 2)} + 1 }}`),
    row(t("stge.clock"), `{{ ${t("stge.clock_labels")}[${STGE_BIT(16)}] }}`),
    row(t("stge.tic_mode"), `{{ ${t("stge.tic_labels")}[${STGE_BIT(17)}] }}`),
    row(t("stge.euridis"), `{{ ${t("stge.euridis_labels")}[${STGE_FIELD(19, 2)}] }}`),
    row(t("stge.cpl"), `{{ ${t("stge.cpl_labels")}[${STGE_FIELD(21, 2)}] }}`),
    row(t("stge.cpl_sync"), `{{ ${t("stge.cpl_sync_labels")}[${STGE_BIT(23)}] }}`),
    row(t("stge.tempo_today"), `{{ tempo[${STGE_FIELD(24, 2)}] }}`),
    row(t("stge.tempo_tomorrow"), `{{ tempo[${STGE_FIELD(26, 2)}] }}`),
    row(t("stge.peak_notice"), `{{ ${t("stge.peak_labels")}[${STGE_FIELD(28, 2)}] }}`),
    row(t("stge.peak"), `{{ ${t("stge.peak_labels")}[${STGE_FIELD(30, 2)}] }}`),
    row(t("stge.raw"), `\`{{ states('${m.status_register}') }}\``),
    `{% endif %}`,
  ].join("\n");
  return { type: "markdown", title: t("group.stge"), content };
}

/* ════════════════════════════════════════════════════════════════════════
 * SECTION 7 — card builders (with built-in fallbacks; never emit an absent
 * custom: card)
 * ════════════════════════════════════════════════════════════════════════ */

function markdownWarning(t, body) {
  return { type: "markdown", title: t("warn.title"), content: body };
}

/** Localized setup-failure markdown for a failed discovery, reason-aware:
 *  - no_enabled_entities: a pinned device whose entities are ALL disabled
 *    (the real disabled-ZHA-twin, G8) — very different advice from "not paired";
 *  - bad_device_id: pinned id matches nothing (typo);
 *  - default: no LiXee device found at all.
 */
function setupFailureBody(d, t) {
  const list = d.candidates && d.candidates.length
    ? d.candidates.map((c) => `\`${c}\``).join(", ")
    : t("warn.none");
  switch (d.reason) {
    case "no_enabled_entities":
      return `${t("warn.pinned_no_entities_title")}\n\n${t("warn.pinned_no_entities_body", { id: d.pinnedId, list })}`;
    case "bad_device_id":
      return `${t("warn.bad_device_id_title")}\n\n${t("warn.bad_device_id_body", { id: d.pinnedId, list })}`;
    default:
      return `${t("warn.no_device_title")}\n\n${t("warn.no_device_body")}`;
  }
}

/** Shared gate for every view strategy. The standalone views the README
 *  advertises (strategy: {type: custom:zlinky-power} …) run their own
 *  discovery, so they must apply the same failure/historique gates as the
 *  dashboard strategy instead of rendering a handful of empty cards.
 */
function setupBlockerView(ctx) {
  const { discovery: d, options, t } = ctx;
  if (!d.found) return wrapView([markdownWarning(t, setupFailureBody(d, t))], options);
  if (d.isHistorique && !d.isStandard) {
    return wrapView(
      [markdownWarning(t, `${t("warn.historique_title")}\n\n${t("warn.historique_body")}`)],
      options
    );
  }
  return null;
}

function depsWarningCard(ctx) {
  const { deps, options, t } = ctx;
  const missing = [];
  if (!deps.miniGraph && options.use_mini_graph !== false) missing.push(t("warn.missing_mini_graph"));
  if (!deps.plotly && options.use_plotly !== false) missing.push(t("warn.missing_plotly"));
  if (!deps.mushroom && options.use_mushroom !== false) missing.push(t("warn.missing_mushroom"));
  if (!deps.cardMod && options.use_card_mod !== false) missing.push(t("warn.missing_card_mod"));
  if (!missing.length) return null;
  return markdownWarning(t, `${t("warn.missing_cards_intro")}\n${missing.join("\n")}`);
}

function missingEntitiesCard(ctx, props) {
  const present = props.filter((p) => !ctx.discovery.map[p]);
  if (!present.length) return null;
  const t = ctx.t;
  const lines = present.map((p) => `- \`${p}\``);
  return {
    type: "markdown",
    title: t("warn.missing_entities"),
    content: `${t("warn.missing_entities_intro")}\n${lines.join("\n")}`,
  };
}

/** Threshold colors derived from PREF (DESIGN §4 global notes).
 *  v1.3 (§0.3): warn = 60 % and crit = 85 % of max (6000 -> 3600 / 5100;
 *  null -> 9000 / 5400 / 7650). The big-number pulse keeps 0.75 * prefVA. */
export function thresholds(prefVA) {
  const max = prefVA || 9000;
  return { max, warn: Math.round(0.6 * max), crit: Math.round(0.85 * max) };
}

/** True when the scale is the contract (PREF) or the user's own gauge_max:
 *  only then do "60 % / 85 %" mean anything. Without either, 9000 VA is a
 *  drawing scale and not a limit, so nothing is coloured as a warning. */
function powerScaleKnown(ctx) {
  const userMax = Number(ctx.options.gauge_max);
  return (Number.isFinite(userMax) && userMax > 0) || Boolean(ctx.discovery.prefVA);
}

/** Gauge / hero graph ceiling: gauge_max option (coerced), else PREF, else
 *  9000 VA — validateOptions emits the warning for a bad gauge_max. */
function powerMax(ctx) {
  const userMax = Number(ctx.options.gauge_max);
  return Number.isFinite(userMax) && userMax > 0 ? userMax : thresholds(ctx.discovery.prefVA).max;
}

/* ── v1.4 (D0b): watts everywhere a VA instant value used to be shown ──────
 * Jinja: `([ (s|float)**2 - N**2, 0 ] | max) | sqrt | round` — `max` is
 * applied to a LIST (never `x | max(0)`), `sqrt` is an HA filter, `round`
 * with precision 0 yields an int in HA. `is_number` guards unavailable /
 * unknown (renders "—"). N = 0 ⇒ W ≈ VA (the formula degenerates to |s|).
 * With an `active_power_entity` (user template sensor / auto-detected) the
 * watts are read from it and labelled "measured" instead of "≈".
 */
const JINJA_DASH = "—";

/** `{{ ≈ W }}` expression for a VA entity (no unit, no prefix). */
const wattsExprJinja = (sEid, n) =>
  isWattsCurve(n)
    ? `{% set s = states('${sEid}') %}{{ (${curveJinja("(s | float)", n)} | round) if is_number(s) else '${JINJA_DASH}' }}`
    : n > 0
    ? `{% set s = states('${sEid}') %}{{ (([ (s | float)**2 - ${n}**2, 0 ] | max) | sqrt | round) if is_number(s) else '${JINJA_DASH}' }}`
    : `{% set s = states('${sEid}') %}{{ (s | float | round) if is_number(s) else '${JINJA_DASH}' }}`;

/** "≈ NNN W" for a VA entity — prefix and unit INSIDE the conditional, so an
 *  unavailable / unknown sensor renders a bare "—" (never "≈ — W"). */
const wattsLabelJinja = (sEid, n) =>
  isWattsCurve(n)
    ? `{% set s = states('${sEid}') %}{{ ('≈ ' ~ (${curveJinja("(s | float)", n)} | round) ~ ' W') if is_number(s) else '${JINJA_DASH}' }}`
    : n > 0
    ? `{% set s = states('${sEid}') %}{{ ('≈ ' ~ (([ (s | float)**2 - ${n}**2, 0 ] | max) | sqrt | round) ~ ' W') if is_number(s) else '${JINJA_DASH}' }}`
    : `{% set s = states('${sEid}') %}{{ ('≈ ' ~ (s | float | round) ~ ' W') if is_number(s) else '${JINJA_DASH}' }}`;

/** "≈ NNN W (NNN VA)" for a VA entity, a single "—" when unavailable. */
const wattsVaLabelJinja = (sEid, n) => {
  const w = isWattsCurve(n) ? `(${curveJinja("(v | float)", n)} | round)`
    : n > 0 ? `(([ (v | float)**2 - ${n}**2, 0 ] | max) | sqrt | round)` : `(v | float | round)`;
  return `{% set v = states('${sEid}') %}{{ ('≈ ' ~ ${w} ~ ' W (' ~ (v | int) ~ ' VA)') if is_number(v) else '${JINJA_DASH}' }}`;
};

/** Primary text of a live power card: "≈ NNN W" (model) or "NNN W" (sensor);
 *  both render "—" when the source entity is unavailable / unknown. */
function wattsPrimaryJinja(ctx, sEid) {
  const pe = ctx.discovery.activePowerEntity;
  if (pe) return `{% set p = states('${pe}') %}{{ ((p | int) ~ ' W') if is_number(p) else '${JINJA_DASH}' }}`;
  return wattsLabelJinja(sEid, wattsModelOf(ctx));
}

/** Total line of the tri phase card: "≈ NNN W (NNN VA)" (model) or
 *  "NNN W (NNN VA)" (sensor), "—" when any source is unavailable. */
function totalWattsVaJinja(ctx, sEid) {
  const pe = ctx.discovery.activePowerEntity;
  if (!pe) return wattsVaLabelJinja(sEid, wattsModelOf(ctx));
  return `{% set p = states('${pe}') %}{% set v = states('${sEid}') %}` +
    `{{ ((p | int) ~ ' W (' ~ (v | int) ~ ' VA)') if is_number(p) and is_number(v) else '${JINJA_DASH}' }}`;
}

/** Per-phase watts in tri: P̂ᵢ = Sᵢ × (P̂_total / S_total) — proportional
 *  split, the model is only calibrated on the total (documented as such).
 *  Renders "≈ NNN W (NNN VA)" or "—" when the phase / total (/ W sensor)
 *  entity is unavailable or unknown — same guard as the total line. */
function phaseWattsExprJinja(ctx, phaseEid, totalEid) {
  const n = wattsModelOf(ctx);
  const pe = ctx.discovery.activePowerEntity;
  const pTotal = pe
    ? `(p | float)`
    : isWattsCurve(n) ? curveJinja("(st | float)", n)
    : `(([ (st | float)**2 - ${n}**2, 0 ] | max) | sqrt)`;
  const setP = pe ? `{% set p = states('${pe}') %}` : "";
  const okP = pe ? " and is_number(p)" : "";
  return `{% set st = states('${totalEid}') %}{% set si = states('${phaseEid}') %}${setP}` +
    `{% set ok = is_number(st) and is_number(si)${okP} and (st | float(0)) > 0 %}` +
    `{{ ('≈ ' ~ (((si | float) * ${pTotal} / (st | float)) | round) ~ ' W (' ~ (si | int) ~ ' VA)') if ok else '${JINJA_DASH}' }}`;
}

/** Decimal separator of a Jinja float: French readers get "0,83" (matches the
 *  fmtDec secondary), English keeps "0.83". */
const decJinja = (ctx) => (ctx.lang === "en" ? "" : " | replace('.', ',')");

/** cos φ live: estimated √(max(0, 1 − (N/S)²)) shown "≈", "—" when S ≤ N
 *  (model says P̂ = 0); measured P_entity / S (min 1, S > 0) with a sensor —
 *  "—" (never 0.0) when either sensor is unavailable / unknown. */
function cosPhiExprJinja(ctx, sEid) {
  const pe = ctx.discovery.activePowerEntity;
  const dec = decJinja(ctx);
  if (pe) {
    return `{% set s = states('${sEid}') %}{% set p = states('${pe}') %}` +
      `{{ (([(p | float) / (s | float), 1] | min) | round(2)${dec}) if is_number(s) and is_number(p) and (s | float(0)) > 0 else '${JINJA_DASH}' }}`;
  }
  const n = wattsModelOf(ctx);
  if (isWattsCurve(n)) {
    return `{% set s = states('${sEid}') | float(0) %}` +
      `{{ '≈ ' ~ ((([${curveJinja("s", n)} / s, 1] | min) | round(2))${dec}) if s > 0 else '${JINJA_DASH}' }}`;
  }
  return `{% set s = states('${sEid}') | float(0) %}` +
    `{{ '≈ ' ~ (((([1 - (${n} / s)**2, 0] | max) | sqrt) | round(2))${dec}) if s > ${n} else '${JINJA_DASH}' }}`;
}

/** The single watts explanation (fr/en) with the real N injected — one
 *  sentence about the model, one about the gauge (VA vs contract). */
function wattsExplanation(ctx) {
  const { discovery: d, t } = ctx;
  const na = d.nonActive || {};
  let s;
  if (d.activePowerEntity) s = t("expl.watts_entity", { entity: `\`${d.activePowerEntity}\`` });
  else if (na.source === "off") s = t("expl.watts_off");
  else if (na.source === "option") s = t("expl.watts_option", { n: Math.round(na.n) });
  else if (isWattsCurve(wattsModelOf(ctx))) s = t("expl.watts_curve", { err: Math.max(1, Math.round(na.curve.err * 100)) });
  else if (na.n > 0) s = t("expl.watts_model", { n: Math.round(na.n) });
  else s = t("expl.watts_nohistory");
  return `${s} ${t("expl.gauge_pct")}`;
}

/** Sparkline: mini-graph-card if available, built-in `sensor` card otherwise
 *  (single series) or `history-graph` (multi series).
 */
function sparklineCard(ctx, { name, icon, series, unit, hours = 24, extra = {} }) {
  const filtered = series.filter((s) => s.entity);
  if (!filtered.length) return null;
  if (ctx.deps.miniGraph) {
    const card = {
      type: "custom:mini-graph-card",
      name,
      icon,
      entities: filtered.map((s) => {
        const o = { entity: s.entity };
        if (s.name) o.name = s.name;
        if (s.color) o.color = s.color;
        for (const [k, v] of Object.entries(s.extra ?? {})) o[k] = v;
        return o;
      }),
      hours_to_show: hours,
      line_width: 2, // thin stroke everywhere (mini-graph default 5 is heavy); `extra` may override
      ...extra,
    };
    if (unit !== undefined) card.unit = unit;
    return card;
  }
  if (filtered.length === 1) {
    return { type: "sensor", entity: filtered[0].entity, name, icon, graph: "line", hours_to_show: hours };
  }
  return {
    type: "history-graph",
    title: name,
    hours_to_show: hours,
    entities: filtered.map((s) => (s.name ? { entity: s.entity, name: s.name } : { entity: s.entity })),
  };
}

/** Overview hero gauge — built-in, zero deps. v1.3 (B2): ALWAYS emitted in
 *  the "Ma puissance" hero (the mushroom big number is a complement, not a
 *  replacement); needle, min 0, max = gauge_max || PREF || 9000, severity
 *  green 0 / yellow 60 % / red 85 %.
 *  v1.4 (D0b): the gauge deliberately STAYS on the VA entity calibrated on
 *  the contract — that is what the breaker sees. The brief asked for a "%"
 *  label, but the built-in gauge card cannot evaluate a Jinja value and
 *  labelling raw VA as "%" would lie; the % of PREF is carried by the big
 *  number's secondary line and by the watts caption (expl.gauge_pct). */
function gaugeCard(ctx, { half = false } = {}) {
  const power = ctx.discovery.powerEntity;
  if (!power) return null;
  const th = thresholds(powerMax(ctx));
  return {
    type: "gauge",
    entity: power,
    name: ctx.t("card.instant_power"),
    unit: "VA",
    min: 0,
    max: th.max,
    needle: true,
    ...(powerScaleKnown(ctx) ? { severity: { green: 0, yellow: th.warn, red: th.crit } } : {}),
    // half width only when the mushroom big number sits beside it; alone it
    // takes the full section width (no blank right half).
    grid_options: { columns: half ? 6 : "full", rows: 4 },
  };
}

/** v1.3 big-number "now power" — mushroom complement beside the gauge (half
 *  width, same 4 rows). Secondary = share of the contract in Jinja
 *  (`power.share` / `power.over`) when PREF is known, else `power.no_pref`.
 *  Both `icon_color` (mushroom v4) and `color` (v5) carry the same Jinja with
 *  the warn/crit literals baked as numbers; `layout: vertical` +
 *  `fill_container` (v4) and `vertical: true` (v5) for the compat matrix.
 *  The pulse animation (Jinja card_mod style #2 on the overview) is only
 *  emitted when prefVA is known, threshold literal = 0.75 * prefVA. The style
 *  is self-contained: card-mod injects it into the card's shadow root, where
 *  CSS keyframes are tree-scoped — no `pulse` keyframe exists there (mushroom
 *  ships one in its own styles only, HA none), so we ship our own @keyframes
 *  alongside the animation property (only the animation is Jinja-gated).
 */
function bigNumberPowerCard(ctx) {
  const { discovery: d, deps, t } = ctx;
  if (!deps.mushroom) return null;
  const power = d.powerEntity;
  if (!power) return null;
  const th = thresholds(powerMax(ctx));
  const pref = d.prefVA;
  // v1.4 (D0b): primary = watts (≈ model or sensor), secondary = VA + share of
  // the contract ("577 VA · 10 % de 6 kVA · marge …"). Thresholds / pulse stay
  // on the VA entity (that is what the breaker sees).
  const secondary = pref
    ? `{% set p = states('${power}') | float(0) %}{% set pct = (100 * p / ${pref}) | round %}` +
      `{% if not is_number(states('${power}')) %}${JINJA_DASH}{% else %}` +
      `{{ p | int }} VA · ` +
      `{% if p <= ${pref} %}` +
      t("power.share", { pct: "{{ pct }}", kva: pref / 1000, margin: `{{ (${pref} - p) | int }}` }) +
      `{% else %}` +
      t("power.over", { pct: "{{ pct }}", over: `{{ (p - ${pref}) | int }}` }) +
      `{% endif %}{% endif %}`
    : `{% set v = states('${power}') %}{{ ((v | int) ~ ' VA · ${t("power.no_pref")}') if is_number(v) else '${JINJA_DASH}' }}`;
  const colorJinja = powerScaleKnown(ctx)
    ? `{% set p = states('${power}') | float(0) %}` +
      `{{ 'red' if p >= ${th.crit} else 'amber' if p >= ${th.warn} else 'green' }}`
    : "blue";
  const card = {
    type: "custom:mushroom-template-card",
    entity: d.activePowerEntity || power,
    primary: wattsPrimaryJinja(ctx, power),
    secondary,
    multiline_secondary: true,
    icon: "mdi:flash",
    icon_color: colorJinja,
    color: colorJinja,
    layout: "vertical",
    fill_container: true,
    vertical: true,
    tap_action: { action: "more-info" },
    grid_options: { columns: 6, rows: 4 },
  };
  const pulse = d.prefVA
    ? `
ha-state-icon {
  {% if states('${power}') | float(0) > ${Math.round(0.75 * d.prefVA)} %}
  animation: pulse 2s ease-in-out infinite;
  {% endif %}
}
@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}`
    : "";
  return withCardMod(deps, card, `
ha-card {
  --card-primary-font-size: 28px;
  --card-primary-font-weight: 700;
  --card-secondary-font-size: 12px;
}${pulse}`);
}

/** v1.3 hero graph "Puissance totale (24 h)" (D2b): filled-area mini-graph,
 *  big centred state, colour ramp calibrated on the contract (green up to
 *  45 %, warn 60 %, crit 85 % of the gauge ceiling). Absorbs the v1.2
 *  "Puissance (24 h)" sparkline. Without mini-graph-card: the built-in
 *  `sensor` card with a line graph (via sparklineCard's single-series
 *  fallback — the extras are dropped there). */
function heroPowerGraphCard(ctx) {
  const { discovery: d, t } = ctx;
  const power = d.powerEntity;
  if (!power) return null;
  const max = powerMax(ctx);
  const th = thresholds(max);
  return sparklineCard(ctx, {
    name: t("card.power_total_24h"),
    icon: "mdi:flash",
    series: [{ entity: power, name: t("trace.sinsts") }],
    unit: "VA",
    hours: 24,
    extra: {
      points_per_hour: 3, // 72 points over 24 h: hover points stay readable (6/h looked like a blob)
      aggregate_func: "max",
      lower_bound: 0,
      min_bound_range: Math.round(0.25 * max),
      line_width: 2,
      height: 160,
      align_state: "center",
      align_icon: "left",
      font_size: 120,
      font_size_header: 14,
      decimals: 0,
      hour24: true,
      show: { state: true, name: true, icon: true, fill: "fade", points: "hover", labels: true, legend: false },
      ...(powerScaleKnown(ctx) ? {
        color_thresholds_transition: "smooth",
        color_thresholds: [
          { value: 0, color: RAMP.ok },
          { value: Math.round(0.45 * max), color: RAMP.ok },
          { value: th.warn, color: RAMP.warn },
          { value: th.crit, color: RAMP.crit },
        ],
      } : {}),
      grid_options: { columns: "full" },
    },
  });
}

/** v1.3 "Conso live (6 h)" (D2a): multi-line mini-graph WITH points.
 *  Mono: SINSTS (VA) + CCASN (W, 30-min load curve, last value per bucket).
 *  Tri: SINSTS total + SINSTS1/2/3 in the phase palette. Without
 *  mini-graph-card: sparklineCard's multi-series fallback = history-graph
 *  over 6 h with the same entities. */
function consoLiveCard(ctx) {
  const { discovery: d, t } = ctx;
  const m = d.map;
  const power = d.powerEntity;
  if (!power) return null;
  const series = [];
  if (d.isTri) {
    series.push({ entity: power, name: "Total", color: COLOR_TOTAL, extra: { unit: "VA" } });
    (d.phasePowerEntities || []).forEach((eid, i) => {
      if (eid) series.push({ entity: eid, name: t("trace.phase", { n: i + 1 }), color: PHASE_COLORS[i], extra: { unit: "VA", show_state: false } });
    });
  } else {
    series.push({ entity: power, name: t("trace.sinsts"), color: COLOR_TOTAL, extra: { unit: "VA" } });
    if (m.active_power) {
      series.push({ entity: m.active_power, name: t("trace.ccasn"), color: COLOR_SECOND, extra: { unit: "W", aggregate_func: "last", show_state: false } });
    }
  }
  return sparklineCard(ctx, {
    name: t("card.conso_live"),
    icon: "mdi:pulse",
    series,
    hours: 6,
    extra: {
      points_per_hour: 4,
      aggregate_func: "avg",
      smoothing: true,
      line_width: 2,
      height: 180,
      hour24: true,
      decimals: 0,
      lower_bound: 0,
      font_size_header: 14,
      show: { points: true, legend: true, labels: true, extrema: true, average: false, fill: false, state: true },
      grid_options: { columns: "full" },
    },
  });
}

/* ── v1.4 (D0-e2/e3, D0c): cos φ card, W graphs, template-sensor helper ── */

const fmtDec = (ctx, v, digits = 2) =>
  v === null || v === undefined || !Number.isFinite(v) ? JINJA_DASH
    : v.toFixed(digits).replace(".", ctx.lang === "en" ? "." : ",");

/** "14 h 30" (fr) / "14:30" (en) in the BROWSER's local time (generation time). */
function fmtSlotTime(ctx, iso) {
  const d = new Date(iso);
  if (!Number.isFinite(d.getTime())) return "";
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  // The estimate is cached for 12 h: a slot that is not from today says so.
  const now = new Date();
  const dayOf = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const back = Math.round((dayOf(now) - dayOf(d)) / 864e5);
  const day = back <= 0 ? ""
    : back === 1 ? (ctx.lang === "en" ? "yesterday " : "hier ")
    : `${d.toLocaleDateString(ctx.lang === "en" ? "en-GB" : "fr-FR", { day: "numeric", month: "short" })} `;
  return day + (ctx.lang === "en" ? `${hh}:${mm}` : `${hh} h ${mm}`);
}

/** Static secondary of the cos φ card, computed at generation from the
 *  history estimate: last measured half-hour + 3-day median. */
function cosPhiSecondary(ctx) {
  const { t } = ctx;
  const na = ctx.discovery.nonActive || {};
  if (na.last) {
    return t("cos.secondary", {
      cos: fmtDec(ctx, na.last.cos),
      time: fmtSlotTime(ctx, na.last.end),
      p: Math.round(na.last.p),
      s: Math.round(na.last.s_mean),
      median: fmtDec(ctx, na.cos_median),
    });
  }
  // fix round 1: with a manual N the history is never fetched — say so
  // instead of suggesting a measurement is pending.
  if (na.source === "option") return t("cos.secondary_manual", { n: Math.round(na.n) });
  return t("cos.secondary_none");
}

/** "Facteur de puissance" (e2) — half width in "Ma puissance". Primary =
 *  live cos φ (≈ model, or measured with an active_power_entity), secondary
 *  = static last-slot / median sentence. NOT emitted when N = 0 and no
 *  active_power_entity: a "1.00" would be a lie. */
function cosPhiCard(ctx) {
  const { discovery: d, deps, t } = ctx;
  const power = d.powerEntity;
  if (!power) return null;
  const pe = d.activePowerEntity;
  if (!pe && nonActiveOf(ctx) <= 0) return null;
  const expr = cosPhiExprJinja(ctx, power);
  const label = pe ? t("cos.measured") : t("cos.estimated");
  const secondary = `${t("card.power_factor")} (${label}) · ${cosPhiSecondary(ctx)}`;
  // colour is informative, not an alert: ≥ 0.9 green, ≥ 0.7 orange, else grey
  const colorJinja = pe
    ? `{% set s = states('${power}') | float(0) %}{% set p = states('${pe}') | float(0) %}` +
      `{% set c = ([p / s, 1] | min) if s > 0 else 0 %}{{ 'green' if c >= 0.9 else 'orange' if c >= 0.7 else 'grey' }}`
    : isWattsCurve(wattsModelOf(ctx))
    ? `{% set s = states('${power}') | float(0) %}` +
      `{% set c = ([${curveJinja("s", wattsModelOf(ctx))} / s, 1] | min) if s > 0 else 0 %}{{ 'green' if c >= 0.9 else 'orange' if c >= 0.7 else 'grey' }}`
    : `{% set s = states('${power}') | float(0) %}{% set n = ${nonActiveOf(ctx)} %}` +
      `{% set c = (([1 - (n / s)**2, 0] | max) | sqrt) if s > n else 0 %}{{ 'green' if c >= 0.9 else 'orange' if c >= 0.7 else 'grey' }}`;
  if (deps.mushroom) {
    return withCardMod(deps, {
      type: "custom:mushroom-template-card",
      entity: pe || power,
      primary: `cos φ ${expr}`,
      secondary,
      multiline_secondary: true,
      icon: "mdi:sine-wave",
      icon_color: colorJinja,
      tap_action: { action: "more-info" },
      grid_options: { columns: 6 },
    }, `
ha-card {
  --card-primary-font-size: 22px;
  --card-primary-font-weight: 700;
  --card-secondary-font-size: 12px;
}`);
  }
  return {
    type: "markdown",
    title: t("card.power_factor"),
    content: `## cos φ ${expr}\n\n${label} · ${cosPhiSecondary(ctx)}`,
    grid_options: { columns: 6 },
  };
}

/** Plotly filter converting a VA trace to watts on the fly (map_y_numbers:
 *  non-numeric states such as "unavailable" are left untouched instead of
 *  becoming NaN). Deviation from the brief's `map_y` — same scope, safer. */
const plotlyWattsFilters = (n) =>
  isWattsCurve(n) ? [{ map_y_numbers: curveJs("y", n) }] :
  n > 0 ? [{ map_y_numbers: `Math.sqrt(Math.max(0, y * y - ${n} * ${n}))` }] : []; // `N * N` (not a float artefact in the YAML)

/** Plotly "Puissance réelle vs apparente (24 h)" (D0c / e3): SINSTS
 *  converted to W (or the active_power_entity as is) + CCASN as 30-min
 *  steps. Both traces share the W axis. Without Plotly: nothing (mini-graph
 *  cannot transform; Conso live already shows VA + CCASN). */
function realVsApparentCard(ctx) {
  const { discovery: d, t } = ctx;
  const power = d.powerEntity;
  const ccasn = d.map.active_power;
  if (!ctx.deps.plotly || !power) return null;
  const pe = d.activePowerEntity;
  const n = nonActiveOf(ctx);
  const entities = [];
  if (pe) {
    entities.push({ entity: pe, name: t("trace.active_measured"), unit_of_measurement: "W",
      line: { width: 2, shape: "hv", color: COLOR_TOTAL } });
  } else {
    entities.push({ entity: power, name: n > 0 ? t("trace.active_est") : `${t("trace.sinsts")} (≈ W)`, unit_of_measurement: "W",
      filters: plotlyWattsFilters(wattsModelOf(ctx)), line: { width: 2, shape: "hv", color: COLOR_TOTAL } });
  }
  if (ccasn) {
    entities.push({ entity: ccasn, name: t("trace.ccasn"), unit_of_measurement: "W",
      line: { width: 2, shape: "hv", color: COLOR_SECOND, dash: "dot" } });
  }
  return {
    type: "custom:plotly-graph",
    title: t("card.real_vs_apparent"),
    hours_to_show: 24,
    refresh_interval: "auto",
    layout: { hovermode: "x unified", yaxis: { title: "W", rangemode: "tozero" } },
    defaults: { yaxes: { fixedrange: true } },
    entities,
    grid_options: { columns: "full" },
  };
}

/** The measured-cos-φ `fn` filter body (e3), evaluated by Plotly in the
 *  browser: for each CCASN point, slot end = floor(x / 30 min) × 30 min
 *  (snapped forward inside the last 3 min, like the estimator; one point per
 *  slot, the last row wins; a half-hour equal to the previous one has no
 *  recorder row and is absent by design),
 *  S̄ = step-function time mean of vars.s over [end − 30 min, end[ (initial
 *  sample = last ≤ start, else the point is skipped), cos = min(1, P / S̄).
 *  Non-numeric / non-positive values are skipped. Returns {xs, ys} — x = slot
 *  END. Exported for the harness (compiled with `new Function`). */
export const COS_PHI_FN = `({xs, ys, vars}) => {
  const S = 1.8e6;
  const sv = (vars && vars.s) || {};
  const sx = (sv.xs || []).map((d) => +d);
  const sy = (sv.ys || []).map((v) => Number(v));
  const outX = [], outY = [];
  for (let i = 0; i < xs.length; i++) {
    const p = Number(ys[i]);
    if (!isFinite(p) || p <= 0) continue;
    const r = (+xs[i]) % S;
    const end = +xs[i] - r + (r > S - 1.8e5 ? S : 0); // snap a row just before :00/:30 forward (see slotEndOf)
    const start = end - S;
    let cur = NaN, j = 0;
    for (; j < sx.length && sx[j] <= start; j++) if (isFinite(sy[j])) cur = sy[j];
    if (!isFinite(cur)) continue;
    let acc = 0, t = start;
    for (; j < sx.length && sx[j] < end; j++) {
      if (!isFinite(sy[j])) continue;
      acc += cur * (sx[j] - t); t = sx[j]; cur = sy[j];
    }
    acc += cur * (end - t);
    const mean = acc / S;
    if (!(mean > 0)) continue;
    const cos = Math.min(1, p / mean);
    if (outX.length && +outX[outX.length - 1] === end) outY[outY.length - 1] = cos; // several rows in one slot: keep the last
    else { outX.push(new Date(end)); outY.push(cos); }
  }
  return { xs: outX, ys: outY };
}`;

/** Plotly "Facteur de puissance (3 j)" (e3): trace 1 = SINSTS, internal,
 *  stored in vars.s (MUST come first); trace 2 = CCASN through COS_PHI_FN;
 *  trace 3 (only with a valid N) = model cos φ from SINSTS via map_y_numbers.
 *  Needs SINSTS + CCASN history; without Plotly there is no cos φ graph. */
function powerFactorGraphCard(ctx) {
  const { discovery: d, t } = ctx;
  const power = d.powerEntity;
  const ccasn = d.map.active_power;
  if (!ctx.deps.plotly || !power || !ccasn) return null;
  const n = nonActiveOf(ctx);
  const entities = [
    { entity: power, internal: true, filters: [{ store_var: "s" }] },
    {
      entity: ccasn,
      name: t("trace.cos_measured"),
      unit_of_measurement: "",
      mode: "lines+markers",
      line: { width: 2, shape: "linear", color: PHASE_COLORS[2] },
      marker: { size: 5 },
      hovertemplate: "%{y:.2f}<extra>%{fullData.name}</extra>",
      // same load-curve step as the estimator (30 min unless the meter says otherwise)
      filters: [{ fn: (d.nonActive && d.nonActive.slot_min) ? COS_PHI_FN.replace("const S = 1.8e6;", `const S = ${d.nonActive.slot_min * 60e3};`) : COS_PHI_FN }],
    },
  ];
  if (n > 0) {
    entities.push({
      entity: power,
      name: t("trace.cos_model"),
      unit_of_measurement: "",
      line: { width: 1, shape: "hv", dash: "dot", color: COLOR_TOTAL },
      hovertemplate: "%{y:.2f}<extra>%{fullData.name}</extra>",
      filters: [{ map_y_numbers: isWattsCurve(wattsModelOf(ctx))
        ? `y > 0 ? Math.min(1, ${curveJs("y", wattsModelOf(ctx))} / y) : 0`
        : `y > ${n} ? Math.sqrt(Math.max(0, 1 - ${n} * ${n} / (y * y))) : 0` }],
    });
  }
  return {
    type: "custom:plotly-graph",
    title: t("card.power_factor_3d"),
    hours_to_show: 72,
    refresh_interval: "auto",
    layout: { hovermode: "x unified", yaxis: { title: "cos φ", range: [0, 1.05] } },
    defaults: { yaxes: { fixedrange: true } },
    entities,
    grid_options: { columns: "full" },
  };
}

/** "Pour des courbes en W" (D0c): copy-paste template sensor YAML with the
 *  real N, wrapped in {% raw %} so the markdown card does not evaluate the
 *  snippet's own Jinja. Only when a model N exists and no W sensor is
 *  detected yet. TODO v1.5: "create the sensor" button via the template
 *  config flow (out of scope for 1.4). */
function wattsSensorYamlCard(ctx) {
  const { discovery: d, t } = ctx;
  const power = d.powerEntity;
  const n = nonActiveOf(ctx);
  if (!power || n <= 0 || d.activePowerEntity) return null;
  const yaml = [
    "template:",
    "  - sensor:",
    `      - name: "${t("watts_sensor.name")}"`,
    "        unique_id: zlinky_one_active_power",
    "        unit_of_measurement: W",
    "        device_class: power",
    "        state_class: measurement",
    "        state: >-",
    isWattsCurve(wattsModelOf(ctx))
      ? `          {% set s = states('${power}') | float(0) %}{{ ${curveJinja("s", wattsModelOf(ctx))} | round }}`
      : `          {{ ([ (states('${power}') | float(0))**2 - ${n}**2, 0 ] | max) | sqrt | round }}`,
    `        availability: "{{ is_number(states('${power}')) }}"`,
  ].join("\n");
  return {
    type: "markdown",
    title: t("card.watts_sensor"),
    content: `${t("watts_sensor.body", { n: Math.round(n) })}\n\n{% raw %}\n\`\`\`yaml\n${yaml}\n\`\`\`\n{% endraw %}\n\n${t("watts_sensor.after")}`,
    grid_options: { columns: "full" },
  };
}

/** Tri (D0a): per-phase watts, proportional split of the total estimate —
 *  markdown (mushroom would need 3 cards; the split is an approximation, a
 *  sober list fits). */
function phaseWattsCard(ctx) {
  const { discovery: d, t } = ctx;
  if (!d.isTri || !d.powerEntity) return null;
  const phases = (d.phasePowerEntities || []).filter(Boolean);
  if (phases.length < 2) return null;
  const n = nonActiveOf(ctx);
  if (n <= 0 && !d.activePowerEntity) return null;
  const lines = phases.map((eid, i) =>
    `**${t("trace.phase", { n: i + 1 })}** : ${phaseWattsExprJinja(ctx, eid, d.powerEntity)}`);
  lines.push("", `**${t("trace.total")}** : ${totalWattsVaJinja(ctx, d.powerEntity)}`);
  return { type: "markdown", title: t("card.phase_watts"), content: lines.join("\n"), grid_options: { columns: "full" } };
}

/* ── v1.3 STGE chips (D1) ────────────────────────────────────────────────
 * Every templated field carries its own prelude (chips render each field as
 * an independent template): `stge = states(STGE) | int(base=16, default=-1)`
 * — -1 (unavailable / unknown) yields a grey "état inconnu" chip instead of
 * a false "all green" (which default=0 would give). Bits are extracted with
 * integer divisors (Jinja has no shift operator): bits 1-3 (stge // 2) % 8,
 * bit 4 // 16, bit 6 // 64, bit 7 // 128, bit 8 // 256, bit 9 // 512,
 * bit 16 // 65536, bits 28-29 (// 268435456) % 4, bits 30-31
 * (// 1073741824) % 4. Default chip tap is toggle -> explicit more-info.
 */
const STGE_PRELUDE = (eid) => `{% set stge = states('${eid}') | int(base=16, default=-1) %}`;

/** Jinja single-quoted literal — straight apostrophes would terminate the
 *  literal, so they are replaced by the typographic one. */
const jstr = (s) => `'${String(s).replace(/'/g, "’")}'`;

/** "Préavis pointe mobile PM{pm}" -> `'Préavis pointe mobile PM' ~ pm` */
function jinjaConcat(template, vars) {
  let expr = jstr(template);
  for (const [k, v] of Object.entries(vars)) expr = expr.split(`{${k}}`).join(`' ~ ${v} ~ '`);
  return expr.replace(/ ~ ''$/, "").replace(/^'' ~ /, "");
}

function stgeChip(eid, prelude, { content, icon, iconColor }) {
  return {
    type: "template",
    entity: eid,
    content: `${prelude}{{ ${content} }}`,
    icon: `${prelude}{{ ${icon} }}`,
    icon_color: `${prelude}{{ ${iconColor} }}`,
    tap_action: { action: "more-info" },
  };
}

/** Single-bit chip: v = (stge // divisor) % 2, -1 when unknown. */
function flagChip(ctx, eid, divisor, { short, ok, alert, iconOk, iconAlert, alertColor }) {
  const t = ctx.t;
  const prelude = `${STGE_PRELUDE(eid)}{% set v = (stge // ${divisor}) % 2 if stge >= 0 else -1 %}`;
  const unknown = jstr(`${t(short)} — ${t("chip.unknown")}`);
  const iconExpr =
    iconOk === iconAlert
      ? `'mdi:help-circle-outline' if v < 0 else '${iconOk}'`
      : `'mdi:help-circle-outline' if v < 0 else '${iconAlert}' if v else '${iconOk}'`;
  return stgeChip(eid, prelude, {
    content: `${unknown} if v < 0 else ${jstr(t(alert))} if v else ${jstr(t(ok))}`,
    icon: iconExpr,
    iconColor: `'grey' if v < 0 else '${alertColor}' if v else 'green'`,
  });
}

/** Chip 7 (pointe mobile) is only worth a slot on EJP / mobile-peak
 *  contracts: NGTF state contains "EJP" or the STGE bits 28-31 are non-zero
 *  at generation time. */
function peakChipWanted(ctx) {
  const m = ctx.discovery.map;
  const st = (eid) => (eid && ctx.hass?.states?.[eid]?.state) || "";
  if (/EJP/i.test(st(m.current_tarif))) return true;
  const stge = st(m.status_register);
  return stge !== "" && (parseInt(stge, 16) >>> 28) !== 0;
}

function stgeChips(ctx) {
  const { discovery: d, t } = ctx;
  const eid = d.map.status_register;
  if (!eid) return [];
  const chips = [];
  // 1. Organe de coupure (bits 1-3)
  {
    const prelude = `${STGE_PRELUDE(eid)}{% set v = (stge // 2) % 8 if stge >= 0 else -1 %}`;
    chips.push(
      stgeChip(eid, prelude, {
        content: `${jstr(`${t("chip.cutoff_short")} — ${t("chip.unknown")}`)} if v < 0 else ${t("chip.cutoff_labels")}[v]`,
        icon: `'mdi:help-circle-outline' if v < 0 else 'mdi:electric-switch-closed' if v == 0 else 'mdi:electric-switch'`,
        iconColor: `'grey' if v < 0 else 'green' if v == 0 else 'red'`,
      })
    );
  }
  // 2. Dépassement de puissance (bit 7)
  chips.push(flagChip(ctx, eid, 128, { short: "chip.overpower_short", ok: "chip.overpower_ok", alert: "chip.overpower_alert", iconOk: "mdi:speedometer", iconAlert: "mdi:speedometer", alertColor: "red" }));
  // 3. Surtension (bit 6)
  chips.push(flagChip(ctx, eid, 64, { short: "chip.overvoltage_short", ok: "chip.overvoltage_ok", alert: "chip.overvoltage_alert", iconOk: "mdi:sine-wave", iconAlert: "mdi:flash-alert", alertColor: "red" }));
  // 4. Cache-bornes (bit 4)
  chips.push(flagChip(ctx, eid, 16, { short: "chip.cover_short", ok: "chip.cover_ok", alert: "chip.cover_alert", iconOk: "mdi:shield-check-outline", iconAlert: "mdi:shield-alert-outline", alertColor: "orange" }));
  // 5. Horloge (bit 16)
  chips.push(flagChip(ctx, eid, 65536, { short: "chip.clock_short", ok: "chip.clock_ok", alert: "chip.clock_alert", iconOk: "mdi:clock-check-outline", iconAlert: "mdi:clock-alert-outline", alertColor: "orange" }));
  // 6. Mode consommateur / producteur (bits 8 + 9)
  {
    const prelude = `${STGE_PRELUDE(eid)}{% set prod = (stge // 256) % 2 if stge >= 0 else -1 %}{% set neg = (stge // 512) % 2 %}`;
    chips.push(
      stgeChip(eid, prelude, {
        content:
          `${jstr(`${t("chip.mode_short")} — ${t("chip.unknown")}`)} if prod < 0 else ` +
          `(${jstr(t("chip.producer_injecting"))} if neg else ${jstr(t("chip.producer"))}) if prod else ${jstr(t("chip.consumer"))}`,
        icon: `'mdi:help-circle-outline' if prod < 0 else 'mdi:solar-power-variant-outline' if prod else 'mdi:home-lightning-bolt-outline'`,
        iconColor: `'grey' if prod < 0 else 'teal' if prod else 'blue'`,
      })
    );
  }
  // 7. Pointe mobile (bits 28-31) — conditional
  if (peakChipWanted(ctx)) {
    const prelude = `${STGE_PRELUDE(eid)}{% set pm = (stge // 1073741824) % 4 if stge >= 0 else -1 %}{% set pre = (stge // 268435456) % 4 %}`;
    chips.push(
      stgeChip(eid, prelude, {
        content:
          `${jstr(`${t("chip.peak_short")} — ${t("chip.unknown")}`)} if pm < 0 else ` +
          `(${jinjaConcat(t("chip.peak_active"), { pm: "pm" })}) if pm > 0 else ` +
          `(${jinjaConcat(t("chip.peak_notice"), { pm: "pre" })}) if pre > 0 else ${jstr(t("chip.peak_none"))}`,
        icon: `'mdi:help-circle-outline' if pm < 0 else 'mdi:alert-decagram' if pm > 0 else 'mdi:bell-ring-outline' if pre > 0 else 'mdi:check-circle-outline'`,
        iconColor: `'grey' if pm < 0 else 'red' if pm > 0 else 'orange' if pre > 0 else 'green'`,
      })
    );
  }
  return chips;
}

/** Relay synthesis chip: one line instead of the 8-line list (which stays in
 *  Details). `r = states(REL) | int(default=-1)`; closed relays listed via a
 *  namespace loop. */
function relaysChip(ctx) {
  const { discovery: d, t } = ctx;
  const rel = d.map.relais;
  if (!rel) return null;
  const rSet = `{% set r = states('${rel}') | int(default=-1) %}`;
  const prelude = `${rSet}{% set names = ${t("relay.assign")} %}`;
  const closedList = t("chip.relays_closed", { list: "{{ ns.l | join(', ') }}" });
  const loop =
    `{% set ns = namespace(l=[]) %}{% for i in range(8) %}{% if (r // 2**i) % 2 %}` +
    `{% set ns.l = ns.l + ['R' ~ (i + 1) ~ ' ' ~ names[i]] %}{% endif %}{% endfor %}`;
  return {
    type: "template",
    entity: rel,
    content:
      `${prelude}{% if r < 0 %}${t("chip.relays_short")} — ${t("chip.unknown")}` +
      `{% elif r == 0 %}${t("chip.relays_none")}{% else %}${loop}${closedList}{% endif %}`,
    icon: `${rSet}{{ 'mdi:help-circle-outline' if r < 0 else 'mdi:toggle-switch' if r > 0 else 'mdi:toggle-switch-off-outline' }}`,
    icon_color: `${rSet}{{ 'grey' if r < 0 else 'blue' if r > 0 else 'grey' }}`,
    tap_action: { action: "more-info" },
  };
}

/** "Mon compteur" chips card (mushroom-chips-card). Null when neither STGE
 *  nor relais resolved, or without mushroom (-> meterCompactMarkdown). */
function meterChipsCard(ctx) {
  if (!ctx.deps.mushroom) return null;
  const chips = [...stgeChips(ctx), relaysChip(ctx)].filter(Boolean);
  if (!chips.length) return null;
  return { type: "custom:mushroom-chips-card", grid_options: { columns: "full" }, chips };
}

/** Fallback without mushroom: compact markdown, one emoji line per state,
 *  same prelude / divisors / -1 guard as the chips. */
function meterCompactMarkdown(ctx) {
  const { discovery: d, t } = ctx;
  const m = d.map;
  if (!m.status_register && !m.relais) return null;
  const parts = [];
  if (m.status_register) {
    const eid = m.status_register;
    const line = (cond, alert, ok, alertEmoji = "🔴") =>
      `{{ ${jstr(`${alertEmoji} ${t(alert)}`)} if ${cond} else ${jstr(`🟢 ${t(ok)}`)} }}`;
    const lines = [
      `{{ '🟢' if cut == 0 else '🔴' }} {{ ${t("chip.cutoff_labels")}[cut] }}`,
      line("(stge // 128) % 2", "chip.overpower_alert", "chip.overpower_ok"),
      line("(stge // 64) % 2", "chip.overvoltage_alert", "chip.overvoltage_ok"),
      line("(stge // 16) % 2", "chip.cover_alert", "chip.cover_ok", "🟠"),
      line("(stge // 65536) % 2", "chip.clock_alert", "chip.clock_ok", "🟠"),
      `{% set prod = (stge // 256) % 2 %}{% set neg = (stge // 512) % 2 %}` +
        `{{ ${jstr(`☀️ ${t("chip.producer_injecting")}`)} if prod and neg else ${jstr(`☀️ ${t("chip.producer")}`)} if prod else ${jstr(`🏠 ${t("chip.consumer")}`)} }}`,
    ];
    if (peakChipWanted(ctx)) {
      lines.push(
        `{% set pm = (stge // 1073741824) % 4 %}{% set pre = (stge // 268435456) % 4 %}` +
          `{{ ${jinjaConcat(`🔴 ${t("chip.peak_active")}`, { pm: "pm" })} if pm > 0 else ${jinjaConcat(`🟠 ${t("chip.peak_notice")}`, { pm: "pre" })} if pre > 0 else ${jstr(`🟢 ${t("chip.peak_none")}`)} }}`
      );
    }
    parts.push(
      `${STGE_PRELUDE(eid)}\n{% if stge < 0 %}⚪ ${t("chip.unknown_all")}\n{% else %}{% set cut = (stge // 2) % 8 %}\n` +
        lines.join("\n\n") +
        `\n{% endif %}`
    );
  }
  if (m.relais) {
    const closedList = t("chip.relays_closed", { list: "{{ ns.l | join(', ') }}" });
    parts.push(
      `{% set r = states('${m.relais}') | int(default=-1) %}{% set names = ${t("relay.assign")} %}` +
        `{% if r < 0 %}⚪ ${t("chip.relays_short")} — ${t("chip.unknown")}{% elif r == 0 %}🔘 ${t("chip.relays_none")}{% else %}` +
        `{% set ns = namespace(l=[]) %}{% for i in range(8) %}{% if (r // 2**i) % 2 %}{% set ns.l = ns.l + ['R' ~ (i + 1) ~ ' ' ~ names[i]] %}{% endif %}{% endfor %}` +
        `🔵 ${closedList}{% endif %}`
    );
  }
  return {
    type: "markdown",
    title: t("card.meter_state"),
    content: parts.join("\n\n"),
    grid_options: { columns: "full", rows: "auto" },
  };
}

/** v1.2 overview Records row (mono only): SMAXSN + SMAXSN-1 as two mushroom
 *  trophy cards (static card_mod, no Jinja) + the pedagogic caption.
 *  pct is computed against the baked prefVA literal; prefVA null -> label-only
 *  secondary, amber icon. No mushroom -> the existing recordsPedagogicCard
 *  markdown (it already carries value + % + sentence, so no extra caption).
 *  Returns an array of cards or null.
 */
function overviewRecordsRow(ctx) {
  const { discovery: d, deps, t } = ctx;
  if (d.isTri) return null;
  const m = d.map;
  if (!m.active_power_max && !m.drawn_v_a_max_n1) return null;
  if (!deps.mushroom) {
    const md = recordsPedagogicCard(ctx);
    return md ? [md] : null;
  }
  const prefVA = d.prefVA;
  const kva = prefVA ? prefVA / 1000 : null;
  const n = wattsModelOf(ctx);
  // v1.4 (D0b): SMAXSN is a VA peak; its watts are always the MODEL estimate
  // (no W history behind a peak, even with an active_power_entity).
  const mk = (eid, icon, label) =>
    withCardMod(deps, {
      type: "custom:mushroom-template-card",
      entity: eid,
      primary: wattsLabelJinja(eid, n),
      secondary: prefVA
        ? `{% set v = states('${eid}') %}{% set pct = (100 * (v | float(0)) / ${prefVA}) | round %}` +
          `${label} — {% if is_number(v) %}{{ v | int }} VA · {{ pct }} % ${t("records.of_sub", { kva })}{% else %}${JINJA_DASH}{% endif %}`
        : `{% set v = states('${eid}') %}${label} — {% if is_number(v) %}{{ v | int }} VA{% else %}${JINJA_DASH}{% endif %}`,
      // the hero-record sentence (~45 chars) sits in a half-width card: a
      // single-line secondary would ellipsis-truncate it on phone widths
      multiline_secondary: true,
      icon,
      icon_color: prefVA
        ? `{% set v = states('${eid}') %}{% set pct = 100 * (v | float(0)) / ${prefVA} %}` +
          `{{ 'grey' if not is_number(v) else 'green' if pct < 50 else 'orange' if pct < 80 else 'red' }}`
        : "amber",
      tap_action: { action: "more-info" },
      grid_options: { columns: 6 },
    }, `
ha-card {
  --card-primary-font-size: 22px;
  --card-primary-font-weight: 700;
  --card-secondary-font-size: 12px;
}`);
  const stack = [];
  if (m.active_power_max) stack.push(mk(m.active_power_max, "mdi:trophy", t("records.peak_today")));
  if (m.drawn_v_a_max_n1) stack.push(mk(m.drawn_v_a_max_n1, "mdi:trophy-outline", t("records.peak_yesterday")));
  return [
    stack.length > 1 ? { type: "horizontal-stack", cards: stack } : stack[0],
    captionCard(ctx, t("records.caption")),
  ];
}

/** "Aujourd'hui / Ce mois" statistic cards on EAST. Requires long-term stats
 *  (state_class total_increasing — verified present on the live install, G4);
 *  falls back to a mini-graph daily-diff card when state_class is absent.
 */
function todayEnergyCards(ctx) {
  const { discovery: d, hass, t } = ctx;
  const east = d.map.current_summ_delivered;
  if (!east) return null;
  if (hasLongTermStats(hass, east)) {
    const stat = (period, name) => ({
      type: "statistic",
      entity: east,
      name,
      stat_type: "change",
      period: { calendar: { period } },
    });
    return {
      type: "grid",
      columns: 2,
      square: false,
      cards: [stat("day", t("card.today")), stat("month", t("card.this_month"))],
    };
  }
  // Fallback (no state_class -> no `statistic` card): mini-graph 7-day diff bars.
  if (ctx.deps.miniGraph) {
    return {
      type: "custom:mini-graph-card",
      name: t("card.daily_energy_7d"),
      icon: "mdi:lightning-bolt",
      entities: [{ entity: east, name: "kWh" }],
      unit: "kWh",
      hours_to_show: 168,
      group_by: "date",
      aggregate_func: "diff", // last-first per calendar day = daily consumption on a cumulative index
      show: { graph: "bar", labels: true, state: "last", points: false },
    };
  }
  // Last resort (no state_class AND no mini-graph-card): a raw 7-day history
  // of the cumulative index — less readable than daily figures, but the
  // Today/This-month information must not silently vanish (DESIGN §3.5).
  return {
    type: "history-graph",
    title: t("card.daily_energy_7d"),
    hours_to_show: 168,
    entities: [{ entity: east }],
  };
}

/** Power-view Plotly load curve: today (raw states) + yesterday ghost.
 *  The ghost trace uses hourly-mean STATISTICS and is therefore emitted only
 *  when the VA sensor has state_class measurement — on real ZLinky installs
 *  SINSTS has NO state_class (ground truth G4), so the ghost is dropped and
 *  yesterday is instead approximated from raw states via time_offset.
 */
function loadCurveCard(ctx) {
  const { discovery: d, hass, t } = ctx;
  const power = d.powerEntity;
  if (!power) return null;
  if (!ctx.deps.plotly) {
    return { type: "history-graph", title: t("card.power_today_vs_yesterday"), hours_to_show: 24, entities: [{ entity: power }] };
  }
  // v1.4 (D0c): both curves in W — the active_power_entity as is, else
  // SINSTS converted on the fly (N = 0 ⇒ identity, still labelled "≈ W").
  const src = d.activePowerEntity || power;
  const filters = d.activePowerEntity ? [] : plotlyWattsFilters(wattsModelOf(ctx));
  const unit = "W";
  const entities = [
    {
      entity: src,
      name: t("trace.today"),
      unit_of_measurement: unit,
      filters,
      line: { width: 2, shape: "hv", color: "#e6550d" },
    },
  ];
  const ghost = {
    entity: src,
    name: t("trace.yesterday"),
    unit_of_measurement: unit,
    time_offset: "1d",
    extend_to_present: false,
    filters,
    line: { width: 1, dash: "dot", color: "#3182bd" },
    hovertemplate: `%{y:.0f} ${unit} (${t("trace.yesterday").toLowerCase()})<extra></extra>`,
  };
  if (stateClassOf(hass, src) === "measurement") {
    // hourly mean via long-term statistics — cheap and smooth
    ghost.statistic = "mean";
    ghost.period = "hour";
  }
  // No state_class: raw yesterday states shifted by 1d (heavier but valid — no
  // statistics-based options on a sensor without state_class).
  entities.push(ghost);
  entities.push({
    // synthetic vertical "now" line (research-plotly example (b))
    entity: "",
    name: "Now",
    yaxis: "y9",
    showlegend: false,
    line: { width: 1, dash: "dot", color: "deepskyblue" },
    x: "$ex [Date.now(), Date.now()]",
    y: [0, 1],
  });
  return {
    type: "custom:plotly-graph",
    title: t("card.power_today_vs_yesterday"),
    hours_to_show: "current_day",
    time_offset: "1h",
    refresh_interval: "auto",
    layout: {
      hovermode: "x unified",
      yaxis: { title: unit, rangemode: "tozero" },
      yaxis9: { visible: false, fixedrange: true },
    },
    defaults: { yaxes: { fixedrange: true } },
    entities,
  };
}

/** Tariff-dependent EASF trace sets (entity/prop, name, color) — DESIGN §4.4. */
export function tariffTraces(ctx) {
  const { discovery: d, t } = ctx;
  const m = d.map;
  const mk = (prop, name, color) => (m[prop] ? { prop, entity: m[prop], name, color } : null);
  switch (d.tariff) {
    case "hchp": {
      const o = d.hchp || { hc: 1, hp: 2 };
      return [
        mk(`current_tier${o.hc}_summ_delivered`, t("tariff.hc"), "#3182bd"),
        mk(`current_tier${o.hp}_summ_delivered`, t("tariff.hp"), "#e6550d"),
      ].filter(Boolean);
    }
    case "hchp+": {
      // "H SUPER CREUSES": show every populated EASF01-06 (DESIGN §3.3)
      const names = [t("tariff.hc"), t("tariff.hp"), "EASF03", "EASF04", "EASF05", "EASF06"];
      const colors = ["#3182bd", "#e6550d", "#9ecae1", "#fdae6b", "#6baed6", "#fd8d3c"];
      return [1, 2, 3, 4, 5, 6]
        .map((n, i) => mk(`current_tier${n}_summ_delivered`, names[i], colors[i]))
        .filter(Boolean);
    }
    case "tempo":
      return [
        mk("current_tier1_summ_delivered", t("tempo.hc_bleu"), "#3182bd"),
        mk("current_tier2_summ_delivered", t("tempo.hp_bleu"), "#08519c"),
        mk("current_tier3_summ_delivered", t("tempo.hc_blanc"), "#bdbdbd"),
        mk("current_tier4_summ_delivered", t("tempo.hp_blanc"), "#737373"),
        mk("current_tier5_summ_delivered", t("tempo.hc_rouge"), "#fc9272"),
        mk("current_tier6_summ_delivered", t("tempo.hp_rouge"), "#de2d26"),
      ].filter(Boolean);
    case "base":
    default:
      return [mk("current_summ_delivered", t("tariff.base"), "#3182bd")].filter(Boolean);
  }
}

/** One Plotly energy-bars card (daily or monthly) from cumulative indexes.
 *  The fetch mode is decided ONCE for the whole card (research-plotly §6c:
 *  mixing statistics and raw-resample traces on one card mis-aligns the bars):
 *  - every trace has sum-capable stats  -> statistic:sum + calendar xperiod;
 *  - otherwise, daily card              -> ALL traces raw states + resample 1d
 *    (UTC-midnight buckets — approximate; no calendar xperiod alignment, which
 *    would mis-center the bars);
 *  - otherwise, monthly card            -> null (resample "1M" is a fixed 30
 *    days and drifts off calendar months — the caller falls back to the
 *    built-in card instead of showing mis-binned bars).
 */
function plotlyEnergyCard(ctx, traces, { monthly = false } = {}) {
  const { hass, t } = ctx;
  if (!traces.length) return null;
  const allStats = traces.every((tr) => hasLongTermStats(hass, tr.entity));
  if (!allStats && monthly) return null;
  const entities = traces.map((tr) => {
    const e = {
      entity: tr.entity,
      name: tr.name,
      marker: { color: tr.color },
      // filters stay PER-ENTITY — lodash index-wise array merge in defaults
      // would corrupt them (research-plotly §6a note)
      filters: ["delta"],
    };
    if (allStats) {
      e.statistic = "sum"; // reset-proof cumulative growth
      e.period = monthly ? "month" : "day";
    } else {
      // No long-term stats: approximate daily buckets from raw states.
      e.filters = [{ resample: "1d" }, "delta"];
    }
    return e;
  });
  const card = {
    type: "custom:plotly-graph",
    title: monthly ? t("card.monthly_energy") : t("card.daily_energy"),
    // +1 period so the first visible bar survives the delta filter
    hours_to_show: monthly ? "13M" : "31d",
    refresh_interval: monthly ? 0 : 60,
    autorange_after_scroll: true,
    layout: {
      barmode: "stack",
      hovermode: "x unified",
      yaxis: { title: "kWh", rangemode: "tozero" },
    },
    defaults: {
      entity: {
        type: "bar",
        unit_of_measurement: "kWh", // delta renames the unit to ΔkWh — override back
        texttemplate: "%{y:.1f}",
        hovertemplate: "%{y:.2f} kWh<extra>%{fullData.name}</extra>",
      },
      yaxes: { fixedrange: true },
    },
    entities,
  };
  if (allStats) {
    // calendar bar centering is only correct on statistics timestamps
    card.defaults.entity.xperiod = monthly ? "M1" : 86400000;
    card.defaults.entity.xperiodalignment = "middle";
  }
  if (!monthly) {
    card.layout.xaxis = {
      rangeselector: {
        // "y" quoted in YAML land; as a JS string key it is unambiguous
        y: 1.15,
        buttons: [
          { count: 7, step: "day", label: "7j" },
          { count: 30, step: "day", label: "30j" },
          { count: 90, step: "day", label: "90j" },
        ],
      },
    };
  }
  return card;
}

/** Built-in fallback for energy bars when Plotly is absent: statistics-graph
 *  (only entities WITH long-term stats are eligible; without any, emit
 *  history-graph of the raw indexes as a last resort).
 */
function builtinEnergyCard(ctx, traces, { monthly = false } = {}) {
  const { hass, t } = ctx;
  const withStats = traces.filter((tr) => hasLongTermStats(hass, tr.entity));
  if (withStats.length) {
    return {
      type: "statistics-graph",
      title: monthly ? t("card.monthly_energy") : t("card.daily_energy"),
      chart_type: "bar",
      period: monthly ? "month" : "day",
      stat_types: ["change"],
      days_to_show: monthly ? 365 : 30,
      entities: withStats.map((tr) => tr.entity),
    };
  }
  if (!traces.length) return null;
  return {
    type: "history-graph",
    title: monthly ? t("card.monthly_energy") : t("card.daily_energy"),
    hours_to_show: monthly ? 720 : 168,
    entities: traces.map((tr) => ({ entity: tr.entity, name: tr.name })),
  };
}

/** Monthly cost card (Plotly only, DESIGN §4.4 card 3): per-trace
 *  delta -> multiply(price) -> store_var, plus a synthetic text trace that sums
 *  vars + monthly subscription. Emitted only when prices are configured & valid
 *  AND every priced index has sum-capable long-term statistics: the Total
 *  trace's `vars.cost_N.ys[i]` sum requires every trace to share one x-grid
 *  (research-plotly §6c), and a raw-resample "1M" grid drifts off calendar
 *  months — so no mixed or all-raw variant is emitted (the energy view shows a
 *  needs-statistics note instead).
 */
function plotlyCostCard(ctx, traces, { period = "month" } = {}) {
  const { hass, t, lang } = ctx;
  // v1.4: prices come from the resolver (user > Energy dashboard > EDF grid).
  const prices = (ctx.pricing && ctx.pricing.prices) || {};
  const daily = period === "day";
  const priceFor = (i, prop) => {
    switch (ctx.discovery.tariff) {
      case "tempo": {
        const tp = prices.tempo || {};
        const n = /tier(\d+)/.exec(prop);
        return n ? Number(tp[TEMPO_KEYS[Number(n[1]) - 1]]) : NaN;
      }
      case "hchp": {
        const n = /tier(\d+)/.exec(prop);
        if (!n) return NaN;
        const o = ctx.discovery.hchp || { hc: 1, hp: 2 };
        return Number(n[1]) === o.hc ? Number(prices.hc) : Number(n[1]) === o.hp ? Number(prices.hp) : NaN;
      }
      case "hchp+": {
        // Super-creuses tiers 3-6 are NOT plain HC/HP registers
        // (research-zlinky-tic §8) — pricing them by parity would silently
        // mislabel/misprice; only EASF01/02 are costed for this tariff.
        const n = /tier(\d+)/.exec(prop);
        if (!n || Number(n[1]) > 2) return NaN;
        return Number(n[1]) % 2 === 1 ? Number(prices.hc) : Number(prices.hp);
      }
      default:
        return Number(prices.base);
    }
  };
  const priced = traces
    .map((tr, i) => ({ ...tr, price: priceFor(i, tr.prop) }))
    .filter((tr) => Number.isFinite(tr.price));
  // Returns { card, reason } so the energy view can explain WHY the card is
  // absent instead of dropping it silently (e.g. prices.hc/hp configured while
  // the detected tariff is tempo -> every price is NaN).
  if (!priced.length) return { card: null, reason: traces.length ? "no_priced" : null };
  if (!priced.every((tr) => hasLongTermStats(hass, tr.entity))) {
    return { card: null, reason: "no_stats" }; // see docstring
  }

  const entities = [];
  const varNames = [];
  priced.forEach((tr, i) => {
    const varName = `cost_${i}`;
    varNames.push(varName);
    entities.push({
      entity: tr.entity,
      name: `${tr.name} (${fmtNum(tr.price, lang, 4)} €/kWh)`,
      type: "bar",
      marker: { color: tr.color },
      statistic: "sum",
      period, // all source traces share one period so ys indexes align
      filters: ["delta", { multiply: tr.price }, { store_var: varName }],
    });
  });
  // Daily bars exclude the subscription (a monthly amount); monthly bars add it.
  const sub = daily ? 0 : Number(prices.subscription_monthly) || 0;
  const sumExpr = varNames.map((v) => `vars.${v}.ys[i]`).join(" + ") + (sub ? ` + ${sub}` : "");
  // Total: synthetic text trace AFTER all store_var traces (top-to-bottom eval)
  const total = {
    entity: priced[0].entity,
    name: t("card.total"),
    type: "scatter",
    mode: "text",
    textposition: "top center",
    texttemplate: daily ? "<b>%{y:.2f} €</b>" : "<b>%{y:.0f} €</b>",
    showlegend: false,
    hoverinfo: "skip",
    // hoverinfo:skip alone loses to the hovertemplate injected by
    // defaults.entity (deep-merged, takes precedence in Plotly) — null it out
    // explicitly (research-plotly example (c)).
    hovertemplate: null,
    cliponaxis: false,
    statistic: "sum",
    period,
    filters: ["delta", { map_y_numbers: sumExpr }],
  };
  entities.push(total);

  // Range = N periods: HA returns the (partial) bucket that CONTAINS the range
  // start (verified live: start_time = now − 7 d → 8 day buckets), and that
  // first bucket is exactly what `delta` drops (research-plotly §6). So "7d"
  // → 7 daily bars (today last, refreshed every minute) and "13M" → 13 months.
  // fix round 1: was "8d", which showed 8 bars under a « 7 j » title.
  return { card: {
    type: "custom:plotly-graph",
    title: t(daily ? "card.daily_cost" : "card.monthly_cost"),
    hours_to_show: daily ? "7d" : "13M",
    refresh_interval: daily ? 60 : 0,
    layout: {
      barmode: "stack",
      hovermode: "x unified",
      yaxis: { title: "€", rangemode: "tozero", tickformat: daily ? ".2f" : ".0f" },
    },
    defaults: {
      entity: {
        xperiod: daily ? 86400000 : "M1",
        xperiodalignment: "middle",
        unit_of_measurement: "€", // one shared auto-assigned y-axis
        hovertemplate: "%{y:.2f} €<extra>%{fullData.name}</extra>",
      },
      yaxes: { fixedrange: true },
    },
    entities,
  } };
}

/** entities card from [{prop|entity, name}] rows; omits unresolved rows and
 *  returns null when nothing resolved.
 */
function entitiesCard(ctx, title, rows) {
  const m = ctx.discovery.map;
  const resolved = rows
    .map((r) => {
      const entity = r.entity ?? m[r.prop];
      return entity ? { entity, name: r.name } : null;
    })
    .filter(Boolean);
  if (!resolved.length) return null;
  return { type: "entities", title, entities: resolved };
}

/* ════════════════════════════════════════════════════════════════════════
 * SECTION 8 — view strategies
 * ════════════════════════════════════════════════════════════════════════ */

export class ZlinkyOverviewViewStrategy {
  static async generate(config, hass) {
    const ctx = await getContext(config, hass);
    const { discovery: d, options, t } = ctx;
    const blocked = setupBlockerView(ctx);
    if (blocked) return blocked;

    // v1.3 layout (§1): S0 warnings (heading-less, full-width row) ->
    // S1 Ma puissance -> S2 Mon tarif -> S3 Mon énergie (absorbs the records)
    // -> S4 Mon compteur. Masonry (use_sections: false) keeps the same flat
    // order without headings.
    const warnCards = [];
    const { warnings } = validateOptions(options, t);
    for (const w of warnings) warnCards.push(markdownWarning(t, w));
    if (!d.pinned && d.candidates && d.candidates.length > 1) {
      warnCards.push(markdownWarning(t, t("warn.multi_device", { list: d.candidates.map((c) => `\`${c}\``).join(", ") })));
    }
    if (typeof options.active_power_entity === "string" && ENTITY_ID_RE.test(options.active_power_entity) && !d.activePowerEntity) {
      warnCards.push(markdownWarning(t, t("warn.active_power_entity_missing", { entity: `\`${options.active_power_entity}\`` })));
    }
    warnCards.push(depsWarningCard(ctx));

    // S1 — Ma puissance: gauge ALWAYS (B2) + mushroom big number beside it,
    //      the watts caption (v1.4: model explanation with the real N + the
    //      gauge line), the cos φ card (v1.4 e2, only with an estimate or a
    //      W sensor), then the filled-area 24 h hero graph.
    // v2.0: ZLinky One's own hero card carries the live figure, the share of
    // the contract, the tariff period, today's energy and cost and the 24 h
    // curve. `own_cards: false` keeps the v1 assembly of third-party cards.
    const heroCard = options.own_cards === false ? null : heroCardConfig(ctx);
    const bigNumber = heroCard ? null : bigNumberPowerCard(ctx);
    const liveCards = heroCard ? [] : [gaugeCard(ctx, { half: Boolean(bigNumber) }), bigNumber].filter(Boolean);
    if (liveCards.length) liveCards.push(captionCard(ctx, wattsExplanation(ctx)));
    liveCards.push(...withCaption(ctx, cosPhiCard(ctx), t("expl.cos_phi")));
    if (!heroCard) liveCards.push(...withCaption(ctx, heroPowerGraphCard(ctx), t("expl.power_total")));
    // producer: injected power mirror stays with the live group
    if (d.isProducer && d.map.injected_v_a) {
      liveCards.push(
        ...withCaption(ctx, sparklineCard(ctx, {
          name: t("card.injected_24h"),
          icon: "mdi:solar-power",
          series: [{ entity: d.map.injected_v_a }],
          unit: "VA",
          extra: { points_per_hour: 30, aggregate_func: "max", line_width: 2, height: 120, lower_bound: 0 },
        }), t("expl.injected"))
      );
    }
    const liveBadges = d.map.available_power
      ? [{
          type: "entity",
          entity: d.map.available_power,
          name: t("badge.subscription"),
          icon: "mdi:file-sign",
          state_content: ["name", "state"],
          tap_action: { action: "more-info" },
        }]
      : [];

    // S2 — Mon tarif: Tempo hero (RTE Tempo source of truth) or tariff badge.
    //      STGE stays the fallback: tempo WITHOUT RTE keeps the STGE-decoded
    //      markdown badge (now carrying the LTARF color accent).
    const tariffCards = [];
    const heroHasTempo = Boolean(heroCard && heroCard.tempo && heroCard.tempo.today);
    const hero = heroHasTempo ? null : tempoHeroCards(ctx);
    if (heroHasTempo) {
      tariffCards.push((ctx.deps.mushroom ? mushroomContractCard(ctx) : null) ?? tariffBadgeJinja(ctx, true));
    } else if (hero) {
      tariffCards.push(...hero);
      if (d.tariff === "tempo") tariffCards.push(captionCard(ctx, t("expl.tempo_hero")));
      tariffCards.push((ctx.deps.mushroom ? mushroomContractCard(ctx) : null) ?? tariffBadgeJinja(ctx, true));
    } else if (ctx.deps.mushroom && d.tariff !== "tempo") {
      tariffCards.push(mushroomContractCard(ctx) ?? tariffBadgeJinja(ctx));
    } else {
      tariffCards.push(tariffBadgeJinja(ctx));
      if (d.tariff === "tempo") tariffCards.push(captionCard(ctx, t("expl.tempo_hero")));
    }
    // v1.4 (D2a): « Mon abonnement » after the contract card, or an invitation
    // when nothing could be priced for a reason the user can fix.
    tariffCards.push(...withCaption(ctx, subscriptionCard(ctx), subscriptionCaption(ctx)));
    const invitation = invitationCard(ctx);
    if (invitation) tariffCards.push(invitation);
    const tariffBadgeEntity = d.map.current_price || d.map.current_tarif;
    const tariffBadges = tariffBadgeEntity
      ? [{ type: "entity", entity: tariffBadgeEntity, icon: "mdi:tag-text-outline", state_content: ["state"], tap_action: { action: "more-info" } }]
      : [];

    // S3 — Mon énergie: today / this month (+ producer EAIT change) + records
    const energyCards = withCaption(ctx, todayEnergyCards(ctx), t("expl.energy_today"));
    if (d.isProducer && d.map.current_summ_received && hasLongTermStats(hass, d.map.current_summ_received)) {
      energyCards.push({
        type: "statistic",
        entity: d.map.current_summ_received,
        name: t("card.injected_today"),
        stat_type: "change",
        period: { calendar: { period: "day" } },
        grid_options: { columns: "full" },
      });
    }
    energyCards.push(...(overviewRecordsRow(ctx) ?? []));
    const energyBadges = d.map.current_summ_delivered
      ? [{
          type: "entity",
          entity: d.map.current_summ_delivered,
          name: t("badge.index"),
          icon: "mdi:counter",
          state_content: ["name", "state"],
          tap_action: { action: "more-info" },
        }]
      : [];

    // S4 — Mon compteur: STGE chips + relay synthesis (mushroom) or the
    //      compact emoji markdown; the full STGE table / 8-line relay list
    //      live in Details.
    const meterCards = [
      ...withCaption(ctx, meterChipsCard(ctx) ?? meterCompactMarkdown(ctx), t("expl.meter_chips")),
      missingEntitiesCard(ctx, ["apparent_power", "current_summ_delivered", "current_price", "status_register"]
        .filter((p) => !(p === "apparent_power" && d.powerEntity))),
    ];

    return wrapView([
      { column_span: 3, cards: warnCards },
      { column_span: 3, cards: heroCard ? [heroCard, captionCard(ctx, wattsExplanation(ctx))] : [] },
      // v2.0: what the figures mean (standby load, contract fit, voltage, red days)
      { column_span: 3, cards: heroCard && insightsCardConfig(ctx) ? [insightsCardConfig(ctx)] : [] },
      { heading: t("head.live"), icon: "mdi:flash", badges: liveBadges, cards: liveCards },
      { heading: t("head.tariff"), icon: "mdi:tag-outline", badges: tariffBadges, cards: tariffCards },
      { heading: t("head.energy"), icon: "mdi:lightning-bolt", badges: energyBadges, cards: energyCards },
      { heading: t("head.meter"), icon: "mdi:meter-electric", cards: meterCards },
    ], options);
  }
}

export class ZlinkyPowerViewStrategy {
  static async generate(config, hass) {
    const ctx = await getContext(config, hass);
    const { discovery: d, options, t } = ctx;
    const blocked = setupBlockerView(ctx);
    if (blocked) return blocked;
    const m = d.map;

    // v1.3 groups: S1 En direct / S2 Qualité du réseau / S3 Mes records.
    // No card_mod on any graph card — captions only (static, R2: 0 Jinja
    // card_mod styles on this view).

    // S1 — "Conso live (6 h)" points graph (D2a) first, then the load curve
    //      today vs yesterday. Mono: the standalone CCASN sparkline is
    //      dropped (CCASN is now the second Conso live trace); tri keeps it.
    // v2.0: the own power card (24 h / 3 d / 7 d, measured watts, peaks against
    // the contract) and the insights open the view, each on the full width
    // (in a one-column section the card left half the screen empty). On a single-phase meter
    // it replaces the 6 h "Conso live" graph, which showed the same two
    // series; three-phase keeps that graph for its per-phase traces.
    const powerCard = options.own_cards === false ? null : powerCardConfig(ctx);
    const insightsCard = powerCard ? insightsCardConfig(ctx) : null;
    const liveCards = [];
    if (!powerCard || d.isTri) liveCards.push(...withCaption(ctx, consoLiveCard(ctx), t(d.isTri ? "expl.conso_live_tri" : "expl.conso_live")));
    liveCards.push(...withCaption(ctx, loadCurveCard(ctx), t("expl.power_vs_yesterday")));
    if (m.active_power && d.isTri) {
      liveCards.push(
        ...withCaption(ctx, sparklineCard(ctx, {
          name: t("card.load_curve_human"),
          icon: "mdi:chart-line",
          series: [{ entity: m.active_power }],
          unit: "W",
          extra: { points_per_hour: 2, aggregate_func: "last", smoothing: false, lower_bound: 0 },
        }), t("expl.load_curve"))
      );
    }

    // S1b — v1.4 "Ma puissance réelle": VA → W (Plotly), measured cos φ over
    //       3 days (Plotly), and the copy-paste template sensor. Without
    //       Plotly only the YAML helper remains (the deps warning card
    //       mentions the missing graphs).
    const realCards = [];
    // fix round 1: captions mirror wattsExplanation() — sensor / no model /
    // model — so "0 VAR" or a "model curve" are never described when absent.
    const nReal = nonActiveOf(ctx);
    const rvaCaption = d.activePowerEntity
      ? t("expl.real_vs_apparent_entity", { entity: `\`${d.activePowerEntity}\`` })
      : nReal > 0 ? t("expl.real_vs_apparent", { n: Math.round(nReal) }) : t("expl.real_vs_apparent_nohistory");
    realCards.push(...withCaption(ctx, realVsApparentCard(ctx), rvaCaption));
    realCards.push(...withCaption(ctx, powerFactorGraphCard(ctx), t(nReal > 0 ? "expl.cos_graph" : "expl.cos_graph_nomodel")));
    const yamlCard = wattsSensorYamlCard(ctx);
    if (yamlCard) realCards.push(yamlCard);

    // S2 — current sparkline (mono: IRMS1; tri: IRMS1/2/3)
    const currentSeries = d.isTri
      ? [
          { entity: m.rms_current, name: "L1", color: PHASE_COLORS[0] },
          { entity: m.rms_current_ph_b, name: "L2", color: PHASE_COLORS[1] },
          { entity: m.rms_current_ph_c, name: "L3", color: PHASE_COLORS[2] },
        ]
      : [{ entity: m.rms_current }];
    const gridCards = [];
    gridCards.push(
      ...withCaption(ctx, sparklineCard(ctx, {
        name: t("card.current_24h"),
        icon: "mdi:current-ac",
        series: currentSeries,
        unit: "A",
        extra: {
          points_per_hour: 12,
          aggregate_func: "max",
          lower_bound: 0,
          show: { fill: false, legend: true },
        },
      }), t("expl.current"))
    );

    // voltage sparkline (soft bounds QUOTED as strings — bare ~ is YAML null)
    const voltageSeries = d.isTri
      ? [
          { entity: m.rms_voltage, name: "L1", color: PHASE_COLORS[0] },
          { entity: m.rms_voltage_ph_b, name: "L2", color: PHASE_COLORS[1] },
          { entity: m.rms_voltage_ph_c, name: "L3", color: PHASE_COLORS[2] },
        ]
      : [{ entity: m.rms_voltage }];
    gridCards.push(
      ...withCaption(ctx, sparklineCard(ctx, {
        name: t("card.voltage_24h"),
        icon: "mdi:sine-wave",
        series: voltageSeries,
        unit: "V",
        extra: {
          points_per_hour: 12,
          aggregate_func: "avg",
          lower_bound: "~225",
          upper_bound: "~245",
          min_bound_range: 10,
          show: { fill: false },
        },
      }), t("expl.voltage"))
    );

    // S3 — records (mono naming; tri per-phase records live in the Phases view)
    const recordCards = [];
    if (!d.isTri) {
      recordCards.push(
        ...withCaption(ctx, entitiesCard(ctx, t("card.records"), [
          { prop: "active_power_max", name: `SMAXSN — ${t("row.pmax_day")} (VA)` },
          { prop: "drawn_v_a_max_n1", name: `SMAXSN-1 — ${t("row.pmax_yesterday")} (VA)` },
          { prop: "average_rms_voltage_meas_period", name: `UMOY1 — ${t("row.mean_voltage")} (V)` },
          { prop: "power_threshold", name: `PCOUP — ${t("row.cutoff_power")} (kVA)` },
        ]), t("expl.records_power"))
      );
    }
    return wrapView([
      { column_span: 3, cards: withCaption(ctx, powerCard, powerCard ? t(powerCard.load ? "expl.power_card" : "expl.power_card_va") : "") },
      { column_span: 3, cards: insightsCard ? [insightsCard] : [] },
      { heading: t("head.live_now"), icon: "mdi:pulse", cards: liveCards },
      { heading: t("head.real_power"), icon: "mdi:lightning-bolt-circle", cards: realCards },
      { heading: t("head.grid_quality"), icon: "mdi:sine-wave", cards: gridCards },
      { heading: t("head.records"), icon: "mdi:trophy", cards: recordCards },
      { cards: [missingEntitiesCard(ctx, ["active_power", "rms_current", "rms_voltage"])] },
    ], options);
  }
}

export class ZlinkyPhasesViewStrategy {
  static async generate(config, hass) {
    const ctx = await getContext(config, hass);
    const { discovery: d, options, t } = ctx;
    const blocked = setupBlockerView(ctx);
    if (blocked) return blocked;
    const m = d.map;
    const cards = [];

    // 0 — v1.3: Conso live per phase (total + phases 1/2/3, points)
    //     v1.4: + per-phase watts (proportional split of the total estimate)
    const liveCards = withCaption(ctx, consoLiveCard(ctx), t("expl.conso_live_tri"));
    liveCards.push(...withCaption(ctx, phaseWattsCard(ctx), t("expl.phase_watts")));

    // 1 — voltage per phase (URMS1 property has NO _ph_a suffix)
    cards.push(
      sparklineCard(ctx, {
        name: t("card.voltage_by_phase"),
        icon: "mdi:sine-wave",
        series: [
          { entity: m.rms_voltage, name: "L1", color: PHASE_COLORS[0] },
          { entity: m.rms_voltage_ph_b, name: "L2", color: PHASE_COLORS[1] },
          { entity: m.rms_voltage_ph_c, name: "L3", color: PHASE_COLORS[2] },
        ],
        unit: "V",
        hours: 12,
        extra: {
          points_per_hour: 12,
          aggregate_func: "avg",
          line_width: 2,
          height: 140,
          lower_bound: "~225",
          upper_bound: "~245",
          min_bound_range: 10,
          show: { labels: true, legend: true, fill: false, points: "hover", state: false },
        },
      })
    );

    // 2 — current per phase
    cards.push(
      sparklineCard(ctx, {
        name: t("card.current_by_phase"),
        icon: "mdi:current-ac",
        series: [
          { entity: m.rms_current, name: "L1", color: PHASE_COLORS[0] },
          { entity: m.rms_current_ph_b, name: "L2", color: PHASE_COLORS[1] },
          { entity: m.rms_current_ph_c, name: "L3", color: PHASE_COLORS[2] },
        ],
        unit: "A",
        extra: {
          points_per_hour: 12,
          aggregate_func: "max",
          lower_bound: 0,
          show: { extrema: true, legend: true, fill: false },
        },
      })
    );

    // 3 — apparent power per phase + total on secondary axis (balance check)
    const [p1, p2, p3] = d.phasePowerEntities || [];
    const balanceSeries = [
      { entity: p1, name: "L1", color: PHASE_COLORS[0] },
      { entity: p2, name: "L2", color: PHASE_COLORS[1] },
      { entity: p3, name: "L3", color: PHASE_COLORS[2] },
    ];
    if (d.powerEntity && d.powerEntity !== p1) {
      balanceSeries.push({
        entity: d.powerEntity,
        name: t("trace.total"),
        color: "gray",
        extra: { y_axis: "secondary", show_fill: false, show_legend: false },
      });
    }
    cards.push(
      sparklineCard(ctx, {
        name: t("card.power_by_phase"),
        icon: "mdi:scale-balance",
        series: balanceSeries,
        unit: "VA",
        extra: {
          points_per_hour: 12,
          aggregate_func: "max",
          lower_bound: 0,
          lower_bound_secondary: 0,
          show: { legend: true, fill: false, labels_secondary: true },
        },
      })
    );

    // 4 — per-phase records (UMOY2 = "measure_period" oddity encoded in PROPERTIES)
    const recordCards = [
      entitiesCard(ctx, t("card.records_by_phase"), [
        { prop: "active_power_max", name: `SMAXSN1 — ${t("row.pmax_day")} L1 (VA)` },
        { prop: "active_power_max_ph_b", name: `SMAXSN2 — ${t("row.pmax_day")} L2 (VA)` },
        { prop: "active_power_max_ph_c", name: `SMAXSN3 — ${t("row.pmax_day")} L3 (VA)` },
        { prop: "drawn_v_a_max_n1", name: `SMAXSN1-1 — ${t("row.pmax_yesterday")} L1 (VA)` },
        { prop: "drawn_v_a_max_n1_p2", name: `SMAXSN2-1 — ${t("row.pmax_yesterday")} L2 (VA)` },
        { prop: "drawn_v_a_max_n1_p3", name: `SMAXSN3-1 — ${t("row.pmax_yesterday")} L3 (VA)` },
        { prop: "average_rms_voltage_meas_period", name: `UMOY1 — ${t("row.mean_voltage")} L1 (V)` },
        { prop: "average_rms_voltage_measure_period_ph_b", name: `UMOY2 — ${t("row.mean_voltage")} L2 (V)` },
        { prop: "average_rms_voltage_meas_period_ph_c", name: `UMOY3 — ${t("row.mean_voltage")} L3 (V)` },
      ]),
    ];
    // v2: the own card first (balance, load of each phase, advice);
    // `own_cards: false` keeps the v1 assembly alone
    const phasesCard = options.own_cards === false ? null : phasesCardConfig(ctx);
    return wrapView([
      { column_span: 3, cards: phasesCard ? [phasesCard] : [] },
      { heading: t("head.phases_live"), icon: "mdi:pulse", cards: liveCards },
      { heading: t("head.per_phase"), icon: "mdi:sine-wave", cards },
      { heading: t("head.records_phase"), icon: "mdi:trophy", cards: recordCards },
      { cards: [missingEntitiesCard(ctx, ["rms_voltage_ph_b", "rms_voltage_ph_c", "rms_current_ph_b", "rms_current_ph_c"])] },
    ], options);
  }
}

export class ZlinkyEnergyViewStrategy {
  static async generate(config, hass) {
    const ctx = await getContext(config, hass);
    const { discovery: d, options, t, lang, pricing } = ctx;
    const blocked = setupBlockerView(ctx);
    if (blocked) return blocked;
    const traces = tariffTraces(ctx);

    // v1.2 groups: S1 Jour par jour / S2 Mois par mois / S3 Mes coûts (only
    // when a cost card or its warning is emitted). No card_mod on Plotly
    // cards — captions only (R2: 0 Jinja card_mod styles on this view).
    // v1.4 (D2b) « Mes coûts » order: kWh price chips → native Energy cards
    // (when the Energy dashboard uses our indexes) → cost per day (7 d, today
    // = last bar) → cost per month (this month = last bar). Prices come from
    // the resolver; nothing is emitted when nothing could be priced.
    const dailyCaption =
      d.tariff === "tempo" ? t("expl.daily_bars_tempo")
      : (d.tariff === "hchp" || d.tariff === "hchp+") ? t("expl.daily_bars_hchp")
      : t("expl.daily_bars_base");
    const dailyCards = [];
    const monthlyCards = [];
    const costCards = [];
    // v2.0: ZLinky One's own energy card carries the day-by-day energy and
    // cost (per tariff period), the month so far and the end-of-month estimate.
    const energyCard = options.own_cards === false ? null : energyCardConfig(ctx);
    // v2.0: what the same consumption costs under each regulated option
    const compareCard = options.own_cards === false ? null : compareCardConfig(ctx);

    const priced = !!(pricing && pricing.prices);
    if (priced) {
      costCards.push(priceChipsCard(ctx));
      if (pricing.energy_match) {
        costCards.push({ type: "energy-date-selection" }, { type: "energy-sources-table", title: t("card.energy_table") });
        // fix round 1: the native table prices with the Energy dashboard's OWN
        // prices — say so when the dashboard's prices come from elsewhere.
        if (pricing.source !== "energy") costCards.push(captionCard(ctx, t("expl.energy_native_prices")));
      }
    }
    // energy on a period without a price is left out of the totals: say which
    const costPartial = () => {
      const lacking = missingPriceKeys(pricing.prices, d.tariff);
      return lacking.length ? ` ${t("expl.cost_partial", { list: lacking.map((k) => heroT(lang)(`k_${k}`)).join(", ") })}` : "";
    };
    const costSource = () => {
      const gm = pricing.grid_meta;
      const src = pricing.source === "grid" || pricing.source === "bundled"
        ? t(`src.${pricing.source}`, { date: fmtDate(gm ? gm.applicable_from : "?", lang) })
        : t(`src.${pricing.source}`);
      const sub = Number(pricing.prices && pricing.prices.subscription_monthly) > 0;
      return `${t(sub ? "expl.cost" : "expl.cost_nosub")} ${t("expl.cost_source", { src })}${costPartial()}`;
    };

    if (ctx.deps.plotly) {
      if (!energyCard) dailyCards.push(...withCaption(ctx, plotlyEnergyCard(ctx, traces, { monthly: false }), dailyCaption));
      // monthly Plotly card is null when any index lacks stats (resample "1M"
      // would mis-bin calendar months) -> built-in fallback instead
      monthlyCards.push(
        ...withCaption(ctx,
          plotlyEnergyCard(ctx, traces, { monthly: true }) ??
            builtinEnergyCard(ctx, traces, { monthly: true }),
          t("expl.monthly_bars"))
      );
      if (priced) {
        const daily = plotlyCostCard(ctx, traces, { period: "day" });
        if (daily.card && !energyCard) costCards.push(...withCaption(ctx, daily.card, `${t("expl.daily_cost")}${costPartial()}`));
        const { card: cost, reason } = plotlyCostCard(ctx, traces, { period: "month" });
        if (cost) costCards.push(...withCaption(ctx, cost, costSource()));
        else if (reason === "no_stats") costCards.push(markdownWarning(t, t("warn.cost_needs_stats")));
        else if (reason === "no_priced") {
          costCards.push(markdownWarning(t, t("warn.prices_tariff_mismatch", { tariff: d.tariff })));
        }
      }
    } else {
      if (!energyCard) dailyCards.push(...withCaption(ctx, builtinEnergyCard(ctx, traces, { monthly: false }), dailyCaption));
      monthlyCards.push(...withCaption(ctx, builtinEnergyCard(ctx, traces, { monthly: true }), t("expl.monthly_bars")));
      if (priced) costCards.push(markdownWarning(t, t("warn.cost_needs_plotly")));
    }
    return wrapView([
      { column_span: 3, cards: energyCard ? [energyCard] : [] },
      { column_span: 3, cards: compareCard ? [compareCard] : [] },
      { heading: t("head.day_by_day"), icon: "mdi:calendar-today", cards: dailyCards },
      { heading: t("head.month_by_month"), icon: "mdi:calendar-month", cards: monthlyCards },
      { heading: t("head.cost"), icon: "mdi:currency-eur", cards: costCards.filter(Boolean) },
      { cards: [missingEntitiesCard(ctx, traces.length ? [] : ["current_summ_delivered"])] },
    ], options);
  }
}

export class ZlinkyDetailsViewStrategy {
  static async generate(config, hass) {
    const ctx = await getContext(config, hass);
    const { discovery: d, options, t } = ctx;
    const blocked = setupBlockerView(ctx);
    if (blocked) return blocked;
    const m = d.map;
    // v1.3: heading-less groups (identity, contract, Tempo cycle, prices,
    // indexes, STGE, relays, records, messages, diagnostics) — every card
    // already carries its own title, so no heading card is added; wrapView
    // gives each group its own section (masonry: same flat order).
    const groups = [];
    const group = (...cards) => groups.push({ cards });
    // v2.0: ZLinky One's own meter card (status register decoded + relays)
    // opens the view and replaces the two Jinja lists further down.
    const meterCard = ctx.options.own_cards === false ? null : meterCardConfig(ctx);
    if (meterCard) groups.push({ column_span: 3, cards: [meterCard] });

    // 1 — meter identity card (v1.1 — pedagogic, every field explained)
    group(identityCards(ctx));

    // 2 — contract raw rows (PREF/PCOUP now live in the identity card)
    group(
      entitiesCard(ctx, t("group.contract"), [
        { prop: "current_tarif", name: `NGTF — ${t("row.ngtf")}` },
        { prop: "current_price", name: `LTARF — ${t("row.ltarf")}` },
        { prop: "current_index_tarif", name: `NTARF — ${t("row.ntarf")}` },
        { prop: "current_date", name: `DATE — ${t("row.date")}` },
      ])
    );

    // 2b — Tempo cycle (tempo tariff + RTE Tempo present only)
    group(tempoCycleCard(ctx));

    // 2c — configured prices with the current period highlighted
    group(pricesTableCard(ctx));

    // 3 — supplier indexes, localized per tariff
    const easfNames = {
      tempo: [t("tempo.hc_bleu"), t("tempo.hp_bleu"), t("tempo.hc_blanc"), t("tempo.hp_blanc"), t("tempo.hc_rouge"), t("tempo.hp_rouge")],
      hchp: d.hchp && d.hchp.swapped ? [t("tariff.hp"), t("tariff.hc")] : [t("tariff.hc"), t("tariff.hp")],
      "hchp+": [t("tariff.hc"), t("tariff.hp")],
      base: [t("tariff.base")],
    }[d.tariff] || [];
    const easfRows = [{ prop: "current_summ_delivered", name: `EAST — ${t("row.east")}` }];
    for (let n = 1; n <= 10; n++) {
      const suffix = easfNames[n - 1] ? ` — ${easfNames[n - 1]}` : "";
      easfRows.push({ prop: `current_tier${n}_summ_delivered`, name: `EASF${String(n).padStart(2, "0")}${suffix}` });
    }
    const indexCards = [entitiesCard(ctx, t("group.supplier_index"), easfRows)];

    // 4 — distributor indexes (+ producer block)
    indexCards.push(
      entitiesCard(ctx, t("group.distributor_index"), [
        { prop: "active_energy_out_d01", name: "EASD01" },
        { prop: "active_energy_out_d02", name: "EASD02" },
        { prop: "active_energy_out_d03", name: "EASD03" },
        { prop: "active_energy_out_d04", name: "EASD04" },
      ])
    );
    if (d.isProducer) {
      indexCards.push(
        entitiesCard(ctx, t("group.producer"), [
          { prop: "current_summ_received", name: `EAIT — ${t("row.eait")}` },
          { prop: "total_reactive_power", name: "ERQ1" },
          { prop: "reactive_power", name: "ERQ2" },
          { prop: "reactive_power_ph_b", name: "ERQ3" },
          { prop: "reactive_power_ph_c", name: "ERQ4" },
          { prop: "injected_v_a", name: `SINSTI — ${t("row.sinsti")} (VA)` },
          { prop: "injected_v_a_max_n", name: "SMAXIN" },
          { prop: "injected_v_a_max_n1", name: "SMAXIN-1" },
          { prop: "injected_active_load_n", name: "CCAIN" },
          { prop: "injected_active_load_n1", name: "CCAIN-1" },
        ])
      );
    }

    group(...indexCards);

    // 5 — full STGE decode + the 8-line relay list (moved here from the
    //     overview in v1.3, which now shows a one-line synthesis)
    if (!meterCard) {
      group(stgeFullDecodeJinja(ctx));
      group(relaysJinja(ctx));
    }

    // 6 — records: pedagogic SMAXSN card (mono, % of PREF + explanation),
    //     then the raw records & mobile peak rows (PJOURF+1 ->
    //     days_profile_current_calendar: property names look swapped vs
    //     labels; verbatim converter behavior). The SMAXSN rows are omitted
    //     from the raw card when the pedagogic card already shows them.
    const pedagogicRecords = recordsPedagogicCard(ctx);
    const recordCards = [pedagogicRecords];
    const smaxsnRows = pedagogicRecords
      ? []
      : [
          { prop: "active_power_max", name: d.isTri ? "SMAXSN1 (VA)" : "SMAXSN (VA)" },
          { prop: "drawn_v_a_max_n1", name: d.isTri ? "SMAXSN1-1 (VA)" : "SMAXSN-1 (VA)" },
        ];
    recordCards.push(
      entitiesCard(ctx, t("group.records"), [
        ...smaxsnRows,
        { prop: "active_power_max_ph_b", name: "SMAXSN2 (VA)" },
        { prop: "active_power_max_ph_c", name: "SMAXSN3 (VA)" },
        { prop: "drawn_v_a_max_n1_p2", name: "SMAXSN2-1 (VA)" },
        { prop: "drawn_v_a_max_n1_p3", name: "SMAXSN3-1 (VA)" },
        { prop: "start_mobile_point1", name: "DPM1" },
        { prop: "start_mobile_point2", name: "DPM2" },
        { prop: "start_mobile_point3", name: "DPM3" },
        { prop: "stop_mobile_point1", name: "FPM1" },
        { prop: "stop_mobile_point2", name: "FPM2" },
        { prop: "stop_mobile_point3", name: "FPM3" },
        { prop: "days_number_current_calendar", name: "NJOURF" },
        { prop: "days_number_next_calendar", name: "NJOURF+1" },
        { prop: "days_profile_current_calendar", name: "PJOURF+1" },
        { prop: "days_profile_next_calendar", name: "PPOINTE1" },
      ])
    );
    group(...recordCards);

    // 7 — messages
    group(
      entitiesCard(ctx, t("group.messages"), [
        { prop: "message1", name: "MSG1" },
        { prop: "message2", name: "MSG2" },
      ])
    );

    // 8 — diagnostics hints
    const diag = [];
    const easfSample = stateOf(hass, m.current_tier1_summ_delivered) ?? stateOf(hass, m.current_summ_delivered);
    // z2m's DEFAULT kWh_precision is 2 (e.g. "11078.68"), which already loses
    // daily-delta precision — hint whenever a numeric index shows FEWER than 3
    // decimal places, not only on pure integers.
    // Zigbee2MQTT publishes numbers: 11078.680 arrives as "11078.68". One
    // index proves nothing, so every index of the meter must look rounded.
    const decimals = [m.current_summ_delivered, ...[1, 2, 3, 4, 5, 6].map((i) => m[`current_tier${i}_summ_delivered`])]
      .map((eid) => /^\d+(?:\.(\d+))?$/.exec(String((eid && stateOf(hass, eid)) ?? "")))
      .filter(Boolean)
      .map((x) => (x[1] ?? "").length);
    const mDec = /^\d+(?:\.(\d+))?$/.exec(String(easfSample ?? ""));
    if (mDec && decimals.length && Math.max(...decimals) < 3) {
      diag.push(t("diag.precision"));
    }
    diag.push(t("diag.poll"));
    if (d.missing.length) diag.push(t("diag.missing", { list: d.missing.map((p) => `\`${p}\``).join(", ") }));
    group({ type: "markdown", title: t("group.diagnostics"), content: diag.join("\n") });

    return wrapView(groups, options);
  }
}

/* ════════════════════════════════════════════════════════════════════════
 * SECTION 9 — dashboard strategy
 * ════════════════════════════════════════════════════════════════════════ */

export class ZlinkyDashboardStrategy {
  static noEditor = true; // v1: YAML options only (DESIGN §1)

  static async generate(config, hass) {
    const options = config ?? {};
    const lang = options.language === "en" ? "en" : "fr";
    const t = makeT(lang);

    const discovery = await discover(hass, options);
    // v1.4: dep detection (≤ 2.5 s), the N estimate (D0a, one history call)
    // and price resolution (D1, get_prefs + grid fetch under one 4 s
    // deadline) run in parallel; nested views read discovery.{deps,nonActive,
    // pricing}. None of them throws; generate() waits ≤ 4 s in total for them.
    const [deps, nonActive, pricing] = await Promise.all([
      detectDeps(options),
      discovery.found ? estimateNonActivePower(hass, { discovery, options }) : null,
      discovery.found && !(discovery.isHistorique && !discovery.isStandard)
        ? loadPricing(hass, discovery, options)
        : EMPTY_PRICING,
    ]);
    discovery.deps = deps;
    if (nonActive) discovery.nonActive = compactNonActive(nonActive);
    discovery.pricing = pricing;

    // Failure modes: single "setup" view with a localized markdown explainer —
    // no crash, no red error cards (DESIGN §3.5).
    if (!discovery.found) {
      return {
        title: options.title ?? "Linky",
        views: [
          {
            title: t("view.setup"),
            path: "installation",
            icon: "mdi:alert-circle-outline",
            cards: [markdownWarning(t, setupFailureBody(discovery, t))],
          },
        ],
      };
    }
    if (discovery.isHistorique && !discovery.isStandard) {
      return {
        title: options.title ?? "Linky",
        views: [
          {
            title: t("view.setup"),
            path: "installation",
            icon: "mdi:alert-circle-outline",
            cards: [markdownWarning(t, `${t("warn.historique_title")}\n\n${t("warn.historique_body")}`)],
          },
        ],
      };
    }

    const viewsOpt = options.views || {};
    const nested = (type) => ({ type, discovery, options });
    const views = [
      {
        title: t("view.overview"),
        path: "apercu",
        icon: "mdi:home-lightning-bolt",
        strategy: nested("custom:zlinky-overview"),
      },
      {
        title: t("view.power"),
        path: "puissance",
        icon: "mdi:flash",
        strategy: nested("custom:zlinky-power"),
      },
    ];
    if (discovery.isTri) {
      views.push({
        title: t("view.phases"),
        path: "phases",
        icon: "mdi:sine-wave",
        strategy: nested("custom:zlinky-phases"),
      });
    }
    if (viewsOpt.energy !== false) {
      views.push({
        title: t("view.energy"),
        path: "energie",
        icon: "mdi:lightning-bolt",
        strategy: nested("custom:zlinky-energy"),
      });
    }
    if (viewsOpt.details !== false) {
      views.push({
        title: t("view.details"),
        path: "compteur",
        icon: "mdi:meter-electric",
        strategy: nested("custom:zlinky-details"),
      });
    }
    return { title: options.title ?? "Linky", views };
  }
}

/* ════════════════════════════════════════════════════════════════════════
 * SECTION 9b — custom cards (v2.0)
 *
 * ZLinky One's own cards: plain web components, no dependency, no build
 * step, styled from Home Assistant theme tokens only. The strategy emits
 * them instead of assembling third-party cards, so the dashboard looks the
 * same on every install.
 *
 * Node safety: the test harness has no DOM. Everything that touches
 * HTMLElement lives inside defineZlinkyCards(), which is only called when
 * HTMLElement exists; the helpers above it are pure and exported for tests.
 * ════════════════════════════════════════════════════════════════════════ */

export const HERO_CARD_TAG = "zlinky-hero-card";
export const HERO_BUCKETS = 288;
const HERO_HOLD_MS = 16 * 60e3; // Zigbee2MQTT reports at least every 15 min // 24 h in 5-minute buckets
/** Cards this module defines itself: always available, whatever is installed. */
export const OWN_CARD_TAGS = ["zlinky-hero-card", "zlinky-energy-card", "zlinky-meter-card", "zlinky-insights-card", "zlinky-power-card", "zlinky-compare-card"];
const HERO_WINDOW_MS = 24 * 3600e3;
const HERO_REFRESH_MS = 120e3;

export const HERO_I18N = {
  fr: {
    title: "Puissance instantanée",
    share: "{pct} % de l'abonnement {kva} kVA",
    injecting: "Injection en cours : {va} VA vers le réseau",
    no_pref: "abonnement inconnu",
    hc: "Heures Creuses",
    hp: "Heures Pleines",
    hc_short: "HC",
    hp_short: "HP",
    since_midnight: "depuis minuit",
    tempo_color: "couleur Tempo",
    day: "jour {color}",
    next_hc: "Heures Creuses à {time}",
    next_hp: "Heures Pleines à {time}",
    today_energy: "Aujourd'hui",
    today_cost: "Coût du jour",
    cost_note: "hors abonnement",
    price_now: "Prix actuel",
    tomorrow: "Demain",
    from_6h: "Dès 6 h",
    tomorrow_unknown: "pas encore annoncé",
    chart_title: "Puissance apparente sur 24 h",
    chart_sub: "pic par tranche de 5 min, en VA",
    chart_empty: "Pas encore d'historique",
    peak: "Pic",
    mean: "Moyenne",
    contract: "Abonnement {kva} kVA",
    bleu: "Bleu",
    blanc: "Blanc",
    rouge: "Rouge",
    base: "Base",
    m_title: "État du compteur",
    m_ok: "Tout est normal",
    m_alert: "{n} alerte",
    m_alerts: "{n} alertes",
    m_unknown: "État inconnu",
    m_a_breaker_1: "Le compteur a coupé : puissance souscrite dépassée. Réduisez la charge puis réarmez.",
    m_a_breaker_2: "Le compteur a coupé à cause d'une surtension.",
    m_a_breaker_3: "Le compteur a coupé sur un ordre de délestage.",
    m_a_breaker_4: "Le compteur a été coupé à distance (ordre CPL ou Euridis).",
    m_a_breaker_5: "Le compteur a coupé : surchauffe, avec un courant supérieur au courant de coupure maximal.",
    m_a_breaker_6: "Le compteur a coupé : surchauffe.",
    m_a_breaker_x: "L'organe de coupure du compteur est ouvert.",
    m_a_overvoltage: "Surtension sur une phase.",
    m_a_overpower: "Vous dépassez la puissance souscrite : le compteur coupera si cela dure.",
    m_a_peak_active: "Pointe mobile {n} en cours.",
    m_a_peak_notice: "Préavis de pointe mobile {n}.",
    m_a_cover_open: "Le cache-bornes du distributeur est ouvert.",
    m_a_clock_degraded: "L'horloge du compteur est en mode dégradé : les changements de période peuvent être décalés.",
    m_contact: "Contact sec (bornes C1-C2)",
    m_breaker: "Organe de coupure",
    m_open: "Ouvert",
    m_closed: "Fermé",
    m_supplier: "Période fournisseur",
    m_distributor: "Période distributeur",
    m_index: "index {n}",
    m_tempo_today: "Tempo aujourd'hui",
    m_tempo_tomorrow: "Tempo demain",
    m_tempo_from_6h: "Tempo dès 6 h",
    m_not_announced: "pas encore annoncé",
    m_from_rte: "annoncé par RTE",
    m_tic: "Télé-information",
    m_tic_standard: "Mode standard",
    m_tic_historic: "Mode historique",
    m_clock: "Horloge",
    m_clock_ok: "Correcte",
    m_clock_bad: "Dégradée",
    m_plc: "Liaison CPL",
    m_plc_0: "Nouveau, déverrouillé",
    m_plc_1: "Nouveau, verrouillé",
    m_plc_2: "Enregistré",
    m_plc_3: "État inconnu",
    m_sync: "synchronisé",
    m_nosync: "non synchronisé",
    m_mode: "Fonctionnement",
    m_consumer: "Consommateur",
    m_producer: "Producteur",
    c_title: "Quelle option pour ma consommation ?",
    c_loading: "Lecture des index…",
    c_none: "Pas encore assez de recul : il faut au moins {n} jours complets de mesure.",
    c_period: "Du {from} au {to} · {days} jours · {kwh} kWh",
    c_best_cur: "Votre option {name} est la moins chère sur cette période : {diff} de moins que {other}.",
    c_best_other: "Avec l'option {name}, cette consommation aurait coûté {diff} de moins ({pct} %).",
    c_base: "Base",
    c_hchp: "Heures creuses",
    c_tempo: "Tempo",
    c_yours: "votre option",
    c_cheapest: "la moins chère",
    c_detail: "énergie {energy} · abonnement {sub}",
    c_ref: "référence",
    c_more: "+ {diff}",
    c_less: "− {diff}",
    c_skip_colours: "Tempo n'est pas simulé : il faudrait la couleur de chaque jour passé, que le compteur ne garde pas.",
    c_skip_hours: "Heures creuses n'est pas simulé : la consommation heure par heure manque.",
    c_note_prices: "Prix du tarif réglementé (Tarif Bleu) en vigueur depuis le {date} pour {kva} kVA, abonnement compris, appliqués à toute la période. Source : {src}. Indicatif.",
    c_note_tempo_hours: "L'option Heures creuses est calculée avec les heures creuses de votre compteur Tempo (22 h à 6 h) ; un contrat Heures creuses peut en avoir d'autres.",
    c_note_estimate: "L'option Heures creuses est une estimation (≈) : votre compteur ne sépare pas les heures, elles sont supposées de 22 h à 6 h.",
    c_note_short: "Calcul sur {days} jours seulement : sur une année entière le classement peut changer (chauffage d'hiver, jours rouges de novembre à mars). Attendez un an de mesure avant de changer d'option.",
    m_relays: "Relais du compteur",
    m_relays_how: "Votre fournisseur ferme ces contacts selon son calendrier : fermé, l'usage est autorisé. Le relais 1 est le contact physique du compteur (bornes C1-C2), les relais 2 à 8 n'existent que dans la télé-information : une automatisation peut les suivre pour piloter un appareil sans tirer de câble.",
    m_relays_src: "L'usage indiqué est celui que recommande la Commission de régulation de l'énergie (fiche SéQuélec n° 17) ; votre fournisseur n'est pas tenu de le suivre. Ce que fait chaque relais chez vous est lu dans l'historique de Home Assistant : un relais jamais fermé n'est pas utilisé par votre offre.",
    m_relay: "Relais {n}",
    m_physical: "contact physique, bornes C1-C2",
    m_virtual: "virtuel",
    m_use_water: "Eau chaude sanitaire",
    m_use_heating: "Chauffage principal",
    m_use_heating2: "Chauffage secondaire",
    m_use_cooling: "Climatisation ou pompe à chaleur",
    m_use_ev: "Recharge de véhicule électrique",
    m_use_storage: "Stockage et injection",
    m_use_none: "Sans usage attribué",
    m_use_meant: "usage prévu : {use}",
    m_closed_now: "Fermé",
    m_open_now: "Ouvert",
    m_h_loading: "Lecture de l'historique…",
    m_h_none: "Historique insuffisant pour dire ce qu'il fait.",
    m_h_never: "Jamais fermé en {days}.",
    m_h_never_short: "jamais fermé en {days}",
    m_h_always: "Fermé en permanence depuis {days}.",
    m_h_daily: "Se ferme chaque jour de {from} à {to}{hc}.",
    m_h_vary: "Fermé environ {hours} par jour, à des heures variables{hc}.",
    m_h_rare: "Fermé {n} fois en {days}{hc}.",
    m_h_hc: ", pendant les heures creuses",
    m_h_about: "vers {time}",
    m_h_seen: "Observé sur {days}.",
    m_days: "{n} jours",
    m_day_1: "1 jour",
    m_hours: "{n} h",
    m_strip: "Journée type",
    p_title: "Ma puissance",
    p_24h: "24 h",
    p_3d: "3 j",
    p_7d: "7 j",
    p_peak_today: "Pic du jour",
    p_peak_prev: "Pic de la veille",
    ph_title: "Mes phases",
    ph_score: "Équilibre en ce moment",
    ph_score_sub: "{phase} porte {pct} % de la charge ; à l'équilibre, chaque phase en porte un tiers.",
    ph_score_light: "Charge faible ({va} VA) : à ce niveau, l'équilibre compte peu.",
    ph_score_none: "Les trois phases ne sont pas lues pour l'instant.",
    ph_score_zero: "Rien n'est soutiré sur les trois phases en ce moment.",
    ph_now: "Répartition en ce moment · {va} VA",
    ph_now_none: "Répartition en ce moment",
    ph_week: "Répartition moyenne sur {span}",
    ph_week_none: "Répartition moyenne : pas encore d'historique",
    ph_span_days: "{days} jours",
    ph_span_hours: "{hours} h",
    ph_third: "{pct} % d'un tiers",
    ph_note_third: "Chaque barre se lit face à un tiers de l'abonnement, soit {va} VA par phase.",
    ph_note_peak: "Le trait marque le pic du jour de la phase.",
    ph_v_ok: "Phases équilibrées",
    ph_v_uneven: "Déséquilibre modéré",
    ph_v_skewed: "Déséquilibre marqué",
    ph_v_light: "Charge faible",
    ph_v_none: "Phases non lues",
    ph_a_ok: "Phases équilibrées sur {span}",
    ph_a_uneven: "{phase} porte {pct} % de la charge sur {span}",
    ph_a_shares: "Charge moyenne : L1 {p1} %, L2 {p2} %, L3 {p3} %.",
    ph_a_move: "Passer environ {va} VA d'appareils de {phase} à {low} rapprocherait les trois phases.",
    ph_a_warn: "Cette phase approche aussi sa part de l'abonnement : c'est elle qu'il faut soulager.",
    ph_a_head_ok: "Aucune phase n'approche sa part de l'abonnement",
    ph_a_head_ok_detail: "Pic le plus haut : {phase}, {va} VA, soit {pct} % d'un tiers de l'abonnement ({third} VA), sur {days} jours observés.",
    ph_a_head_warn: "{phase} est montée à {pct} % de sa part de l'abonnement",
    ph_a_head_warn_detail: "Pic de {va} VA pour un tiers d'abonnement de {third} VA, sur {days} jours observés. Selon le réglage du disjoncteur de branchement, une phase trop chargée peut faire disjoncter alors que le total reste sous l'abonnement.",
    p_peak_note_meter: "Pics retenus par le compteur : une pointe brève de la courbe peut monter plus haut.",
    p_peak_note_total: "Pics de la puissance totale des trois phases, relevés par le module.",
    p_peak_note_total_capped: "Pics de la puissance totale des trois phases : estimés d'après les relevés du module, sans dépasser la somme des pics par phase du compteur.",
    p_last_slot: "Dernière demi-heure",
    p_voltage: "Tension",
    p_of_contract: "{pct} % de l'abonnement",
    p_measured: "mesuré par le compteur",
    p_current: "{a} A en ce moment",
    p_chart: "Puissance appelée, {range}",
    p_chart_sub: "pic par tranche de {min} min",
    p_va: "Puissance apparente (VA)",
    p_w: "Puissance active mesurée (W)",
    p_contract: "Abonnement {kva} kVA",
    p_peak: "Pic",
    p_mean: "Moyenne",
    p_tip_w: "Mesuré",
    i_title: "À retenir",
    i_loading: "Lecture de l'historique…",
    i_empty: "Pas encore assez d'historique pour en tirer quelque chose.",
    i_standby: "Talon de veille : {w} W en permanence",
    i_standby_detail: "Soit environ {kwh} kWh par an. C'est ce que le logement consomme quand rien n'est allumé (niveau plancher de chaque journée, médiane sur {days} jours).",
    i_standby_detail_eur: "Soit environ {kwh} kWh et {eur} € par an. C'est ce que le logement consomme quand rien n'est allumé (niveau plancher de chaque journée, médiane sur {days} jours).",
    i_standby_night: "Talon de veille : {w} W la nuit",
    i_standby_night_detail: "Mesuré entre minuit et 5 h, quand rien n'est produit (médiane sur {days} nuits). En journée, votre production en couvre une partie : le coût annuel n'est pas extrapolé.",
    i_fit_total: "En triphasé, le compteur ne publie qu'un pic par phase : ce pic est celui de la puissance totale relevée par le module.",
    i_fit_total_capped: "En triphasé, le compteur ne publie qu'un pic par phase : le pic total est estimé d'après les relevés du module, sans dépasser la somme des trois pics par phase.",
    i_volt_phases: "Les trois phases sont suivies.",
    c_note_producer: "Seule l'électricité soutirée au réseau est comptée ; la vente de votre production n'entre pas dans ce calcul.",
    i_fit_ok: "Abonnement {kva} kVA adapté",
    i_fit_ok_detail: "Pic le plus haut : {va} VA, soit {pct} % de l'abonnement, sur {days} jours observés.",
    i_fit_tight: "Abonnement {kva} kVA serré",
    i_fit_tight_detail: "Un pic a atteint {va} VA, soit {pct} % de l'abonnement, sur {days} jours observés. Évitez de lancer plusieurs gros appareils en même temps.",
    i_fit_over: "Puissance souscrite dépassée",
    i_fit_over_detail: "Un pic a atteint {va} VA, soit {pct} % de votre abonnement {kva} kVA. Le compteur coupe si le dépassement dure.",
    i_fit_lower: "Un abonnement de {lower} kVA pourrait suffire",
    i_fit_lower_detail: "Pic le plus haut : {va} VA sur {days} jours observés, pour un abonnement de {kva} kVA. À confirmer sur un hiver complet avant de changer.",
    i_volt_ok: "Tension normale : {min} à {max} V",
    i_volt_ok_detail: "Sur les 10 derniers jours. La norme admet 207 à 253 V (230 V ± 10 %).",
    i_volt_out: "Tension hors norme : {min} à {max} V",
    i_volt_out_detail: "{out} relevés sur {n} sortent de la plage 207 à 253 V sur les 10 derniers jours. Si cela se répète, signalez-le à Enedis.",
    i_red_next: "Demain : jour Rouge",
    i_red_from_6h: "Jour Rouge dès 6 h",
    i_red_now: "Jour Rouge en cours",
    i_red_detail: "En heures pleines (6 h à 22 h), le kWh coûte {price} €, soit {ratio} fois le prix d'un jour Bleu.",
    i_red_plain: "En heures pleines (6 h à 22 h), le kWh est au prix le plus élevé de l'année.",
    i_red_tip: "Décalez lessive, four et recharge hors de cette plage.",
    e_title: "Ma consommation",
    e_yesterday: "Hier",
    e_month: "Ce mois-ci",
    e_month_end: "Fin de mois",
    e_unit: "Unité du graphique",
    e_chart: "Consommation par jour",
    e_chart_kwh: "Énergie par jour sur {days} jours",
    e_chart_eur: "Coût par jour sur {days} jours",
    e_chart_sub: "par période tarifaire · jour en cours estompé",
    e_plus_sub: "+ {eur} € d'abonnement",
    e_estimate_how: "Estimation : le mois en cours, plus la moyenne de vos {days} derniers jours complets pour chaque jour restant.",
    e_pace_same: "Dans vos habitudes",
    e_pace_more: "{pct} % de plus que d'habitude",
    e_pace_less: "{pct} % de moins que d'habitude",
    e_pace_ref: "à cette heure-ci (en moyenne {kwh} kWh sur {days} jours)",
    e_gap_short: "pas de mesure",
    e_unpriced: "Prix du kWh inconnu pour {list} : ces consommations ne sont pas comptées dans les coûts ci-dessus.",
    e_gap_note: "Mesure interrompue du {from} au {to} : les {kwh} kWh de la période ont été comptés d'un bloc au retour du module, ils ne sont pas répartis par jour.",
    e_running: "en cours",
    e_catchup: "Rattrapage",
    e_total: "Total",
    k_base: "Base", k_hc: "Heures Creuses", k_hp: "Heures Pleines",
    k_hc_bleu: "HC Bleu", k_hp_bleu: "HP Bleu", k_hc_blanc: "HC Blanc", k_hp_blanc: "HP Blanc", k_hc_rouge: "HC Rouge", k_hp_rouge: "HP Rouge",
  },
  en: {
    title: "Live power",
    share: "{pct} % of your {kva} kVA contract",
    injecting: "Injecting {va} VA into the grid",
    no_pref: "contract unknown",
    hc: "Off-peak hours",
    hp: "Peak hours",
    hc_short: "Off-peak",
    hp_short: "Peak",
    since_midnight: "since midnight",
    tempo_color: "Tempo colour",
    day: "{color} day",
    next_hc: "Off-peak at {time}",
    next_hp: "Peak at {time}",
    today_energy: "Today",
    today_cost: "Cost today",
    cost_note: "excluding standing charge",
    price_now: "Current price",
    tomorrow: "Tomorrow",
    from_6h: "From 6 am",
    tomorrow_unknown: "not announced yet",
    chart_title: "Apparent power over 24 h",
    chart_sub: "peak per 5-minute slot, in VA",
    chart_empty: "No history yet",
    peak: "Peak",
    mean: "Mean",
    contract: "{kva} kVA contract",
    bleu: "Blue",
    blanc: "White",
    rouge: "Red",
    base: "Base",
    m_title: "Meter status",
    m_ok: "Everything is normal",
    m_alert: "{n} alert",
    m_alerts: "{n} alerts",
    m_unknown: "Status unknown",
    m_a_breaker_1: "The meter cut the supply: contracted power exceeded. Reduce the load, then reset.",
    m_a_breaker_2: "The meter cut the supply because of an over-voltage.",
    m_a_breaker_3: "The meter cut the supply on a load-shedding order.",
    m_a_breaker_4: "The meter was cut remotely (PLC or Euridis order).",
    m_a_breaker_5: "The meter cut the supply: overheating, with a current above the maximum switching current.",
    m_a_breaker_6: "The meter cut the supply: overheating.",
    m_a_breaker_x: "The meter's breaker is open.",
    m_a_overvoltage: "Over-voltage on a phase.",
    m_a_overpower: "You are above the contracted power: the meter will cut the supply if this lasts.",
    m_a_peak_active: "Mobile peak {n} in progress.",
    m_a_peak_notice: "Notice of mobile peak {n}.",
    m_a_cover_open: "The distributor's terminal cover is open.",
    m_a_clock_degraded: "The meter clock is in degraded mode: tariff period changes may be shifted.",
    m_contact: "Dry contact (terminals C1-C2)",
    m_breaker: "Breaker",
    m_open: "Open",
    m_closed: "Closed",
    m_supplier: "Supplier period",
    m_distributor: "Distributor period",
    m_index: "index {n}",
    m_tempo_today: "Tempo today",
    m_tempo_tomorrow: "Tempo tomorrow",
    m_tempo_from_6h: "Tempo from 6 am",
    m_not_announced: "not announced yet",
    m_from_rte: "announced by RTE",
    m_tic: "Customer tele-information",
    m_tic_standard: "Standard mode",
    m_tic_historic: "Historic mode",
    m_clock: "Clock",
    m_clock_ok: "Correct",
    m_clock_bad: "Degraded",
    m_plc: "PLC link",
    m_plc_0: "New, unlocked",
    m_plc_1: "New, locked",
    m_plc_2: "Registered",
    m_plc_3: "Unknown state",
    m_sync: "synchronised",
    m_nosync: "not synchronised",
    m_mode: "Operation",
    m_consumer: "Consumer",
    m_producer: "Producer",
    c_title: "Which option suits my consumption?",
    c_loading: "Reading the indexes…",
    c_none: "Not enough data yet: at least {n} full days of measurement are needed.",
    c_period: "{from} to {to} · {days} days · {kwh} kWh",
    c_best_cur: "Your {name} option is the cheapest over this period: {diff} less than {other}.",
    c_best_other: "With the {name} option, this consumption would have cost {diff} less ({pct} %).",
    c_base: "Base",
    c_hchp: "Off-peak hours",
    c_tempo: "Tempo",
    c_yours: "your option",
    c_cheapest: "cheapest",
    c_detail: "energy {energy} · subscription {sub}",
    c_ref: "reference",
    c_more: "+ {diff}",
    c_less: "− {diff}",
    c_skip_colours: "Tempo is not simulated: it would take the colour of every past day, which the meter does not keep.",
    c_skip_hours: "Off-peak hours is not simulated: the hour-by-hour consumption is missing.",
    c_note_prices: "Regulated tariff (Tarif Bleu) in force since {date} for {kva} kVA, subscription included, applied to the whole period. Source: {src}. Indicative.",
    c_note_tempo_hours: "The off-peak option uses the off-peak hours of your Tempo meter (22:00 to 06:00); an off-peak contract may have other hours.",
    c_note_estimate: "The off-peak option is an estimate (≈): your meter does not split the hours, they are assumed to run from 22:00 to 06:00.",
    c_note_short: "Computed over {days} days only: over a whole year the ranking may change (winter heating, red days from November to March). Wait for a year of data before changing option.",
    m_relays: "Meter relays",
    m_relays_how: "Your supplier closes these contacts on its own calendar: closed means the use is allowed. Relay 1 is the meter's physical contact (terminals C1-C2); relays 2 to 8 only exist in the tele-information: an automation can follow them to drive an appliance without pulling a cable.",
    m_relay: "Relay {n}",
    m_relays_src: "The use shown is the one recommended by the French energy regulator (CRE, SéQuélec sheet no. 17); your supplier does not have to follow it. What each relay does in your home is read from Home Assistant's history: a relay that never closes is not used by your offer.",
    m_physical: "physical contact, terminals C1-C2",
    m_virtual: "virtual",
    m_use_water: "Domestic hot water",
    m_use_heating: "Main heating",
    m_use_heating2: "Secondary heating",
    m_use_cooling: "Air conditioning or heat pump",
    m_use_ev: "Electric vehicle charging",
    m_use_storage: "Storage and injection",
    m_use_none: "No use assigned",
    m_use_meant: "meant for: {use}",
    m_closed_now: "Closed",
    m_open_now: "Open",
    m_h_loading: "Reading the history…",
    m_h_none: "Not enough history to tell what it does.",
    m_h_never: "Never closed in {days}.",
    m_h_never_short: "never closed in {days}",
    m_h_always: "Closed all the time for {days}.",
    m_h_daily: "Closes every day from {from} to {to}{hc}.",
    m_h_vary: "Closed about {hours} a day, at varying times{hc}.",
    m_h_rare: "Closed {n} times in {days}{hc}.",
    m_h_hc: ", during off-peak hours",
    m_h_about: "around {time}",
    m_h_seen: "Seen over {days}.",
    m_days: "{n} days",
    m_day_1: "1 day",
    m_hours: "{n} h",
    m_strip: "Typical day",
    p_title: "My power",
    p_24h: "24 h",
    p_3d: "3 d",
    p_7d: "7 d",
    p_peak_today: "Today's peak",
    p_peak_prev: "Yesterday's peak",
    ph_title: "My phases",
    ph_score: "Balance right now",
    ph_score_sub: "{phase} carries {pct} % of the load; balanced, each phase carries a third.",
    ph_score_light: "Light load ({va} VA): at this level the balance matters little.",
    ph_score_none: "The three phases are not being read for now.",
    ph_score_zero: "Nothing is drawn on the three phases right now.",
    ph_now: "Split right now · {va} VA",
    ph_now_none: "Split right now",
    ph_week: "Average split over {span}",
    ph_week_none: "Average split: no history yet",
    ph_span_days: "{days} days",
    ph_span_hours: "{hours} h",
    ph_third: "{pct} % of a third",
    ph_note_third: "Each bar reads against a third of the contract, {va} VA per phase.",
    ph_note_peak: "The mark is the phase's peak of the day.",
    ph_v_ok: "Phases balanced",
    ph_v_uneven: "Moderately uneven",
    ph_v_skewed: "Markedly uneven",
    ph_v_light: "Light load",
    ph_v_none: "Phases not read",
    ph_a_ok: "Phases balanced over {span}",
    ph_a_uneven: "{phase} carries {pct} % of the load over {span}",
    ph_a_shares: "Average load: L1 {p1} %, L2 {p2} %, L3 {p3} %.",
    ph_a_move: "Moving about {va} VA of appliances from {phase} to {low} would bring the three phases closer.",
    ph_a_warn: "This phase also comes close to its share of the contract: it is the one to relieve.",
    ph_a_head_ok: "No phase comes close to its share of the contract",
    ph_a_head_ok_detail: "Highest peak: {phase}, {va} VA, {pct} % of a third of the contract ({third} VA), over {days} days read.",
    ph_a_head_warn: "{phase} went up to {pct} % of its share of the contract",
    ph_a_head_warn_detail: "Peak of {va} VA for a third of the contract of {third} VA, over {days} days read. Depending on how the main breaker is set, an overloaded phase can trip it while the total stays under the contract.",
    p_peak_note_meter: "Peaks as kept by the meter: a brief spike on the chart can go higher.",
    p_peak_note_total: "Peaks of the total power of the three phases, as read by the module.",
    p_peak_note_total_capped: "Peaks of the total power of the three phases: estimated from the module's readings, never above the sum of the meter's per-phase peaks.",
    p_last_slot: "Last half-hour",
    p_voltage: "Voltage",
    p_of_contract: "{pct} % of the contract",
    p_measured: "measured by the meter",
    p_current: "{a} A right now",
    p_chart: "Power drawn, {range}",
    p_chart_sub: "peak per {min} min slot",
    p_va: "Apparent power (VA)",
    p_w: "Measured active power (W)",
    p_contract: "{kva} kVA contract",
    p_peak: "Peak",
    p_mean: "Mean",
    p_tip_w: "Measured",
    i_title: "Worth knowing",
    i_loading: "Reading the history…",
    i_empty: "Not enough history yet to say anything.",
    i_standby: "Standby load: {w} W around the clock",
    i_standby_detail: "About {kwh} kWh a year. This is what the home draws when nothing is on (each day's floor level, median over {days} days).",
    i_standby_detail_eur: "About {kwh} kWh and €{eur} a year. This is what the home draws when nothing is on (each day's floor level, median over {days} days).",
    i_standby_night: "Standby load: {w} W at night",
    i_standby_night_detail: "Measured between midnight and 05:00, when nothing is produced (median over {days} nights). During the day your own production covers part of it, so no yearly cost is extrapolated.",
    i_fit_total: "A three-phase meter only publishes one peak per phase: this is the peak of the total power read by the module.",
    i_fit_total_capped: "A three-phase meter only publishes one peak per phase: the total peak is estimated from the module's readings, never above the sum of the three per-phase peaks.",
    i_volt_phases: "All three phases are watched.",
    c_note_producer: "Only the electricity drawn from the grid is counted; what you sell is not part of this calculation.",
    i_fit_ok: "The {kva} kVA contract fits",
    i_fit_ok_detail: "Highest peak: {va} VA, {pct} % of the contract, over {days} observed days.",
    i_fit_tight: "The {kva} kVA contract is tight",
    i_fit_tight_detail: "A peak reached {va} VA, {pct} % of the contract, over {days} observed days. Avoid running several large appliances at once.",
    i_fit_over: "Contracted power exceeded",
    i_fit_over_detail: "A peak reached {va} VA, {pct} % of your {kva} kVA contract. The meter cuts the supply if this lasts.",
    i_fit_lower: "A {lower} kVA contract could be enough",
    i_fit_lower_detail: "Highest peak: {va} VA over {days} observed days, for a {kva} kVA contract. Confirm over a full winter before changing.",
    i_volt_ok: "Normal voltage: {min} to {max} V",
    i_volt_ok_detail: "Over the last 10 days. The standard allows 207 to 253 V (230 V ± 10 %).",
    i_volt_out: "Voltage out of range: {min} to {max} V",
    i_volt_out_detail: "{out} readings out of {n} left the 207 to 253 V range over the last 10 days. If it keeps happening, report it to Enedis.",
    i_red_next: "Tomorrow: Red day",
    i_red_from_6h: "Red day from 6 am",
    i_red_now: "Red day in progress",
    i_red_detail: "In peak hours (6 am to 10 pm) a kWh costs €{price}, {ratio} times the price of a Blue day.",
    i_red_plain: "In peak hours (6 am to 10 pm) the kWh is at its highest price of the year.",
    i_red_tip: "Move laundry, oven and charging out of that window.",
    e_title: "My consumption",
    e_yesterday: "Yesterday",
    e_month: "This month",
    e_month_end: "End of month",
    e_unit: "Chart unit",
    e_chart: "Consumption per day",
    e_chart_kwh: "Energy per day over {days} days",
    e_chart_eur: "Cost per day over {days} days",
    e_chart_sub: "by tariff period · running day dimmed",
    e_plus_sub: "+ €{eur} standing charge",
    e_estimate_how: "Estimate: the month so far, plus the mean of your last {days} complete days for each day left.",
    e_pace_same: "In line with your habits",
    e_pace_more: "{pct} % more than usual",
    e_pace_less: "{pct} % less than usual",
    e_pace_ref: "at this time of day ({kwh} kWh on average over {days} days)",
    e_gap_short: "no measurement",
    e_unpriced: "No kWh price for {list}: that consumption is not counted in the costs above.",
    e_gap_note: "Measurement interrupted from {from} to {to}: the {kwh} kWh of that period were counted in one block when the module came back, they are not split per day.",
    e_running: "in progress",
    e_catchup: "Catch-up",
    e_total: "Total",
    k_base: "Base", k_hc: "Off-peak", k_hp: "Peak",
    k_hc_bleu: "Off-peak Blue", k_hp_bleu: "Peak Blue", k_hc_blanc: "Off-peak White", k_hp_blanc: "Peak White", k_hc_rouge: "Off-peak Red", k_hp_rouge: "Peak Red",
  },
};

const heroT = (lang) => {
  const dict = HERO_I18N[lang === "en" ? "en" : "fr"];
  return (key, vars) => {
    let s = dict[key] ?? key;
    if (vars) for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(String(v));
    return s;
  };
};

const heroNum = (v) => {
  const n = typeof v === "number" ? v : parseFloat(v);
  return Number.isFinite(n) ? n : null;
};

/** Watts from the meter's VA and the installation's non-active power N:
 *  P = √(S² − N²). null when S is unknown; S itself when there is no model. */
export function heroWatts(s, n) {
  const S = heroNum(s);
  if (S === null) return null;
  if (isWattsCurve(n)) return modelWatts(S, n);
  const N = heroNum(n);
  if (N === null || N <= 0) return S;
  return Math.sqrt(Math.max(0, S * S - N * N));
}

/** Share of the contract, with the severity the breaker cares about. */
export function heroLoad(s, prefVA) {
  const S = heroNum(s);
  const pref = heroNum(prefVA);
  if (S === null || pref === null || pref <= 0) return null;
  const ratio = S / pref;
  return { ratio, pct: Math.round(100 * ratio), level: ratio >= 0.85 ? "crit" : ratio >= 0.6 ? "warn" : "good" };
}

/** Current tariff period. The meter's own label (LTARF) is what gets billed,
 *  so it wins for the price key; RTE Tempo fills what the meter does not say.
 *  `st(entityId)` returns a state string or null. */
export function heroPeriod(cfg, st) {
  const tempo = cfg.tempo || {};
  const low = (eid) => {
    const v = eid ? st(eid) : null;
    return typeof v === "string" ? v.trim().toLowerCase() : "";
  };
  const COLORS = ["bleu", "blanc", "rouge"];
  const label = low(cfg.period);
  const known = label && label !== "unknown" && label !== "unavailable";
  const split = cfg.tariff !== "base"; // a BASE contract has no off-peak hours
  let hc = null;
  let color = null;
  if (known) {
    if (split) hc = label.includes("hc") || label.includes("creuse");
    color = COLORS.find((c) => label.includes(c)) ?? null;
  }
  const rteHc = low(tempo.hc);
  if (split && hc === null && (rteHc === "on" || rteHc === "off")) hc = rteHc === "on";
  // The status register carries the Tempo colours too (no cloud needed): it
  // fills what neither the meter label nor an RTE integration gives.
  const stge = cfg.stge ? decodeStge(st(cfg.stge)) : null;
  const rteToday = COLORS.find((c) => low(tempo.today) === c) ?? null;
  if (color === null) color = rteToday ?? (stge ? stge.tempo_today : null);
  const tomorrow = COLORS.find((c) => low(tempo.tomorrow) === c) ?? (stge ? stge.tempo_tomorrow : null);
  let key = null;
  if (cfg.tariff === "tempo") key = hc !== null && color ? `${hc ? "hc" : "hp"}_${color}` : null;
  else if (cfg.tariff === "hchp" || cfg.tariff === "hchp+") key = hc === null ? null : hc ? "hc" : "hp";
  else if (cfg.tariff === "base") key = "base";
  const price = key && cfg.prices ? heroNum(cfg.prices[key]) : null;
  return { hc, color, today: rteToday ?? color, tomorrow, key, price: price !== null && price > 0 ? price : null };
}

/** Energy and cost since local midnight, from the cumulative indexes.
 *  `start` and `now` map a price key to an index reading in kWh. */
export function heroToday(indexes, prices, start, now) {
  let kwh = 0;
  let eur = 0;
  let counted = 0;
  let priced = 0;
  for (const key of Object.keys(indexes || {})) {
    const a = heroNum(start?.[key]);
    const b = heroNum(now?.[key]);
    if (a === null || b === null || b < a) continue;
    const d = b - a;
    kwh += d;
    counted += 1;
    const p = prices ? heroNum(prices[key]) : null;
    if (p !== null && p > 0) {
      eur += d * p;
      priced += 1;
    } else if (d > 0) {
      priced = -Infinity; // some energy has no price: the cost would be wrong
    }
  }
  return { kwh: counted ? kwh : null, eur: counted && priced > 0 ? eur : null };
}

/** Raw history rows ({s, lu}) to fixed buckets: peak and mean per slot. */
export function heroBuckets(rows, t0, t1, n = HERO_BUCKETS) {
  const step = (t1 - t0) / n;
  const area = new Array(n).fill(0);
  const dur = new Array(n).fill(0);
  const max = new Array(n).fill(null);
  const pts = (rows || [])
    .map((r) => ({ t: (r.lu ?? r.lc ?? 0) * 1000, v: heroNum(r.s) }))
    .filter((p) => p.t <= t1)
    .sort((a, b) => a.t - b.t);
  // The recorder only stores CHANGES: a reading stands until the next row
  // (an "unavailable" row ends it), but never longer than HERO_HOLD_MS —
  // past the meter's longest reporting interval, silence is a gap.
  for (let k = 0; k < pts.length; k++) {
    const { t, v } = pts[k];
    if (v === null) continue;
    const end = Math.min(k + 1 < pts.length ? pts[k + 1].t : t1, t + HERO_HOLD_MS, t1);
    let a = Math.max(t, t0);
    while (a < end) {
      const i = Math.min(n - 1, Math.floor((a - t0) / step));
      const b = Math.min(end, t0 + (i + 1) * step);
      if (!(b > a)) break;
      area[i] += v * (b - a);
      dur[i] += b - a;
      if (max[i] === null || v > max[i]) max[i] = v;
      a = b;
    }
  }
  return { t0, t1, step, max, mean: area.map((x, i) => (dur[i] > 0 ? x / dur[i] : null)) };
}

/** The indexes at midnight from 5-minute statistics (`state`, already in
 *  kWh): the last bucket of each one. null where there is none. */
export function heroBaseline(indexes, stats) {
  const out = {};
  for (const [k, eid] of Object.entries(indexes || {})) {
    const rows = stats && Array.isArray(stats[eid]) ? stats[eid] : [];
    let v = null;
    for (const r of rows) {
      const x = heroNum(r && r.state);
      if (x !== null) v = x;
    }
    out[k] = v;
  }
  return out;
}

/** Axis ceiling and at most three gridlines above the baseline. */
export function heroScale(dataMax) {
  const m = Math.max(1, dataMax);
  const pow = 10 ** Math.floor(Math.log10(m));
  const step = [1, 2, 2.5, 5, 10].map((k) => k * pow).find((s) => m / s <= 3) ?? 10 * pow;
  const top = Math.ceil(m / step) * step;
  const ticks = [];
  for (let v = step; v <= top + 1e-9; v += step) ticks.push(v);
  return { top, ticks };
}

/** Strategy side: the card config for the overview, or null without a
 *  power entity. Everything the card needs is resolved here, once. */
export function heroCardConfig(ctx) {
  const { discovery: d, lang } = ctx;
  if (!d || !d.powerEntity) return null;
  const m = d.map || {};
  const rte = d.rte && d.rte.present ? d.rte.entities : null;
  const p = (ctx.pricing && ctx.pricing.prices) || null;
  let prices = null;
  let indexes = null;
  if (d.tariff === "tempo") {
    indexes = {};
    TEMPO_KEYS.forEach((k, i) => {
      const eid = m[`current_tier${i + 1}_summ_delivered`];
      if (eid) indexes[k] = eid;
    });
    if (p && p.tempo) prices = { ...p.tempo };
  } else if (d.tariff === "hchp" || d.tariff === "hchp+") {
    indexes = {};
    const order = (d.tariff === "hchp" && d.hchp) || { hc: 1, hp: 2 };
    const hcId = m[`current_tier${order.hc}_summ_delivered`];
    const hpId = m[`current_tier${order.hp}_summ_delivered`];
    if (hcId) indexes.hc = hcId;
    if (hpId) indexes.hp = hpId;
    // Super-creuses tiers 3-6 are not plain HC/HP: the day total comes from EAST.
    if (d.tariff === "hchp+" && m.current_summ_delivered) indexes = { base: m.current_summ_delivered };
    if (p && d.tariff === "hchp") prices = { hc: p.hc, hp: p.hp };
  } else if (m.current_summ_delivered) {
    indexes = { base: m.current_summ_delivered };
    if (p) prices = { base: p.base };
  }
  const na = d.nonActive;
  const n = na && na.valid !== false ? heroNum(na.n) : null;
  const card = {
    type: `custom:${HERO_CARD_TAG}`,
    lang,
    power: d.powerEntity,
    tariff: d.tariff,
    grid_options: { columns: "full" },
  };
  if (d.activePowerEntity) card.active_power = d.activePowerEntity;
  if (n !== null && n > 0) card.non_active_var = Math.round(n);
  if (isWattsCurve(wattsModelOf(ctx))) card.watts_curve = na.curve;
  if (d.prefVA) card.pref_va = d.prefVA;
  if (m.current_price) card.period = m.current_price;
  if (d.tariff === "tempo" && m.status_register) card.stge = m.status_register;
  if (rte && d.tariff === "tempo") {
    card.tempo = {};
    if (rte.couleur) card.tempo.today = rte.couleur;
    if (rte.prochaine) card.tempo.tomorrow = rte.prochaine;
    if (rte.hc) card.tempo.hc = rte.hc;
    if (rte.hcChangement) card.tempo.hc_change = rte.hcChangement;
  }
  if (indexes && Object.keys(indexes).length) card.indexes = indexes;
  if (prices) card.prices = prices;
  // a producer draws nothing while injecting: say so instead of a bare zero
  if (d.isProducer && m.injected_v_a) card.injected = m.injected_v_a;
  return card;
}

/* ── energy card: pure helpers ───────────────────────────────────────────── */

export const ENERGY_CARD_TAG = "zlinky-energy-card";
export const ENERGY_DAYS = 30;
/** Stack order, bottom to top. Off-peak sits under peak for each colour. */
export const ENERGY_KEYS = ["base", "hc", "hp", "hc_bleu", "hp_bleu", "hc_blanc", "hp_blanc", "hc_rouge", "hp_rouge"];

/** Daily statistics per index -> one record per day, oldest first.
 *  `stats` is the recorder/statistics_during_period answer (period "day",
 *  types change + state), `indexes` maps a price key to an entity id.
 *  A run of days at exactly 0 followed by a day far above the usual is a
 *  measurement outage (module offline, then the index catches up in one
 *  block): the run is flagged `gap`, the block `catchup`, so neither is
 *  read as a real daily consumption. */
export function energyDays(stats, indexes, prices) {
  const byStart = new Map();
  for (const [key, eid] of Object.entries(indexes || {})) {
    for (const r of (stats && stats[eid]) || []) {
      const start = typeof r.start === "number" ? r.start : Date.parse(r.start);
      const change = heroNum(r.change);
      if (!Number.isFinite(start) || change === null) continue;
      let d = byStart.get(start);
      if (!d) byStart.set(start, (d = { start, kwh: {}, end: {}, total: 0, cost: null, gap: false, catchup: false }));
      const kwh = Math.max(0, change); // a replaced meter restarts its indexes: never a negative day
      d.kwh[key] = kwh;
      d.total += kwh;
      const end = heroNum(r.state);
      if (end !== null) d.end[key] = end;
    }
  }
  const days = [...byStart.values()].sort((a, b) => a.start - b.start);
  for (const d of days) d.cost = energyCost(d.kwh, prices);
  const usual = energyMedian(days.slice(0, -1).map((d) => d.total).filter((v) => v > 0));
  if (usual !== null) {
    for (let i = 1; i < days.length; i++) {
      if (days[i].total <= 2.5 * usual || days[i - 1].total !== 0) continue;
      days[i].catchup = true;
      for (let j = i - 1; j >= 0 && days[j].total === 0; j--) days[j].gap = true;
    }
  }
  return days;
}

/** Cost of a {key: kWh} split; null as soon as some energy has no price. */
export function energyCost(kwh, prices) {
  if (!prices) return null;
  let eur = 0;
  let any = false;
  for (const [key, v] of Object.entries(kwh || {})) {
    if (!(v > 0)) continue;
    const p = heroNum(prices[key]);
    if (p === null || p <= 0) return null;
    eur += v * p;
    any = true;
  }
  return any ? eur : 0;
}

export function energyMedian(values) {
  const v = values.filter((x) => Number.isFinite(x)).sort((a, b) => a - b);
  if (!v.length) return null;
  const m = v.length >> 1;
  return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2;
}

/** Year-month ("2026-12") and day of month of an instant in a time zone. */
export function energyYmd(ts, timeZone) {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date(ts));
  const get = (type) => parts.find((p) => p.type === type)?.value ?? "";
  return { ym: `${get("year")}-${get("month")}`, year: Number(get("year")), month: Number(get("month")), day: Number(get("day")) };
}

const DAY_CLOCKS = new Map();
/** Start (epoch ms) of the local day that holds `ts` in `timeZone` (the
 *  browser's when omitted) — also on the two days a year the clocks change,
 *  which last 23 and 25 hours. */
export function energyDayStart(ts, timeZone) {
  const key = timeZone || "";
  if (!DAY_CLOCKS.has(key)) {
    const opts = { year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" };
    let fmt;
    try {
      fmt = new Intl.DateTimeFormat("en-GB", { timeZone: timeZone || undefined, ...opts });
    } catch (err) {
      fmt = new Intl.DateTimeFormat("en-GB", opts);
    }
    DAY_CLOCKS.set(key, fmt);
  }
  const clock = (t) => {
    const parts = DAY_CLOCKS.get(key).formatToParts(new Date(t));
    const get = (type) => Number((parts.find((x) => x.type === type) || {}).value) || 0;
    return { day: get("day"), ms: ((get("hour") * 60 + get("minute")) * 60 + get("second")) * 1000 };
  };
  const t = Math.floor(Number(ts) / 1000) * 1000;
  const here = clock(t);
  let start = t - here.ms;
  // a clock change between midnight and `ts` leaves that first guess an hour off
  const there = clock(start);
  if (there.ms !== 0) start += there.day === here.day ? -there.ms : 864e5 - there.ms;
  return start;
}

/** Today, yesterday, month to date and an end-of-month estimate.
 *  `days` comes from energyDays; the last record is the running day and
 *  `live` (optional {kwh, total, cost}) replaces its figures with values
 *  read from the live indexes. The estimate adds, for every day left in the
 *  month, the mean of the last seven complete normal days. */
export function energySummary(days, { now = Date.now(), timeZone, live = null } = {}) {
  const out = { today: null, yesterday: null, month: null, usual: null, projection: null };
  if (!days || !days.length) return out;
  const cur = energyYmd(now, timeZone);
  const last = days[days.length - 1];
  const lastIsToday = energyYmd(last.start + 12 * 3600e3, timeZone).day === cur.day && energyYmd(last.start + 12 * 3600e3, timeZone).ym === cur.ym;
  const today = live ?? (lastIsToday ? { kwh: last.kwh, total: last.total, cost: last.cost } : null);
  const past = lastIsToday ? days.slice(0, -1) : days;
  out.today = today;
  const y = past[past.length - 1];
  if (y && !y.gap && !y.catchup && now - y.start < 49 * 3600e3) out.yesterday = { total: y.total, cost: y.cost };
  // month to date: complete days of this month + the running day
  let kwh = today ? today.total : 0;
  let cost = today ? today.cost : 0;
  let counted = today ? 1 : 0;
  for (const d of past) {
    if (energyYmd(d.start + 12 * 3600e3, timeZone).ym !== cur.ym) continue;
    kwh += d.total;
    cost = cost === null || d.cost === null ? null : cost + d.cost;
    counted += 1;
  }
  out.month = { kwh, cost, days: counted };
  const normal = past.filter((d) => !d.gap && !d.catchup).slice(-7);
  if (normal.length >= 3) {
    const mean = (f) => normal.reduce((a, d) => a + f(d), 0) / normal.length;
    const usualKwh = mean((d) => d.total);
    const usualCost = normal.every((d) => d.cost !== null) ? mean((d) => d.cost) : null;
    out.usual = { kwh: usualKwh, cost: usualCost, days: normal.length };
    const daysInMonth = new Date(Date.UTC(cur.year, cur.month, 0)).getUTCDate();
    const left = daysInMonth - cur.day;
    const restOfToday = Math.max(0, usualKwh - (today ? today.total : 0));
    const restOfTodayCost = usualCost === null || !today || today.cost === null ? null : Math.max(0, usualCost - today.cost);
    out.projection = {
      kwh: kwh + restOfToday + left * usualKwh,
      cost: cost === null || usualCost === null || restOfTodayCost === null ? null : cost + restOfTodayCost + left * usualCost,
      days_left: left,
    };
  }
  return out;
}

/** How today compares with the same time of day over the previous days.
 *  `rows` are hourly statistics (change, kWh) of the total index, `skip` the
 *  day starts to leave out (outage / catch-up days). With `timeZone` the
 *  earlier days start at their own local midnight, so the week after a clock
 *  change is still compared hour for hour. Returns null without at least
 *  three comparable days. */
export function energyPace(rows, { now = Date.now(), dayStart, todayKwh, skip = [], timeZone = null } = {}) {
  if (!rows || !rows.length || !Number.isFinite(dayStart) || !Number.isFinite(todayKwh)) return null;
  const DAY = 24 * 3600e3;
  const elapsed = now - dayStart;
  if (elapsed < 2 * 3600e3) return null; // too early in the day to compare
  const sums = [];
  for (let k = 1; k <= 7; k++) {
    const from = timeZone ? energyDayStart(dayStart - k * DAY + DAY / 2, timeZone) : dayStart - k * DAY;
    if (skip.some((s) => Math.abs(s - from) < 2 * 3600e3)) continue;
    const to = from + elapsed;
    let sum = 0;
    let seen = 0;
    for (const r of rows) {
      const start = typeof r.start === "number" ? r.start : Date.parse(r.start);
      const end = typeof r.end === "number" ? r.end : start + 3600e3;
      const change = heroNum(r.change);
      if (change === null || end <= from || start >= to) continue;
      const share = Math.max(0, Math.min(end, to) - Math.max(start, from)) / (end - start);
      sum += Math.max(0, change) * share;
      seen += 1;
    }
    if (seen >= Math.floor(elapsed / 3600e3) && sum > 0) sums.push(sum);
  }
  if (sums.length < 3) return null;
  const usual = sums.reduce((a, b) => a + b, 0) / sums.length;
  return { usual, days: sums.length, ratio: usual > 0 ? todayKwh / usual : null };
}

/** Strategy side: the energy card config, or null without any index. */
export function energyCardConfig(ctx) {
  const hero = heroCardConfig(ctx);
  if (!hero || !hero.indexes) return null;
  const m = ctx.discovery.map || {};
  const card = { type: `custom:${ENERGY_CARD_TAG}`, lang: ctx.lang, tariff: hero.tariff, indexes: hero.indexes, grid_options: { columns: "full" } };
  if (hero.prices) card.prices = hero.prices;
  if (m.current_summ_delivered) card.total_index = m.current_summ_delivered;
  const sub = ctx.pricing && ctx.pricing.prices ? heroNum(ctx.pricing.prices.subscription_monthly) : null;
  if (sub !== null && sub > 0) card.subscription_monthly = sub;
  return card;
}

/* ── meter card: pure helpers ────────────────────────────────────────────── */

export const METER_CARD_TAG = "zlinky-meter-card";
const STGE_COLORS = [null, "bleu", "blanc", "rouge"];

/** STGE, the meter's 32-bit status register (8 hex characters), decoded
 *  field by field after the Enedis TIC specification (table "registre de
 *  statuts"). null when the string is not a valid register. */
export function decodeStge(raw) {
  const s = typeof raw === "string" ? raw.trim() : "";
  if (!/^[0-9a-fA-F]{8}$/.test(s)) return null;
  const v = parseInt(s, 16);
  const bits = (pos, width) => Math.floor(v / 2 ** pos) % 2 ** width;
  return {
    raw: s.toUpperCase(),
    contact_open: bits(0, 1) === 1, // dry contact: 0 closed, 1 open
    breaker: bits(1, 3), // 0 closed; 1..6 open, by cause
    cover_open: bits(4, 1) === 1,
    overvoltage: bits(6, 1) === 1,
    overpower: bits(7, 1) === 1,
    producer: bits(8, 1) === 1,
    energy_negative: bits(9, 1) === 1,
    supplier_index: bits(10, 4) + 1, // energy is counted on supplier index 1..10
    distributor_index: bits(14, 2) + 1, // and on distributor index 1..4
    clock_degraded: bits(16, 1) === 1,
    tic_standard: bits(17, 1) === 1,
    euridis: bits(19, 2), // 0 off, 1 on without security, 3 on with security
    plc_status: bits(21, 2), // 0 New/Unlock, 1 New/Lock, 2 Registered
    plc_sync: bits(23, 1) === 1,
    tempo_today: STGE_COLORS[bits(24, 2)],
    tempo_tomorrow: STGE_COLORS[bits(26, 2)],
    peak_notice: bits(28, 2), // 0 none, 1..3 = mobile peak 1..3 announced
    peak_active: bits(30, 2), // 0 none, 1..3 = mobile peak 1..3 running
  };
}

/** RELAIS, one bit per relay, bit 0 = relay 1 (the physical dry contact),
 *  bits 1..7 = the seven virtual relays; 1 = closed. null when unreadable. */
export function decodeRelais(raw) {
  const n = heroNum(raw);
  if (n === null || n < 0 || n > 255 || !Number.isInteger(n)) return null;
  return Array.from({ length: 8 }, (_, i) => Math.floor(n / 2 ** i) % 2 === 1);
}

/** What each of the 8 contacts is meant for: the default association the
 *  energy regulator (CRE) recommends, as printed in the SéQuélec sheet n° 17
 *  « La TIC des compteurs Linky » (November 2021). A convention, not a rule:
 *  the supplier's offer decides what it really drives. 7 and 8 have no use
 *  assigned. Index 0 = relay 1 (the physical contact, terminals C1-C2). */
export const RELAY_USES = ["water", "heating", "heating2", "cooling", "ev", "storage", null, null];

/** The names a user gives to their relays (`relay_names: { 1: "Ballon" }`)
 *  -> 8 slots, null where nothing usable is given. Plain text, 32 characters. */
export function relayNames(raw) {
  const out = Array(8).fill(null);
  if (!raw || typeof raw !== "object") return out;
  for (let i = 0; i < 8; i++) {
    const v = Array.isArray(raw) ? raw[i] : raw[i + 1] ?? raw[String(i + 1)];
    if (typeof v !== "string") continue;
    const name = v.replace(/\s+/g, " ").trim().slice(0, 32);
    if (name) out[i] = name;
  }
  return out;
}

const RELAY_CLOCKS = new Map();
/** Minute of the local day (0-1439) of a timestamp. */
function relayMinute(ts, timeZone) {
  const key = timeZone || "";
  if (!RELAY_CLOCKS.has(key)) {
    let fmt;
    try {
      fmt = new Intl.DateTimeFormat("en-GB", { timeZone: timeZone || undefined, hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
    } catch (err) {
      fmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
    }
    RELAY_CLOCKS.set(key, fmt);
  }
  const parts = RELAY_CLOCKS.get(key).formatToParts(new Date(ts));
  const get = (type) => Number((parts.find((x) => x.type === type) || {}).value);
  return (get("hour") % 24) * 60 + get("minute");
}

/** The usual minute of a list of minutes of the day: the same minute at
 *  least 6 times out of 10 -> exact; else the median when they all sit
 *  within half an hour -> approximate; else null. Needs 2 values. */
function relayUsual(minutes) {
  if (minutes.length < 2) return null;
  const count = new Map();
  for (const m of minutes) count.set(m, (count.get(m) || 0) + 1);
  const [best, n] = [...count.entries()].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0];
  if (n / minutes.length >= 0.6) return { minute: best, approx: false };
  // around midnight 23:58 and 00:02 are neighbours: unwrap before comparing
  const ref = minutes[0];
  const near = minutes.map((m) => (m - ref > 720 ? m - 1440 : ref - m > 720 ? m + 1440 : m)).sort((a, b) => a - b);
  if (near[near.length - 1] - near[0] > 30) return null;
  const mid = near[Math.floor(near.length / 2)];
  return { minute: ((Math.round(mid / 5) * 5) % 1440 + 1440) % 1440, approx: true };
}

/** What the relays really did, read in the history of the RELAIS value.
 *  `rows`: [{ t (ms), v (state) }] in time order; `periods`: the same for the
 *  tariff period label (optional), to tell a relay that follows the off-peak
 *  hours. Stretches where the value is unknown are left out, not guessed.
 *  -> { days, relays: 8 × { closings, share, from, to, off_peak } } where
 *  `from` / `to` are { minute, approx } | null; null under 20 h of history. */
export function relayHabits(rows, t1, timeZone, periods = []) {
  const segs = [];
  const list = (Array.isArray(rows) ? rows : []).filter((r) => r && Number.isFinite(r.t)).sort((a, b) => a.t - b.t);
  list.forEach((r, i) => {
    const end = i + 1 < list.length ? list[i + 1].t : t1;
    const bits = decodeRelais(r.v);
    if (bits && end > r.t) segs.push({ t0: r.t, t1: end, bits });
  });
  const known = segs.reduce((sum, g) => sum + (g.t1 - g.t0), 0);
  if (known < 20 * 36e5) return null;
  // the tariff period at a given time, for the off-peak comparison
  const labels = (Array.isArray(periods) ? periods : []).filter((r) => r && Number.isFinite(r.t)).sort((a, b) => a.t - b.t);
  const offPeakAt = (() => {
    let k = 0;
    return (ts) => {
      while (k + 1 < labels.length && labels[k + 1].t <= ts) k++;
      if (!labels.length || labels[k].t > ts) return null;
      const label = String(labels[k].v ?? "").toLowerCase();
      if (!label || label === "unknown" || label === "unavailable") return null;
      return /(^|[^a-z])hc([^a-z]|$)|creuse/.test(label);
    };
  })();
  const STEP = 5 * 60e3;
  const samples = []; // [segment index, off-peak?] every 5 minutes of known history
  segs.forEach((g, gi) => {
    for (let ts = Math.ceil(g.t0 / STEP) * STEP; ts < g.t1; ts += STEP) {
      const hc = offPeakAt(ts);
      if (hc !== null) samples.push([gi, hc]);
    }
  });
  const relays = Array.from({ length: 8 }, (_, k) => {
    let closed = 0;
    let closings = 0;
    const starts = [];
    const ends = [];
    segs.forEach((g, gi) => {
      if (g.bits[k]) closed += g.t1 - g.t0;
      const prev = gi > 0 && segs[gi - 1].t1 === g.t0 ? segs[gi - 1] : null;
      if (!prev || prev.bits[k] === g.bits[k]) return;
      if (g.bits[k]) {
        closings++;
        starts.push(relayMinute(g.t0, timeZone));
      } else ends.push(relayMinute(g.t0, timeZone));
    });
    let both = 0;
    let on = 0;
    let hcAll = 0;
    for (const [gi, hc] of samples) {
      const isOn = segs[gi].bits[k];
      if (isOn) on++;
      if (hc) hcAll++;
      if (isOn && hc) both++;
    }
    return {
      closings,
      share: closed / known,
      from: relayUsual(starts),
      to: relayUsual(ends),
      off_peak: on >= 12 && both / on >= 0.95 && both / hcAll >= 0.95,
    };
  });
  return { days: known / 864e5, relays };
}

/** What deserves attention in a decoded register, worst first. */
export function stgeAlerts(d) {
  if (!d) return [];
  const out = [];
  if (d.breaker !== 0) out.push({ key: `breaker_${d.breaker >= 1 && d.breaker <= 6 ? d.breaker : "x"}`, level: "crit" });
  if (d.overvoltage) out.push({ key: "overvoltage", level: "crit" });
  if (d.overpower) out.push({ key: "overpower", level: "serious" });
  if (d.peak_active) out.push({ key: "peak_active", level: "serious", n: d.peak_active });
  if (d.peak_notice) out.push({ key: "peak_notice", level: "warn", n: d.peak_notice });
  if (d.cover_open) out.push({ key: "cover_open", level: "warn" });
  if (d.clock_degraded) out.push({ key: "clock_degraded", level: "warn" });
  return out;
}

/** Strategy side: the meter card config, or null without a status register. */
/** Tomorrow's Tempo colour for the meter card: what the meter itself holds
 *  (status register) or, while it has not received it yet, what an RTE Tempo
 *  integration announces. -> { color: "bleu"|"blanc"|"rouge"|null, source:
 *  "meter"|"rte"|null }. The meter usually learns it later than RTE publishes. */
export function meterTomorrow(stgeColor, rteState) {
  const known = ["bleu", "blanc", "rouge"];
  if (known.includes(stgeColor)) return { color: stgeColor, source: "meter" };
  const rte = typeof rteState === "string" ? rteState.trim().toLowerCase() : "";
  return known.includes(rte) ? { color: rte, source: "rte" } : { color: null, source: null };
}

export function meterCardConfig(ctx) {
  const d = ctx.discovery;
  const m = (d && d.map) || {};
  if (!m.status_register && !m.relais) return null;
  const card = { type: `custom:${METER_CARD_TAG}`, lang: ctx.lang, tariff: d.tariff, grid_options: { columns: "full" } };
  if (m.status_register) card.stge = m.status_register;
  if (m.relais) card.relais = m.relais;
  if (m.current_price) card.period = m.current_price;
  const rte = d.rte && d.rte.present ? d.rte.entities : null;
  if (rte && rte.prochaine && d.tariff === "tempo") card.tempo_tomorrow = rte.prochaine;
  const names = relayNames(ctx.options && ctx.options.relay_names);
  if (names.some(Boolean)) card.relay_names = names;
  return card;
}

/* ── compare card: pure helpers ───────────────────────────────────────────
 * "Which option suits my consumption?" — the energy really counted by the
 * meter, priced with the regulated grid of each option, subscription
 * included. Exact wherever the meter's own indexes give the split; an option
 * that would need data the meter does not keep is left out, not guessed. */

export const COMPARE_CARD_TAG = "zlinky-compare-card";
export const COMPARE_MIN_DAYS = 7;

/** Share of an hourly consumption that falls between 22:00 and 06:00 (local
 *  time), for a meter that does not split its energy. Hours above `maxKwh`
 *  (the index catching up after an outage) are left out. null without data. */
export function compareOffPeakShare(rows, timeZone, maxKwh = 42) {
  let hc = 0;
  let all = 0;
  for (const r of Array.isArray(rows) ? rows : []) {
    const start = typeof r.start === "number" ? r.start : Date.parse(r.start);
    const kwh = heroNum(r.change);
    if (!Number.isFinite(start) || kwh === null || kwh < 0 || kwh > maxKwh) continue;
    const hour = Math.floor(relayMinute(start, timeZone) / 60);
    all += kwh;
    if (hour >= 22 || hour < 6) hc += kwh;
  }
  return all > 0 ? hc / all : null;
}

/** What the same consumption costs under each option.
 *  `kwh`: energy per price key on the meter's own indexes over `days` full
 *  days; `rates`: compareRates(); `offPeakShare`: compareOffPeakShare() for
 *  a Base meter. -> { days, kwh, current, best, saving, options: [{ key,
 *  energy, subscription, total, diff, basis }] cheapest first, skipped:
 *  [{ key, reason }] } — `basis` says where the split comes from: "meter"
 *  (exact), "tempo_hours" (the Tempo meter's own off-peak hours) or
 *  "estimate". null when the current option cannot be priced. */
export function compareOptions({ tariff, kwh, days, rates, offPeakShare = null } = {}) {
  if (!rates || !rates.options || !(days >= COMPARE_MIN_DAYS) || !GRID_OPTION_FOR[tariff]) return null;
  const of = (key) => Math.max(0, heroNum(kwh && kwh[key]) ?? 0);
  const total = Object.keys(kwh || {}).reduce((sum, key) => sum + of(key), 0);
  if (!(total > 0)) return null;
  let hc = null;
  let hp = null;
  let split = null;
  if (tariff === "tempo") {
    hc = of("hc_bleu") + of("hc_blanc") + of("hc_rouge");
    hp = of("hp_bleu") + of("hp_blanc") + of("hp_rouge");
    split = "tempo_hours";
  } else if (tariff === "hchp") {
    hc = of("hc");
    hp = of("hp");
    split = "meter";
  } else if (Number.isFinite(offPeakShare) && offPeakShare >= 0 && offPeakShare <= 1) {
    hc = total * offPeakShare;
    hp = total - hc;
    split = "estimate";
  }
  const price = (rate, key) => {
    const v = heroNum(rate && rate[key]);
    return v !== null && v > 0 ? v : null;
  };
  const r = rates.options;
  const options = [];
  const skipped = [];
  const add = (key, energy, basis) => {
    const sub = price(r[key], "subscription_monthly");
    if (energy === null || sub === null) return;
    const subscription = ((sub * 12) / 365) * days;
    options.push({ key, energy, subscription, total: energy + subscription, basis });
  };
  if (r.base) add("base", price(r.base, "base") === null ? null : total * price(r.base, "base"), "meter");
  if (r.hchp) {
    const ok = price(r.hchp, "hc") !== null && price(r.hchp, "hp") !== null;
    if (hc === null) skipped.push({ key: "hchp", reason: "hours" });
    else add("hchp", ok ? hc * price(r.hchp, "hc") + hp * price(r.hchp, "hp") : null, split);
  }
  if (r.tempo) {
    if (tariff !== "tempo") skipped.push({ key: "tempo", reason: "colours" });
    else add("tempo", TEMPO_KEYS.every((k) => of(k) === 0 || price(r.tempo, k) !== null) ? TEMPO_KEYS.reduce((sum, k) => sum + of(k) * (price(r.tempo, k) ?? 0), 0) : null, "meter");
  }
  const current = options.find((o) => o.key === tariff);
  if (!current || options.length < 2) return null;
  options.sort((a, b) => a.total - b.total);
  for (const o of options) o.diff = o.total - current.total;
  return { days, kwh: total, current: tariff, best: options[0].key, saving: current.total - options[0].total, options, skipped };
}

/** Config of the compare card for this context (null when the option
 *  cannot be compared: no indexes, no grid row, exotic tariff, own cards off). */
export function compareCardConfig(ctx) {
  const hero = heroCardConfig(ctx);
  const rates = ctx.pricing && ctx.pricing.compare;
  if (!hero || !hero.indexes || !rates || !GRID_OPTION_FOR[hero.tariff] || !rates.options[hero.tariff]) return null;
  const card = { type: `custom:${COMPARE_CARD_TAG}`, lang: ctx.lang, tariff: hero.tariff, indexes: hero.indexes, rates, grid_options: { columns: "full" } };
  if (ctx.discovery.prefVA) card.pref_va = ctx.discovery.prefVA;
  if (ctx.discovery.isProducer) card.producer = true;
  return card;
}

/* ── insights card: pure helpers ──────────────────────────────────────────
 * Four things worth knowing that the raw figures do not say by themselves:
 * the standby load and what it costs, whether the contract fits the peaks,
 * the quality of the voltage, and what a Tempo red day changes. */

export const INSIGHTS_CARD_TAG = "zlinky-insights-card";
export const KVA_STEPS = [3, 6, 9, 12, 15, 18, 24, 30, 36];

/** Standby load ("talon"): for each full day, the level the hourly means do
 *  not go below (their 10th percentile — one odd hour cannot set it), then
 *  the median of the days. `rows` are hourly statistics `{start, mean}` (W).
 *  null with fewer than 3 full days. `night`: a producer's own production
 *  hides the load during the day, so only 00:00–05:00 is read (4 hours at
 *  least per night). */
export function standbyLoad(rows, timeZone, { night = false } = {}) {
  const byDay = new Map();
  for (const r of rows || []) {
    const v = heroNum(r && r.mean);
    const ts = Number(r && r.start);
    if (v === null || !(v > 0) || !Number.isFinite(ts)) continue;
    if (night && ts - energyDayStart(ts, timeZone) >= 5 * 3600e3) continue;
    const ymd = energyYmd(ts, timeZone);
    const day = `${ymd.ym}-${ymd.day}`;
    if (!byDay.has(day)) byDay.set(day, []);
    byDay.get(day).push(v);
  }
  const floors = [];
  for (const vals of byDay.values()) {
    if (vals.length < (night ? 4 : 20)) continue;
    vals.sort((a, b) => a - b);
    // a day as flat as a ruler is a frozen sensor (measurement outage), not a load;
    // five night hours can honestly be that flat, so only identical values count there
    if (night ? vals[vals.length - 1] === vals[0] : vals[vals.length - 1] - vals[0] < 0.02 * vals[vals.length - 1]) continue;
    const pos = (vals.length - 1) * 0.1;
    const lo = Math.floor(pos);
    floors.push(vals[lo] + (vals[Math.ceil(pos)] - vals[lo]) * (pos - lo));
  }
  if (floors.length < 3) return null;
  const watts = energyMedian(floors);
  return { watts, days: floors.length, kwh_year: (watts * 8760) / 1000 };
}

/** Mean kWh price of a load that never stops, from the tariff's own
 *  calendar: 8 off-peak hours a day, and for Tempo 300 blue, 43 white and
 *  22 red days a year. null when a price is missing. */
export function flatLoadPrice(tariff, prices) {
  const p = (k) => {
    const v = heroNum(prices && prices[k]);
    return v !== null && v > 0 ? v : null;
  };
  const day = (hc, hp) => (hc === null || hp === null ? null : (8 * hc + 16 * hp) / 24);
  if (tariff === "tempo") {
    let sum = 0;
    for (const [c, n] of [["bleu", 300], ["blanc", 43], ["rouge", 22]]) {
      const d = day(p(`hc_${c}`), p(`hp_${c}`));
      if (d === null) return null;
      sum += n * d;
    }
    return sum / 365;
  }
  if (tariff === "hchp") return day(p("hc"), p("hp"));
  return p("base");
}

/** One peak per local day from the history of "yesterday's maximum"
 *  (SMAXSN-1): the last value seen each day. */
export function dailyPeaks(rows, timeZone) {
  const byDay = new Map();
  for (const r of rows || []) {
    const v = heroNum(r && r.s);
    const ts = Number(r && (r.lu ?? r.lc)) * 1000;
    if (v === null || !(v > 0) || !Number.isFinite(ts)) continue;
    const ymd = energyYmd(ts, timeZone);
    byDay.set(`${ymd.ym}-${ymd.day}`, v);
  }
  return [...byDay.values()];
}

/** One maximum per local day from recorder statistics rows `{start, max}`,
 *  oldest first: `{start, max}` with `start` the local midnight (ms). A
 *  three-phase meter publishes a peak per phase only (SMAXSN1/2/3), never the
 *  peak of the total: it is read from the readings of the total power. */
export function dailyMaxFromStats(rows, timeZone) {
  const byDay = new Map();
  for (const r of rows || []) {
    const v = heroNum(r && r.max);
    const ts = Number(r && r.start);
    if (v === null || !(v > 0) || !Number.isFinite(ts)) continue;
    const start = energyDayStart(ts, timeZone);
    if (!(byDay.get(start) >= v)) byDay.set(start, v);
  }
  return [...byDay.entries()].sort((a, b) => a[0] - b[0]).map(([start, max]) => ({ start, max }));
}

/** One maximum per local day from history rows `{s, lu}`, for the entities
 *  the recorder keeps no long-term statistics for: Zigbee2MQTT gives the
 *  apparent power no state class. */
export function dailyMaxFromHistory(rows, timeZone) {
  return dailyMaxFromStats((rows || []).map((r) => ({ start: Number(r && (r.lu ?? r.lc)) * 1000, max: r && r.s })), timeZone);
}

/** Peak of the total of a three-phase meter, held under the sum of the
 *  meter's three per-phase peaks. The module's readings catch brief spikes
 *  the meter does not keep whole, and the total can never have peaked above
 *  what the three phases peaked at, added up. Without the three peaks the
 *  reading is returned as it is. */
export function capTotalPeak(total, phasePeaks) {
  const v = heroNum(total);
  if (v === null) return null;
  const parts = Array.isArray(phasePeaks) ? phasePeaks.map(heroNum) : [];
  if (parts.length !== 3 || parts.some((p) => p === null || p < 0)) return v;
  const sum = parts[0] + parts[1] + parts[2];
  return sum > 0 ? Math.min(v, sum) : v;
}

/** Per local day, the three per-phase peaks, from the histories of the three
 *  "yesterday's maximum" entities (SMAXSN1-1, 2-1, 3-1): Map of local
 *  midnight (ms) to `[p1, p2, p3]`. The last value seen on a day is the peak
 *  of the day before; a day is kept when the three phases are known. */
export function phasePeaksByDay(histories, timeZone) {
  const out = new Map();
  if (!Array.isArray(histories) || histories.length !== 3) return out;
  const maps = histories.map((rows) => {
    const byDay = new Map();
    for (const r of rows || []) {
      const v = heroNum(r && r.s);
      const ts = Number(r && (r.lu ?? r.lc)) * 1000;
      if (v === null || v < 0 || !Number.isFinite(ts)) continue;
      byDay.set(energyDayStart(energyDayStart(ts, timeZone) - 12 * 3600e3, timeZone), v);
    }
    return byDay;
  });
  for (const day of maps[0].keys()) {
    if (maps.every((m) => m.has(day))) out.set(day, maps.map((m) => m.get(day)));
  }
  return out;
}

/** The entities of the three per-phase peaks, today's and yesterday's, when
 *  the meter exposes all three. */
function triPeakPhases(m) {
  const today = [m.active_power_max, m.active_power_max_ph_b, m.active_power_max_ph_c];
  const prev = [m.drawn_v_a_max_n1, m.drawn_v_a_max_n1_p2, m.drawn_v_a_max_n1_p3];
  return { today: today.every(Boolean) ? today : null, prev: prev.every(Boolean) ? prev : null };
}

/** Does the contract fit the peaks? `verdict`: "over" (a peak above the
 *  contract), "tight" (≥ 85 %), "lower" (a week or more of peaks that fit
 *  80 % of the next contract down — 6 kVA is the floor outside Base), "ok". */
export function peakAdvice(peaks, prefVA, tariff) {
  const vals = (peaks || []).map(heroNum).filter((v) => v !== null && v > 0);
  const pref = heroNum(prefVA);
  if (!vals.length || pref === null || !(pref > 0)) return null;
  const max = Math.max(...vals);
  const kva = pref / 1000;
  const floor = tariff === "base" ? 3 : 6;
  const lower = [...KVA_STEPS].reverse().find((s) => s < kva && s >= floor) ?? null;
  let verdict = "ok";
  if (max >= pref) verdict = "over";
  else if (max >= 0.85 * pref) verdict = "tight";
  else if (lower !== null && vals.length >= 7 && max <= 0.8 * lower * 1000) verdict = "lower";
  return { max, pct: Math.round((100 * max) / pref), days: vals.length, verdict, lower: verdict === "lower" ? lower : null };
}

/** Voltage against the 230 V ± 10 % band of EN 50160. `rows` are history
 *  rows `{s}`; null with fewer than 6 readings. */
export function voltageQuality(rows) {
  const vals = (rows || []).map((r) => heroNum(r && r.s)).filter((v) => v !== null && v > 100 && v < 300);
  if (vals.length < 6) return null;
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  const out = vals.filter((v) => v < 207 || v > 253).length;
  return { min, max, out, n: vals.length, ok: out === 0 };
}

/** What a Tempo red day changes: `{when: "now" | "next", price, ratio}` —
 *  `ratio` against the blue peak price — or null when no red day is running
 *  or announced. `period` is the result of heroPeriod. */
export function tempoAdvice(period, prices) {
  if (!period) return null;
  const when = period.tomorrow === "rouge" ? "next" : period.today === "rouge" && !period.hc ? "now" : null;
  if (!when) return null;
  const price = heroNum(prices && prices.hp_rouge);
  const blue = heroNum(prices && prices.hp_bleu);
  return { when, price, ratio: price !== null && blue !== null && blue > 0 ? price / blue : null };
}

/** Card config from the strategy context; null when the meter exposes none
 *  of the sources. */
export function insightsCardConfig(ctx) {
  const d = ctx.discovery;
  const m = d.map || {};
  const hero = heroCardConfig(ctx);
  const voltage = m.average_rms_voltage_meas_period ?? m.rms_voltage ?? null;
  if (!hero || (!m.active_power && !m.drawn_v_a_max_n1 && !m.active_power_max && !voltage)) return null;
  const card = { type: `custom:${INSIGHTS_CARD_TAG}`, lang: ctx.lang, tariff: hero.tariff, grid_options: { columns: "full" } };
  if (m.active_power) card.load = m.active_power;
  if (d.isTri) {
    // three-phase: SMAXSN1 / SMAXSN1-1 are the peaks of phase 1 alone, not to
    // be held against the whole contract — the total comes from statistics,
    // held under the sum of the three per-phase peaks
    card.peak_stats = d.powerEntity;
    const ph = triPeakPhases(m);
    if (ph.today) card.peak_phases_today = ph.today;
    if (ph.prev) card.peak_phases_prev = ph.prev;
    const others = [
      m.average_rms_voltage_measure_period_ph_b ?? m.rms_voltage_ph_b,
      m.average_rms_voltage_meas_period_ph_c ?? m.rms_voltage_ph_c,
    ].filter(Boolean);
    if (voltage && others.length) card.voltage_phases = others;
  } else {
    if (m.drawn_v_a_max_n1) card.peak_prev = m.drawn_v_a_max_n1;
    if (m.active_power_max) card.peak_today = m.active_power_max;
  }
  if (voltage) card.voltage = voltage;
  if (d.isProducer) card.producer = true;
  for (const k of ["pref_va", "prices", "period", "stge", "tempo"]) if (hero[k] !== undefined) card[k] = hero[k];
  return card;
}


/* ── phases card: pure helpers ───────────────────────────── */

export const PHASES_CARD_TAG = "zlinky-phases-card";
export const PHASE_NAMES = ["L1", "L2", "L3"];

/** How three loads share their total. `skew` is 0 when each phase carries a
 *  third and 1 when one phase carries everything; `score` is its complement,
 *  in percent. null without three readings or without any load. */
export function phaseBalance(values) {
  const v = Array.isArray(values) ? values.map(heroNum) : [];
  if (v.length !== 3 || v.some((x) => x === null || x < 0)) return null;
  const total = v[0] + v[1] + v[2];
  if (!(total > 0)) return null;
  const shares = v.map((x) => x / total);
  const top = shares.indexOf(Math.max(...shares));
  const low = shares.indexOf(Math.min(...shares));
  const skew = (3 * shares[top] - 1) / 2;
  return { total, shares, top, low, skew, score: Math.round(100 * (1 - skew)) };
}

/** "ok" while the most loaded phase carries up to about 53 % of the load,
 *  "uneven" up to 70 %, "skewed" beyond. */
export function phaseVerdict(balance) {
  if (!balance) return null;
  return balance.score >= 70 ? "ok" : balance.score >= 45 ? "uneven" : "skewed";
}

/** Time-weighted mean of each phase between `t0` and `t1`, from three
 *  histories of rows `{s, lu}`. The recorder only stores changes: a reading
 *  stands until the next row (a steady phase writes none for hours), and an
 *  "unavailable" row ends it. `hours` is the shortest span read on a phase. */
export function phaseMeans(histories, t0, t1) {
  if (!Array.isArray(histories) || histories.length !== 3) return null;
  const means = [];
  let span = Infinity;
  for (const rows of histories) {
    const pts = (rows || [])
      .map((r) => ({ t: Number(r && (r.lu ?? r.lc)) * 1000, v: heroNum(r && r.s) }))
      .filter((p) => Number.isFinite(p.t) && p.t <= t1)
      .sort((a, b) => a.t - b.t);
    let area = 0;
    let dur = 0;
    for (let k = 0; k < pts.length; k++) {
      if (pts[k].v === null || pts[k].v < 0) continue;
      const a = Math.max(pts[k].t, t0);
      const b = k + 1 < pts.length ? Math.min(pts[k + 1].t, t1) : t1;
      if (b > a) {
        area += pts[k].v * (b - a);
        dur += b - a;
      }
    }
    if (!(dur > 0)) return null;
    means.push(area / dur);
    span = Math.min(span, dur);
  }
  return { means, hours: span / 3600e3 };
}

/** What to say about the phases, in reading order.
 *  - `{kind: "balance", verdict, level, top, low, shares, move, hours}` from
 *    the mean loads (six hours at least): `move` is the load, in VA, that
 *    would even the most and the least loaded phases if it changed sides.
 *    An uneven split is a warning only when a phase also peaks near its share.
 *  - `{kind: "headroom", level, phase, va, pct, third, days}` from the
 *    per-phase peaks, against a third of the contract. */
export function phaseAdvice({ means, hours, peaks, days, prefVA } = {}) {
  const out = [];
  const pref = heroNum(prefVA);
  const third = pref !== null && pref > 0 ? pref / 3 : null;
  const pk = Array.isArray(peaks) ? peaks.map(heroNum) : [];
  const peakOk = pk.length === 3 && pk.every((v) => v !== null && v >= 0) && Math.max(...pk) > 0;
  const topPeak = peakOk ? pk.indexOf(Math.max(...pk)) : -1;
  const peakPct = peakOk && third ? Math.round((100 * pk[topPeak]) / third) : null;
  const bal = phaseBalance(means);
  if (bal && heroNum(hours) >= 6) {
    const verdict = phaseVerdict(bal);
    const move = Math.round((heroNum(means[bal.top]) - heroNum(means[bal.low])) / 2 / 50) * 50;
    const level = verdict === "ok" ? "good" : verdict === "skewed" && peakPct !== null && peakPct >= 75 ? "warn" : "none";
    out.push({ kind: "balance", verdict, level, top: bal.top, low: bal.low, shares: bal.shares.map((x) => Math.round(100 * x)), move: verdict === "ok" || move < 100 ? null : move, hours: heroNum(hours) });
  }
  if (peakPct !== null) {
    out.push({ kind: "headroom", level: peakPct >= 90 ? "warn" : "good", phase: topPeak, va: pk[topPeak], pct: peakPct, third: Math.round(third), days: heroNum(days) || 1 });
  }
  return out;
}

/** Card config from the strategy context; null on a single-phase meter or
 *  without the three per-phase powers. */
export function phasesCardConfig(ctx) {
  const d = ctx.discovery;
  const m = d.map || {};
  const powers = (d.phasePowerEntities || []).filter(Boolean);
  if (!d.isTri || powers.length !== 3) return null;
  const card = { type: `custom:${PHASES_CARD_TAG}`, lang: ctx.lang, powers, grid_options: { columns: "full" } };
  const three = (a) => (a.every(Boolean) ? a : null);
  const currents = three([m.rms_current, m.rms_current_ph_b, m.rms_current_ph_c]);
  const voltages = three([m.rms_voltage, m.rms_voltage_ph_b, m.rms_voltage_ph_c]);
  if (currents) card.currents = currents;
  if (voltages) card.voltages = voltages;
  const ph = triPeakPhases(m);
  if (ph.today) card.peaks_today = ph.today;
  if (ph.prev) card.peaks_prev = ph.prev;
  if (d.prefVA) card.pref_va = d.prefVA;
  return card;
}


/* ── power card: pure helpers ────────────────────────────── */

export const POWER_CARD_TAG = "zlinky-power-card";
/** Ranges of the power chart: hours shown and number of slots drawn. */
export const POWER_RANGES = { "24h": { hours: 24, slots: 288 }, "3d": { hours: 72, slots: 288 }, "7d": { hours: 168, slots: 336 } };

/** The meter's measured active power (W) as steps: each value describes the
 *  period that ENDS when it is published, so a step runs from the previous
 *  row to its own. A silence longer than `maxGapMs` starts a new run.
 *  Returns runs of `{t0, t1, v}`. */
export function powerSteps(rows, t0, t1, maxGapMs = 95 * 60e3) {
  const pts = (rows || [])
    .map((r) => ({ t: Number(r && (r.lu ?? r.lc)) * 1000, v: heroNum(r && r.s) }))
    .filter((p) => Number.isFinite(p.t) && p.t <= t1)
    .sort((a, b) => a.t - b.t);
  const out = [];
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    if (b.v === null || a.v === null || b.t - a.t > maxGapMs || b.t <= t0) continue;
    out.push({ t0: Math.max(a.t, t0), t1: b.t, v: b.v });
  }
  return out;
}

/** Value of the step covering instant `t`, or null. */
export function powerStepAt(steps, t) {
  for (const s of steps || []) if (t >= s.t0 && t < s.t1) return s.v;
  return null;
}

/** Card config from the strategy context; null without a power entity. */
export function powerCardConfig(ctx) {
  const d = ctx.discovery;
  const m = d.map || {};
  if (!d.powerEntity) return null;
  const card = { type: `custom:${POWER_CARD_TAG}`, lang: ctx.lang, power: d.powerEntity, grid_options: { columns: "full" } };
  if (m.active_power) card.load = m.active_power;
  if (d.isTri) {
    // three-phase: the meter's own peaks are per phase; the two tiles show the
    // peak of the total, read from the statistics of the total power and
    // held under the sum of the three per-phase peaks
    card.peak_stats = d.powerEntity;
    const ph = triPeakPhases(m);
    if (ph.today) card.peak_phases_today = ph.today;
    if (ph.prev) card.peak_phases_prev = ph.prev;
  } else {
    if (m.active_power_max) card.peak_today = m.active_power_max;
    if (m.drawn_v_a_max_n1) card.peak_prev = m.drawn_v_a_max_n1;
  }
  if (!d.isTri && m.rms_voltage) card.voltage = m.rms_voltage;
  if (!d.isTri && m.rms_current) card.current = m.rms_current;
  if (d.prefVA) card.pref_va = d.prefVA;
  return card;
}


const HERO_CSS = `
:host {
  display: block;
  --zl-good: #0aac23; --zl-warn: #fbb315; --zl-crit: #dc3c3d;
  --zl-series: #257de0;
  --zl-bleu: #257de0; --zl-blanc: #b4b4b4; --zl-rouge: #dc3c3d;
  --zl-grid: rgba(0, 0, 0, 0.09); --zl-axis: rgba(0, 0, 0, 0.24);
  --zl-ink: var(--primary-text-color, #191919);
  --zl-ink2: var(--secondary-text-color, #666666);
  --zl-surface: var(--ha-card-background, var(--card-background-color, #ffffff));
  --zl-accent: var(--zl-series);
}
:host([dark]) {
  --zl-series: #338ced;
  --zl-bleu: #338ced; --zl-blanc: #e3e3e3; --zl-rouge: #eb6263;
  --zl-grid: rgba(255, 255, 255, 0.08); --zl-axis: rgba(255, 255, 255, 0.24);
}
:host([accent="bleu"]) { --zl-accent: var(--zl-bleu); }
:host([accent="blanc"]) { --zl-accent: var(--zl-blanc); }
:host([accent="rouge"]) { --zl-accent: var(--zl-rouge); }
ha-card {
  overflow: hidden;
  color: var(--zl-ink);
  background-image: radial-gradient(90% 70% at 0% 0%, color-mix(in srgb, var(--zl-accent) 13%, transparent), transparent 70%);
}
.wrap { container-type: inline-size; padding: 18px 20px 14px; }
button { font: inherit; color: inherit; background: none; border: 0; padding: 0; margin: 0; text-align: inherit; cursor: pointer; }
button:focus-visible, .chart:focus-visible { outline: 2px solid var(--zl-series); outline-offset: 3px; border-radius: 8px; }

.status { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 14px; font-size: 13px; color: var(--zl-ink2); min-height: 20px; }
.pill { display: inline-flex; align-items: center; gap: 8px; color: var(--zl-ink); font-weight: 500; }
.dot { width: 10px; height: 10px; border-radius: 50%; background: var(--zl-ink2); box-shadow: 0 0 0 1px color-mix(in srgb, var(--zl-ink) 22%, transparent); flex: none; }
.dot[data-c="bleu"] { background: var(--zl-bleu); }
.dot[data-c="blanc"] { background: var(--zl-blanc); }
.dot[data-c="rouge"] { background: var(--zl-rouge); }
.next { margin-left: auto; }

.top { display: grid; grid-template-columns: minmax(0, 1fr); gap: 18px; margin-top: 14px; }
.hero { display: block; width: 100%; }
.label { font-size: 13px; color: var(--zl-ink2); }
.figure { display: flex; align-items: baseline; gap: 8px; margin-top: 2px; line-height: 1; }
.value { font-size: clamp(48px, 13cqw, 68px); font-weight: 600; letter-spacing: -0.02em; }
.unit { font-size: 22px; font-weight: 500; color: var(--zl-ink2); }
.approx { font-size: 26px; font-weight: 400; color: var(--zl-ink2); }
.sub { font-size: 13px; color: var(--zl-ink2); margin-top: 8px; }
.meter { height: 8px; border-radius: 4px; margin-top: 10px; background: color-mix(in srgb, var(--zl-level) 22%, transparent); overflow: hidden; --zl-level: var(--zl-good); }
.meter[data-l="warn"] { --zl-level: var(--zl-warn); }
.meter[data-l="crit"] { --zl-level: var(--zl-crit); }
.meter > i { display: block; height: 100%; width: 0; border-radius: 4px; background: var(--zl-level); transition: width 0.6s ease; }

.tiles { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; align-content: end; }
.tile { display: flex; flex-direction: column; justify-content: flex-start; padding: 10px 12px; border-radius: 12px; background: color-mix(in srgb, var(--zl-ink) 5%, transparent); min-width: 0; }
.tile[hidden] { display: none; }
.tile .v { display: flex; align-items: center; gap: 8px; font-size: 20px; font-weight: 600; margin-top: 2px; white-space: nowrap; }
.tile .v small { font-size: 13px; font-weight: 500; color: var(--zl-ink2); }
.tile .n { font-size: 12px; color: var(--zl-ink2); margin-top: 1px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

@container (min-width: 620px) {
  .top { grid-template-columns: minmax(250px, 5fr) 7fr; align-items: end; gap: 28px; }
}
@container (min-width: 940px) {
  .tiles { grid-template-columns: repeat(4, minmax(0, 1fr)); }
}

.chartHead { display: flex; flex-wrap: wrap; align-items: baseline; gap: 2px 10px; margin-top: 20px; }
.chartHead b { font-size: 14px; font-weight: 500; }
.chartHead span { font-size: 12px; color: var(--zl-ink2); }
.chart { position: relative; margin-top: 6px; touch-action: pan-y; }
svg { display: block; width: 100%; overflow: visible; }
.grid { stroke: var(--zl-grid); stroke-width: 1; }
.base { stroke: var(--zl-axis); stroke-width: 1; }
.tick { fill: var(--zl-ink2); font-size: 11px; font-variant-numeric: tabular-nums; }
.line { fill: none; stroke: var(--zl-series); stroke-width: 2; stroke-linejoin: round; stroke-linecap: round; }
.area { fill: var(--zl-series); opacity: 0.1; }
.ref { stroke: var(--zl-ink2); stroke-width: 1.5; stroke-dasharray: 6 4; }
.mark { fill: var(--zl-series); stroke: var(--zl-surface); stroke-width: 2; }
.markLabel { fill: var(--zl-ink); font-size: 12px; font-weight: 500; }
.cross { stroke: var(--zl-axis); stroke-width: 1; }
.empty { fill: var(--zl-ink2); font-size: 13px; }
.tip { position: absolute; top: 0; pointer-events: none; padding: 6px 10px; border-radius: 8px; font-size: 12px; line-height: 1.5; white-space: nowrap;
  color: var(--zl-ink); background: var(--zl-surface); box-shadow: 0 2px 10px rgba(0, 0, 0, 0.28), 0 0 0 1px color-mix(in srgb, var(--zl-ink) 12%, transparent); }
.tip[hidden] { display: none; }
.tip b { font-weight: 600; }
@media (prefers-reduced-motion: reduce) { .meter > i { transition: none; } }
`;

const HERO_HTML = `
<ha-card>
  <div class="wrap">
    <div class="status">
      <span class="pill"><span class="dot" id="dot"></span><span id="period"></span></span>
      <span class="next" id="next"></span>
    </div>
    <div class="top">
      <button class="hero" id="hero" type="button">
        <div class="label" id="title"></div>
        <div class="figure"><span class="approx" id="approx" hidden>≈</span><span class="value" id="value">—</span><span class="unit" id="unit"></span></div>
        <div class="sub" id="sub"></div>
        <div class="meter" id="meter" role="progressbar" aria-valuemin="0" aria-valuemax="100"><i id="fill"></i></div>
      </button>
      <div class="tiles">
        <button class="tile" id="tEnergy" type="button"><div class="label" id="lEnergy"></div><div class="v" id="vEnergy">—</div><div class="n" id="nEnergy"></div></button>
        <button class="tile" id="tCost" type="button"><div class="label" id="lCost"></div><div class="v" id="vCost">—</div><div class="n" id="nCost"></div></button>
        <button class="tile" id="tPrice" type="button"><div class="label" id="lPrice"></div><div class="v" id="vPrice">—</div><div class="n" id="nPrice"></div></button>
        <button class="tile" id="tTomorrow" type="button"><div class="label" id="lTomorrow"></div><div class="v"><span class="dot" id="dTomorrow"></span><span id="vTomorrow">—</span></div><div class="n" id="nTomorrow"></div></button>
      </div>
    </div>
    <div class="chartHead"><b id="cTitle"></b><span id="cSub"></span></div>
    <div class="chart" id="chart" tabindex="0" role="img">
      <svg id="svg" aria-hidden="true"></svg>
      <div class="tip" id="tip" hidden></div>
    </div>
  </div>
</ha-card>`;

function defineZlinkyCards() {
  class ZlinkyHeroCard extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: "open" });
      this._cfg = null;
      this._hass = null;
      this._el = null;
      this._series = null;
      this._start = null;
      this._startDay = "";
      this._loadedAt = 0;
      this._loading = false;
      this._timer = null;
      this._ro = null;
      this._sig = "";
      this._hoverIndex = null;
      this._geom = null;
    }

    static getStubConfig() {
      return { power: "sensor.linky_sinsts" };
    }

    setConfig(config) {
      if (!config || typeof config.power !== "string" || !config.power.includes(".")) {
        throw new Error("zlinky-hero-card: `power` must be an entity id");
      }
      this._cfg = { ...config };
      this._lang = config.lang === "en" ? "en" : "fr";
      this._locale = this._lang === "en" ? "en-GB" : "fr-FR";
      this._t = heroT(this._lang);
      this._el = null;
      this._sig = "";
      this._series = null;
      this._start = null;
      this._loadedAt = 0;
      if (this._hass) this._render();
    }

    set hass(hass) {
      const first = !this._hass;
      this._hass = hass;
      if (!this._cfg) return;
      this._render();
      if (first && this.isConnected) this._load();
    }

    getCardSize() {
      return 6;
    }

    getGridOptions() {
      return { columns: "full", min_columns: 6 };
    }

    connectedCallback() {
      this._timer = setInterval(() => this._load(), HERO_REFRESH_MS);
      if (typeof ResizeObserver !== "undefined") {
        this._ro = new ResizeObserver(() => this._draw());
        if (this._el) this._ro.observe(this._el.chart);
      }
      if (this._hass && this._cfg) this._load();
    }

    disconnectedCallback() {
      clearInterval(this._timer);
      this._timer = null;
      if (this._ro) this._ro.disconnect();
      this._ro = null;
    }

    _state(eid) {
      const s = eid && this._hass ? this._hass.states[eid] : null;
      return s ? s.state : null;
    }

    _fmt(v, digits = 0) {
      return new Intl.NumberFormat(this._locale, { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(v);
    }

    _time(ts) {
      return new Date(ts).toLocaleTimeString(this._locale, { hour: "2-digit", minute: "2-digit" });
    }

    _moreInfo(entityId) {
      if (!entityId) return;
      this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId }, bubbles: true, composed: true }));
    }

    _build() {
      const root = this.shadowRoot;
      root.innerHTML = `<style>${HERO_CSS}</style>${HERO_HTML}`;
      const $ = (id) => root.getElementById(id);
      const ids = ["dot", "period", "next", "hero", "title", "approx", "value", "unit", "sub", "meter", "fill",
        "tEnergy", "lEnergy", "vEnergy", "nEnergy", "tCost", "lCost", "vCost", "nCost", "tPrice", "lPrice", "vPrice", "nPrice",
        "tTomorrow", "lTomorrow", "dTomorrow", "vTomorrow", "nTomorrow", "cTitle", "cSub", "chart", "svg", "tip"];
      this._el = Object.fromEntries(ids.map((id) => [id, $(id)]));
      const el = this._el;
      const t = this._t;
      const cfg = this._cfg;
      el.title.textContent = t("title");
      el.lEnergy.textContent = t("today_energy");
      el.lCost.textContent = t("today_cost");
      el.lPrice.textContent = t("price_now");
      el.lTomorrow.textContent = t("tomorrow");
      el.cTitle.textContent = t("chart_title");
      el.cSub.textContent = t("chart_sub");
      el.chart.setAttribute("aria-label", t("chart_title"));
      const firstIndex = cfg.indexes ? Object.values(cfg.indexes)[0] : null;
      el.hero.addEventListener("click", () => this._moreInfo(cfg.active_power || cfg.power));
      el.tEnergy.addEventListener("click", () => this._moreInfo(cfg.total_index || firstIndex));
      el.tCost.addEventListener("click", () => this._moreInfo(cfg.total_index || firstIndex));
      el.tPrice.addEventListener("click", () => this._moreInfo(cfg.period));
      el.tTomorrow.addEventListener("click", () => this._moreInfo((cfg.tempo && cfg.tempo.tomorrow) || cfg.stge));
      el.chart.addEventListener("pointermove", (e) => this._hover(e));
      el.chart.addEventListener("pointerdown", (e) => this._hover(e));
      el.chart.addEventListener("pointerleave", () => this._setHover(null));
      el.chart.addEventListener("blur", () => this._setHover(null));
      el.chart.addEventListener("keydown", (e) => this._key(e));
      if (this._ro) this._ro.observe(el.chart);
    }

    _render() {
      if (!this._el) this._build();
      const { _cfg: cfg, _el: el, _t: t, _hass: hass } = this;
      const st = (eid) => this._state(eid);
      const period = heroPeriod(cfg, st);
      const s = heroNum(st(cfg.power));
      const measured = cfg.active_power ? heroNum(st(cfg.active_power)) : null;
      const watts = measured !== null ? measured : heroWatts(s, cfg.watts_curve || cfg.non_active_var);
      const hasModel = measured !== null || heroNum(cfg.non_active_var) > 0;
      // a new day: yesterday's midnight indexes are no longer a baseline
      if (this._startDay && this._startDay !== String(energyDayStart(Date.now(), this._hass && this._hass.config && this._hass.config.time_zone))) {
        this._start = null;
        this._startDay = "";
        this._loadedAt = 0;
        Promise.resolve().then(() => this._load());
      }
      const now = {};
      for (const [k, eid] of Object.entries(cfg.indexes || {})) {
        const v = heroNum(st(eid));
        const unit = hass.states[eid]?.attributes?.unit_of_measurement;
        now[k] = v === null ? null : unit === "Wh" ? v / 1000 : v;
      }
      const today = heroToday(cfg.indexes, cfg.prices, this._start, now);
      const tempo = cfg.tempo || {};
      const hcChange = tempo.hc_change ? Date.parse(st(tempo.hc_change) || "") : NaN;
      const dark = !!(hass.themes && hass.themes.darkMode);
      // a Tempo day runs from 06:00 to 06:00: before 6, the "next colour" starts this morning
      const early = new Date().getHours() < 6;
      const injected = cfg.injected ? heroNum(st(cfg.injected)) : null;
      const sig = JSON.stringify([s, watts, period, today, hcChange, dark, early, injected]);
      if (sig === this._sig) return;
      this._sig = sig;

      this.toggleAttribute("dark", dark);
      if (period.today) this.setAttribute("accent", period.today);
      else this.removeAttribute("accent");

      // status line
      const parts = [];
      if (period.hc !== null) parts.push(t(period.hc ? "hc" : "hp"));
      if (period.today) parts.push(t("day", { color: t(period.today) }));
      else if (cfg.tariff === "base") parts.push(t("base"));
      el.period.textContent = parts.join(" · ");
      el.dot.dataset.c = period.today || "";
      el.dot.hidden = !period.today;
      el.next.textContent =
        Number.isFinite(hcChange) && hcChange > Date.now() && period.hc !== null
          ? t(period.hc ? "next_hp" : "next_hc", { time: this._time(hcChange) })
          : "";

      // hero figure
      const showW = hasModel && watts !== null;
      el.approx.hidden = !(showW && measured === null);
      el.value.textContent = showW ? this._fmt(Math.round(watts)) : s !== null ? this._fmt(Math.round(s)) : "—";
      el.unit.textContent = showW ? "W" : "VA";
      const load = heroLoad(s, cfg.pref_va);
      const subParts = [];
      if (showW && s !== null) subParts.push(`${this._fmt(Math.round(s))} VA`);
      if (load) subParts.push(t("share", { pct: this._fmt(load.pct), kva: this._fmt(cfg.pref_va / 1000, cfg.pref_va % 1000 ? 1 : 0) }));
      else if (!heroNum(cfg.pref_va)) subParts.push(t("no_pref"));
      if (injected !== null && injected > 0) {
        // nothing is drawn while the home injects: "0 VA · 0 % of the contract" would only be noise
        if (!(s > 0)) subParts.length = 0;
        subParts.unshift(t("injecting", { va: this._fmt(Math.round(injected)) }));
      }
      el.sub.textContent = subParts.join(" · ");
      el.meter.hidden = !load;
      if (load) {
        el.meter.dataset.l = load.level;
        el.meter.setAttribute("aria-valuenow", String(Math.min(100, load.pct)));
        el.fill.style.width = `${Math.max(1.5, Math.min(100, load.ratio * 100))}%`;
      }

      // tiles
      el.tEnergy.hidden = !cfg.indexes;
      el.vEnergy.innerHTML = "";
      if (today.kwh !== null) {
        el.vEnergy.append(this._fmt(today.kwh, 2), Object.assign(document.createElement("small"), { textContent: "kWh" }));
      } else el.vEnergy.textContent = "—";
      el.tCost.hidden = !(cfg.indexes && cfg.prices);
      el.vCost.innerHTML = "";
      if (today.eur !== null) {
        el.vCost.append(this._fmt(today.eur, 2), Object.assign(document.createElement("small"), { textContent: "€" }));
      } else el.vCost.textContent = "—";
      el.nCost.textContent = t("cost_note");
      el.tPrice.hidden = !cfg.prices;
      el.vPrice.innerHTML = "";
      if (period.price !== null) {
        el.vPrice.append(this._fmt(period.price, 4), Object.assign(document.createElement("small"), { textContent: "€/kWh" }));
      } else el.vPrice.textContent = "—";
      const short = [];
      if (period.hc !== null && period.key !== "base") short.push(t(period.hc ? "hc_short" : "hp_short"));
      if (period.color) short.push(t(period.color));
      el.nPrice.textContent = period.key && period.key !== "base" ? short.join(" ") : "";
      el.nEnergy.textContent = t("since_midnight");
      el.tTomorrow.hidden = !(tempo.tomorrow || cfg.stge);
      el.lTomorrow.textContent = t(early ? "from_6h" : "tomorrow");
      el.dTomorrow.dataset.c = period.tomorrow || "";
      el.dTomorrow.hidden = !period.tomorrow;
      el.vTomorrow.textContent = period.tomorrow ? t(period.tomorrow) : "—";
      el.nTomorrow.textContent = period.tomorrow ? t("tempo_color") : t("tomorrow_unknown");
    }

    async _load() {
      const hass = this._hass;
      const cfg = this._cfg;
      if (!hass || !cfg || this._loading || !this.isConnected) return;
      if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
      if (Date.now() - this._loadedAt < 30e3) return;
      this._loading = true;
      try {
        const t1 = Date.now();
        const t0 = t1 - HERO_WINDOW_MS;
        const hist = await hass.callWS({
          type: "history/history_during_period",
          start_time: new Date(t0).toISOString(),
          end_time: new Date(t1).toISOString(),
          entity_ids: [cfg.power],
          minimal_response: true,
          no_attributes: true,
          significant_changes_only: false,
        });
        this._series = heroBuckets((hist && hist[cfg.power]) || [], t0, t1);
        const midnight = new Date(energyDayStart(Date.now(), hass.config && hass.config.time_zone));
        const day = String(midnight.getTime());
        const ids = Object.values(cfg.indexes || {});
        if (ids.length && day !== this._startDay) {
          // The index at midnight = its last 5-minute statistic before
          // midnight: it survives a sensor that was silent at 00:00 and an
          // index that has not moved for weeks. History is the fallback
          // (an index without statistics).
          let stats = null;
          try {
            stats = await hass.callWS({
              type: "recorder/statistics_during_period",
              start_time: new Date(midnight.getTime() - 6 * 3600e3).toISOString(),
              end_time: midnight.toISOString(),
              statistic_ids: ids,
              period: "5minute",
              types: ["state"],
              units: { energy: "kWh" },
            });
          } catch (err) {
            stats = null;
          }
          const start = heroBaseline(cfg.indexes, stats);
          const missing = Object.entries(cfg.indexes).filter(([k]) => start[k] === null);
          if (missing.length) {
            const first = await hass.callWS({
              type: "history/history_during_period",
              start_time: midnight.toISOString(),
              end_time: new Date(midnight.getTime() + 1000).toISOString(),
              entity_ids: missing.map(([, eid]) => eid),
              minimal_response: true,
              no_attributes: true,
            });
            for (const [k, eid] of missing) {
              const v = heroNum(first && first[eid] && first[eid][0] ? first[eid][0].s : null);
              const unit = hass.states[eid]?.attributes?.unit_of_measurement;
              start[k] = v === null ? null : unit === "Wh" ? v / 1000 : v;
            }
          }
          this._start = start;
          this._startDay = day;
          this._sig = "";
        }
        this._loadedAt = Date.now();
      } catch (err) {
        // History is a bonus: the live figures above never depend on it.
        if (typeof console !== "undefined") console.warn("zlinky-hero-card: history unavailable", err);
      } finally {
        this._loading = false;
      }
      this._render();
      this._draw();
    }

    _draw() {
      const el = this._el;
      if (!el) return;
      const W = Math.floor(el.chart.clientWidth);
      if (!W) return;
      const H = W < 480 ? 140 : 190;
      const t = this._t;
      const cfg = this._cfg;
      const svg = el.svg;
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      svg.setAttribute("height", String(H));
      const s = this._series;
      const vals = s ? s.max : [];
      const dataMax = vals.reduce((m, v) => (v !== null && v > m ? v : m), 0);
      if (!s || dataMax <= 0) {
        svg.innerHTML = `<text class="empty" x="${W / 2}" y="${H / 2}" text-anchor="middle">${t("chart_empty")}</text>`;
        this._geom = null;
        return;
      }
      const pref = heroNum(cfg.pref_va);
      const showRef = pref !== null && dataMax >= 0.75 * pref;
      const scale = heroScale(showRef ? Math.max(dataMax, pref) : dataMax);
      const top = 22;
      const bottom = H - 22;
      const n = vals.length;
      const x = (i) => ((i + 0.5) / n) * W;
      const y = (v) => bottom - (v / scale.top) * (bottom - top);
      const f = (v) => v.toFixed(1);
      let out = "";
      for (const v of scale.ticks) {
        out += `<line class="grid" x1="0" x2="${W}" y1="${f(y(v))}" y2="${f(y(v))}"/>`;
        out += `<text class="tick" x="0" y="${f(y(v) - 4)}">${this._fmt(v)}</text>`;
      }
      out += `<line class="base" x1="0" x2="${W}" y1="${bottom}" y2="${bottom}"/>`;
      // x ticks: every 6 h on the local clock
      const d0 = new Date(s.t0);
      d0.setMinutes(0, 0, 0);
      d0.setHours(d0.getHours() + 1);
      for (let ts = d0.getTime(); ts < s.t1; ts += 3600e3) {
        const d = new Date(ts);
        if (d.getHours() % 6) continue;
        const px = ((ts - s.t0) / (s.t1 - s.t0)) * W;
        if (px < 18 || px > W - 18) continue;
        out += `<text class="tick" x="${f(px)}" y="${H - 5}" text-anchor="middle">${this._time(ts)}</text>`;
      }
      // line + area, broken on gaps
      let seg = [];
      const flush = () => {
        if (seg.length > 1) {
          const pts = seg.map(([px, py]) => `${f(px)},${f(py)}`).join(" L");
          out += `<path class="area" d="M${f(seg[0][0])},${bottom} L${pts} L${f(seg[seg.length - 1][0])},${bottom} Z"/>`;
          out += `<path class="line" d="M${pts}"/>`;
        }
        seg = [];
      };
      let peak = 0;
      vals.forEach((v, i) => {
        if (v === null) return flush();
        seg.push([x(i), y(v)]);
        if (v > vals[peak] || vals[peak] === null) peak = i;
      });
      flush();
      if (showRef) {
        out += `<line class="ref" x1="0" x2="${W}" y1="${f(y(pref))}" y2="${f(y(pref))}"/>`;
        out += `<text class="tick" x="${W}" y="${f(y(pref) - 5)}" text-anchor="end">${t("contract", { kva: this._fmt(pref / 1000, pref % 1000 ? 1 : 0) })}</text>`;
      }
      // the extreme is the one direct label
      const px = x(peak);
      const anchor = px < 70 ? "start" : px > W - 70 ? "end" : "middle";
      out += `<circle class="mark" cx="${f(px)}" cy="${f(y(vals[peak]))}" r="4"/>`;
      const py = y(vals[peak]);
      const crowded = showRef && py - y(pref) < 30; // the label would sit on the contract line
      const side = px > W - 110 ? -1 : 1;
      out += crowded
        ? `<text class="markLabel" x="${f(px + side * 10)}" y="${f(py + 16)}" text-anchor="${side > 0 ? "start" : "end"}">${this._fmt(Math.round(vals[peak]))} VA</text>`
        : `<text class="markLabel" x="${f(px)}" y="${f(Math.max(12, py - 9))}" text-anchor="${anchor}">${this._fmt(Math.round(vals[peak]))} VA</text>`;
      out += `<g id="hov" visibility="hidden"><line class="cross" id="hl" y1="${top - 8}" y2="${bottom}"/><circle class="mark" id="hd" r="4"/></g>`;
      svg.innerHTML = out;
      this._geom = { W, n, x, y };
      this._setHover(this._hoverIndex);
    }

    _hover(e) {
      if (!this._geom) return;
      const rect = this._el.chart.getBoundingClientRect();
      const i = Math.floor(((e.clientX - rect.left) / rect.width) * this._geom.n);
      this._setHover(Math.max(0, Math.min(this._geom.n - 1, i)));
    }

    _key(e) {
      if (!this._geom) return;
      const step = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0;
      if (e.key === "Escape") return this._setHover(null);
      if (!step) return;
      e.preventDefault();
      let i = this._hoverIndex === null ? this._geom.n - 1 : this._hoverIndex + step;
      const vals = this._series.max;
      while (i >= 0 && i < vals.length && vals[i] === null) i += step;
      if (i >= 0 && i < vals.length) this._setHover(i);
    }

    _setHover(i) {
      const el = this._el;
      const g = this._geom;
      const s = this._series;
      this._hoverIndex = i;
      const hov = el && el.svg.querySelector("#hov");
      if (!hov) return;
      if (i === null || !g || !s || s.max[i] === null || s.max[i] === undefined) {
        hov.setAttribute("visibility", "hidden");
        el.tip.hidden = true;
        return;
      }
      const t = this._t;
      const px = g.x(i);
      const py = g.y(s.max[i]);
      hov.setAttribute("visibility", "visible");
      const hl = hov.querySelector("#hl");
      hl.setAttribute("x1", px);
      hl.setAttribute("x2", px);
      const hd = hov.querySelector("#hd");
      hd.setAttribute("cx", px);
      hd.setAttribute("cy", py);
      const ts = s.t0 + i * s.step;
      el.tip.innerHTML = "";
      const head = document.createElement("b");
      head.textContent = `${this._time(ts)} – ${this._time(ts + s.step)}`;
      el.tip.append(head, document.createElement("br"),
        `${t("peak")} ${this._fmt(Math.round(s.max[i]))} VA`, document.createElement("br"),
        `${t("mean")} ${this._fmt(Math.round(s.mean[i]))} VA`);
      el.tip.hidden = false;
      const tw = el.tip.offsetWidth;
      const left = px + 12 + tw > g.W ? px - 12 - tw : px + 12;
      el.tip.style.left = `${Math.max(0, left)}px`;
    }
  }

  if (!customElements.get(HERO_CARD_TAG)) customElements.define(HERO_CARD_TAG, ZlinkyHeroCard);

  // Series colours: the Tempo day colours are the identity (blue / white /
  // red), off-peak is the lighter step of the same hue (darker on a dark
  // card). Both sets pass the dataviz palette validator for the lightness
  // band, colour-blind separation and the normal-vision floor; "white" days
  // are grey on purpose (chroma floor waived), and the legend, the stacking
  // order and the tooltip name every period, so colour never works alone.
  const ENERGY_CSS = `
:host {
  --zl-k-base: #257de0; --zl-k-hc: #84b9f3; --zl-k-hp: #257de0;
  --zl-k-hc_bleu: #84b9f3; --zl-k-hp_bleu: #257de0;
  --zl-k-hc_blanc: #b5b5b5; --zl-k-hp_blanc: #6f6f6f;
  --zl-k-hc_rouge: #f29a9a; --zl-k-hp_rouge: #d83a3b;
}
:host([dark]) {
  --zl-k-base: #3b91ee; --zl-k-hc: #1b5cb3; --zl-k-hp: #3b91ee;
  --zl-k-hc_bleu: #1b5cb3; --zl-k-hp_bleu: #3b91ee;
  --zl-k-hc_blanc: #666666; --zl-k-hp_blanc: #9c9c9c;
  --zl-k-hc_rouge: #a33233; --zl-k-hp_rouge: #ee6a6b;
}
ha-card { background-image: none; }
.head { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 16px; }
.head h3 { margin: 0; font-size: 16px; font-weight: 500; flex: 1 1 auto; }
.seg { display: inline-flex; padding: 2px; border-radius: 9px; background: color-mix(in srgb, var(--zl-ink) 7%, transparent); }
.seg[hidden] { display: none; }
.seg button { min-width: 44px; min-height: 28px; padding: 0 12px; border-radius: 7px; font-size: 13px; color: var(--zl-ink2); text-align: center; }
.seg button[aria-pressed="true"] { background: var(--zl-surface); color: var(--zl-ink); font-weight: 500; box-shadow: 0 1px 2px rgba(0, 0, 0, 0.22); }
.tiles { margin-top: 14px; }
.insight { font-size: 13px; color: var(--zl-ink2); margin-top: 12px; min-height: 18px; }
.insight b { color: var(--zl-ink); font-weight: 500; }
.legend { display: flex; flex-wrap: wrap; gap: 4px 14px; margin-top: 4px; font-size: 12px; color: var(--zl-ink2); }
.legend span { display: inline-flex; align-items: center; gap: 6px; }
.sw { width: 10px; height: 10px; border-radius: 3px; flex: none; }
.bar { stroke: none; }
.gapBand { fill: var(--zl-ink); opacity: 0.05; }
.gapText { fill: var(--zl-ink2); font-size: 11px; }
.hl { fill: var(--zl-ink); opacity: 0.07; }
.note { font-size: 12px; color: var(--zl-ink2); margin-top: 6px; }
.note[hidden] { display: none; }
.tip .row { display: flex; align-items: center; gap: 6px; }
.tip .row span:last-child { margin-left: auto; padding-left: 14px; font-variant-numeric: tabular-nums; }
`;

  const ENERGY_HTML = `
<ha-card>
  <div class="wrap">
    <div class="head">
      <h3 id="title"></h3>
      <div class="seg" id="seg" role="group"><button type="button" id="uKwh">kWh</button><button type="button" id="uEur">€</button></div>
    </div>
    <div class="tiles">
      <button class="tile" id="tToday" type="button"><div class="label" id="lToday"></div><div class="v" id="vToday">—</div><div class="n" id="nToday"></div></button>
      <button class="tile" id="tYesterday" type="button"><div class="label" id="lYesterday"></div><div class="v" id="vYesterday">—</div><div class="n" id="nYesterday"></div></button>
      <button class="tile" id="tMonth" type="button"><div class="label" id="lMonth"></div><div class="v" id="vMonth">—</div><div class="n" id="nMonth"></div></button>
      <button class="tile" id="tEnd" type="button"><div class="label" id="lEnd"></div><div class="v" id="vEnd">—</div><div class="n" id="nEnd"></div></button>
    </div>
    <div class="insight" id="insight"></div>
    <div class="chartHead"><b id="cTitle"></b><span id="cSub"></span></div>
    <div class="legend" id="legend"></div>
    <div class="chart" id="chart" tabindex="0" role="img">
      <svg id="svg" aria-hidden="true"></svg>
      <div class="tip" id="tip" hidden></div>
    </div>
    <div class="note" id="note" hidden></div>
  </div>
</ha-card>`;

  class ZlinkyEnergyCard extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: "open" });
      this._cfg = null;
      this._hass = null;
      this._el = null;
      this._days = null;
      this._hours = null;
      this._unit = "kwh";
      this._loadedAt = 0;
      this._loading = false;
      this._timer = null;
      this._ro = null;
      this._sig = "";
      this._hoverIndex = null;
      this._geom = null;
    }

    static getStubConfig() {
      return { indexes: { base: "sensor.linky_east" } };
    }

    setConfig(config) {
      if (!config || !config.indexes || typeof config.indexes !== "object" || !Object.keys(config.indexes).length) {
        throw new Error("zlinky-energy-card: `indexes` must map a tariff key to an entity id");
      }
      this._cfg = { ...config };
      this._lang = config.lang === "en" ? "en" : "fr";
      this._locale = this._lang === "en" ? "en-GB" : "fr-FR";
      this._t = heroT(this._lang);
      this._keys = ENERGY_KEYS.filter((k) => k in config.indexes);
      this._el = null;
      this._sig = "";
      this._days = null;
      this._hours = null;
      this._loadedAt = 0;
      if (this._hass) this._render();
    }

    set hass(hass) {
      const first = !this._hass;
      this._hass = hass;
      if (!this._cfg) return;
      this._render();
      if (first && this.isConnected) this._load();
    }

    getCardSize() {
      return 7;
    }

    getGridOptions() {
      return { columns: "full", min_columns: 6 };
    }

    connectedCallback() {
      this._timer = setInterval(() => this._load(), 10 * 60e3);
      if (typeof ResizeObserver !== "undefined") {
        this._ro = new ResizeObserver(() => this._draw());
        if (this._el) this._ro.observe(this._el.chart);
      }
      if (this._hass && this._cfg) this._load();
    }

    disconnectedCallback() {
      clearInterval(this._timer);
      this._timer = null;
      if (this._ro) this._ro.disconnect();
      this._ro = null;
    }

    get _tz() {
      return (this._hass && this._hass.config && this._hass.config.time_zone) || undefined;
    }

    _fmt(v, digits = 0) {
      return new Intl.NumberFormat(this._locale, { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(v);
    }

    _kwh(v) {
      return v === null || v === undefined ? "—" : this._fmt(v, v >= 100 ? 0 : v >= 10 ? 1 : 2);
    }

    _eur(v) {
      return v === null || v === undefined ? "—" : this._fmt(v, v >= 100 ? 0 : 2);
    }

    _date(ts, opts) {
      return new Date(ts).toLocaleDateString(this._locale, { timeZone: this._tz, ...opts });
    }

    _moreInfo(entityId) {
      if (!entityId) return;
      this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId }, bubbles: true, composed: true }));
    }

    /** Live split of the running day: live index minus the index at the end
     *  of yesterday. Statistics only close once an hour; this does not lag. */
    _live() {
      const days = this._days;
      const cfg = this._cfg;
      if (!days || days.length < 2) return null;
      const cur = energyYmd(Date.now(), this._tz);
      const last = days[days.length - 1];
      const lastYmd = energyYmd(last.start + 12 * 3600e3, this._tz);
      const lastIsToday = lastYmd.ym === cur.ym && lastYmd.day === cur.day;
      const ref = lastIsToday ? days[days.length - 2] : last;
      if (Date.now() - ref.start > 49 * 3600e3) return null; // yesterday is missing
      const kwh = {};
      let total = 0;
      for (const key of this._keys) {
        const eid = cfg.indexes[key];
        const st = this._hass.states[eid];
        let now = st ? heroNum(st.state) : null;
        if (now !== null && st.attributes && st.attributes.unit_of_measurement === "Wh") now /= 1000;
        const end = heroNum(ref.end[key]);
        if (now === null || end === null || now < end) return null;
        kwh[key] = now - end;
        total += kwh[key];
      }
      return { kwh, total, cost: energyCost(kwh, cfg.prices) };
    }

    _build() {
      const root = this.shadowRoot;
      root.innerHTML = `<style>${HERO_CSS}${ENERGY_CSS}</style>${ENERGY_HTML}`;
      const ids = ["title", "seg", "uKwh", "uEur", "tToday", "lToday", "vToday", "nToday", "tYesterday", "lYesterday", "vYesterday", "nYesterday",
        "tMonth", "lMonth", "vMonth", "nMonth", "tEnd", "lEnd", "vEnd", "nEnd", "insight", "cTitle", "cSub", "legend", "chart", "svg", "tip", "note"];
      this._el = Object.fromEntries(ids.map((id) => [id, root.getElementById(id)]));
      const el = this._el;
      const t = this._t;
      const cfg = this._cfg;
      el.title.textContent = t("e_title");
      el.lToday.textContent = t("today_energy");
      el.lYesterday.textContent = t("e_yesterday");
      el.lMonth.textContent = t("e_month");
      el.lEnd.textContent = t("e_month_end");
      el.seg.setAttribute("aria-label", t("e_unit"));
      el.seg.hidden = !cfg.prices;
      el.chart.setAttribute("aria-label", t("e_chart"));
      const setUnit = (u) => {
        this._unit = u;
        this._sig = "";
        this._render();
        this._draw();
      };
      el.uKwh.addEventListener("click", () => setUnit("kwh"));
      el.uEur.addEventListener("click", () => setUnit("eur"));
      const total = cfg.total_index || Object.values(cfg.indexes)[0];
      for (const id of ["tToday", "tYesterday", "tMonth", "tEnd"]) el[id].addEventListener("click", () => this._moreInfo(total));
      el.chart.addEventListener("pointermove", (e) => this._hover(e));
      el.chart.addEventListener("pointerdown", (e) => this._hover(e));
      el.chart.addEventListener("pointerleave", () => this._setHover(null));
      el.chart.addEventListener("blur", () => this._setHover(null));
      el.chart.addEventListener("keydown", (e) => this._key(e));
      if (this._ro) this._ro.observe(el.chart);
    }

    _pair(target, value, unit) {
      target.innerHTML = "";
      if (value === "—") target.textContent = "—";
      else target.append(value, Object.assign(document.createElement("small"), { textContent: unit }));
    }

    _render() {
      if (!this._el) this._build();
      const { _cfg: cfg, _el: el, _t: t, _hass: hass } = this;
      const live = this._live();
      const sum = energySummary(this._days, { timeZone: this._tz, live });
      const dark = !!(hass.themes && hass.themes.darkMode);
      const sig = JSON.stringify([sum, this._unit, dark, this._hours ? this._hours.length : 0]);
      if (sig === this._sig) return;
      this._sig = sig;
      this._sum = sum;
      this.toggleAttribute("dark", dark);
      const eur = this._unit === "eur" && !!cfg.prices;
      el.uKwh.setAttribute("aria-pressed", String(!eur));
      el.uEur.setAttribute("aria-pressed", String(eur));
      const put = (v, n, rec, approx = false) => {
        const kwh = rec ? rec.total ?? rec.kwh : null;
        const cost = rec ? rec.cost : null;
        const pre = approx ? "≈ " : "";
        if (eur) {
          this._pair(v, cost === null || cost === undefined ? "—" : pre + this._eur(cost), "€");
          n.textContent = kwh === null || kwh === undefined ? "" : `${pre}${this._kwh(kwh)} kWh`;
        } else {
          this._pair(v, kwh === null || kwh === undefined ? "—" : pre + this._kwh(kwh), "kWh");
          n.textContent = !cfg.prices || cost === null || cost === undefined ? "" : `${pre}${this._eur(cost)} €`;
        }
      };
      put(el.vToday, el.nToday, sum.today);
      put(el.vYesterday, el.nYesterday, sum.yesterday);
      put(el.vMonth, el.nMonth, sum.month ? { total: sum.month.kwh, cost: sum.month.cost } : null);
      // end of month: an estimate of the energy only, like every other cost
      // here; the standing charge is named beside it when it is known
      const sub = heroNum(cfg.subscription_monthly);
      const proj = sum.projection ? { total: sum.projection.kwh, cost: sum.projection.cost } : null;
      put(el.vEnd, el.nEnd, proj, true);
      if (proj && eur && proj.cost !== null) el.nEnd.textContent = sub ? t("e_plus_sub", { eur: this._eur(sub) }) : t("cost_note");
      el.tEnd.title = t("e_estimate_how", { days: sum.usual ? sum.usual.days : 7 });

      // one sentence: how today compares with the usual pace
      el.insight.innerHTML = "";
      const days = this._days || [];
      const lastStart = days.length ? days[days.length - 1].start : NaN;
      const pace = sum.today
        ? energyPace(this._hours, { dayStart: this._dayStart ?? lastStart, todayKwh: sum.today.total, timeZone: this._tz, skip: days.filter((d) => d.gap || d.catchup).map((d) => d.start) })
        : null;
      if (pace && pace.ratio !== null) {
        const pct = Math.round((pace.ratio - 1) * 100);
        const b = document.createElement("b");
        b.textContent = Math.abs(pct) < 5 ? t("e_pace_same") : t(pct > 0 ? "e_pace_more" : "e_pace_less", { pct: this._fmt(Math.abs(pct)) });
        el.insight.append(pct >= 5 ? "▲ " : pct <= -5 ? "▼ " : "● ", b, ` ${t("e_pace_ref", { kwh: this._kwh(pace.usual), days: pace.days })}`);
      }
    }

    async _load() {
      const hass = this._hass;
      const cfg = this._cfg;
      if (!hass || !cfg || this._loading || !this.isConnected) return;
      if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
      if (Date.now() - this._loadedAt < 60e3) return;
      this._loading = true;
      try {
        const ids = this._keys.map((k) => cfg.indexes[k]);
        const from = new Date(energyDayStart(Date.now() - (ENERGY_DAYS + 6) * 24 * 3600e3, this._tz));
        const stats = await hass.callWS({
          type: "recorder/statistics_during_period",
          start_time: from.toISOString(),
          statistic_ids: ids,
          period: "day",
          types: ["change", "state"],
          units: { energy: "kWh" },
        });
        this._days = energyDays(stats, Object.fromEntries(this._keys.map((k) => [k, cfg.indexes[k]])), cfg.prices);
        const last = this._days[this._days.length - 1];
        const cur = energyYmd(Date.now(), this._tz);
        const lastYmd = last ? energyYmd(last.start + 12 * 3600e3, this._tz) : null;
        // start of the running day, on Home Assistant's own day boundary
        this._dayStart = last ? (lastYmd.ym === cur.ym && lastYmd.day === cur.day ? last.start : energyDayStart(Date.now(), this._tz)) : undefined;
        const paceId = cfg.total_index || (ids.length === 1 ? ids[0] : null);
        if (paceId && Number.isFinite(this._dayStart)) {
          const hours = await hass.callWS({
            type: "recorder/statistics_during_period",
            start_time: new Date(this._dayStart - 7 * 24 * 3600e3).toISOString(),
            statistic_ids: [paceId],
            period: "hour",
            types: ["change"],
            units: { energy: "kWh" },
          });
          this._hours = (hours && hours[paceId]) || [];
        }
        this._loadedAt = Date.now();
      } catch (err) {
        if (typeof console !== "undefined") console.warn("zlinky-energy-card: statistics unavailable", err);
      } finally {
        this._loading = false;
      }
      this._sig = "";
      this._render();
      this._draw();
    }

    /** Days on screen, with the running day read from the live indexes. */
    _shown(count) {
      const days = (this._days || []).map((d) => ({ ...d }));
      const live = this._live();
      if (live && days.length) {
        const last = days[days.length - 1];
        const cur = energyYmd(Date.now(), this._tz);
        const ymd = energyYmd(last.start + 12 * 3600e3, this._tz);
        if (ymd.ym === cur.ym && ymd.day === cur.day) Object.assign(last, live, { running: true });
        else days.push({ start: energyDayStart(Date.now(), this._tz), end: {}, gap: false, catchup: false, running: true, ...live });
      } else if (days.length) days[days.length - 1].running = true;
      return days.slice(-count);
    }

    _draw() {
      const el = this._el;
      if (!el) return;
      const W = Math.floor(el.chart.clientWidth);
      if (!W) return;
      const narrow = W < 480;
      const H = narrow ? 170 : 220;
      const t = this._t;
      const cfg = this._cfg;
      const svg = el.svg;
      const eur = this._unit === "eur" && !!cfg.prices;
      const days = this._shown(narrow ? 14 : ENERGY_DAYS);
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      svg.setAttribute("height", String(H));
      el.cTitle.textContent = t(eur ? "e_chart_eur" : "e_chart_kwh", { days: days.length || (narrow ? 14 : ENERGY_DAYS) });
      el.cSub.textContent = t("e_chart_sub");
      const value = (d, key) => (eur ? (d.kwh[key] || 0) * (heroNum(cfg.prices[key]) || 0) : d.kwh[key] || 0);
      const total = (d) => this._keys.reduce((a, k) => a + value(d, k), 0);
      const plotted = days.filter((d) => !d.gap && !d.catchup);
      const dataMax = plotted.reduce((m, d) => Math.max(m, total(d)), 0);
      if (!days.length || dataMax <= 0) {
        svg.innerHTML = `<text class="empty" x="${W / 2}" y="${H / 2}" text-anchor="middle">${t("chart_empty")}</text>`;
        el.legend.innerHTML = "";
        el.note.hidden = true;
        this._geom = null;
        return;
      }
      const scale = heroScale(dataMax);
      const top = 14;
      const bottom = H - 24;
      const left = 34;
      const n = days.length;
      const band = (W - left) / n;
      const bw = Math.max(3, Math.min(24, Math.floor(band - (band > 9 ? 4 : 1))));
      const cx = (i) => left + (i + 0.5) * band;
      const y = (v) => bottom - (v / scale.top) * (bottom - top);
      const f = (v) => v.toFixed(1);
      let out = "";
      const tick = scale.ticks.length ? scale.ticks[0] : scale.top;
      const digits = Number.isInteger(tick) ? 0 : Number.isInteger(Math.round(tick * 1e6) / 1e5) ? 1 : 2;
      for (const v of scale.ticks) {
        out += `<line class="grid" x1="${left}" x2="${W}" y1="${f(y(v))}" y2="${f(y(v))}"/>`;
        out += `<text class="tick" x="${left - 6}" y="${f(y(v) + 4)}" text-anchor="end">${this._fmt(v, digits)}</text>`;
      }
      out += `<rect class="hl" id="hl" x="0" y="${top}" width="${f(band)}" height="${bottom - top}" rx="4" visibility="hidden"/>`;
      // outage: a quiet band instead of bars that would lie
      let gapFrom = -1;
      const gaps = [];
      days.forEach((d, i) => {
        if (d.gap || d.catchup) {
          if (gapFrom < 0) gapFrom = i;
          if (d.catchup) (gaps.push([gapFrom, i]), (gapFrom = -1));
        } else gapFrom = -1;
      });
      for (const [a, b] of gaps) {
        const x0 = left + a * band + 1;
        const w = (b - a + 1) * band - 2;
        out += `<rect class="gapBand" x="${f(x0)}" y="${top}" width="${f(w)}" height="${bottom - top}" rx="4"/>`;
        if (w > 96) out += `<text class="gapText" x="${f(x0 + w / 2)}" y="${f((top + bottom) / 2)}" text-anchor="middle">${t("e_gap_short")}</text>`;
      }
      const used = new Set();
      days.forEach((d, i) => {
        if (d.gap || d.catchup) return;
        const segs = this._keys.map((k) => [k, value(d, k)]).filter(([, v]) => v > 0);
        let base = bottom;
        segs.forEach(([k, v], j) => {
          used.add(k);
          const h = (v / scale.top) * (bottom - top);
          const isTop = j === segs.length - 1;
          const y1 = base - h;
          const gap = isTop || h < 4 ? 0 : 2; // 2 px of surface between stacked segments
          const x0 = cx(i) - bw / 2;
          const r = isTop ? Math.min(4, bw / 2, h) : 0;
          const yTop = y1 + gap;
          out += `<path class="bar" style="fill:var(--zl-k-${k})${d.running ? ";opacity:.55" : ""}" d="M${f(x0)},${f(base)} V${f(yTop + r)} Q${f(x0)},${f(yTop)} ${f(x0 + r)},${f(yTop)} H${f(x0 + bw - r)} Q${f(x0 + bw)},${f(yTop)} ${f(x0 + bw)},${f(yTop + r)} V${f(base)} Z"/>`;
          base = y1;
        });
      });
      out += `<line class="base" x1="${left}" x2="${W}" y1="${bottom}" y2="${bottom}"/>`;
      // x labels: the first of a month by name, otherwise Mondays by number
      let lastLabel = -1e9;
      days.forEach((d, i) => {
        const noon = d.start + 12 * 3600e3;
        const ymd = energyYmd(noon, this._tz);
        const monday = new Date(noon).toLocaleDateString("en-US", { timeZone: this._tz, weekday: "short" }) === "Mon";
        if (ymd.day !== 1 && !monday) return;
        if (cx(i) - lastLabel < 34) return;
        lastLabel = cx(i);
        const text = ymd.day === 1 ? this._date(noon, { month: "short" }) : String(ymd.day);
        out += `<text class="tick" x="${f(cx(i))}" y="${H - 6}" text-anchor="middle">${text}</text>`;
      });
      svg.innerHTML = out;
      // legend: only what is on screen, in stack order
      el.legend.innerHTML = "";
      const keys = this._keys.filter((k) => used.has(k));
      if (keys.length > 1) {
        for (const k of keys) {
          const item = document.createElement("span");
          const sw = document.createElement("i");
          sw.className = "sw";
          sw.style.background = `var(--zl-k-${k})`;
          item.append(sw, t(`k_${k}`));
          el.legend.append(item);
        }
      }
      // the outage, said in words
      const all = this._days || [];
      const g = gaps.length ? gaps[gaps.length - 1] : null;
      const unpriced = eur ? this._keys.filter((k) => heroNum(cfg.prices[k]) === null && days.some((d) => (d.kwh[k] || 0) > 0)) : [];
      el.note.hidden = !g && !unpriced.length;
      if (unpriced.length) {
        el.note.textContent = t("e_unpriced", { list: unpriced.map((k) => t(`k_${k}`)).join(", ") });
      } else if (g) {
        const block = days[g[1]];
        el.note.textContent = t("e_gap_note", {
          from: this._date(days[g[0]].start + 12 * 3600e3, { day: "numeric", month: "short" }),
          to: this._date(block.start + 12 * 3600e3, { day: "numeric", month: "short" }),
          kwh: this._kwh(block.total),
        });
      }
      this._geom = { W, n, left, band, days, value, total, eur, all };
      this._setHover(this._hoverIndex);
    }

    _hover(e) {
      const g = this._geom;
      if (!g) return;
      const rect = this._el.chart.getBoundingClientRect();
      const i = Math.floor((e.clientX - rect.left - g.left) / g.band);
      this._setHover(i < 0 || i >= g.n ? null : i);
    }

    _key(e) {
      const g = this._geom;
      if (!g) return;
      if (e.key === "Escape") return this._setHover(null);
      const step = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0;
      if (!step) return;
      e.preventDefault();
      const i = this._hoverIndex === null ? g.n - 1 : this._hoverIndex + step;
      if (i >= 0 && i < g.n) this._setHover(i);
    }

    _setHover(i) {
      const el = this._el;
      const g = this._geom;
      this._hoverIndex = i;
      const hl = el && el.svg.querySelector("#hl");
      if (!hl) return;
      if (i === null || !g || !g.days[i]) {
        hl.setAttribute("visibility", "hidden");
        el.tip.hidden = true;
        return;
      }
      const t = this._t;
      const d = g.days[i];
      hl.setAttribute("x", (g.left + i * g.band).toFixed(1));
      hl.setAttribute("visibility", "visible");
      el.tip.innerHTML = "";
      const head = document.createElement("b");
      head.textContent = this._date(d.start + 12 * 3600e3, { weekday: "short", day: "numeric", month: "short" }) + (d.running ? ` · ${t("e_running")}` : "");
      el.tip.append(head);
      const line = (label, text, key) => {
        const row = document.createElement("div");
        row.className = "row";
        if (key) {
          const sw = document.createElement("i");
          sw.className = "sw";
          sw.style.background = `var(--zl-k-${key})`;
          row.append(sw);
        }
        row.append(Object.assign(document.createElement("span"), { textContent: label }), Object.assign(document.createElement("span"), { textContent: text }));
        el.tip.append(row);
      };
      const both = (kwh, cost) => `${this._kwh(kwh)} kWh${cost === null || cost === undefined ? "" : ` · ${this._eur(cost)} €`}`;
      if (d.gap) line(t("e_gap_short"), "");
      else {
        line(t(d.catchup ? "e_catchup" : "e_total"), both(d.total, d.cost));
        if (!d.catchup && this._keys.length > 1) {
          for (const k of [...this._keys].reverse()) {
            const v = d.kwh[k] || 0;
            if (v > 0) line(t(`k_${k}`), both(v, energyCost({ [k]: v }, this._cfg.prices)), k);
          }
        }
      }
      el.tip.hidden = false;
      const tw = el.tip.offsetWidth;
      const px = g.left + (i + 0.5) * g.band;
      const leftPos = px + g.band / 2 + 8 + tw > g.W ? px - g.band / 2 - 8 - tw : px + g.band / 2 + 8;
      el.tip.style.left = `${Math.max(0, leftPos)}px`;
    }
  }

  if (!customElements.get(ENERGY_CARD_TAG)) customElements.define(ENERGY_CARD_TAG, ZlinkyEnergyCard);

  const METER_CSS = `
ha-card { background-image: none; }
.head { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 16px; }
.head h3 { margin: 0; font-size: 16px; font-weight: 500; flex: 1 1 auto; }
.state { display: inline-flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 500; }
.ico { width: 18px; height: 18px; border-radius: 50%; display: inline-grid; place-items: center; font-size: 12px; font-weight: 700; color: #fff; flex: none; background: var(--zl-good); }
.ico[data-l="warn"] { background: var(--zl-warn); color: #191919; }
.ico[data-l="serious"] { background: #f18a59; color: #191919; }
.ico[data-l="crit"] { background: var(--zl-crit); }
.ico[data-l="none"] { background: color-mix(in srgb, var(--zl-ink) 30%, transparent); }
.alerts { display: grid; gap: 6px; margin-top: 12px; }
.alerts:empty { display: none; }
.alert { display: flex; align-items: flex-start; gap: 10px; padding: 10px 12px; border-radius: 12px; font-size: 14px; background: color-mix(in srgb, var(--zl-ink) 5%, transparent); }
.facts { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px 20px; margin-top: 16px; }
.fact { min-width: 0; }
.fact[hidden] { display: none; }
.fact .val { display: flex; align-items: center; gap: 8px; font-size: 15px; font-weight: 500; margin-top: 2px; overflow-wrap: anywhere; }
@container (min-width: 620px) { .facts { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
@container (min-width: 940px) { .facts { grid-template-columns: repeat(4, minmax(0, 1fr)); } }
.sub { margin-top: 20px; }
.sub h4 { margin: 0; font-size: 14px; font-weight: 500; }
.sub p { margin: 4px 0 0; font-size: 13px; color: var(--zl-ink2); max-width: 78ch; }
.relays { display: grid; grid-template-columns: minmax(0, 1fr); gap: 8px; margin-top: 12px; }
@container (min-width: 620px) { .relays { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
.relay { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; column-gap: 12px; align-items: start; text-align: left; padding: 10px 12px; border-radius: 12px; min-width: 0; border: 1px solid color-mix(in srgb, var(--zl-ink) 16%, transparent); }
.relay[data-on="1"] { border-color: transparent; background: color-mix(in srgb, var(--zl-series) 22%, transparent); }
.relay .num { display: flex; align-items: center; gap: 6px; font-size: 15px; font-weight: 600; line-height: 20px; }
.relay .num i { width: 8px; height: 8px; border-radius: 50%; border: 1.5px solid var(--zl-ink2); flex: none; }
.relay[data-on="1"] .num i { background: var(--zl-series); border-color: var(--zl-series); }
.relay .body { min-width: 0; }
.relay .name { font-size: 14px; font-weight: 500; line-height: 20px; }
.relay .kind { font-size: 12px; color: var(--zl-ink2); }
.relay .habit { font-size: 13px; margin-top: 4px; }
.relay .st { font-size: 13px; font-weight: 500; line-height: 20px; white-space: nowrap; }
.relay .day { max-width: 520px; margin-top: 8px; }
.relay .day .track { position: relative; height: 10px; border-radius: 3px; overflow: hidden; background: color-mix(in srgb, var(--zl-ink) 12%, transparent); }
.relay .day .on { position: absolute; top: 0; bottom: 0; background: var(--zl-series); }
.relay .day .hours { display: flex; justify-content: space-between; margin-top: 3px; font-size: 11px; color: var(--zl-ink2); }
.sub .src { font-size: 12px; margin-top: 10px; }
.raw { margin-top: 14px; font-size: 12px; color: var(--zl-ink2); font-variant-numeric: tabular-nums; }
`;

  class ZlinkyMeterCard extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: "open" });
      this._cfg = null;
      this._hass = null;
      this._sig = "";
      this._habits = undefined; // undefined: not read yet · null: not enough history
      this._loadedAt = 0;
      this._loading = false;
      this._timer = null;
    }

    static getStubConfig() {
      return { stge: "sensor.linky_status_register", relais: "sensor.linky_relais" };
    }

    connectedCallback() {
      this._timer = setInterval(() => this._load(), 30 * 60e3);
      // a page opened in a background tab reads its history once it is shown
      this._onShow = () => { if (this._habits === undefined) this._load(); };
      document.addEventListener("visibilitychange", this._onShow);
      this._load();
    }

    disconnectedCallback() {
      clearInterval(this._timer);
      this._timer = null;
      document.removeEventListener("visibilitychange", this._onShow);
    }

    /** What the relays did over the last 10 days (history of RELAIS, and of
     *  the tariff period to recognise the off-peak hours). */
    async _load() {
      const { _hass: hass, _cfg: cfg } = this;
      if (!hass || !cfg || !cfg.relais || this._loading || !this.isConnected) return;
      if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
      if (Date.now() - this._loadedAt < 60e3) return;
      this._loading = true;
      const now = Date.now();
      let habits = null;
      try {
        const ids = [cfg.relais, cfg.period].filter(Boolean);
        const res = (await hass.callWS({
          type: "history/history_during_period",
          start_time: new Date(now - 10 * 864e5).toISOString(),
          end_time: new Date(now).toISOString(),
          entity_ids: ids,
          minimal_response: true,
          no_attributes: true,
          significant_changes_only: false,
        })) || {};
        const rows = (id) => (Array.isArray(res[id]) ? res[id] : []).map((r) => ({ t: Number(r.lu ?? r.lc) * 1000, v: r.s }));
        habits = relayHabits(rows(cfg.relais), now, hass.config && hass.config.time_zone, cfg.period ? rows(cfg.period) : []);
      } catch (err) {
        habits = null;
      }
      this._habits = habits;
      this._loadedAt = Date.now();
      this._loading = false;
      this._sig = "";
      this._render();
    }

    setConfig(config) {
      if (!config || (typeof config.stge !== "string" && typeof config.relais !== "string")) {
        throw new Error("zlinky-meter-card: `stge` and/or `relais` must be entity ids");
      }
      this._cfg = { ...config };
      this._t = heroT(config.lang === "en" ? "en" : "fr");
      this._sig = "";
      if (this._hass) this._render();
    }

    set hass(hass) {
      this._hass = hass;
      if (!this._cfg) return;
      this._render();
      if (Date.now() - this._loadedAt > 30 * 60e3) this._load();
    }

    getCardSize() {
      return 8;
    }

    getGridOptions() {
      return { columns: "full", min_columns: 6 };
    }

    _state(eid) {
      const s = eid && this._hass ? this._hass.states[eid] : null;
      return s ? s.state : null;
    }

    _moreInfo(entityId) {
      if (!entityId) return;
      this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId }, bubbles: true, composed: true }));
    }

    _render() {
      const { _cfg: cfg, _t: t, _hass: hass } = this;
      const rawStge = this._state(cfg.stge);
      const rawRelais = this._state(cfg.relais);
      const period = this._state(cfg.period);
      const dark = !!(hass.themes && hass.themes.darkMode);
      const rteTomorrow = this._state(cfg.tempo_tomorrow);
      const sig = JSON.stringify([rawStge, rawRelais, period, dark, new Date().getHours() < 6, rteTomorrow, this._loadedAt]);
      if (sig === this._sig) return;
      this._sig = sig;
      this.toggleAttribute("dark", dark);
      const d = decodeStge(rawStge);
      const relays = decodeRelais(rawRelais);
      const alerts = stgeAlerts(d);
      const root = this.shadowRoot;
      root.innerHTML = `<style>${HERO_CSS}${METER_CSS}</style><ha-card><div class="wrap">
        <div class="head"><h3></h3><span class="state"><span class="ico"></span><span id="stateText"></span></span></div>
        <div class="alerts" id="alerts"></div>
        <div class="facts" id="facts"></div>
        <div class="sub" id="relaySub"><h4></h4><p></p><div class="relays" id="relays"></div><p class="src"></p></div>
        <div class="raw" id="raw"></div>
      </div></ha-card>`;
      const $ = (sel) => root.querySelector(sel);
      $("h3").textContent = t("m_title");
      // overall state: a status colour never comes without its icon and words
      const worst = !d ? "none" : alerts.length ? alerts[0].level : "good";
      const ico = $(".state .ico");
      ico.dataset.l = worst;
      ico.textContent = worst === "good" ? "✓" : worst === "none" ? "?" : "!";
      $("#stateText").textContent = !d ? t("m_unknown") : alerts.length ? t(alerts.length > 1 ? "m_alerts" : "m_alert", { n: alerts.length }) : t("m_ok");
      for (const a of alerts) {
        const row = document.createElement("div");
        row.className = "alert";
        const i = document.createElement("span");
        i.className = "ico";
        i.dataset.l = a.level;
        i.textContent = "!";
        row.append(i, Object.assign(document.createElement("span"), { textContent: t(`m_a_${a.key}`, { n: a.n ?? "" }) }));
        $("#alerts").append(row);
      }
      const fact = (label, value, color) => {
        const el = document.createElement("div");
        el.className = "fact";
        const val = document.createElement("div");
        val.className = "val";
        if (color !== undefined) {
          const dot = document.createElement("span");
          dot.className = "dot";
          dot.dataset.c = color || "";
          if (color) val.append(dot);
        }
        val.append(value);
        el.append(Object.assign(document.createElement("div"), { className: "label", textContent: label }), val);
        $("#facts").append(el);
      };
      if (d) {
        fact(t("m_contact"), t(d.contact_open ? "m_open" : "m_closed"));
        fact(t("m_breaker"), t(d.breaker === 0 ? "m_closed" : "m_open"));
        const label = typeof period === "string" && period && period !== "unknown" && period !== "unavailable" ? ` · ${period.replace(/\s+/g, " ").trim()}` : "";
        fact(t("m_supplier"), `${t("m_index", { n: d.supplier_index })}${label}`);
        fact(t("m_distributor"), t("m_index", { n: d.distributor_index }));
        if (cfg.tariff === "tempo" || d.tempo_today || d.tempo_tomorrow) {
          fact(t("m_tempo_today"), d.tempo_today ? t(d.tempo_today) : t("m_not_announced"), d.tempo_today);
          // the meter learns tomorrow's colour later than RTE publishes it:
          // meanwhile the card shows RTE's announcement, and says so
          const tom = meterTomorrow(d.tempo_tomorrow, rteTomorrow);
          fact(t(new Date().getHours() < 6 ? "m_tempo_from_6h" : "m_tempo_tomorrow"),
            tom.color ? `${t(tom.color)}${tom.source === "rte" ? ` · ${t("m_from_rte")}` : ""}` : t("m_not_announced"), tom.color);
        }
        fact(t("m_tic"), t(d.tic_standard ? "m_tic_standard" : "m_tic_historic"));
        fact(t("m_clock"), t(d.clock_degraded ? "m_clock_bad" : "m_clock_ok"));
        fact(t("m_plc"), `${t(`m_plc_${d.plc_status}`)} · ${t(d.plc_sync ? "m_sync" : "m_nosync")}`);
        fact(t("m_mode"), t(d.producer ? "m_producer" : "m_consumer"));
      }
      const sub = $("#relaySub");
      sub.hidden = !relays;
      if (relays) {
        sub.querySelector("h4").textContent = t("m_relays");
        sub.querySelector("p").textContent = t("m_relays_how");
        sub.querySelector(".src").textContent = t("m_relays_src");
        const habits = this._habits;
        const names = relayNames(cfg.relay_names);
        const el = (tag, className, text) => Object.assign(document.createElement(tag), { className, textContent: text ?? "" });
        const clock = (u) => {
          const hhmm = `${String(Math.floor(u.minute / 60)).padStart(2, "0")}:${String(u.minute % 60).padStart(2, "0")}`;
          return u.approx ? t("m_h_about", { time: hhmm }) : hhmm;
        };
        const days = habits ? (Math.round(habits.days) <= 1 ? t("m_day_1") : t("m_days", { n: Math.round(habits.days) })) : "";
        relays.forEach((closed, i) => {
          const h = habits ? habits.relays[i] : null;
          const used = !!h && h.share > 0;
          const use = RELAY_USES[i] ? t(`m_use_${RELAY_USES[i]}`) : null;
          const b = document.createElement("button");
          b.type = "button";
          b.className = "relay";
          b.dataset.on = closed ? "1" : "0";
          b.dataset.seen = used ? "1" : "0";
          const num = el("span", "num");
          num.append(document.createElement("i"), String(i + 1));
          const body = el("span", "body");
          const title = names[i] || use || t("m_use_none");
          const kind = [t(i === 0 ? "m_physical" : "m_virtual"), names[i] && use ? t("m_use_meant", { use: use.toLowerCase() }) : null].filter(Boolean).join(" · ");
          let habit;
          if (habits === undefined) habit = t("m_h_loading");
          else if (!h) habit = t("m_h_none");
          else if (!used) habit = t("m_h_never", { days });
          else if (h.share > 0.999) habit = t("m_h_always", { days });
          else {
            const hc = h.off_peak ? t("m_h_hc") : "";
            if (h.from && h.to) habit = t("m_h_daily", { from: clock(h.from), to: clock(h.to), hc });
            else if (h.closings >= 3) habit = t("m_h_vary", { hours: t("m_hours", { n: Math.max(1, Math.round(h.share * 24)) }), hc });
            else habit = t("m_h_rare", { n: h.closings, days, hc });
            if (h.from && h.to) habit += ` ${t("m_h_seen", { days })}`;
          }
          const idle = !!h && !used;
          body.append(el("span", "name", title), document.createElement("br"), el("span", "kind", idle ? `${kind} · ${t("m_h_never_short", { days })}` : kind));
          if (!idle) body.append(el("div", "habit", habit));
          if (used && h.from && h.to && h.share <= 0.999) {
            // the typical day, midnight to midnight: one filled stretch, split in two when it runs past midnight
            const pct = (m) => `${((m / 1440) * 100).toFixed(2)}%`;
            const a = h.from.minute;
            const z = h.to.minute;
            const spans = a < z ? [[a, z]] : [[0, z], [a, 1440]];
            const strip = el("div", "day");
            strip.setAttribute("role", "img");
            strip.setAttribute("aria-label", `${t("m_strip")} : ${clock(h.from)} – ${clock(h.to)}`);
            const track = el("div", "track");
            for (const [m0, m1] of spans) {
              if (m1 <= m0) continue;
              const on = el("span", "on");
              on.style.left = pct(m0);
              on.style.width = pct(m1 - m0);
              track.append(on);
            }
            const hours = el("div", "hours");
            for (const hour of [0, 6, 12, 18, 24]) hours.append(el("span", "", `${hour} h`));
            strip.append(track, hours);
            body.append(strip);
          }
          const state = t(closed ? "m_closed_now" : "m_open_now");
          b.setAttribute("aria-label", `${t("m_relay", { n: i + 1 })}, ${title} : ${state}. ${habit}`);
          b.append(num, body, el("span", "st", state));
          b.addEventListener("click", () => this._moreInfo(cfg.relais));
          $("#relays").append(b);
        });
      }
      const raw = $("#raw");
      raw.textContent = [d ? `STGE ${d.raw}` : null, relays ? `RELAIS ${rawRelais}` : null].filter(Boolean).join(" · ");
      for (const el of root.querySelectorAll(".fact")) el.addEventListener("click", () => this._moreInfo(cfg.stge));
    }
  }

  if (!customElements.get(METER_CARD_TAG)) customElements.define(METER_CARD_TAG, ZlinkyMeterCard);

  const COMPARE_CSS = `
ha-card { background-image: none; }
.head h3 { margin: 0; font-size: 16px; font-weight: 500; }
.c-period { font-size: 13px; color: var(--zl-ink2); margin: 2px 0 0; }
.c-lead { font-size: 15px; margin: 12px 0 0; max-width: 78ch; }
.c-warn { display: flex; align-items: flex-start; gap: 8px; font-size: 13px; margin: 8px 0 0; max-width: 78ch; }
.c-warn[hidden] { display: none; }
.c-warn .ico { flex: none; width: 18px; height: 18px; border-radius: 50%; display: grid; place-items: center; font-size: 12px; font-weight: 700; color: #1c1c1c; background: var(--zl-warn); }
.c-opts { display: grid; gap: 16px; margin-top: 16px; }
.c-opt { display: grid; grid-template-columns: minmax(0, 1fr) auto; column-gap: 12px; row-gap: 5px; align-items: center; }
.c-name { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 8px; font-size: 14px; font-weight: 500; }
.c-tag { font-size: 11px; font-weight: 500; padding: 1px 8px; border-radius: 999px; white-space: nowrap; color: var(--zl-ink2); border: 1px solid color-mix(in srgb, var(--zl-ink) 24%, transparent); }
.c-tag.best { color: var(--zl-ink); border-color: transparent; background: color-mix(in srgb, var(--zl-good) 22%, transparent); }
.c-total { font-size: 16px; font-weight: 600; text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }
.c-bar { grid-column: 1 / -1; height: 12px; }
.c-bar span { display: block; height: 100%; min-width: 2px; border-radius: 0 4px 4px 0; background: var(--zl-series); }
.c-det { font-size: 12px; color: var(--zl-ink2); }
.c-diff { font-size: 12px; color: var(--zl-ink2); text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }
.c-notes { margin: 16px 0 0; padding: 0; list-style: none; font-size: 12px; color: var(--zl-ink2); max-width: 92ch; }
.c-notes li + li { margin-top: 4px; }
.c-empty { font-size: 14px; color: var(--zl-ink2); margin: 12px 0 0; }
`;

  class ZlinkyCompareCard extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: "open" });
      this._cfg = null;
      this._hass = null;
      this._sig = "";
      this._data = undefined; // undefined: not read yet · null: nothing usable
      this._loadedAt = 0;
      this._loading = false;
      this._timer = null;
    }

    static getStubConfig() {
      return { tariff: "base", indexes: { base: "sensor.linky_east" }, rates: { options: {} } };
    }

    setConfig(config) {
      if (!config || !config.indexes || typeof config.indexes !== "object" || !config.rates || typeof config.rates.options !== "object") {
        throw new Error("zlinky-compare-card: `indexes` and `rates` are required");
      }
      this._cfg = { ...config };
      this._lang = config.lang === "en" ? "en" : "fr";
      this._t = heroT(this._lang);
      this._sig = "";
      this._loadedAt = 0;
      if (this._hass) this._render();
    }

    set hass(hass) {
      this._hass = hass;
      if (!this._cfg) return;
      this._render();
      if (Date.now() - this._loadedAt > 6 * 3600e3) this._load();
    }

    connectedCallback() {
      this._timer = setInterval(() => this._load(), 6 * 3600e3);
      this._onShow = () => { if (this._data === undefined) this._load(); };
      document.addEventListener("visibilitychange", this._onShow);
      this._load();
    }

    disconnectedCallback() {
      clearInterval(this._timer);
      this._timer = null;
      document.removeEventListener("visibilitychange", this._onShow);
    }

    getCardSize() {
      return 5;
    }

    getGridOptions() {
      return { columns: "full", min_columns: 6 };
    }

    /** Up to a year of daily index statistics (full days only), and for a
     *  Base meter the hourly ones to estimate the off-peak share. */
    async _load() {
      const { _hass: hass, _cfg: cfg } = this;
      if (!hass || !cfg || this._loading || !this.isConnected) return;
      if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
      if (Date.now() - this._loadedAt < 60e3) return;
      this._loading = true;
      let data = null;
      try {
        const keys = Object.keys(cfg.indexes).filter((k) => typeof cfg.indexes[k] === "string");
        const ids = keys.map((k) => cfg.indexes[k]);
        const now = Date.now();
        const from = new Date(energyDayStart(now - 366 * 864e5, hass.config && hass.config.time_zone));
        const stats = await hass.callWS({
          type: "recorder/statistics_during_period",
          start_time: from.toISOString(),
          statistic_ids: ids,
          period: "day",
          types: ["change", "state"],
          units: { energy: "kWh" },
        });
        // the running day is not a full day: it is left out
        const days = energyDays(stats, Object.fromEntries(keys.map((k) => [k, cfg.indexes[k]])), null).filter((d) => d.start + 864e5 <= now);
        if (days.length) {
          const first = days[0].start;
          const last = days[days.length - 1].start;
          const kwh = {};
          for (const d of days) for (const [k, v] of Object.entries(d.kwh)) kwh[k] = (kwh[k] || 0) + v;
          let share = null;
          if (cfg.tariff === "base" && cfg.indexes.base && cfg.rates.options.hchp) {
            const hours = await hass.callWS({
              type: "recorder/statistics_during_period",
              start_time: new Date(first).toISOString(),
              end_time: new Date(last + 864e5).toISOString(),
              statistic_ids: [cfg.indexes.base],
              period: "hour",
              types: ["change"],
              units: { energy: "kWh" },
            });
            const cap = (Number(cfg.pref_va) > 0 ? Number(cfg.pref_va) / 1000 : 36) * 1.15;
            share = compareOffPeakShare((hours && hours[cfg.indexes.base]) || [], hass.config && hass.config.time_zone, cap);
          }
          const span = Math.round((last + 864e5 - first) / 864e5);
          data = { first, last, days: span, result: compareOptions({ tariff: cfg.tariff, kwh, days: span, rates: cfg.rates, offPeakShare: share }) };
        }
      } catch (err) {
        if (typeof console !== "undefined") console.warn("zlinky-compare-card: statistics unavailable", err);
        data = null;
      }
      this._data = data;
      this._loadedAt = Date.now();
      this._loading = false;
      this._sig = "";
      this._render();
    }

    _render() {
      const { _cfg: cfg, _t: t, _hass: hass, _data: data } = this;
      const dark = !!(hass.themes && hass.themes.darkMode);
      const sig = JSON.stringify([dark, this._loadedAt, data === undefined]);
      if (sig === this._sig) return;
      this._sig = sig;
      this.toggleAttribute("dark", dark);
      const root = this.shadowRoot;
      root.innerHTML = `<style>${HERO_CSS}${COMPARE_CSS}</style><ha-card><div class="wrap">
        <div class="head"><h3></h3></div>
        <p class="c-period" id="period"></p>
        <p class="c-lead" id="lead"></p>
        <p class="c-warn" id="warn" hidden><span class="ico" data-l="warn">!</span><span id="warnText"></span></p>
        <div class="c-opts" id="opts"></div>
        <p class="c-empty" id="empty"></p>
        <ul class="c-notes" id="notes"></ul>
      </div></ha-card>`;
      const $ = (sel) => root.querySelector(sel);
      const el = (tag, className, text) => Object.assign(document.createElement(tag), { className, textContent: text ?? "" });
      $("h3").textContent = t("c_title");
      const res = data ? data.result : null;
      for (const id of ["period", "lead", "opts", "notes"]) $(`#${id}`).hidden = !res;
      $("#warn").hidden = true;
      $("#empty").hidden = !!res;
      if (!res) {
        $("#empty").textContent = data === undefined ? t("c_loading") : t("c_none", { n: COMPARE_MIN_DAYS });
        return;
      }
      const locale = this._lang === "en" ? "en-GB" : "fr-FR";
      const eur = (v) => new Intl.NumberFormat(locale, { style: "currency", currency: "EUR" }).format(v);
      const num = (v, digits = 0) => new Intl.NumberFormat(locale, { maximumFractionDigits: digits }).format(v);
      const tz = hass.config && hass.config.time_zone;
      const day = (ts) => {
        try {
          return new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric", timeZone: tz || undefined }).format(new Date(ts + 12 * 3600e3));
        } catch (err) {
          return new Date(ts).toISOString().slice(0, 10);
        }
      };
      const name = (key) => t(`c_${key}`);
      const approx = (o) => (o.basis === "estimate" ? "≈ " : "");
      $("#period").textContent = t("c_period", { from: day(data.first), to: day(data.last), days: num(res.days), kwh: num(res.kwh) });
      const best = res.options[0];
      const cur = res.options.find((o) => o.key === res.current);
      if (best.key === res.current) {
        const second = res.options[1];
        $("#lead").textContent = t("c_best_cur", { name: name(best.key), diff: `${approx(second)}${eur(second.total - best.total)}`, other: name(second.key) });
      } else {
        $("#lead").textContent = t("c_best_other", { name: name(best.key), diff: `${approx(best)}${eur(res.saving)}`, pct: num((res.saving / cur.total) * 100) });
      }
      const max = Math.max(...res.options.map((o) => o.total));
      for (const o of res.options) {
        const row = el("div", "c-opt");
        const title = el("div", "c-name", name(o.key));
        if (o.key === res.current) title.append(el("span", "c-tag", t("c_yours")));
        if (o.key === res.best) title.append(el("span", "c-tag best", `✓ ${t("c_cheapest")}`));
        const bar = el("div", "c-bar");
        const fill = document.createElement("span");
        fill.style.width = `${((o.total / max) * 100).toFixed(2)}%`;
        bar.append(fill);
        const diff = o.key === res.current ? t("c_ref") : t(o.diff > 0 ? "c_more" : "c_less", { diff: eur(Math.abs(o.diff)) });
        row.append(title, el("div", "c-total", `${approx(o)}${eur(o.total)}`), bar,
          el("div", "c-det", t("c_detail", { energy: eur(o.energy), sub: eur(o.subscription) })), el("div", "c-diff", diff));
        row.setAttribute("role", "group");
        row.setAttribute("aria-label", `${name(o.key)} : ${eur(o.total)}, ${diff}`);
        $("#opts").append(row);
      }
      const notes = [];
      for (const s of res.skipped) notes.push(t(`c_skip_${s.reason}`));
      const hchp = res.options.find((o) => o.key === "hchp");
      if (hchp && hchp.basis === "tempo_hours") notes.push(t("c_note_tempo_hours"));
      if (hchp && hchp.basis === "estimate") notes.push(t("c_note_estimate"));
      if (cfg.producer) notes.push(t("c_note_producer"));
      notes.push(t("c_note_prices", { date: fmtDate(cfg.rates.applicable_from, this._lang), kva: num(cfg.rates.kva), src: cfg.rates.publisher || "EDF" }));
      // a few weeks say little about a year: said next to the verdict, not in the small print
      const short = res.days < 330;
      $("#warn").hidden = !short;
      if (short) $("#warnText").textContent = t("c_note_short", { days: num(res.days) });
      for (const text of notes) $("#notes").append(el("li", "", text));
    }
  }

  if (!customElements.get(COMPARE_CARD_TAG)) customElements.define(COMPARE_CARD_TAG, ZlinkyCompareCard);

  const INSIGHTS_CSS = `
ha-card { background-image: none; }
.head h3 { margin: 0; font-size: 16px; font-weight: 500; }
.rows { display: grid; gap: 8px; margin-top: 12px; }
@container (min-width: 760px) { .rows { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
.row { display: flex; align-items: flex-start; gap: 12px; padding: 12px 14px; border-radius: 12px; border: 0; margin: 0; width: 100%;
  text-align: left; font: inherit; color: inherit; cursor: pointer; background: color-mix(in srgb, var(--zl-ink) 5%, transparent); }
.row:focus-visible { outline: 2px solid var(--zl-series); outline-offset: 2px; }
.row .ico { margin-top: 2px; }
.row .t { font-size: 15px; font-weight: 500; }
.row .d { font-size: 13px; color: var(--zl-ink2); margin-top: 3px; }
.empty { margin-top: 12px; font-size: 13px; color: var(--zl-ink2); }
`;

  class ZlinkyInsightsCard extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: "open" });
      this._cfg = null;
      this._hass = null;
      this._sig = "";
      this._data = null;
      this._loadedAt = 0;
      this._loading = false;
      this._timer = null;
    }

    static getStubConfig() {
      return { load: "sensor.linky_active_power", peak_prev: "sensor.linky_drawn_v_a_max_n1", voltage: "sensor.linky_rms_voltage", pref_va: 6000, tariff: "base" };
    }

    setConfig(config) {
      if (!config || !["load", "peak_prev", "peak_today", "peak_stats", "voltage"].some((k) => typeof config[k] === "string")) {
        throw new Error("zlinky-insights-card: at least one of `load`, `peak_prev`, `peak_today`, `peak_stats`, `voltage` must be an entity id");
      }
      this._cfg = { ...config };
      this._lang = config.lang === "en" ? "en" : "fr";
      this._t = heroT(this._lang);
      this._sig = "";
      this._loadedAt = 0;
      if (this._hass) this._render();
    }

    set hass(hass) {
      this._hass = hass;
      if (!this._cfg) return;
      this._render();
      if (Date.now() - this._loadedAt > 30 * 60e3) this._load();
    }

    connectedCallback() {
      this._timer = setInterval(() => this._load(), 30 * 60e3);
      this._load();
    }

    disconnectedCallback() {
      clearInterval(this._timer);
      this._timer = null;
    }

    getCardSize() {
      return 4;
    }

    getGridOptions() {
      return { columns: "full", min_columns: 6 };
    }

    _state(eid) {
      const s = eid && this._hass ? this._hass.states[eid] : null;
      return s ? s.state : null;
    }

    _moreInfo(entityId) {
      if (!entityId) return;
      this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId }, bubbles: true, composed: true }));
    }

    _n(v, digits = 0) {
      return new Intl.NumberFormat(this._lang === "en" ? "en-GB" : "fr-FR", { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(v);
    }

    async _load() {
      const { _hass: hass, _cfg: cfg } = this;
      if (!hass || !cfg || this._loading || !this.isConnected) return;
      if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
      if (Date.now() - this._loadedAt < 60e3) return;
      this._loading = true;
      const now = Date.now();
      const data = { load: null, history: {}, peaks: null };
      try {
        if (cfg.load) {
          const stats = await hass.callWS({
            type: "recorder/statistics_during_period",
            start_time: new Date(now - 30 * 864e5).toISOString(),
            end_time: new Date(now).toISOString(),
            statistic_ids: [cfg.load],
            period: "hour",
            types: ["mean"],
          });
          data.load = (stats && stats[cfg.load]) || [];
        }
      } catch (err) {
        data.load = null;
      }
      try {
        const ids = [cfg.peak_prev, cfg.voltage, ...(Array.isArray(cfg.voltage_phases) ? cfg.voltage_phases : []), ...(Array.isArray(cfg.peak_phases_prev) ? cfg.peak_phases_prev : [])].filter((x) => typeof x === "string");
        if (ids.length) {
          data.history = (await hass.callWS({
            type: "history/history_during_period",
            start_time: new Date(now - 10 * 864e5).toISOString(),
            end_time: new Date(now).toISOString(),
            entity_ids: ids,
            minimal_response: true,
            no_attributes: true,
            significant_changes_only: false,
          })) || {};
        }
      } catch (err) {
        data.history = {};
      }
      try {
        if (cfg.peak_stats) {
          const stats = await hass.callWS({
            type: "recorder/statistics_during_period",
            start_time: new Date(now - 30 * 864e5).toISOString(),
            end_time: new Date(now).toISOString(),
            statistic_ids: [cfg.peak_stats],
            period: "hour",
            types: ["max"],
          });
          data.peaks = (stats && stats[cfg.peak_stats]) || [];
        }
      } catch (err) {
        data.peaks = null;
      }
      try {
        // no statistics for this entity (no state class): ten days of history
        if (cfg.peak_stats && !(data.peaks && data.peaks.length)) {
          const hist = await hass.callWS({
            type: "history/history_during_period",
            start_time: new Date(now - 10 * 864e5).toISOString(),
            end_time: new Date(now).toISOString(),
            entity_ids: [cfg.peak_stats],
            minimal_response: true,
            no_attributes: true,
            significant_changes_only: false,
          });
          data.peakRows = (hist && hist[cfg.peak_stats]) || [];
        }
      } catch (err) {
        data.peakRows = null;
      }
      this._data = data;
      this._loadedAt = Date.now();
      this._loading = false;
      this._sig = "";
      this._render();
    }

    /** The insights, in reading order: `{level, title, detail, entity}`. */
    _insights() {
      const { _cfg: cfg, _t: t, _hass: hass, _data: data } = this;
      const tz = hass.config && hass.config.time_zone;
      const out = [];
      const red = cfg.tariff === "tempo" ? tempoAdvice(heroPeriod(cfg, (eid) => this._state(eid)), cfg.prices) : null;
      if (red) {
        const early = new Date().getHours() < 6;
        const title = t(red.when === "now" ? "i_red_now" : early ? "i_red_from_6h" : "i_red_next");
        let detail = t("i_red_plain");
        if (red.price !== null && red.ratio !== null) detail = t("i_red_detail", { price: this._n(red.price, 4), ratio: this._n(red.ratio, 1) });
        out.push({ level: "warn", title, detail: `${detail} ${t("i_red_tip")}`, entity: cfg.stge || cfg.period });
      }
      const standby = data && data.load ? standbyLoad(data.load, tz, { night: !!cfg.producer }) : null;
      if (standby && cfg.producer) {
        out.push({ level: "none", title: t("i_standby_night", { w: this._n(Math.round(standby.watts / 10) * 10) }), detail: t("i_standby_night_detail", { days: standby.days }), entity: cfg.load });
      } else if (standby) {
        const price = flatLoadPrice(cfg.tariff, cfg.prices);
        const kwh = this._n(Math.round(standby.kwh_year / 10) * 10);
        const detail = price === null
          ? t("i_standby_detail", { kwh, days: standby.days })
          : t("i_standby_detail_eur", { kwh, eur: this._n(Math.round((standby.kwh_year * price) / 10) * 10), days: standby.days });
        out.push({ level: "none", title: t("i_standby", { w: this._n(Math.round(standby.watts / 10) * 10) }), detail, entity: cfg.load });
      }
      let peaks;
      let capped = false;
      if (cfg.peak_stats) {
        // three-phase: the total peak of each day, held under the sum of the
        // meter's three per-phase peaks wherever they are known — those days
        // alone are judged then, the others would read too high
        // the first day of a history window is cut short: it is left out
        const days = data && data.peaks && data.peaks.length ? dailyMaxFromStats(data.peaks, tz)
          : data && data.peakRows ? dailyMaxFromHistory(data.peakRows, tz).slice(1) : [];
        const prevIds = Array.isArray(cfg.peak_phases_prev) ? cfg.peak_phases_prev : [];
        const caps = prevIds.length === 3 && data && data.history ? phasePeaksByDay(prevIds.map((id) => data.history[id]), tz) : new Map();
        const todayIds = Array.isArray(cfg.peak_phases_today) ? cfg.peak_phases_today : [];
        const todayVals = todayIds.map((id) => heroNum(this._state(id)));
        if (todayVals.length === 3 && todayVals.every((v) => v !== null && v >= 0)) caps.set(energyDayStart(Date.now(), tz), todayVals);
        const known = days.filter((p) => caps.has(p.start));
        capped = known.length > 0;
        peaks = (capped ? known : days).map((p) => capTotalPeak(p.max, caps.get(p.start)));
      } else {
        peaks = data && data.history && cfg.peak_prev ? dailyPeaks(data.history[cfg.peak_prev], tz) : [];
        const today = heroNum(this._state(cfg.peak_today));
        if (today !== null && today > 0) peaks.push(today);
      }
      const fit = peakAdvice(peaks, cfg.pref_va, cfg.tariff);
      if (fit) {
        const kva = this._n(cfg.pref_va / 1000, cfg.pref_va % 1000 ? 1 : 0);
        const vars = { kva, va: this._n(Math.round(fit.max)), pct: fit.pct, days: fit.days, lower: fit.lower };
        const level = fit.verdict === "over" ? "crit" : fit.verdict === "tight" ? "warn" : fit.verdict === "lower" ? "none" : "good";
        const detail = t(`i_fit_${fit.verdict}_detail`, vars) + (cfg.peak_stats ? ` ${t(capped ? "i_fit_total_capped" : "i_fit_total")}` : "");
        out.push({ level, title: t(`i_fit_${fit.verdict}`, vars), detail, entity: cfg.peak_stats || cfg.peak_prev || cfg.peak_today });
      }
      const phases = Array.isArray(cfg.voltage_phases) ? cfg.voltage_phases.filter((x) => typeof x === "string") : [];
      const volt = data && data.history && cfg.voltage ? voltageQuality([cfg.voltage, ...phases].flatMap((id) => data.history[id] || [])) : null;
      if (volt) {
        const vars = { min: this._n(Math.round(volt.min)), max: this._n(Math.round(volt.max)), out: volt.out, n: volt.n };
        const detail = t(volt.ok ? "i_volt_ok_detail" : "i_volt_out_detail", vars) + (phases.length ? ` ${t("i_volt_phases")}` : "");
        out.push({ level: volt.ok ? "good" : "warn", title: t(volt.ok ? "i_volt_ok" : "i_volt_out", vars), detail, entity: cfg.voltage });
      }
      return out;
    }

    _render() {
      const { _cfg: cfg, _t: t, _hass: hass } = this;
      const dark = !!(hass.themes && hass.themes.darkMode);
      const list = this._insights();
      const sig = JSON.stringify([list, dark, !!this._data]);
      if (sig === this._sig) return;
      this._sig = sig;
      this.toggleAttribute("dark", dark);
      const root = this.shadowRoot;
      root.innerHTML = `<style>${HERO_CSS}${METER_CSS}${INSIGHTS_CSS}</style><ha-card><div class="wrap">
        <div class="head"><h3></h3></div><div class="rows" id="rows"></div><div class="empty" id="empty" hidden></div>
      </div></ha-card>`;
      root.querySelector("h3").textContent = t("i_title");
      const rows = root.getElementById("rows");
      for (const it of list) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "row";
        const ico = document.createElement("span");
        ico.className = "ico";
        ico.dataset.l = it.level;
        ico.textContent = it.level === "good" ? "✓" : it.level === "none" ? "i" : "!";
        const txt = document.createElement("span");
        txt.append(Object.assign(document.createElement("div"), { className: "t", textContent: it.title }),
          Object.assign(document.createElement("div"), { className: "d", textContent: it.detail }));
        b.append(ico, txt);
        b.addEventListener("click", () => this._moreInfo(it.entity));
        rows.append(b);
      }
      const empty = root.getElementById("empty");
      empty.hidden = list.length > 0;
      empty.textContent = t(this._data ? "i_empty" : "i_loading");
    }
  }

  if (!customElements.get(INSIGHTS_CARD_TAG)) customElements.define(INSIGHTS_CARD_TAG, ZlinkyInsightsCard);

  // Two series on one axis: apparent power (blue, slot 1) and the active
  // power the meter measured (orange, slot 2) — the pair passes the dataviz
  // palette validator on light and dark surfaces; the legend and the tooltip
  // name both, so colour never works alone.
  const POWER_CSS = `
:host { --zl-series2: #f47230; }
:host([dark]) { --zl-series2: #e76624; }
ha-card { background-image: none; }
.tiles { margin-top: 14px; }
.peakNote { margin: 8px 0 0; font-size: 12px; line-height: 1.4; color: var(--zl-ink2); }
.peakNote[hidden] { display: none; }
.wline { fill: none; stroke: var(--zl-series2); stroke-width: 2; stroke-linejoin: round; }
.cross { stroke: var(--zl-axis); stroke-width: 1; }
.mark2 { fill: var(--zl-series2); stroke: var(--zl-surface); stroke-width: 2; }
.reftext { fill: var(--zl-ink2); font-size: 11px; }
.sw.l { height: 3px; width: 14px; border-radius: 2px; }
`;

  const POWER_HTML = `
<ha-card>
  <div class="wrap">
    <div class="head">
      <h3 id="title"></h3>
      <div class="seg" id="seg" role="group"><button type="button" data-r="24h"></button><button type="button" data-r="3d"></button><button type="button" data-r="7d"></button></div>
    </div>
    <div class="tiles">
      <button class="tile" id="tPeak" type="button"><div class="label" id="lPeak"></div><div class="v" id="vPeak">—</div><div class="n" id="nPeak"></div></button>
      <button class="tile" id="tPrev" type="button"><div class="label" id="lPrev"></div><div class="v" id="vPrev">—</div><div class="n" id="nPrev"></div></button>
      <button class="tile" id="tLoad" type="button"><div class="label" id="lLoad"></div><div class="v" id="vLoad">—</div><div class="n" id="nLoad"></div></button>
      <button class="tile" id="tVolt" type="button"><div class="label" id="lVolt"></div><div class="v" id="vVolt">—</div><div class="n" id="nVolt"></div></button>
    </div>
    <p class="peakNote" id="pNote" hidden></p>
    <div class="chartHead"><b id="cTitle"></b><span id="cSub"></span></div>
    <div class="legend" id="legend"></div>
    <div class="chart" id="chart" tabindex="0" role="img">
      <svg id="svg" aria-hidden="true"></svg>
      <div class="tip" id="tip" hidden></div>
    </div>
  </div>
</ha-card>`;

  class ZlinkyPowerCard extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: "open" });
      this._cfg = null;
      this._hass = null;
      this._el = null;
      this._range = "24h";
      this._series = null;
      this._steps = [];
      this._loadedAt = 0;
      this._triedAt = 0;
      this._loading = false;
      this._timer = null;
      this._ro = null;
      this._sig = "";
      this._hover = null;
      this._geom = null;
    }

    static getStubConfig() {
      return { power: "sensor.linky_apparent_power", load: "sensor.linky_active_power", pref_va: 6000 };
    }

    setConfig(config) {
      if (!config || typeof config.power !== "string") throw new Error("zlinky-power-card: `power` must be an entity id (apparent power, VA)");
      this._cfg = { ...config };
      this._lang = config.lang === "en" ? "en" : "fr";
      this._t = heroT(this._lang);
      this._sig = "";
      this._loadedAt = 0;
      if (this._el) this._static();
      if (this._hass) this._render();
    }

    set hass(hass) {
      this._hass = hass;
      if (!this._cfg) return;
      this._build();
      this._render();
      if (Date.now() - this._loadedAt > (this._range === "24h" ? 120e3 : 600e3)) this._load();
    }

    connectedCallback() {
      this._timer = setInterval(() => this._load(), 120e3);
      if (this._el && typeof ResizeObserver !== "undefined") {
        this._ro = new ResizeObserver(() => this._draw());
        this._ro.observe(this._el.chart);
      }
      this._load();
    }

    disconnectedCallback() {
      clearInterval(this._timer);
      this._timer = null;
      if (this._ro) this._ro.disconnect();
      this._ro = null;
    }

    getCardSize() {
      return 7;
    }

    getGridOptions() {
      return { columns: "full", min_columns: 6 };
    }

    _state(eid) {
      const s = eid && this._hass ? this._hass.states[eid] : null;
      return s ? s.state : null;
    }

    _moreInfo(entityId) {
      if (!entityId) return;
      this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId }, bubbles: true, composed: true }));
    }

    _n(v, digits = 0) {
      return new Intl.NumberFormat(this._lang === "en" ? "en-GB" : "fr-FR", { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(v);
    }

    _build() {
      if (this._el) return;
      const root = this.shadowRoot;
      root.innerHTML = `<style>${HERO_CSS}${ENERGY_CSS}${POWER_CSS}</style>${POWER_HTML}`;
      const el = {};
      for (const node of root.querySelectorAll("[id]")) el[node.id] = node;
      this._el = el;
      for (const b of el.seg.querySelectorAll("button")) {
        b.addEventListener("click", () => {
          if (this._range === b.dataset.r) return;
          this._range = b.dataset.r;
          this._loadedAt = 0;
          this._triedAt = 0;
          this._hover = null;
          this._static();
          this._load();
        });
      }
      const cfg = () => this._cfg;
      el.tPeak.addEventListener("click", () => this._moreInfo(cfg().peak_today || cfg().peak_stats));
      el.tPrev.addEventListener("click", () => this._moreInfo(cfg().peak_prev || cfg().peak_stats));
      el.tLoad.addEventListener("click", () => this._moreInfo(cfg().load));
      el.tVolt.addEventListener("click", () => this._moreInfo(cfg().voltage));
      const at = (ev) => {
        const g = this._geom;
        if (!g) return null;
        const px = ev.clientX - el.chart.getBoundingClientRect().left;
        return Math.max(0, Math.min(g.n - 1, Math.floor(((px - g.left) / g.width) * g.n)));
      };
      el.chart.addEventListener("pointermove", (ev) => this._setHover(at(ev)));
      el.chart.addEventListener("pointerdown", (ev) => this._setHover(at(ev)));
      el.chart.addEventListener("pointerleave", () => this._setHover(null));
      el.chart.addEventListener("blur", () => this._setHover(null));
      el.chart.addEventListener("keydown", (ev) => {
        const g = this._geom;
        if (!g) return;
        const step = ev.key === "ArrowRight" ? 1 : ev.key === "ArrowLeft" ? -1 : 0;
        if (ev.key === "Escape") this._setHover(null);
        if (!step) return;
        ev.preventDefault();
        this._setHover(Math.max(0, Math.min(g.n - 1, (this._hover ?? g.n - 1) + step)));
      });
      if (this.isConnected && typeof ResizeObserver !== "undefined" && !this._ro) {
        this._ro = new ResizeObserver(() => this._draw());
        this._ro.observe(el.chart);
      }
      this._static();
    }

    /** Everything that only depends on the config, the language and the range. */
    _static() {
      const { _el: el, _t: t, _cfg: cfg } = this;
      if (!el) return;
      el.title.textContent = t("p_title");
      for (const b of el.seg.querySelectorAll("button")) {
        b.textContent = t(`p_${b.dataset.r}`);
        b.setAttribute("aria-pressed", String(b.dataset.r === this._range));
      }
      el.lPeak.textContent = t("p_peak_today");
      el.lPrev.textContent = t("p_peak_prev");
      el.lLoad.textContent = t("p_last_slot");
      el.lVolt.textContent = t("p_voltage");
      el.tPeak.hidden = !(cfg.peak_today || cfg.peak_stats);
      el.tPrev.hidden = !(cfg.peak_prev || cfg.peak_stats);
      el.tLoad.hidden = !cfg.load;
      el.tVolt.hidden = !cfg.voltage;
      // where the two peaks come from: the chart shows every reading, the
      // meter keeps less of a brief spike
      const cappedPeaks = Array.isArray(cfg.peak_phases_today) || Array.isArray(cfg.peak_phases_prev);
      const note = cfg.peak_stats ? t(cappedPeaks ? "p_peak_note_total_capped" : "p_peak_note_total") : cfg.peak_today || cfg.peak_prev ? t("p_peak_note_meter") : "";
      el.pNote.textContent = note;
      el.pNote.hidden = !note;
      const r = POWER_RANGES[this._range];
      el.cTitle.textContent = t("p_chart", { range: t(`p_${this._range}`) });
      el.cSub.textContent = t("p_chart_sub", { min: Math.round((r.hours * 60) / r.slots) });
      el.chart.setAttribute("aria-label", `${t("p_chart", { range: t(`p_${this._range}`) })}. ${t("p_va")}${cfg.load ? `, ${t("p_w")}` : ""}`);
      el.legend.innerHTML = "";
      if (cfg.load) {
        for (const [cls, color, label] of [["sw l", "var(--zl-series)", t("p_va")], ["sw l", "var(--zl-series2)", t("p_w")]]) {
          const item = document.createElement("span");
          const sw = document.createElement("i");
          sw.className = cls;
          sw.style.background = color;
          item.append(sw, label);
          el.legend.append(item);
        }
      }
    }

    _value(node, v, unit) {
      node.textContent = "";
      if (v === null) {
        node.textContent = "—";
        return;
      }
      node.append(this._n(v), Object.assign(document.createElement("small"), { textContent: unit }));
    }

    _render() {
      const { _cfg: cfg, _t: t, _hass: hass, _el: el } = this;
      if (!el) return;
      const dark = !!(hass.themes && hass.themes.darkMode);
      const vals = ["peak_today", "peak_prev", "load", "voltage", "current"].map((k) => heroNum(this._state(cfg[k])));
      if (cfg.peak_stats) {
        // three-phase: peaks of the total power, from its history; the reading
        // of the moment covers what the last load has not seen yet
        const pk = this._peaks || {};
        const live = heroNum(this._state(cfg.peak_stats));
        const phases = (ids) => (Array.isArray(ids) ? ids.map((id) => this._state(id)) : null);
        vals[0] = capTotalPeak(pk.today == null && live === null ? null : Math.max(pk.today ?? 0, live ?? 0), phases(cfg.peak_phases_today));
        vals[1] = capTotalPeak(pk.prev ?? null, phases(cfg.peak_phases_prev));
      }
      const sig = JSON.stringify([vals, dark]);
      if (sig === this._sig) return;
      this._sig = sig;
      this.toggleAttribute("dark", dark);
      const [peak, prev, load, volt, amps] = vals;
      const pref = heroNum(cfg.pref_va);
      const share = (v) => (v !== null && pref ? t("p_of_contract", { pct: Math.round((100 * v) / pref) }) : "");
      this._value(el.vPeak, peak, "VA");
      el.nPeak.textContent = share(peak);
      this._value(el.vPrev, prev, "VA");
      el.nPrev.textContent = share(prev);
      this._value(el.vLoad, load, "W");
      el.nLoad.textContent = t("p_measured");
      this._value(el.vVolt, volt, "V");
      el.nVolt.textContent = amps !== null ? t("p_current", { a: this._n(amps) }) : "";
    }

    async _load() {
      const { _hass: hass, _cfg: cfg } = this;
      if (!hass || !cfg || this._loading || !this.isConnected) return;
      if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
      if (Date.now() - this._triedAt < 30e3) return;
      this._triedAt = Date.now();
      this._loading = true;
      const range = this._range;
      const r = POWER_RANGES[range];
      try {
        const t1 = Date.now();
        const t0 = t1 - r.hours * 3600e3;
        const ids = [cfg.power, cfg.load].filter(Boolean);
        const hist = await hass.callWS({
          type: "history/history_during_period",
          start_time: new Date(t0).toISOString(),
          end_time: new Date(t1).toISOString(),
          entity_ids: ids,
          minimal_response: true,
          no_attributes: true,
          significant_changes_only: false,
        });
        if (range === this._range) {
          this._series = heroBuckets((hist && hist[cfg.power]) || [], t0, t1, r.slots);
          this._rows = (hist && hist[cfg.power]) || [];
          this._steps = cfg.load ? powerSteps((hist && hist[cfg.load]) || [], t0, t1) : [];
          this._loadedAt = Date.now();
        }
      } catch (err) {
        if (typeof console !== "undefined") console.warn("zlinky-power-card: history unavailable", err);
      } finally {
        this._loading = false;
      }
      if (range !== this._range) {
        this._triedAt = 0;
        this._load();
        return;
      }
      this._draw();
      if (cfg.peak_stats) {
        // three-phase: the peaks of the total are read from its history (the
        // recorder keeps no statistics for an entity without a state class).
        // Yesterday's is asked once a day, today's comes with the chart.
        try {
          const tz = hass.config && hass.config.time_zone;
          const day0 = energyDayStart(Date.now(), tz);
          const prev0 = energyDayStart(day0 - 12 * 3600e3, tz);
          const ask = async (from, to) => {
            const h = await hass.callWS({
              type: "history/history_during_period",
              start_time: new Date(from).toISOString(),
              end_time: new Date(to).toISOString(),
              entity_ids: [cfg.peak_stats],
              minimal_response: true,
              no_attributes: true,
              significant_changes_only: false,
            });
            return (h && h[cfg.peak_stats]) || [];
          };
          const at = (rows, start) => (dailyMaxFromHistory(rows, tz).find((x) => x.start === start) || {}).max ?? null;
          if (!this._prevPeak || this._prevPeak.day0 !== day0) this._prevPeak = { day0, max: at(await ask(prev0, day0), prev0) };
          const todayRows = cfg.peak_stats === cfg.power && this._rows ? this._rows : await ask(day0, Date.now());
          this._peaks = { today: at(todayRows, day0), prev: this._prevPeak.max };
        } catch (err) {
          this._peaks = null;
        }
        this._sig = "";
        this._render();
      }
    }

    _draw() {
      const { _el: el, _t: t, _cfg: cfg, _series: s } = this;
      if (!el) return;
      const W = Math.max(280, Math.round(el.chart.clientWidth || 600));
      const H = W < 480 ? 180 : 230;
      const left = 44;
      const right = 10;
      const top = 16;
      const bottom = H - 22;
      const svg = el.svg;
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      svg.setAttribute("height", String(H));
      const f = (v) => v.toFixed(1);
      if (!s || !s.max.some((v) => v !== null)) {
        svg.innerHTML = `<text class="empty" x="${W / 2}" y="${H / 2}" text-anchor="middle">${t(this._loadedAt ? "chart_empty" : "i_loading")}</text>`;
        this._geom = null;
        el.tip.hidden = true;
        return;
      }
      const n = s.max.length;
      const width = W - left - right;
      const steps = this._steps || [];
      const pref = heroNum(cfg.pref_va);
      const dataMax = Math.max(...s.max.filter((v) => v !== null), ...steps.map((p) => p.v), 0);
      const showRef = pref !== null && pref > 0 && dataMax >= 0.75 * pref;
      const scale = heroScale(showRef ? Math.max(dataMax, pref) : dataMax);
      const x = (i) => left + ((i + 0.5) / n) * width;
      const xt = (ts) => left + ((ts - s.t0) / (s.t1 - s.t0)) * width;
      const y = (v) => bottom - (v / scale.top) * (bottom - top);
      let out = "";
      for (const v of scale.ticks) {
        out += `<line class="grid" x1="${left}" x2="${W - right}" y1="${f(y(v))}" y2="${f(y(v))}"/>`;
        out += `<text class="tick" x="${left - 6}" y="${f(y(v) + 4)}" text-anchor="end">${this._n(v)}</text>`;
      }
      out += `<line class="base" x1="${left}" x2="${W - right}" y1="${bottom}" y2="${bottom}"/>`;
      // time axis: every 6 h on one day, every midnight beyond
      const day = this._range !== "24h";
      const tick = new Date(s.t0);
      tick.setMinutes(0, 0, 0);
      const locale = this._lang === "en" ? "en-GB" : "fr-FR";
      for (let guard = 0; guard < 400; guard++) {
        tick.setHours(tick.getHours() + 1);
        const ts = tick.getTime();
        if (ts >= s.t1) break;
        if (ts <= s.t0 || tick.getHours() % (day ? 24 : 6) !== 0) continue;
        const label = day ? tick.toLocaleDateString(locale, { weekday: "short", day: "numeric" }) : `${String(tick.getHours()).padStart(2, "0")}:00`;
        const px = xt(ts);
        if (px < left + 16 || px > W - right - 16) continue;
        out += `<text class="tick" x="${f(px)}" y="${H - 6}" text-anchor="middle">${label}</text>`;
      }
      // apparent power: peak of each slot, drawn run by run
      let run = [];
      const flush = () => {
        if (run.length > 1) {
          const d = run.map(([px, py], k) => `${k ? "L" : "M"}${f(px)},${f(py)}`).join(" ");
          out += `<path class="area" d="${d} L${f(run[run.length - 1][0])},${bottom} L${f(run[0][0])},${bottom} Z"/><path class="line" d="${d}"/>`;
        } else if (run.length === 1) {
          out += `<circle class="mark" cx="${f(run[0][0])}" cy="${f(run[0][1])}" r="2"/>`;
        }
        run = [];
      };
      for (let i = 0; i < n; i++) {
        if (s.max[i] === null) flush();
        else run.push([x(i), y(s.max[i])]);
      }
      flush();
      // measured active power: steps, joined when they touch
      let d = "";
      let last = null;
      for (const p of steps) {
        const x0 = xt(p.t0);
        const x1 = xt(p.t1);
        d += last !== null && Math.abs(last - p.t0) < 1000 ? ` V${f(y(p.v))} H${f(x1)}` : ` M${f(x0)},${f(y(p.v))} H${f(x1)}`;
        last = p.t1;
      }
      if (d) out += `<path class="wline" d="${d.trim()}"/>`;
      if (showRef) {
        out += `<line class="ref" x1="${left}" x2="${W - right}" y1="${f(y(pref))}" y2="${f(y(pref))}"/>`;
        out += `<text class="reftext" x="${W - right}" y="${f(y(pref) - 5)}" text-anchor="end">${t("p_contract", { kva: this._n(pref / 1000, pref % 1000 ? 1 : 0) })}</text>`;
      }
      out += `<g id="hover"></g>`;
      svg.innerHTML = out;
      this._geom = { W, n, left, width, top, bottom, x, y, xt };
      this._setHover(this._hover);
    }

    _setHover(i) {
      const { _el: el, _geom: g, _series: s, _t: t } = this;
      if (!el) return;
      const layer = el.svg.querySelector("#hover");
      if (!g || !s || i === null || i === undefined || s.max[i] === null || s.max[i] === undefined) {
        this._hover = null;
        if (layer) layer.innerHTML = "";
        el.tip.hidden = true;
        return;
      }
      this._hover = i;
      const px = g.x(i);
      const a = s.t0 + i * s.step;
      const w = powerStepAt(this._steps, a + s.step / 2);
      const f = (v) => v.toFixed(1);
      layer.innerHTML = `<line class="cross" x1="${f(px)}" x2="${f(px)}" y1="${g.top}" y2="${g.bottom}"/>` +
        `<circle class="mark" cx="${f(px)}" cy="${f(g.y(s.max[i]))}" r="4"/>` +
        (w !== null ? `<circle class="mark2" cx="${f(px)}" cy="${f(g.y(w))}" r="4"/>` : "");
      const locale = this._lang === "en" ? "en-GB" : "fr-FR";
      const hm = (ts) => new Date(ts).toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" });
      const dayLabel = this._range === "24h" ? "" : `${new Date(a).toLocaleDateString(locale, { weekday: "short", day: "numeric" })} `;
      el.tip.textContent = "";
      const line = (text, bold) => {
        const div = document.createElement("div");
        if (bold) div.style.fontWeight = "500";
        div.textContent = text;
        el.tip.append(div);
      };
      line(`${dayLabel}${hm(a)} – ${hm(a + s.step)}`, true);
      line(`${t("p_peak")} ${this._n(Math.round(s.max[i]))} VA`);
      if (s.mean[i] !== null) line(`${t("p_mean")} ${this._n(Math.round(s.mean[i]))} VA`);
      if (w !== null) line(`${t("p_tip_w")} ${this._n(Math.round(w))} W`);
      el.tip.hidden = false;
      const tw = el.tip.offsetWidth;
      el.tip.style.left = `${Math.max(0, px + 12 + tw > g.W ? px - 12 - tw : px + 12)}px`;
    }
  }

  if (!customElements.get(POWER_CARD_TAG)) customElements.define(POWER_CARD_TAG, ZlinkyPowerCard);

  // Three phases, three categorical slots (blue, orange, aqua), each stepped
  // for the dark surface; the phase is always named beside its colour.
  const PHASES_CSS = `
:host { --zl-p1: #257de0; --zl-p2: #f47230; --zl-p3: #00b894; }
:host([dark]) { --zl-p1: #338ced; --zl-p2: #e76624; --zl-p3: #00a888; }
[data-p="0"] { --zl-p: var(--zl-p1); }
[data-p="1"] { --zl-p: var(--zl-p2); }
[data-p="2"] { --zl-p: var(--zl-p3); }
.bal { display: grid; grid-template-columns: minmax(0, 1fr); gap: 18px; margin-top: 16px; }
@container (min-width: 620px) { .bal { grid-template-columns: minmax(210px, 4fr) 8fr; align-items: center; gap: 28px; } }
.score .value { font-size: clamp(44px, 11cqw, 60px); }
.score .value[data-empty] { font-size: 28px; font-weight: 500; color: var(--zl-ink2); }
.split + .split { margin-top: 16px; }
.stack { position: relative; display: flex; gap: 2px; height: 14px; margin-top: 7px; border-radius: 4px; }
.stack > i { display: block; height: 100%; min-width: 0; border-radius: 4px; background: var(--zl-p); transition: flex-grow 0.6s ease; }
.stack > i[hidden] { display: none; }
.stack[data-empty] { background: color-mix(in srgb, var(--zl-ink) 9%, transparent); }
.third { position: absolute; top: -3px; bottom: -3px; width: 2px; margin-left: -1px; border-radius: 1px; background: var(--zl-ink); opacity: 0.6; }
.leg { display: flex; flex-wrap: wrap; gap: 4px 16px; margin-top: 7px; font-size: 13px; font-variant-numeric: tabular-nums; }
.leg span { display: inline-flex; align-items: center; gap: 6px; }
.sw { display: inline-block; width: 10px; height: 10px; border-radius: 3px; flex: none; background: var(--zl-p); }
.plist { display: grid; gap: 8px; margin-top: 18px; }
@container (min-width: 760px) { .plist { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
.prow { display: block; width: 100%; padding: 10px 12px 9px; border-radius: 12px; background: color-mix(in srgb, var(--zl-ink) 5%, transparent); }
.ptop { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; }
.pname { display: inline-flex; align-items: center; gap: 7px; font-size: 14px; font-weight: 500; }
.pv { font-size: 20px; font-weight: 600; white-space: nowrap; font-variant-numeric: tabular-nums; }
.pv small { font-size: 13px; font-weight: 500; color: var(--zl-ink2); margin-left: 4px; }
.ptrack { position: relative; display: block; height: 8px; margin-top: 8px; border-radius: 4px; background: color-mix(in srgb, var(--zl-ink) 10%, transparent); }
.pfill { position: absolute; left: 0; top: 0; bottom: 0; width: 0; border-radius: 4px; background: var(--zl-p); transition: width 0.6s ease; }
.ppeak { position: absolute; top: -3px; bottom: -3px; width: 2px; margin-left: -1px; border-radius: 1px; background: var(--zl-ink); }
.ppeak[hidden] { display: none; }
.pmeta { display: flex; justify-content: space-between; gap: 10px; margin-top: 7px; font-size: 12px; color: var(--zl-ink2); font-variant-numeric: tabular-nums; }
.pnote { margin: 10px 0 0; font-size: 12px; line-height: 1.4; color: var(--zl-ink2); }
.pnote[hidden] { display: none; }
`;

  const PHASES_HTML = `
<ha-card>
  <div class="wrap">
    <div class="head"><h3 id="title"></h3><span class="state"><span class="ico" id="ico"></span><span id="verdict"></span></span></div>
    <div class="bal">
      <div class="score">
        <div class="label" id="lScore"></div>
        <div class="figure"><span class="value" id="vScore">—</span><span class="unit" id="uScore">%</span></div>
        <div class="sub" id="sScore"></div>
      </div>
      <div>
        <div class="split">
          <div class="label" id="lNow"></div>
          <div class="stack" id="stNow" role="img"><i data-p="0"></i><i data-p="1"></i><i data-p="2"></i><span class="third" style="left:33.333%"></span><span class="third" style="left:66.667%"></span></div>
          <div class="leg" id="gNow"></div>
        </div>
        <div class="split">
          <div class="label" id="lWeek"></div>
          <div class="stack" id="stWeek" role="img"><i data-p="0"></i><i data-p="1"></i><i data-p="2"></i><span class="third" style="left:33.333%"></span><span class="third" style="left:66.667%"></span></div>
          <div class="leg" id="gWeek"></div>
        </div>
      </div>
    </div>
    <div class="plist" id="plist"></div>
    <p class="pnote" id="note" hidden></p>
    <div class="rows" id="rows"></div>
  </div>
</ha-card>`;

  class ZlinkyPhasesCard extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: "open" });
      this._cfg = null;
      this._hass = null;
      this._el = null;
      this._sig = "";
      this._data = null;
      this._loadedAt = 0;
      this._loading = false;
      this._timer = null;
    }

    static getStubConfig() {
      return { powers: ["sensor.linky_apparent_power", "sensor.linky_apparent_power_ph_b", "sensor.linky_apparent_power_ph_c"], pref_va: 12000 };
    }

    setConfig(config) {
      if (!config || !this._three(config.powers)) {
        throw new Error("zlinky-phases-card: `powers` must list the three per-phase power entities");
      }
      this._cfg = { ...config };
      this._lang = config.lang === "en" ? "en" : "fr";
      this._t = heroT(this._lang);
      this._sig = "";
      this._loadedAt = 0;
      if (this._el) this._static();
      if (this._hass) this._render();
    }

    set hass(hass) {
      this._hass = hass;
      if (!this._cfg) return;
      this._build();
      this._render();
      if (Date.now() - this._loadedAt > 30 * 60e3) this._load();
    }

    connectedCallback() {
      this._timer = setInterval(() => this._load(), 30 * 60e3);
      this._load();
    }

    disconnectedCallback() {
      clearInterval(this._timer);
      this._timer = null;
    }

    getCardSize() {
      return 6;
    }

    getGridOptions() {
      return { columns: "full", min_columns: 6 };
    }

    _three(ids) {
      return Array.isArray(ids) && ids.length === 3 && ids.every((x) => typeof x === "string" && x);
    }

    _state(eid) {
      const s = eid && this._hass ? this._hass.states[eid] : null;
      return s ? s.state : null;
    }

    _moreInfo(entityId) {
      if (!entityId) return;
      this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId }, bubbles: true, composed: true }));
    }

    _n(v, digits = 0) {
      return new Intl.NumberFormat(this._lang === "en" ? "en-GB" : "fr-FR", { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(v);
    }

    _build() {
      if (this._el) return;
      const root = this.shadowRoot;
      root.innerHTML = `<style>${HERO_CSS}${METER_CSS}${INSIGHTS_CSS}${PHASES_CSS}</style>${PHASES_HTML}`;
      const el = {};
      for (const node of root.querySelectorAll("[id]")) el[node.id] = node;
      el.phase = PHASE_NAMES.map((name, p) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "prow";
        b.dataset.p = String(p);
        b.innerHTML = `<span class="ptop"><span class="pname"><i class="sw"></i>${name}</span><span class="pv"></span></span>
          <span class="ptrack"><i class="pfill"></i><b class="ppeak" hidden></b></span><span class="pmeta"><span></span><span></span></span>`;
        b.addEventListener("click", () => this._moreInfo(this._cfg.powers[p]));
        el.plist.append(b);
        const [left, right] = b.querySelectorAll(".pmeta span");
        return { v: b.querySelector(".pv"), fill: b.querySelector(".pfill"), peak: b.querySelector(".ppeak"), left, right };
      });
      this._el = el;
      this._static();
    }

    _static() {
      const { _el: el, _t: t } = this;
      if (!el) return;
      el.title.textContent = t("ph_title");
      el.lScore.textContent = t("ph_score");
    }

    async _load() {
      const { _hass: hass, _cfg: cfg } = this;
      if (!hass || !cfg || this._loading || !this.isConnected) return;
      if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
      if (Date.now() - this._loadedAt < 60e3) return;
      this._loading = true;
      const now = Date.now();
      const tz = hass.config && hass.config.time_zone;
      const data = { week: null, peakDays: [] };
      const ask = (ids, days) => hass.callWS({
        type: "history/history_during_period",
        start_time: new Date(now - days * 864e5).toISOString(),
        end_time: new Date(now).toISOString(),
        entity_ids: ids,
        minimal_response: true,
        no_attributes: true,
        significant_changes_only: false,
      });
      try {
        const h = (await ask(cfg.powers, 7)) || {};
        data.week = phaseMeans(cfg.powers.map((id) => h[id]), now - 7 * 864e5, now);
      } catch (err) {
        data.week = null;
      }
      try {
        if (this._three(cfg.peaks_prev)) {
          const h = (await ask(cfg.peaks_prev, 10)) || {};
          data.peakDays = [...phasePeaksByDay(cfg.peaks_prev.map((id) => h[id]), tz).values()];
        }
      } catch (err) {
        data.peakDays = [];
      }
      this._data = data;
      this._loadedAt = Date.now();
      this._loading = false;
      this._sig = "";
      this._render();
    }

    /** A share bar and its legend; `shares` null empties it. */
    _stack(stack, legend, shares) {
      const segs = stack.querySelectorAll("i");
      stack.toggleAttribute("data-empty", !shares);
      legend.textContent = "";
      PHASE_NAMES.forEach((name, p) => {
        const pct = shares ? Math.round(100 * shares[p]) : 0;
        segs[p].hidden = !shares || shares[p] < 0.005;
        segs[p].style.flex = `${shares ? shares[p] : 0} 1 0`;
        if (!shares) return;
        const item = document.createElement("span");
        const sw = document.createElement("i");
        sw.className = "sw";
        sw.dataset.p = String(p);
        item.append(sw, `${name} ${pct} %`);
        legend.append(item);
      });
      stack.setAttribute("aria-label", shares ? PHASE_NAMES.map((name, p) => `${name} ${Math.round(100 * shares[p])} %`).join(", ") : "");
    }

    _span(hours) {
      const t = this._t;
      return hours >= 36 ? t("ph_span_days", { days: Math.round(hours / 24) }) : t("ph_span_hours", { hours: Math.max(1, Math.round(hours)) });
    }

    _render() {
      const { _cfg: cfg, _t: t, _hass: hass, _el: el, _data: data } = this;
      if (!el) return;
      const dark = !!(hass.themes && hass.themes.darkMode);
      const read = (ids) => (this._three(ids) ? ids.map((id) => heroNum(this._state(id))) : [null, null, null]);
      const va = read(cfg.powers);
      const amps = read(cfg.currents);
      const volts = read(cfg.voltages);
      const today = read(cfg.peaks_today);
      const pref = heroNum(cfg.pref_va);
      const third = pref !== null && pref > 0 ? pref / 3 : null;
      const seenToday = today.every((v) => v !== null && v >= 0);
      const peakDays = [...((data && data.peakDays) || []), ...(seenToday ? [today] : [])];
      const peaks = peakDays.length ? [0, 1, 2].map((p) => Math.max(...peakDays.map((d) => d[p]))) : null;
      const advice = phaseAdvice({ means: data && data.week ? data.week.means : null, hours: data && data.week ? data.week.hours : 0, peaks, days: peakDays.length, prefVA: pref });
      const sig = JSON.stringify([va, amps, volts, today, advice, third, dark, !!data]);
      if (sig === this._sig) return;
      this._sig = sig;
      this.toggleAttribute("dark", dark);

      const live = phaseBalance(va);
      const light = live && live.total < Math.max(500, 0.05 * (pref || 0));
      this._value(el.vScore, live ? live.score : null);
      el.uScore.hidden = !live;
      const idle = !live && va.every((v) => v === 0);
      el.vScore.toggleAttribute("data-empty", !live);
      el.sScore.textContent = !live ? t(idle ? "ph_score_zero" : "ph_score_none")
        : light ? t("ph_score_light", { va: this._n(Math.round(live.total)) })
          : t("ph_score_sub", { phase: PHASE_NAMES[live.top], pct: Math.round(100 * live.shares[live.top]) });
      el.lNow.textContent = live ? t("ph_now", { va: this._n(Math.round(live.total)) }) : t("ph_now_none");
      this._stack(el.stNow, el.gNow, live ? live.shares : null);
      const week = data && data.week ? phaseBalance(data.week.means) : null;
      el.lWeek.textContent = week ? t("ph_week", { span: this._span(data.week.hours) }) : t(data ? "ph_week_none" : "i_loading");
      this._stack(el.stWeek, el.gWeek, week ? week.shares : null);

      // each phase against a third of the contract (or the highest value seen)
      const scale = third ?? Math.max(1, ...va.map((v) => v ?? 0), ...today.map((v) => v ?? 0));
      el.phase.forEach((row, p) => {
        row.v.textContent = "";
        if (va[p] === null) row.v.textContent = "—";
        else row.v.append(this._n(Math.round(va[p])), Object.assign(document.createElement("small"), { textContent: "VA" }));
        row.fill.style.width = `${va[p] === null ? 0 : Math.min(100, (100 * va[p]) / scale)}%`;
        row.peak.hidden = !(today[p] !== null && today[p] > 0);
        row.peak.style.left = `${Math.min(100, (100 * (today[p] ?? 0)) / scale)}%`;
        row.left.textContent = [amps[p] !== null ? `${this._n(amps[p])} A` : "", volts[p] !== null ? `${this._n(Math.round(volts[p]))} V` : ""].filter(Boolean).join(" · ");
        row.right.textContent = third && va[p] !== null ? t("ph_third", { pct: Math.round((100 * va[p]) / third) }) : "";
      });
      const note = [third ? t("ph_note_third", { va: this._n(Math.round(third)) }) : "", this._three(cfg.peaks_today) ? t("ph_note_peak") : ""].filter(Boolean).join(" ");
      el.note.textContent = note;
      el.note.hidden = !note;

      // the verdict of the days read, or failing that of the moment
      const balance = advice.find((a) => a.kind === "balance");
      const verdict = balance ? balance.verdict : !live ? (idle ? "light" : null) : light ? "light" : phaseVerdict(live);
      const level = advice.some((a) => a.level === "warn") ? "warn" : verdict === "ok" && advice.every((a) => a.level === "good") ? "good" : "none";
      el.ico.dataset.l = level;
      el.ico.textContent = level === "good" ? "✓" : level === "warn" ? "!" : "i";
      el.verdict.textContent = t(verdict ? `ph_v_${verdict}` : data ? "ph_v_none" : "i_loading");

      el.rows.textContent = "";
      for (const a of advice) {
        const name = (p) => PHASE_NAMES[p];
        let title;
        let detail;
        if (a.kind === "balance") {
          const span = this._span(a.hours);
          title = a.verdict === "ok" ? t("ph_a_ok", { span }) : t("ph_a_uneven", { phase: name(a.top), pct: a.shares[a.top], span });
          detail = t("ph_a_shares", { p1: a.shares[0], p2: a.shares[1], p3: a.shares[2] });
          if (a.move) detail += ` ${t("ph_a_move", { va: this._n(a.move), phase: name(a.top), low: name(a.low) })}`;
          if (a.level === "warn") detail += ` ${t("ph_a_warn")}`;
        } else {
          const vars = { phase: name(a.phase), va: this._n(Math.round(a.va)), pct: a.pct, third: this._n(a.third), days: a.days };
          title = t(a.level === "warn" ? "ph_a_head_warn" : "ph_a_head_ok", vars);
          detail = t(a.level === "warn" ? "ph_a_head_warn_detail" : "ph_a_head_ok_detail", vars);
        }
        const b = document.createElement("button");
        b.type = "button";
        b.className = "row";
        const ico = document.createElement("span");
        ico.className = "ico";
        ico.dataset.l = a.level;
        ico.textContent = a.level === "good" ? "✓" : a.level === "none" ? "i" : "!";
        const txt = document.createElement("span");
        txt.append(Object.assign(document.createElement("div"), { className: "t", textContent: title }),
          Object.assign(document.createElement("div"), { className: "d", textContent: detail }));
        b.append(ico, txt);
        b.addEventListener("click", () => this._moreInfo(cfg.powers[a.kind === "balance" ? a.top : a.phase]));
        el.rows.append(b);
      }
    }

    _value(node, v) {
      node.textContent = v === null ? "—" : this._n(v);
    }
  }

  if (!customElements.get(PHASES_CARD_TAG)) customElements.define(PHASES_CARD_TAG, ZlinkyPhasesCard);
  if (typeof window !== "undefined") {
    window.customCards = window.customCards || [];
    if (!window.customCards.some((c) => c.type === HERO_CARD_TAG)) {
      window.customCards.push({
        type: HERO_CARD_TAG,
        name: "ZLinky One — Puissance",
        description: "Puissance instantanée, période tarifaire, coût du jour et courbe 24 h du compteur Linky.",
      });
    }
    if (!window.customCards.some((c) => c.type === COMPARE_CARD_TAG)) {
      window.customCards.push({
        type: COMPARE_CARD_TAG,
        name: "ZLinky One — Comparer les options",
        description: "Ce que votre consommation réelle coûte en option Base, Heures creuses et Tempo, au tarif réglementé, abonnement compris.",
      });
    }
    if (!window.customCards.some((c) => c.type === POWER_CARD_TAG)) {
      window.customCards.push({
        type: POWER_CARD_TAG,
        name: "ZLinky One — Ma puissance",
        description: "Puissance appelée sur 24 h, 3 jours ou 7 jours, watts mesurés par le compteur, pics du jour et de la veille face à l'abonnement.",
      });
    }
    if (!window.customCards.some((c) => c.type === PHASES_CARD_TAG)) {
      window.customCards.push({
        type: PHASES_CARD_TAG,
        name: "ZLinky One — Mes phases",
        description: "Compteur triphasé : équilibre des trois phases en ce moment et sur 7 jours, charge de chaque phase face à un tiers de l'abonnement, conseils.",
      });
    }
    if (!window.customCards.some((c) => c.type === INSIGHTS_CARD_TAG)) {
      window.customCards.push({
        type: INSIGHTS_CARD_TAG,
        name: "ZLinky One — À retenir",
        description: "Talon de veille et son coût annuel, abonnement adapté ou non aux pics, qualité de la tension, jours Rouges Tempo.",
      });
    }
    if (!window.customCards.some((c) => c.type === METER_CARD_TAG)) {
      window.customCards.push({
        type: METER_CARD_TAG,
        name: "ZLinky One — État du compteur",
        description: "Registre d'état du Linky décodé (coupure, surtension, dépassement, couleur Tempo) et ses 8 relais.",
      });
    }
    if (!window.customCards.some((c) => c.type === ENERGY_CARD_TAG)) {
      window.customCards.push({
        type: ENERGY_CARD_TAG,
        name: "ZLinky One — Énergie",
        description: "Consommation et coût par jour et par période tarifaire, mois en cours et estimation de fin de mois.",
      });
    }
  }
}

if (typeof HTMLElement !== "undefined" && typeof customElements !== "undefined") defineZlinkyCards();

/* ════════════════════════════════════════════════════════════════════════
 * SECTION 10 — registration + version banner
 * ════════════════════════════════════════════════════════════════════════ */

const REGISTRATIONS = [
  ["ll-strategy-dashboard-zlinky", ZlinkyDashboardStrategy],
  ["ll-strategy-view-zlinky-overview", ZlinkyOverviewViewStrategy],
  ["ll-strategy-view-zlinky-power", ZlinkyPowerViewStrategy],
  ["ll-strategy-view-zlinky-phases", ZlinkyPhasesViewStrategy],
  ["ll-strategy-view-zlinky-energy", ZlinkyEnergyViewStrategy],
  ["ll-strategy-view-zlinky-details", ZlinkyDetailsViewStrategy],
];

if (typeof customElements !== "undefined") {
  for (const [tag, cls] of REGISTRATIONS) {
    if (!customElements.get(tag)) customElements.define(tag, cls);
  }
}

if (typeof console !== "undefined") {
  console.info(
    `%c ZLINKY-ONE %c v${VERSION} `,
    "background:#03a9f4;color:#fff;font-weight:bold;border-radius:3px 0 0 3px;padding:1px 4px",
    "background:#37474f;color:#fff;border-radius:0 3px 3px 0;padding:1px 4px"
  );
}
