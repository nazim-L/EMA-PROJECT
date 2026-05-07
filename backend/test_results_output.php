<?php
/*
## USER LOGIN TEST
OK: centretst@gmail.com (role=admin_centre)
OK: centresrtst@gmail.com (role=centre_sr_admin)
OK: unitetst@gmail.com (role=unite_admin)
OK: zonetst@gmail.com (role=zone_admin)
OK: dgtst@gmail.com (role=dg_admin)

## CENTRE LEVEL
Communes count: 1
  commune: Commune Test id=1
Daily: id=1 status=draft
Consolidated: 2 records

## UNITE LEVEL
Dashboard stats: HTTP 200
  stat: success = 1
  stat: message = Operation successful
  module U2CollecteDaily: 1 records OK
  module U2CollecteStatique: 1 records OK
  module U2CollecteTravaux: 1 records OK
  module U2WeeklyPreventive: 1 records OK
  module U2WeeklyCurative: 1 records OK
  module U2PointsNoirs: ERROR 404 Model not found
  module U2SrStatique: 4 records OK
  module U2SrExploitation: 4 records OK
  module U2SrArret: 2 records OK
  module U2SrDiagnostic: 4 records OK
  module U2MaintenanceBilan: 3 records OK

## ZONE LEVEL
  kpis: OK (totalCollecte=0 totalReclamations=0 avgTreatmentRate=0 totalPointsNoirs=3 totalEnergyKwh=0 totalSrVolume=0 totalMaintenanceCout=0 validationCompleteness=0 totalUnites=1 signedUnites=0 )
  unites: OK (0=3 )
  bilan: OK (collecte=0 collecte_statique=0 collecte_travaux=0 points_noirs=0 gestion_sr=0 diagnostic_sr=1 maintenance=0 couts=0 period=2 )
  flux: OK (0=4 )

## DG LEVEL
  dashboard: OK (kpis=4 summary=3 )
  ranking: OK (0=3 )
  zones: OK (0=7 )
  alerts: OK (0=4 )
  bilan_status: OK (submission_progress=3 )
  filters: OK (centres=1 communes=1 )

## DG BILAN MODULE DATA
  collecte_daily: 1 records OK
  collecte_statique: 1 records OK
  sr_statique: 4 records OK
  maintenance: 3 records OK
  points_noirs: 0 records OK
*/
