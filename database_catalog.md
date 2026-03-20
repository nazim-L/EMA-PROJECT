# 🗄️ Catalogue Complet de la Base de Données (Projet EMA)

> Ce document contient l'architecture complète de la base de données, organisée par domaines fonctionnels.

## 📂 Domaine : Administration & Structure Géographique

### 📋 Table : `annees`
**Champs (Fields) :**
- id (bigint unsigned) [Primary Key]
- year (int)
- is_active (tinyint(1))
- created_at (timestamp) (Nullable)
- updated_at (timestamp) (Nullable)

---

### 📋 Table : `centres`
**Champs (Fields) :**
- id (bigint unsigned) [Primary Key]
- unite_id (bigint unsigned) [Foreign Key / Index]
- name (varchar(255))
- code (varchar(255))
- wilaya_name (varchar(255)) (Nullable)
- wilaya_code (varchar(255)) (Nullable)
- type (enum('standard','special'))
- created_at (timestamp) (Nullable)
- updated_at (timestamp) (Nullable)

---

### 📋 Table : `communes`
**Champs (Fields) :**
- id (bigint unsigned) [Primary Key]
- centre_id (bigint unsigned) [Foreign Key / Index]
- name (varchar(255))
- code (varchar(255))
- population (int unsigned)
- surface_area (decimal(10,2))
- created_at (timestamp) (Nullable)
- updated_at (timestamp) (Nullable)

---

### 📋 Table : `dg`
**Champs (Fields) :**
- id (bigint unsigned) [Primary Key]
- name (varchar(255))
- code (varchar(255))
- address (text) (Nullable)
- created_at (timestamp) (Nullable)
- updated_at (timestamp) (Nullable)

---

### 📋 Table : `mois`
**Champs (Fields) :**
- id (bigint unsigned) [Primary Key]
- name (varchar(255))
- number (tinyint)
- created_at (timestamp) (Nullable)
- updated_at (timestamp) (Nullable)

---

### 📋 Table : `unites`
**Champs (Fields) :**
- id (bigint unsigned) [Primary Key]
- zone_id (bigint unsigned) [Foreign Key / Index]
- name (varchar(255))
- code (varchar(255))
- is_active (tinyint(1))
- created_at (timestamp) (Nullable)
- updated_at (timestamp) (Nullable)

---

### 📋 Table : `zones`
**Champs (Fields) :**
- id (bigint unsigned) [Primary Key]
- dg_id (bigint unsigned) [Foreign Key / Index]
- name (varchar(255))
- code (varchar(255))
- created_at (timestamp) (Nullable)
- updated_at (timestamp) (Nullable)

---

## 📂 Domaine : Unité Level (Niveau 2) - Collecte, SR, Maintenance & Coûts

### 📋 Table : `u2_collecte_daily`
**Champs (Fields) :**
- id (bigint unsigned) [Primary Key]
- unite_id (bigint unsigned) [Foreign Key / Index]
- centre_id (bigint unsigned) [Foreign Key / Index] (Nullable)
- commune_id (bigint unsigned) [Foreign Key / Index] (Nullable)
- source_level (enum('centre','centre_sr')) [Foreign Key / Index]
- source_table (varchar(255))
- source_id (bigint)
- date_reference (date)
- nb_reclamations_total (int)
- nb_reclamations_traitees (int)
- nb_reclamations_non_traitees (int)
- nature_reclamations (varchar(255)) (Nullable)
- nb_obstructions (int)
- nb_debordements (int)
- nb_obstructions_traitees (int)
- nb_debordements_traitees (int)
- nb_interventions_preventives (int)
- nb_interventions_curatives (int)
- volume_collecte_m3 (decimal(10,2))
- dechets_evacues_m3 (decimal(10,2))
- lineaire_reseau_cure_ml (decimal(10,2))
- taux_curage (decimal(5,2))
- nb_regards_cures (int)
- nb_avaloirs_cures (int)
- caniveaux_cures_ml (decimal(10,2))
- lineaire_gere_km (decimal(10,2))
- dechets_preventives_m3 (decimal(10,2))
- dechets_curatives_m3 (decimal(10,2))
- status (enum('draft','submitted','validated','rejected','signed'))
- validated_by (bigint unsigned) [Foreign Key / Index] (Nullable)
- validated_at (timestamp) (Nullable)
- rejection_reason (text) (Nullable)
- signature_token (text) (Nullable)
- created_at (timestamp) (Nullable)
- updated_at (timestamp) (Nullable)

---

### 📋 Table : `u2_collecte_statique`
**Champs (Fields) :**
- id (bigint unsigned) [Primary Key]
- unite_id (bigint unsigned) [Foreign Key / Index]
- centre_id (bigint unsigned) [Foreign Key / Index] (Nullable)
- commune_id (bigint unsigned) [Foreign Key / Index] (Nullable)
- source_level (enum('centre','centre_sr')) [Foreign Key / Index]
- source_table (varchar(255))
- source_id (bigint)
- month (int) (Nullable)
- year (year) (Nullable)
- date (date) (Nullable)
- population_raccordee (int unsigned)
- population_totale (int unsigned)
- taux_raccordement (decimal(5,2))
- nombre_abonnes (int unsigned)
- nombre_regards (int unsigned)
- nombre_avaloirs (int unsigned)
- nombre_fosses (int unsigned)
- nombre_fosses_septiques (int unsigned)
- nombre_dvo (int unsigned)
- longueur_canalisations_visitable (decimal(10,2))
- longueur_canalisations_non_visitable (decimal(10,2))
- lineaire_gere_km (decimal(10,2))
- status (enum('draft','submitted','validated','rejected','signed'))
- validated_by (bigint unsigned) [Foreign Key / Index] (Nullable)
- validated_at (timestamp) (Nullable)
- rejection_reason (text) (Nullable)
- signature_token (text) (Nullable)
- created_at (timestamp) (Nullable)
- updated_at (timestamp) (Nullable)

---

### 📋 Table : `u2_collecte_travaux`
**Champs (Fields) :**
- id (bigint unsigned) [Primary Key]
- unite_id (bigint unsigned) [Foreign Key / Index]
- centre_id (bigint unsigned) [Foreign Key / Index] (Nullable)
- commune_id (bigint unsigned) [Foreign Key / Index] (Nullable)
- source_level (enum('centre','centre_sr')) (Nullable)
- source_table (varchar(255)) (Nullable)
- source_id (bigint)
- date_reference (date)
- pose_conduites_ml (decimal(10,2))
- regards_realises (int)
- branchements_realises (int)
- nature_prestation (json) (Nullable)
- organisme (varchar(255)) (Nullable)
- montant_ht (decimal(15,2))
- status (enum('draft','submitted','validated','rejected','signed'))
- validated_by (bigint unsigned) [Foreign Key / Index] (Nullable)
- validated_at (timestamp) (Nullable)
- signature_token (text) (Nullable)
- created_at (timestamp) (Nullable)
- updated_at (timestamp) (Nullable)

---

### 📋 Table : `u2_couts_effectifs`
**Champs (Fields) :**
- id (bigint unsigned) [Primary Key]
- unite_id (bigint unsigned) [Foreign Key / Index]
- type (varchar(255))
- month (int)
- year (year)
- status (enum('draft','submitted','validated','rejected','signed'))
- validated_by (bigint unsigned) [Foreign Key / Index] (Nullable)
- created_at (timestamp) (Nullable)
- updated_at (timestamp) (Nullable)
- siege_cadre (int)
- siege_maitrise (int)
- siege_execution (int)
- step_cadre (int)
- step_maitrise (int)
- step_execution (int)
- centres_cadre (int)
- centres_maitrise (int)
- centres_execution (int)
- sr_cadre (int)
- sr_maitrise (int)
- sr_execution (int)
- total_row (int) (Nullable)

---

### 📋 Table : `u2_couts_frais_centres`
**Champs (Fields) :**
- id (bigint unsigned) [Primary Key]
- unite_id (bigint unsigned) [Foreign Key / Index]
- centre_id (bigint)
- month (int)
- year (int)
- source_id (bigint) (Nullable)
- source_level (varchar(255)) (Nullable)
- source_table (varchar(255)) (Nullable)
- date_reference (date) [Foreign Key / Index] (Nullable)
- cost_maintenance_da (decimal(15,2))
- cost_other_da (decimal(15,2))
- cost_personnel_da (decimal(15,2))
- cost_energy_da (decimal(15,2))
- cadre_da (decimal(15,2))
- maitrise_da (decimal(15,2))
- execution_da (decimal(15,2))
- status (enum('draft','submitted','validated','rejected','signed'))
- validated_by (bigint unsigned) [Foreign Key / Index] (Nullable)
- created_at (timestamp) (Nullable)
- updated_at (timestamp) (Nullable)
- frais_personnel_cadre (decimal(15,2))
- frais_personnel_maitrise (decimal(15,2))
- frais_personnel_execution (decimal(15,2))
- achats_materiels_materiaux (decimal(15,2))
- achats_pdr (decimal(15,2))
- achats_outillages (decimal(15,2))
- prestations_exterieures (decimal(15,2))
- carburants_lubrifiants (decimal(15,2))
- epi (decimal(15,2))
- location_sous_traitance (decimal(15,2))
- quincaillerie (decimal(15,2))
- total_general_da (decimal(15,2))

---

### 📋 Table : `u2_couts_frais_sr`
**Champs (Fields) :**
- id (bigint unsigned) [Primary Key]
- unite_id (bigint unsigned) [Foreign Key / Index]
- centre_id (bigint unsigned) [Foreign Key / Index] (Nullable)
- sr_name (varchar(255))
- source_id (bigint)
- month (int)
- year (year)
- status (enum('draft','submitted','validated','rejected','signed'))
- validated_by (bigint unsigned) [Foreign Key / Index] (Nullable)
- created_at (timestamp) (Nullable)
- updated_at (timestamp) (Nullable)
- frais_personnel_cadre (decimal(15,2))
- frais_personnel_maitrise (decimal(15,2))
- frais_personnel_execution (decimal(15,2))
- frais_energie (decimal(15,2))
- achats_pdr (decimal(15,2))
- achats_petit_equipement (decimal(15,2))
- achats_materiels_outillages (decimal(15,2))
- prestations_exterieures (decimal(15,2))
- carburants_lubrifiants (decimal(15,2))
- epi (decimal(15,2))
- quincaillerie (decimal(15,2))
- total_general_da (decimal(15,2))

---

### 📋 Table : `u2_couts_frais_step`
**Champs (Fields) :**
- id (bigint unsigned) [Primary Key]
- unite_id (bigint unsigned) [Foreign Key / Index]
- step_name (varchar(255))
- step_code (varchar(255)) (Nullable)
- cost_personnel_da (decimal(15,2))
- cost_energy_da (decimal(15,2))
- cost_maintenance_da (decimal(15,2))
- cost_chemicals_da (decimal(15,2))
- cost_other_da (decimal(15,2))
- cadre_da (decimal(15,2))
- maitrise_da (decimal(15,2))
- execution_da (decimal(15,2))
- energie_facture_da (decimal(15,2))
- pieces_rechanges_da (decimal(15,2))
- petit_equipement_da (decimal(15,2))
- materiel_outillage_da (decimal(15,2))
- prestations_exterieures_da (decimal(15,2))
- produits_chimiques_da (decimal(15,2))
- reactifs_labo_da (decimal(15,2))
- carburants_lubrifiants_da (decimal(15,2))
- epi_da (decimal(15,2))
- quincaillerie_da (decimal(15,2))
- total_da (decimal(15,2)) (Nullable)
- month (int)
- year (year)
- status (enum('draft','submitted','validated','rejected','signed'))
- validated_by (bigint unsigned) [Foreign Key / Index] (Nullable)
- created_at (timestamp) (Nullable)
- updated_at (timestamp) (Nullable)

---

### 📋 Table : `u2_energie_sr`
**Champs (Fields) :**
- id (bigint unsigned) [Primary Key]
- unite_id (bigint unsigned) [Foreign Key / Index]
- station_relevage_name (varchar(255))
- sr_code (varchar(255)) (Nullable)
- pmd_kw (decimal(10,2))
- energie_active_kwh (decimal(12,2))
- energie_reactive_kvarh (decimal(12,2))
- pma_kw (decimal(10,2))
- rapport_q_p (decimal(8,3))
- montant_facture_da (decimal(15,2))
- taux_consommation_kwh_m3 (decimal(10,3))
- month (int)
- year (year)
- status (enum('draft','submitted','validated','rejected','signed'))
- validated_by (bigint unsigned) [Foreign Key / Index] (Nullable)
- created_at (timestamp) (Nullable)
- updated_at (timestamp) (Nullable)

---

### 📋 Table : `u2_energie_step`
**Champs (Fields) :**
- id (bigint unsigned) [Primary Key]
- unite_id (bigint unsigned) [Foreign Key / Index]
- station_epuration_name (varchar(255))
- station_code (varchar(255)) (Nullable)
- pmd_kw (decimal(10,2))
- energie_active_kwh (decimal(12,2))
- energie_reactive_kvarh (decimal(12,2))
- pma_kw (decimal(10,2))
- rapport_q_p (decimal(8,3))
- montant_facture_da (decimal(15,2))
- taux_consommation_kwh_m3 (decimal(10,3))
- month (int)
- year (year)
- status (enum('draft','submitted','validated','rejected','signed'))
- validated_by (bigint unsigned) [Foreign Key / Index] (Nullable)
- created_at (timestamp) (Nullable)
- updated_at (timestamp) (Nullable)

---

### 📋 Table : `u2_maintenance_bilan`
**Champs (Fields) :**
- id (bigint unsigned) [Primary Key]
- unite_id (bigint unsigned) [Foreign Key / Index]
- step_sr_name (varchar(255))
- ouvrage (varchar(255)) (Nullable)
- lieu_intervention (varchar(255)) (Nullable)
- designation_operation (varchar(255)) (Nullable)
- nature_intervention (enum('preventive','curative'))
- causes (text) (Nullable)
- couts_directs_da (decimal(15,2))
- observations (text) (Nullable)
- month (int)
- year (year)
- status (enum('draft','submitted','validated','rejected','signed'))
- validated_by (bigint unsigned) [Foreign Key / Index] (Nullable)
- created_at (timestamp) (Nullable)
- updated_at (timestamp) (Nullable)

---

### 📋 Table : `u2_moyens_materiels`
**Champs (Fields) :**
- id (bigint unsigned) [Primary Key]
- unite_id (bigint unsigned) [Foreign Key / Index]
- month (int)
- year (year)
- moyen_type (varchar(255))
- centre_total (int)
- centre_panne (int)
- step_total (int)
- step_panne (int)
- sr_total (int)
- sr_panne (int)
- created_at (timestamp) (Nullable)
- updated_at (timestamp) (Nullable)

---

### 📋 Table : `u2_points_noirs`
**Champs (Fields) :**
- id (bigint unsigned) [Primary Key]
- unite_id (bigint unsigned) [Foreign Key / Index]
- centre_id (bigint unsigned) [Foreign Key / Index] (Nullable)
- commune_id (bigint unsigned) [Foreign Key / Index] (Nullable)
- source_level (enum('centre','centre_sr')) [Foreign Key / Index]
- source_table (varchar(255))
- source_id (bigint)
- date (date) (Nullable)
- commune (varchar(255)) (Nullable)
- agglomeration (varchar(255)) (Nullable)
- adresse (varchar(255)) (Nullable)
- latitude (decimal(10,8)) (Nullable)
- longitude (decimal(11,8)) (Nullable)
- nb_points_noirs (int)
- nature (varchar(255)) (Nullable)
- date_debut (date) (Nullable)
- frequence (varchar(255)) (Nullable)
- impact (varchar(255)) (Nullable)
- action_entreprise (text) (Nullable)
- action_a_entreprendre (text) (Nullable)
- estimation_cout_ht (decimal(15,2)) (Nullable)
- status (enum('draft','submitted','validated','rejected','signed'))
- validated_by (bigint unsigned) [Foreign Key / Index] (Nullable)
- validated_at (timestamp) (Nullable)
- signature_token (text) (Nullable)
- created_at (timestamp) (Nullable)
- updated_at (timestamp) (Nullable)

---

### 📋 Table : `u2_ratios_exploitation`
**Champs (Fields) :**
- id (bigint unsigned) [Primary Key]
- unite_id (bigint unsigned) [Foreign Key / Index]
- month (int)
- year (int)
- volume_epure_m3 (decimal(15,2))
- volume_releve_m3 (decimal(15,2))
- volume_collecte_m3 (decimal(15,2))
- status (enum('draft','validated'))
- validated_by (bigint unsigned) [Foreign Key / Index] (Nullable)
- created_at (timestamp) (Nullable)
- updated_at (timestamp) (Nullable)

---

### 📋 Table : `u2_sr_arrets`
**Champs (Fields) :**
- id (bigint unsigned) [Primary Key]
- unite_id (bigint unsigned) [Foreign Key / Index]
- centre_id (bigint unsigned) [Foreign Key / Index] (Nullable)
- commune_id (bigint unsigned) [Foreign Key / Index] (Nullable)
- u2_sr_statique_id (bigint unsigned) [Foreign Key / Index]
- source_level (varchar(255))
- source_table (varchar(255))
- source_id (bigint)
- nom_sr (varchar(255))
- localisation (varchar(255)) (Nullable)
- date_arret (datetime)
- motifs (varchar(255))
- impact (text) (Nullable)
- actions_entreprises (text) (Nullable)
- date_previsionnelle_remise (date) (Nullable)
- status (enum('draft','submitted','validated','rejected','signed'))
- validated_by (bigint unsigned) [Foreign Key / Index] (Nullable)
- validated_at (timestamp) (Nullable)
- signature_token (text) (Nullable)
- rejection_reason (bigint) (Nullable)
- created_at (timestamp) (Nullable)
- updated_at (timestamp) (Nullable)

---

### 📋 Table : `u2_sr_diagnostics`
**Champs (Fields) :**
- id (bigint unsigned) [Primary Key]
- unite_id (bigint unsigned) [Foreign Key / Index]
- u2_sr_statique_id (bigint unsigned) [Foreign Key / Index]
- nom_sr (varchar(255))
- commune (varchar(255)) (Nullable)
- adresse (varchar(255)) (Nullable)
- ouvrage (varchar(255)) (Nullable)
- equipement (varchar(255)) (Nullable)
- quantite (int)
- caracteristiques_marque (varchar(255)) (Nullable)
- etat_detaille (text) (Nullable)
- status (enum('draft','submitted','validated','rejected','signed'))
- created_by (bigint unsigned) [Foreign Key / Index] (Nullable)
- created_at (timestamp) (Nullable)
- updated_at (timestamp) (Nullable)

---

### 📋 Table : `u2_sr_exploitation`
**Champs (Fields) :**
- id (bigint unsigned) [Primary Key]
- unite_id (bigint unsigned) [Foreign Key / Index]
- u2_sr_statique_id (bigint unsigned) [Foreign Key / Index] (Nullable)
- source_level (varchar(255))
- source_id (bigint)
- nom_sr (varchar(255)) (Nullable)
- date (date) (Nullable)
- source_table (varchar(255))
- volume_releve_m3 (decimal(12,2))
- dechets_extraits_m3 (decimal(10,2))
- energie_kwh (decimal(12,2))
- month (int)
- year (year)
- status (enum('draft','submitted','validated','rejected','signed'))
- validated_by (bigint unsigned) [Foreign Key / Index] (Nullable)
- validated_at (timestamp) (Nullable)
- signature_token (text) (Nullable)
- rejection_reason (text) (Nullable)
- created_at (timestamp) (Nullable)
- updated_at (timestamp) (Nullable)

---

### 📋 Table : `u2_sr_highlights`
**Champs (Fields) :**
- id (bigint unsigned) [Primary Key]
- unite_id (bigint unsigned) [Foreign Key / Index]
- centre_id (bigint unsigned) [Foreign Key / Index] (Nullable)
- commune_id (bigint unsigned) [Foreign Key / Index] (Nullable)
- source_id (bigint)
- date (date) (Nullable)
- source_level (varchar(255))
- source_table (varchar(255))
- month (int)
- year (year)
- sr_transferees (json) (Nullable)
- sr_declassees (json) (Nullable)
- sr_delocalisees (json) (Nullable)
- rehabilitation_data (json) (Nullable)
- status (enum('draft','submitted','validated','rejected','signed'))
- validated_by (bigint unsigned) [Foreign Key / Index] (Nullable)
- validated_at (timestamp) (Nullable)
- signature_token (text) (Nullable)
- rejection_reason (text) (Nullable)
- created_at (timestamp) (Nullable)
- updated_at (timestamp) (Nullable)

---

### 📋 Table : `u2_sr_statique`
**Champs (Fields) :**
- id (bigint unsigned) [Primary Key]
- unite_id (bigint unsigned) [Foreign Key / Index]
- source_level (varchar(255)) [Foreign Key / Index]
- source_table (varchar(255))
- source_id (bigint)
- nom_sr (varchar(255))
- localisation (varchar(255)) (Nullable)
- annee_service (year) (Nullable)
- annee_transfert_ona (year) (Nullable)
- etat (varchar(255)) (Nullable)
- nb_pompes_n_plus_1 (int)
- p1_hmt (decimal(8,2)) (Nullable)
- p1_debit (decimal(10,2)) (Nullable)
- p1_puissance (decimal(10,2)) (Nullable)
- p2_hmt (decimal(8,2)) (Nullable)
- p2_debit (decimal(10,2)) (Nullable)
- p2_puissance (decimal(10,2)) (Nullable)
- p3_hmt (decimal(8,2)) (Nullable)
- p3_debit (decimal(10,2)) (Nullable)
- p3_puissance (decimal(10,2)) (Nullable)
- p4_hmt (decimal(8,2)) (Nullable)
- p4_debit (decimal(10,2)) (Nullable)
- p4_puissance (decimal(10,2)) (Nullable)
- hmt_m (decimal(8,2)) (Nullable)
- debit_nominal_ls (decimal(10,2)) (Nullable)
- puissance_installee_kw (decimal(10,2)) (Nullable)
- nb_pompes_arret (int)
- nb_pompes_marche (int)
- type_pompage (varchar(255)) (Nullable)
- destination_eaux (varchar(255)) (Nullable)
- impact (varchar(255)) (Nullable)
- status (enum('draft','submitted','validated','rejected','signed'))
- validated_by (bigint unsigned) [Foreign Key / Index] (Nullable)
- validated_at (timestamp) (Nullable)
- signature_token (text) (Nullable)
- created_at (timestamp) (Nullable)
- updated_at (timestamp) (Nullable)

---

### 📋 Table : `u2_weekly_curative`
**Champs (Fields) :**
- id (bigint unsigned) [Primary Key]
- unite_id (bigint unsigned) [Foreign Key / Index]
- centre_id (bigint unsigned) [Foreign Key / Index] (Nullable)
- commune_id (bigint unsigned) [Foreign Key / Index] (Nullable)
- source_level (enum('centre','centre_sr')) (Nullable)
- source_table (varchar(255)) (Nullable)
- source_id (bigint)
- week_number (int)
- year (year)
- wilaya_code (varchar(255)) (Nullable)
- wilaya_name (varchar(255)) (Nullable)
- nb_communes (int)
- nature_incident (text) (Nullable)
- mesures_prises (text) (Nullable)
- dechets_evacues_m3 (decimal(10,2))
- epuisement_eaux_m3 (decimal(10,2))
- realisation (decimal(5,2))
- nb_interventions_faites (int)
- nb_interventions_prevues (int)
- nb_cadres (int)
- nb_agents (int)
- moyens_materiels (json) (Nullable)
- status (enum('draft','submitted','validated','rejected','signed'))
- validated_by (bigint unsigned) [Foreign Key / Index] (Nullable)
- validated_at (timestamp) (Nullable)
- signature_token (text) (Nullable)
- created_at (timestamp) (Nullable)
- updated_at (timestamp) (Nullable)

---

### 📋 Table : `u2_weekly_preventive`
**Champs (Fields) :**
- id (bigint unsigned) [Primary Key]
- unite_id (bigint unsigned) [Foreign Key / Index]
- centre_id (bigint unsigned) [Foreign Key / Index] (Nullable)
- commune_id (bigint unsigned) [Foreign Key / Index] (Nullable)
- source_level (enum('centre','centre_sr')) (Nullable)
- source_table (varchar(255)) (Nullable)
- source_id (bigint)
- week_number (int)
- year (year)
- wilaya_code (varchar(255)) (Nullable)
- wilaya_name (varchar(255)) (Nullable)
- nb_communes (int)
- lineaire_cure_ml (decimal(10,2))
- nb_regards_cures (int)
- nb_avaloirs_cures (int)
- realisation (decimal(5,2))
- nb_interventions_prevues (int)
- nb_interventions_faites (int)
- caniveaux_cures_ml (decimal(10,2))
- dechets_evacues_m3 (decimal(10,2))
- epuisement_eaux_m3 (decimal(10,2))
- nb_cadres (int)
- nb_agents (int)
- moyens_materiels (json) (Nullable)
- status (enum('draft','submitted','validated','rejected','signed'))
- validated_by (bigint unsigned) [Foreign Key / Index] (Nullable)
- validated_at (timestamp) (Nullable)
- signature_token (text) (Nullable)
- created_at (timestamp) (Nullable)
- updated_at (timestamp) (Nullable)

---

## 📂 Domaine : Centre Level (Niveau 1) - Exploitation Régulière

### 📋 Table : `daily_frais`
**Champs (Fields) :**
- id (bigint unsigned) [Primary Key]
- daily_id (bigint unsigned) [Foreign Key / Index]
- achats_materiels_materiaux (decimal(15,2))
- achats_pdr (decimal(15,2))
- achats_outillages (decimal(15,2))
- prestations_exterieures (decimal(15,2))
- carburants_lubrifiants (decimal(15,2))
- epi (decimal(15,2))
- location_sous_traitance (decimal(15,2))
- quincaillerie (decimal(15,2))
- created_at (timestamp) (Nullable)
- updated_at (timestamp) (Nullable)

---

### 📋 Table : `daily_interventions`
**Champs (Fields) :**
- id (bigint unsigned) [Primary Key]
- daily_id (bigint unsigned) [Foreign Key / Index]
- nb_reclamations_total (int)
- nature_reclamations (enum('prive','public','prive_public')) (Nullable)
- nb_reclamations_traitees (int)
- nb_reclamations_non_traitees (int)
- nb_obstructions (int)
- nb_debordements (int)
- nb_obstructions_traitees (int)
- nb_debordements_traitees (int)
- nb_interventions_preventives (int)
- nb_interventions_curatives (int)
- lineaire_gere_km (decimal(10,2))
- lineaire_reseau_cure_ml (decimal(10,2))
- taux_curage (decimal(5,2))
- nb_regards_cures (int)
- nb_avaloirs_cures (int)
- caniveaux_cures_ml (decimal(10,2))
- volume_collecte_m3 (decimal(10,2))
- dechets_evacues_m3 (decimal(10,2))
- dechets_preventives_m3 (decimal(10,2))
- dechets_curatives_m3 (decimal(10,2))
- created_at (timestamp) (Nullable)
- updated_at (timestamp) (Nullable)

---

### 📋 Table : `daily_travaux`
**Champs (Fields) :**
- id (bigint unsigned) [Primary Key]
- daily_id (bigint unsigned) [Foreign Key / Index]
- pose_conduites_ml (decimal(10,2))
- regards_realises (int)
- branchements_realises (int)
- nature_prestation (json) (Nullable)
- organisme (varchar(255)) (Nullable)
- montant (decimal(15,2))
- created_at (timestamp) (Nullable)
- updated_at (timestamp) (Nullable)

---

### 📋 Table : `point_noirs`
**Champs (Fields) :**
- id (bigint unsigned) [Primary Key]
- centre_id (bigint unsigned) [Foreign Key / Index]
- commune_id (bigint unsigned) [Foreign Key / Index]
- latitude (decimal(10,8))
- longitude (decimal(11,8))
- nature (varchar(255))
- date_debut (date) (Nullable)
- frequence (varchar(255)) (Nullable)
- impact (varchar(255)) (Nullable)
- action_entreprise (text) (Nullable)
- estimation_cout_ht (decimal(15,2)) (Nullable)
- created_at (timestamp) (Nullable)
- updated_at (timestamp) (Nullable)

---

### 📋 Table : `weekly_curative`
**Champs (Fields) :**
- id (bigint unsigned) [Primary Key]
- weekly_id (bigint unsigned) [Foreign Key / Index]
- wilaya_code (varchar(255)) (Nullable)
- wilaya_name (varchar(255)) (Nullable)
- nb_communes (int)
- nature_incident (text) (Nullable)
- mesures_prises (text) (Nullable)
- nb_reclamations_total (int)
- nb_reclamations_traitees (int)
- nb_obstructions (int)
- nb_obstructions_traitees (int)
- nb_debordements (int)
- nb_debordements_traitees (int)
- nb_interventions_curatives (int)
- dechets_evacues_m3 (decimal(10,2))
- epuisement_eaux_m3 (decimal(10,2))
- nb_cadres (int)
- nb_agents (int)
- moyens_materiels (json) (Nullable)
- created_at (timestamp) (Nullable)
- updated_at (timestamp) (Nullable)

---

### 📋 Table : `weekly_preventive`
**Champs (Fields) :**
- id (bigint unsigned) [Primary Key]
- weekly_id (bigint unsigned) [Foreign Key / Index]
- wilaya_code (varchar(255)) (Nullable)
- wilaya_name (varchar(255)) (Nullable)
- nb_communes (int)
- lineaire_cure_ml (decimal(10,2))
- nb_regards_cures (int)
- nb_avaloirs_cures (int)
- caniveaux_cures_ml (decimal(10,2))
- dechets_evacues_m3 (decimal(10,2))
- nb_visites_ouvrages (int)
- nb_cadres (int)
- nb_agents (int)
- moyens_materiels (json) (Nullable)
- observations (text) (Nullable)
- created_at (timestamp) (Nullable)
- updated_at (timestamp) (Nullable)

---

## 📂 Domaine : Consolidation Centre-Commune

### 📋 Table : `centre_commune_daily`
**Champs (Fields) :**
- id (bigint unsigned) [Primary Key]
- centre_id (bigint unsigned) [Foreign Key / Index]
- commune_id (bigint unsigned) [Foreign Key / Index]
- date (date)
- status (enum('draft','submitted','validated','rejected'))
- is_locked (tinyint(1))
- created_by (bigint unsigned) [Foreign Key / Index]
- validated_by (bigint unsigned) [Foreign Key / Index] (Nullable)
- created_at (timestamp) (Nullable)
- updated_at (timestamp) (Nullable)
- submitted_by (bigint unsigned) [Foreign Key / Index] (Nullable)
- submitted_at (timestamp) [Foreign Key / Index] (Nullable)
- signature_hash (varchar(64)) [Foreign Key / Index] (Nullable)

---

### 📋 Table : `centre_commune_statics`
**Champs (Fields) :**
- id (bigint unsigned) [Primary Key]
- centre_id (bigint unsigned) [Foreign Key / Index]
- commune_id (bigint unsigned) [Foreign Key / Index]
- secteur_assainissement (varchar(255)) (Nullable)
- population_raccordee (int unsigned)
- population_totale (int unsigned)
- taux_raccordement (decimal(5,2))
- nombre_abonnes (int unsigned)
- nombre_regards (int unsigned)
- nombre_avaloirs (int unsigned)
- nombre_fosses (int unsigned)
- nombre_fosses_septiques (int unsigned)
- nombre_dvo (int unsigned)
- longueur_canalisations_visitable (decimal(10,2))
- longueur_canalisations_non_visitable (decimal(10,2))
- lineaire_gere_km (decimal(10,2))
- created_at (timestamp) (Nullable)
- updated_at (timestamp) (Nullable)

---

## 📂 Domaine : Stations de Reprise (SR) - Niveau Centre

### 📋 Table : `centre_sr`
**Champs (Fields) :**
- id (bigint unsigned) [Primary Key]
- unite_id (bigint unsigned) [Foreign Key / Index]
- name (varchar(255))
- code (varchar(255))
- localisation (varchar(255)) (Nullable)
- annee_mise_service (year) (Nullable)
- annee_transfert_ona (year) (Nullable)
- etat_sr (varchar(50)) (Nullable)
- type_pompage (varchar(50)) (Nullable)
- destination_eaux (varchar(255)) (Nullable)
- impact (varchar(255)) (Nullable)
- created_at (timestamp) (Nullable)
- updated_at (timestamp) (Nullable)

---

### 📋 Table : `sr_costs`
**Champs (Fields) :**
- id (bigint unsigned) [Primary Key]
- sr_id (bigint unsigned) [Foreign Key / Index]
- month (int)
- year (year)
- submission_date (date) (Nullable)
- cost_energy_da (decimal(15,2))
- cost_spare_parts_da (decimal(15,2))
- cost_small_equipment_da (decimal(15,2))
- cost_tools_equipment_da (decimal(15,2))
- cost_external_repairs_da (decimal(15,2))
- cost_maintenance_da (decimal(15,2))
- cost_other_da (decimal(15,2))
- cost_fuel_lubricants_da (decimal(15,2))
- cost_epi_da (decimal(15,2))
- cost_hardware_tools_da (decimal(15,2))
- created_at (timestamp) (Nullable)
- updated_at (timestamp) (Nullable)

---

### 📋 Table : `sr_exploitations`
**Champs (Fields) :**
- id (bigint unsigned) [Primary Key]
- sr_id (bigint unsigned) [Foreign Key / Index]
- month (int)
- year (year)
- submission_date (date) (Nullable)
- volume_releve_m3 (decimal(12,2))
- dechets_extraits_m3 (decimal(10,2))
- energie_kwh (decimal(12,2))
- created_at (timestamp) (Nullable)
- updated_at (timestamp) (Nullable)

---

### 📋 Table : `sr_highlights`
**Champs (Fields) :**
- id (bigint unsigned) [Primary Key]
- centre_sr_id (bigint unsigned) [Foreign Key / Index]
- month (int)
- year (year)
- transferred_srs (json) (Nullable)
- declassed_srs (json) (Nullable)
- relocated_srs (json) (Nullable)
- rehabilitation_data (json) (Nullable)
- created_at (timestamp) (Nullable)
- updated_at (timestamp) (Nullable)
- submitted_at (timestamp) (Nullable)
- signature (varchar(255)) (Nullable)

---

### 📋 Table : `sr_pumps`
**Champs (Fields) :**
- id (bigint unsigned) [Primary Key]
- sr_id (bigint unsigned) [Foreign Key / Index]
- reference (varchar(255)) (Nullable)
- power_kw (decimal(8,2)) (Nullable)
- flow_rate_m3h (decimal(8,2)) (Nullable)
- hmt_m (decimal(8,2)) (Nullable)
- is_active (tinyint(1))
- created_at (timestamp) (Nullable)
- updated_at (timestamp) (Nullable)

---

### 📋 Table : `sr_shutdowns`
**Champs (Fields) :**
- id (bigint unsigned) [Primary Key]
- sr_id (bigint unsigned) [Foreign Key / Index]
- start_date (datetime)
- end_date (datetime) (Nullable)
- reason (varchar(255))
- impact (text) (Nullable)
- actions_taken (text) (Nullable)
- estimated_restart_date (date) (Nullable)
- created_at (timestamp) (Nullable)
- updated_at (timestamp) (Nullable)

---

## 📂 Domaine : Authentification & Autorisation

### 📋 Table : `centre_profiles`
**Champs (Fields) :**
- id (bigint unsigned) [Primary Key]
- centre_id (bigint unsigned)
- onboarding_completed (tinyint(1)) [Foreign Key / Index]
- onboarding_completed_at (timestamp) (Nullable)
- onboarding_completed_by (bigint unsigned) [Foreign Key / Index] (Nullable)
- latitude (decimal(10,8)) (Nullable)
- longitude (decimal(11,8)) (Nullable)
- address (varchar(255)) (Nullable)
- localization_validated_at (timestamp) (Nullable)
- created_at (timestamp) (Nullable)
- updated_at (timestamp) (Nullable)

---

### 📋 Table : `permission_role`
**Champs (Fields) :**
- permission_id (bigint unsigned) [Primary Key]
- role_id (bigint unsigned) [Primary Key]

---

### 📋 Table : `permissions`
**Champs (Fields) :**
- id (bigint unsigned) [Primary Key]
- name (varchar(255))
- slug (varchar(255))
- created_at (timestamp) (Nullable)
- updated_at (timestamp) (Nullable)

---

### 📋 Table : `personal_access_tokens`
**Champs (Fields) :**
- id (bigint unsigned) [Primary Key]
- tokenable_type (varchar(255)) [Foreign Key / Index]
- tokenable_id (bigint unsigned)
- name (varchar(255))
- token (varchar(64))
- abilities (text) (Nullable)
- last_used_at (timestamp) (Nullable)
- expires_at (timestamp) (Nullable)
- created_at (timestamp) (Nullable)
- updated_at (timestamp) (Nullable)

---

### 📋 Table : `roles`
**Champs (Fields) :**
- id (bigint unsigned) [Primary Key]
- name (varchar(255))
- slug (varchar(255))
- created_at (timestamp) (Nullable)
- updated_at (timestamp) (Nullable)

---

### 📋 Table : `users`
**Champs (Fields) :**
- id (bigint unsigned) [Primary Key]
- name (varchar(255))
- email (varchar(255))
- email_verified_at (timestamp) (Nullable)
- password (varchar(255))
- role_id (bigint unsigned) [Foreign Key / Index]
- dg_id (bigint unsigned) [Foreign Key / Index] (Nullable)
- zone_id (bigint unsigned) [Foreign Key / Index] (Nullable)
- unite_id (bigint unsigned) [Foreign Key / Index] (Nullable)
- centre_id (bigint unsigned) [Foreign Key / Index] (Nullable)
- centre_sr_id (bigint unsigned) [Foreign Key / Index] (Nullable)
- is_active (tinyint(1))
- remember_token (varchar(100)) (Nullable)
- created_at (timestamp) (Nullable)
- updated_at (timestamp) (Nullable)

---

## 📂 Domaine : Système & Traces (Logs)

### 📋 Table : `audit_logs`
**Champs (Fields) :**
- id (bigint unsigned) [Primary Key]
- user_id (bigint unsigned) [Foreign Key / Index]
- centre_id (bigint unsigned) [Foreign Key / Index]
- model (varchar(255)) [Foreign Key / Index]
- model_id (bigint unsigned)
- action (enum('create','update','delete','submit','validate')) [Foreign Key / Index]
- old_values (json) (Nullable)
- new_values (json) (Nullable)
- ip_address (varchar(45)) (Nullable)
- user_agent (text) (Nullable)
- created_at (timestamp)

---

### 📋 Table : `notifications`
**Champs (Fields) :**
- id (bigint unsigned) [Primary Key]
- user_id (bigint unsigned) [Foreign Key / Index]
- type (varchar(255))
- data (text)
- read_at (timestamp) (Nullable)
- created_at (timestamp) (Nullable)
- updated_at (timestamp) (Nullable)

---

## 📂 Domaine : Autres

### 📋 Table : `centre_weekly`
**Champs (Fields) :**
- id (bigint unsigned) [Primary Key]
- centre_id (bigint unsigned) [Foreign Key / Index]
- week_start (date)
- week_end (date)
- created_at (timestamp) (Nullable)
- updated_at (timestamp) (Nullable)
- submitted_by (bigint unsigned) [Foreign Key / Index] (Nullable)
- submitted_at (timestamp) [Foreign Key / Index] (Nullable)
- signature_hash (varchar(64)) [Foreign Key / Index] (Nullable)

---

### 📋 Table : `srs`
**Champs (Fields) :**
- id (bigint unsigned) [Primary Key]
- centre_sr_id (bigint unsigned) [Foreign Key / Index]
- code (varchar(255))
- name (varchar(255))
- commune (varchar(255))
- location (varchar(255)) (Nullable)
- capacity_nominal_m3h (decimal(8,2)) (Nullable)
- hmt_m (decimal(8,2)) (Nullable)
- power_installed_kw (decimal(8,2)) (Nullable)
- number_of_pumps (int)
- nb_pompes_marche (int)
- nb_pompes_arret (int)
- created_at (timestamp) (Nullable)
- updated_at (timestamp) (Nullable)
- type_pompage (varchar(255)) (Nullable)
- destination_eaux (varchar(255)) (Nullable)
- impact (varchar(255)) (Nullable)
- annee_mise_service (year) (Nullable)
- annee_transfert_ona (year) (Nullable)
- etat (varchar(255))

---

