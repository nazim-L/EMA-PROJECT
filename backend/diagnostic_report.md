# Technical Review & Diagnostic Report: SR Data Transmission

## 1. System Architecture Overview
The SR (Station de Relevage) reporting system operates on a Two-Level architecture:
- **Level 1 (Centre SR)**: Operational level where daily data (Exploitation, Shutdowns, Costs) is entered.
- **Level 2 (Unité)**: Consolidation level where data from multiple centres is reviewed, validated, and signed.

## 2. Database Structure & Entity Mapping

### Level 1 (Centre SR) Tables:
| Table Name | Description | Key Fields |
|------------|-------------|------------|
| `srs` | Static infrastructure data for each station. | `code`, `name`, `centre_sr_id`, `pumps_count` |
| `sr_exploitations` | Daily operational volumes and energy. | `sr_id`, `submission_date`, `volume_releve_m3`, `energie_kwh` |
| `sr_costs` | Monthly/Daily costs associated with SR. | `sr_id`, `submission_date`, `cost_energy_da`, etc. |
| `sr_shutdowns` | Records of station stops and reasons. | `sr_id`, `start_date`, `reason`, `impact` |
| `sr_highlights` | Monthly summary and submission status. | `centre_sr_id`, `month`, `year`, `submitted_at` |

### Level 2 (Unité) Tables:
| Table Name | Description | Link to Level 1 |
|------------|-------------|-----------------|
| `u2_sr_statique` | Consolidated infrastructure list. | `source_id` -> `srs.id` |
| `u2_sr_exploitation` | Consolidated operational data. | `source_id` -> `sr_exploitations.id` |
| `u2_sr_arrets` | Consolidated shutdown records. | `source_id` -> `sr_shutdowns.id` |
| `u2_sr_highlights`| Consolidated monthly summaries. | `source_id` -> `sr_highlights.id` |

---

## 3. Data Flow Diagnostics

### Data Entry Flow (Exploitation):
1. **Frontend**: `ExploitationForm.jsx` sends a batch of records to `POST /api/v1/centre-sr/exploitation`.
2. **Controller**: `MonthlyReportController@storeExploitation` iterates through the data.
3. **Service**: `SrReportingService@submitExploitation` performs:
   - **Persistence**: Saves/Updates the record in `sr_exploitations`.
   - **Consolidation**: Immediately triggers `U2SubmissionService@consolidate`.
4. **L2 Storage**: Data is mapped to `u2_sr_exploitation` and assigned to the correct `unite_id` based on the Centre's affiliation.

### Transmission Stability Analysis:
- **Real-time Consolidation**: Data is "transmitted" (copied to L2) as soon as it is saved in L1. This ensures data is never "lost" in a pending state, but it requires careful handling of updates/deletes.
- **Monthly "Send" Action**: The "Envoyer à l'unité" button acts as a formal "seal" for the month. It updates `submitted_at` in L1, which is then consolidated to L2 to signal to the Unit that the data is ready for validation.

---

## 4. Critical Issues Identified & Resolved

### A. Restrictive Unique Constraint (FIXED)
- **Problem**: Table `sr_exploitations` had a unique index on `(sr_id, month, year)`.
- **Impact**: Prevented entering more than one record per month per station, causing 400 Bad Request errors for daily entries.
- **Resolution**: Changed constraint to `(sr_id, submission_date)`, allowing unique daily records.

### B. Daily Data Overwriting (FIXED)
- **Problem**: `SrReportingService` was deleting existing records based on *Month/Year* before saving new ones.
- **Impact**: Every new daily save wiped out all previous daily entries for that month.
- **Resolution**: Updated logic to delete only the record matching the specific `submission_date` during re-consolidation.

### C. Invisible Station Names (FIXED)
- **Problem**: `u2_sr_exploitation` stored empty strings in `nom_sr`, but the retrieval logic expected `NULL` to fall back to static data.
- **Impact**: Station names appeared black or empty in the Unit view despite data being present.
- **Resolution**: Updated `U2ConsolidationController` to use `COALESCE(NULLIF(tableName.nom_sr, ''), u2_sr_statique.nom_sr)`.

---

## 5. Summary of Verification
- [x] **Schema Integrity**: Verified that all SR Level 1 and Level 2 tables follow a clean, consistent structure.
- [x] **Relational Integrity**: Verified that `unite_id` is correctly resolved and `u2_sr_statique_id` is linked for all consolidated records.
- [x] **Deterministic Behavior**: Daily entries are now preserved and consolidated independently without data loss.
- [x] **Stable Transmission**: Consolidation is robust and handles updates/re-submissions correctly.

**Final Status: SYSTEM STABLE & RELIABLE**
