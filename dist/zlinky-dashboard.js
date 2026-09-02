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

export const VERSION = "1.4.0";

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
    "expl.conso_live":
      "Deux courbes sur 6 h : la puissance apparente instantanée (VA, relevée toutes les 15 min) et la charge moyenne par demi-heure (W) telle que la voit votre fournisseur. Survolez les points pour lire les valeurs.",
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
      "- Les index EASF semblent arrondis à l'entier : passez l'option z2m `kWh_precision` à **3** pour des deltas quotidiens précis.",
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
    "sub.src_grid": "grille du {date} · source EDF · indicatif",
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
    "price.src_grid": "Source : grille EDF Tarif Bleu du {date} ([PDF]({url})) · indicatif",
    "price.src_bundled": "Source : grille embarquée du {date} ([PDF]({url})) · indicatif",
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
    "expl.conso_live":
      "Two traces over 6 h: the instantaneous apparent power (VA, read every 15 min) and the 30-minute average load (W) as your supplier sees it. Hover the points to read values.",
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
      "- EASF indexes look integer-rounded: set the z2m option `kWh_precision` to **3** for accurate daily deltas.",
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
    "sub.src_grid": "EDF grid of {date} · indicative",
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
    "price.src_grid": "Source: EDF Tarif Bleu grid of {date} ([PDF]({url})) · indicative",
    "price.src_bundled": "Source: bundled grid of {date} ([PDF]({url})) · indicative",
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
  if (ngtf.includes("SUPER CREUSES")) return "hchp+";
  if (ngtf.includes("PLEINE") && ngtf.includes("CREUSE")) return "hchp";
  if (ngtf.includes("BASE")) return "base";
  const ltarf = st(map.current_price).toUpperCase();
  if (/BLEU|BLANC|ROUGE/.test(ltarf)) return "tempo";
  // singular AND plural spellings ("HEURE CREUSE" / "HEURES CREUSES") are seen in the wild
  if (/HEURES? (CREUSES?|PLEINES?)|^HC\b|^HP\b/.test(ltarf)) return "hchp";
  if (ltarf.trim() === "BASE") return "base";
  const nz = (n) => parseFloat(st(map[`current_tier${n}_summ_delivered`])) > 0;
  // TEMPO is the only common contract using EASF05/06; EASF01-04 alone can be
  // ZEN Flex or SEM WE (research-zlinky-tic §tariff-exclusions) -> "unknown".
  if (nz(5) || nz(6)) return "tempo";
  if (nz(3) || nz(4)) return "unknown";
  if (nz(2)) return "hchp";
  if (nz(1)) return "base";
  return "unknown";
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
  "fr-edf-tarif-bleu": {"schema":1,"supplier":"EDF","offer":"Tarif Bleu","regulated":true,"currency":"EUR","taxes_included":true,"source_url":"https://particulier.edf.fr/content/dam/2-Actifs/Documents/Offres/Grille_prix_Tarif_Bleu.pdf","applicable_from":"2026-08-01","options":{"BASE":{"ngtf":["BASE"],"index_map":{"EASF01":"BASE"},"by_kva":{"3":{"subscription_eur_month":12.13,"kwh_eur":{"BASE":0.2001}},"6":{"subscription_eur_month":15.86,"kwh_eur":{"BASE":0.2001}},"9":{"subscription_eur_month":19.88,"kwh_eur":{"BASE":0.1985}},"12":{"subscription_eur_month":23.76,"kwh_eur":{"BASE":0.1985}},"15":{"subscription_eur_month":27.4,"kwh_eur":{"BASE":0.1985}},"18":{"subscription_eur_month":31.14,"kwh_eur":{"BASE":0.1985}},"24":{"subscription_eur_month":39.14,"kwh_eur":{"BASE":0.1985}},"30":{"subscription_eur_month":46.47,"kwh_eur":{"BASE":0.1985}},"36":{"subscription_eur_month":53.88,"kwh_eur":{"BASE":0.1985}}}},"HCHP":{"ngtf":["H PLEINE/CREUSE"],"index_map":{"EASF01":"HC","EASF02":"HP"},"by_kva":{"3":{"subscription_eur_month":12.13,"kwh_eur":{"HP":0.2142,"HC":0.1589}},"6":{"subscription_eur_month":15.86,"kwh_eur":{"HP":0.2142,"HC":0.1589}},"9":{"subscription_eur_month":19.88,"kwh_eur":{"HP":0.2142,"HC":0.1589}},"12":{"subscription_eur_month":23.76,"kwh_eur":{"HP":0.2142,"HC":0.1589}},"15":{"subscription_eur_month":27.4,"kwh_eur":{"HP":0.2142,"HC":0.1589}},"18":{"subscription_eur_month":31.14,"kwh_eur":{"HP":0.2142,"HC":0.1589}},"24":{"subscription_eur_month":39.14,"kwh_eur":{"HP":0.2142,"HC":0.1589}},"30":{"subscription_eur_month":46.47,"kwh_eur":{"HP":0.2142,"HC":0.1589}},"36":{"subscription_eur_month":53.88,"kwh_eur":{"HP":0.2142,"HC":0.1589}}}},"TEMPO":{"ngtf":["TEMPO"],"index_map":{"EASF01":"HC_BLEU","EASF02":"HP_BLEU","EASF03":"HC_BLANC","EASF04":"HP_BLANC","EASF05":"HC_ROUGE","EASF06":"HP_ROUGE"},"by_kva":{"6":{"subscription_eur_month":15.8,"kwh_eur":{"HC_BLEU":0.1356,"HP_BLEU":0.1654,"HC_BLANC":0.1536,"HP_BLANC":0.1921,"HC_ROUGE":0.1615,"HP_ROUGE":0.7295}},"9":{"subscription_eur_month":19.7,"kwh_eur":{"HC_BLEU":0.1356,"HP_BLEU":0.1654,"HC_BLANC":0.1536,"HP_BLANC":0.1921,"HC_ROUGE":0.1615,"HP_ROUGE":0.7295}},"12":{"subscription_eur_month":23.5,"kwh_eur":{"HC_BLEU":0.1356,"HP_BLEU":0.1654,"HC_BLANC":0.1536,"HP_BLANC":0.1921,"HC_ROUGE":0.1615,"HP_ROUGE":0.7295}},"15":{"subscription_eur_month":27.01,"kwh_eur":{"HC_BLEU":0.1356,"HP_BLEU":0.1654,"HC_BLANC":0.1536,"HP_BLANC":0.1921,"HC_ROUGE":0.1615,"HP_ROUGE":0.7295}},"18":{"subscription_eur_month":30.69,"kwh_eur":{"HC_BLEU":0.1356,"HP_BLEU":0.1654,"HC_BLANC":0.1536,"HP_BLANC":0.1921,"HC_ROUGE":0.1615,"HP_ROUGE":0.7295}},"24":{"subscription_eur_month":38.21,"kwh_eur":{"HC_BLEU":0.1356,"HP_BLEU":0.1654,"HC_BLANC":0.1536,"HP_BLANC":0.1921,"HC_ROUGE":0.1615,"HP_ROUGE":0.7295}},"30":{"subscription_eur_month":45.82,"kwh_eur":{"HC_BLEU":0.1356,"HP_BLEU":0.1654,"HC_BLANC":0.1536,"HP_BLANC":0.1921,"HC_ROUGE":0.1615,"HP_ROUGE":0.7295}},"36":{"subscription_eur_month":53.76,"kwh_eur":{"HC_BLEU":0.1356,"HP_BLEU":0.1654,"HC_BLANC":0.1536,"HP_BLANC":0.1921,"HC_ROUGE":0.1615,"HP_ROUGE":0.7295}}}}},"extracted_at":"2026-09-02T07:59:55Z"},
};
/* @tariffs-end */
const BUNDLED_GRID = BUNDLED_TARIFFS["fr-edf-tarif-bleu"];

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
      const v = parseFloat(states[f.entity_energy_price].state);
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
    const o = {};
    if (byTier[1] !== undefined) o.hc = byTier[1];
    if (byTier[2] !== undefined) o.hp = byTier[2];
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
const pickNewest = (a, b) => (!a ? b : !b ? a : (String(b.json.applicable_from) > String(a.json.applicable_from) ? b : a));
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
  return pickNewest(readTariffCache(io, url), bundled);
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
    return resolvePrices(ctx, { energy, grid });
  } catch (err) {
    const userPrices = options.prices !== undefined && options.prices !== null;
    return resolvePrices(ctx, { energy: null, grid: gridWanted(options, discovery.tariff) && !userPrices ? fallbackGrid(io, tariffUrlOf(options)) : null });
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
export const NONACTIVE_CACHE_KEY = "zlinky_one_nonactive_v1";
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
const slotEndOf = (t) => {
  const r = t % SLOT_MS;
  return t - r + (r > SLOT_MS - SLOT_SNAP_MS ? SLOT_MS : 0);
};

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
  const bySlot = new Map();
  let prev = null;
  for (const r of historyRows(ccasnRows)) {
    const changed = r.v !== prev;
    prev = r.v;
    if (!changed || r.v === null || !(r.v > 0)) continue;
    const end = slotEndOf(r.t);
    const sMean = timeWeightedMean(xs, ys, end - SLOT_MS, end);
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
  const valid = slots.length >= NONACTIVE_MIN_SLOTS && nMed > 0 && (nP75 - nP25) / nMed <= NONACTIVE_MAX_IQR;
  return {
    n: valid ? round1(nMed) : 0,
    valid,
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

export const KNOWN_OPTIONS = new Set([
  "type", "device_id", "entities", "language", "tariff", "phases",
  "use_mini_graph", "use_plotly", "use_mushroom", "use_card_mod", "gauge_max", "tempo_entity", "prices",
  "rte_tempo_prefix", "views", "title", "use_sections", "dep_wait_ms",
  "non_active_var", "active_power_entity",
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
  if (m.current_price) lines.push(`## {{ states('${m.current_price}') }}`);
  else if (m.current_tarif) lines.push(`## {{ states('${m.current_tarif}') }}`);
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
  if (m.current_index_tarif) info.push(`${t("tariff.current_index")} : n°{{ states('${m.current_index_tarif}') }}`);
  if (m.current_tarif) {
    let c = `${t("tariff.contract")} : {{ states('${m.current_tarif}') }}`;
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
    let c = `${t("tariff.contract")} : {{ states('${m.current_tarif}') }}`;
    // is_number guard: PREF 'unavailable' (meter offline) must not render
    // "(unavailable kVA)" verbatim — drop the suffix instead.
    if (m.available_power) {
      c += `{% if states('${m.available_power}') | is_number %} ({{ states('${m.available_power}') }} kVA){% endif %}`;
    }
    info.push(c);
  }
  if (m.current_index_tarif) info.push(`${t("tariff.current_index")} n°{{ states('${m.current_index_tarif}') }}`);
  let iconColor = "blue";
  if (d.tariff === "tempo") iconColor = tempoColorJinjaFromLtarf(eid);
  else if (d.tariff === "hchp" || d.tariff === "hchp+") {
    iconColor = `{% set l = states('${eid}') | upper %}{{ 'teal' if 'HC' in l or 'CREUSE' in l else 'amber' }}`;
  }
  return {
    type: "custom:mushroom-template-card",
    entity: eid,
    primary: `{{ states('${eid}') }}`,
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
          secondary: `{{ states('${m[f.prop]}') }}${f.unit ?? ""}\n${f.expl}`,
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
    lines.push(`**${f.label}** : {{ states('${m[f.prop]}') }}${f.unit ?? ""}  `);
    lines.push(`*${f.expl}*`, "");
  }
  return { type: "markdown", title: `🪪 ${t("group.identity_card")}`, content: lines.join("\n") };
}

/** Details "Mon cycle Tempo" (tempo + RTE Tempo only): days placed vs the
 *  official yearly quotas (300 blue / 43 white / 22 red, cycle Sep 1 -> Aug 31)
 *  with true colors, plus the next cycle reset as a relative date.
 */
function tempoCycleCard(ctx) {
  const { discovery: d, deps, t } = ctx;
  const rte = d.rte;
  if (d.tariff !== "tempo" || !rte || !rte.present) return null;
  const e = rte.entities;
  const QUOTA = { bleu: 300, blanc: 43, rouge: 22 };
  const MUSH_COLOR = { bleu: "blue", blanc: "grey", rouge: "red" };
  const EMOJI = { bleu: "🔵", blanc: "⚪", rouge: "🔴" };
  const colors = ["bleu", "blanc", "rouge"].filter((c) => e.joursPlaces[c]);
  if (!colors.length && !e.reinit) return null;
  // Absolute date + a localized "dans N jour(s)" — time_until() is skipped on
  // purpose: HA renders its output in English only ("2 days" on a fr UI).
  const reinitJinja = e.reinit
    ? `{% set r = states('${e.reinit}') | as_datetime %}` +
      `{% if r %}{{ (r | as_local).strftime('%d/%m/%Y') }}` +
      `{% set dj = ((r - now()).total_seconds() / 86400) | round(0, 'ceil') | int %}` +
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
      { date: fmtDate(gm.applicable_from, lang), url: gm.source_url }));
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
    srcLine = t(pricing.source === "grid" ? "sub.src_grid" : "sub.src_bundled", { date });
    // markdown variant: turn « source EDF » into a link to the PDF grid
    srcMd = pricing.source === "grid"
      ? srcLine.replace(/source EDF|EDF grid/, (w) => `[${w}](${gm.source_url})`)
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
  const n = nonActiveOf(ctx);
  if (m.available_power) lines.push(`{% set pref = states('${m.available_power}') | float(0) * 1000 %}`);
  const rec = (eid, label) =>
    `**${label}** : ${wattsVaLabelJinja(eid, n)}` +
    (m.available_power
      ? `{% if pref > 0 %} — {{ (100 * states('${eid}') | float(0) / pref) | round }} % ${t("records.of_pref")}{% endif %}`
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
  n > 0
    ? `{% set s = states('${sEid}') %}{{ (([ (s | float)**2 - ${n}**2, 0 ] | max) | sqrt | round) if is_number(s) else '${JINJA_DASH}' }}`
    : `{% set s = states('${sEid}') %}{{ (s | float | round) if is_number(s) else '${JINJA_DASH}' }}`;

/** "≈ NNN W" for a VA entity — prefix and unit INSIDE the conditional, so an
 *  unavailable / unknown sensor renders a bare "—" (never "≈ — W"). */
const wattsLabelJinja = (sEid, n) =>
  n > 0
    ? `{% set s = states('${sEid}') %}{{ ('≈ ' ~ (([ (s | float)**2 - ${n}**2, 0 ] | max) | sqrt | round) ~ ' W') if is_number(s) else '${JINJA_DASH}' }}`
    : `{% set s = states('${sEid}') %}{{ ('≈ ' ~ (s | float | round) ~ ' W') if is_number(s) else '${JINJA_DASH}' }}`;

/** "≈ NNN W (NNN VA)" for a VA entity, a single "—" when unavailable. */
const wattsVaLabelJinja = (sEid, n) => {
  const w = n > 0 ? `(([ (v | float)**2 - ${n}**2, 0 ] | max) | sqrt | round)` : `(v | float | round)`;
  return `{% set v = states('${sEid}') %}{{ ('≈ ' ~ ${w} ~ ' W (' ~ (v | int) ~ ' VA)') if is_number(v) else '${JINJA_DASH}' }}`;
};

/** Primary text of a live power card: "≈ NNN W" (model) or "NNN W" (sensor);
 *  both render "—" when the source entity is unavailable / unknown. */
function wattsPrimaryJinja(ctx, sEid) {
  const pe = ctx.discovery.activePowerEntity;
  if (pe) return `{% set p = states('${pe}') %}{{ ((p | int) ~ ' W') if is_number(p) else '${JINJA_DASH}' }}`;
  return wattsLabelJinja(sEid, nonActiveOf(ctx));
}

/** Total line of the tri phase card: "≈ NNN W (NNN VA)" (model) or
 *  "NNN W (NNN VA)" (sensor), "—" when any source is unavailable. */
function totalWattsVaJinja(ctx, sEid) {
  const pe = ctx.discovery.activePowerEntity;
  if (!pe) return wattsVaLabelJinja(sEid, nonActiveOf(ctx));
  return `{% set p = states('${pe}') %}{% set v = states('${sEid}') %}` +
    `{{ ((p | int) ~ ' W (' ~ (v | int) ~ ' VA)') if is_number(p) and is_number(v) else '${JINJA_DASH}' }}`;
}

/** Per-phase watts in tri: P̂ᵢ = Sᵢ × (P̂_total / S_total) — proportional
 *  split, the model is only calibrated on the total (documented as such).
 *  Renders "≈ NNN W (NNN VA)" or "—" when the phase / total (/ W sensor)
 *  entity is unavailable or unknown — same guard as the total line. */
function phaseWattsExprJinja(ctx, phaseEid, totalEid) {
  const n = nonActiveOf(ctx);
  const pe = ctx.discovery.activePowerEntity;
  const pTotal = pe
    ? `(p | float)`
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
  const n = nonActiveOf(ctx);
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
    severity: { green: 0, yellow: th.warn, red: th.crit },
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
      `{{ p | int }} VA · ` +
      `{% if p <= ${pref} %}` +
      t("power.share", { pct: "{{ pct }}", kva: pref / 1000, margin: `{{ (${pref} - p) | int }}` }) +
      `{% else %}` +
      t("power.over", { pct: "{{ pct }}", over: `{{ (p - ${pref}) | int }}` }) +
      `{% endif %}`
    : `{{ states('${power}') | int(0) }} VA · ${t("power.no_pref")}`;
  const colorJinja =
    `{% set p = states('${power}') | float(0) %}` +
    `{{ 'red' if p >= ${th.crit} else 'amber' if p >= ${th.warn} else 'green' }}`;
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
      color_thresholds_transition: "smooth",
      color_thresholds: [
        { value: 0, color: RAMP.ok },
        { value: Math.round(0.45 * max), color: RAMP.ok },
        { value: th.warn, color: RAMP.warn },
        { value: th.crit, color: RAMP.crit },
      ],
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
  return ctx.lang === "en" ? `${hh}:${mm}` : `${hh} h ${mm}`;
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
      filters: plotlyWattsFilters(n), line: { width: 2, shape: "hv", color: COLOR_TOTAL } });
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
      filters: [{ fn: COS_PHI_FN }],
    },
  ];
  if (n > 0) {
    entities.push({
      entity: power,
      name: t("trace.cos_model"),
      unit_of_measurement: "",
      line: { width: 1, shape: "hv", dash: "dot", color: COLOR_TOTAL },
      hovertemplate: "%{y:.2f}<extra>%{fullData.name}</extra>",
      filters: [{ map_y_numbers: `y > ${n} ? Math.sqrt(Math.max(0, 1 - ${n} * ${n} / (y * y))) : 0` }],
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
    `          {{ ([ (states('${power}') | float(0))**2 - ${n}**2, 0 ] | max) | sqrt | round }}`,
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
  const n = nonActiveOf(ctx);
  // v1.4 (D0b): SMAXSN is a VA peak; its watts are always the MODEL estimate
  // (no W history behind a peak, even with an active_power_entity).
  const mk = (eid, icon, label) =>
    withCardMod(deps, {
      type: "custom:mushroom-template-card",
      entity: eid,
      primary: wattsLabelJinja(eid, n),
      secondary: prefVA
        ? `{% set pct = (100 * states('${eid}') | float(0) / ${prefVA}) | round %}` +
          `${label} — {{ states('${eid}') | int(0) }} VA · {{ pct }} % ${t("records.of_sub", { kva })}`
        : `${label} — {{ states('${eid}') | int(0) }} VA`,
      // the hero-record sentence (~45 chars) sits in a half-width card: a
      // single-line secondary would ellipsis-truncate it on phone widths
      multiline_secondary: true,
      icon,
      icon_color: prefVA
        ? `{% set pct = 100 * states('${eid}') | float(0) / ${prefVA} %}` +
          `{{ 'green' if pct < 50 else 'orange' if pct < 80 else 'red' }}`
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
  const filters = d.activePowerEntity ? [] : plotlyWattsFilters(nonActiveOf(ctx));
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
    case "hchp":
      return [
        mk("current_tier1_summ_delivered", t("tariff.hc"), "#3182bd"),
        mk("current_tier2_summ_delivered", t("tariff.hp"), "#e6550d"),
      ].filter(Boolean);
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
        return Number(n[1]) % 2 === 1 ? Number(prices.hc) : Number(prices.hp);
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
    const bigNumber = bigNumberPowerCard(ctx);
    const liveCards = [gaugeCard(ctx, { half: Boolean(bigNumber) }), bigNumber].filter(Boolean);
    if (liveCards.length) liveCards.push(captionCard(ctx, wattsExplanation(ctx)));
    liveCards.push(...withCaption(ctx, cosPhiCard(ctx), t("expl.cos_phi")));
    liveCards.push(...withCaption(ctx, heroPowerGraphCard(ctx), t("expl.power_total")));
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
    const hero = tempoHeroCards(ctx);
    if (hero) {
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
    const liveCards = [];
    liveCards.push(...withCaption(ctx, consoLiveCard(ctx), t(d.isTri ? "expl.conso_live_tri" : "expl.conso_live")));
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
    return wrapView([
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
    const costSource = () => {
      const gm = pricing.grid_meta;
      const src = pricing.source === "grid" || pricing.source === "bundled"
        ? t(`src.${pricing.source}`, { date: fmtDate(gm ? gm.applicable_from : "?", lang) })
        : t(`src.${pricing.source}`);
      return `${t("expl.cost")} ${t("expl.cost_source", { src })}`;
    };

    if (ctx.deps.plotly) {
      dailyCards.push(...withCaption(ctx, plotlyEnergyCard(ctx, traces, { monthly: false }), dailyCaption));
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
        if (daily.card) costCards.push(...withCaption(ctx, daily.card, t("expl.daily_cost")));
        const { card: cost, reason } = plotlyCostCard(ctx, traces, { period: "month" });
        if (cost) costCards.push(...withCaption(ctx, cost, costSource()));
        else if (reason === "no_stats") costCards.push(markdownWarning(t, t("warn.cost_needs_stats")));
        else if (reason === "no_priced") {
          costCards.push(markdownWarning(t, t("warn.prices_tariff_mismatch", { tariff: d.tariff })));
        }
      }
    } else {
      dailyCards.push(...withCaption(ctx, builtinEnergyCard(ctx, traces, { monthly: false }), dailyCaption));
      monthlyCards.push(...withCaption(ctx, builtinEnergyCard(ctx, traces, { monthly: true }), t("expl.monthly_bars")));
      if (priced) costCards.push(markdownWarning(t, t("warn.cost_needs_plotly")));
    }
    return wrapView([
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
      hchp: [t("tariff.hc"), t("tariff.hp")],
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
    group(stgeFullDecodeJinja(ctx));
    group(relaysJinja(ctx));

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
    const mDec = /^\d+(?:\.(\d+))?$/.exec(String(easfSample ?? ""));
    if (mDec && (mDec[1] ?? "").length < 3) {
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
