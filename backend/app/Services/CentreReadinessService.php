<?php

namespace App\Services;

use App\Models\Centre;
use App\Models\CentreProfile;
use App\Models\CentreCommuneStatics;
use App\Models\CentreCommuneDaily;
use App\Models\CentreWeekly;

/**
 * CentreReadinessService
 * 
 * Calculates a "Readiness Score" (0-100%) for centres based on 5 criteria.
 * This KPI is used by Direction and Zone dashboards to monitor centre activation.
 * 
 * Scoring Criteria (each worth 20%):
 * 1. Localization completed (GPS or address)
 * 2. Communes configured
 * 3. Static Infrastructure data entered
 * 4. At least 1 Daily Report submitted
 * 5. At least 1 Weekly Report generated
 */
class CentreReadinessService
{
    /**
     * Calculate readiness score for a centre.
     * 
     * @param int $centreId
     * @return array
     */
    public function calculate(int $centreId): array
    {
        $centre = Centre::with('profile')->findOrFail($centreId);
        
        // Criterion 1: Localization (20%)
        $hasLocalization = $centre->profile && $centre->profile->hasLocalization();
        
        // Criterion 2: Communes (20%)
        $hasCommunes = $centre->communes()->count() > 0;
        
        // Criterion 3: Static Data (20%)
        $hasStaticData = CentreCommuneStatics::where('centre_id', $centreId)->exists();
        
        // Criterion 4: Daily Report (20%)
        $hasDailyReport = CentreCommuneDaily::where('centre_id', $centreId)
            ->whereNotNull('submitted_at')
            ->exists();
        
        // Criterion 5: Weekly Report (20%)
        $hasWeeklyReport = CentreWeekly::where('centre_id', $centreId)
            ->whereNotNull('submitted_at')
            ->exists();
        
        // Calculate score
        $score = 0;
        $score += $hasLocalization ? 20 : 0;
        $score += $hasCommunes ? 20 : 0;
        $score += $hasStaticData ? 20 : 0;
        $score += $hasDailyReport ? 20 : 0;
        $score += $hasWeeklyReport ? 20 : 0;
        
        // Determine missing criteria
        $missing = [];
        if (!$hasLocalization) $missing[] = 'localization';
        if (!$hasCommunes) $missing[] = 'communes';
        if (!$hasStaticData) $missing[] = 'static_data';
        if (!$hasDailyReport) $missing[] = 'daily_report';
        if (!$hasWeeklyReport) $missing[] = 'weekly_report';
        
        return [
            'score' => $score,
            'level' => $this->getReadinessLevel($score),
            'details' => [
                'localization' => $hasLocalization,
                'communes' => $hasCommunes,
                'static_data' => $hasStaticData,
                'daily_report' => $hasDailyReport,
                'weekly_report' => $hasWeeklyReport,
            ],
            'missing' => $missing,
            'recommendations' => $this->getRecommendations($missing),
            'counts' => [
                'communes' => $centre->communes()->count(),
                'static_records' => CentreCommuneStatics::where('centre_id', $centreId)->count(),
                'daily_reports' => CentreCommuneDaily::where('centre_id', $centreId)
                    ->whereNotNull('submitted_at')
                    ->count(),
                'weekly_reports' => CentreWeekly::where('centre_id', $centreId)
                    ->whereNotNull('submitted_at')
                    ->count(),
            ],
        ];
    }

    /**
     * Get readiness level based on score.
     * 
     * @param int $score
     * @return string
     */
    private function getReadinessLevel(int $score): string
    {
        return match(true) {
            $score >= 80 => 'excellent',
            $score >= 60 => 'good',
            $score >= 40 => 'fair',
            $score >= 20 => 'poor',
            default => 'critical',
        };
    }

    /**
     * Get recommendations based on missing criteria.
     * 
     * @param array $missing
     * @return array
     */
    public function getRecommendations(array $missing): array
    {
        $recommendations = [];
        
        foreach ($missing as $criterion) {
            $recommendations[] = match($criterion) {
                'localization' => [
                    'title' => 'Valider la localisation',
                    'description' => 'Définissez les coordonnées GPS du centre pour le situer sur la carte',
                    'priority' => 'high',
                    'action' => 'Accéder aux paramètres du centre',
                ],
                'communes' => [
                    'title' => 'Configurer les communes',
                    'description' => 'Ajoutez au moins une commune gérée par ce centre',
                    'priority' => 'high',
                    'action' => 'Gérer les communes',
                ],
                'static_data' => [
                    'title' => 'Saisir les données statiques',
                    'description' => 'Complétez les informations d\'infrastructure pour au moins une commune',
                    'priority' => 'medium',
                    'action' => 'Accéder aux données statiques',
                ],
                'daily_report' => [
                    'title' => 'Soumettre un rapport quotidien',
                    'description' => 'Créez et soumettez votre premier rapport d\'activité quotidien',
                    'priority' => 'medium',
                    'action' => 'Créer un rapport quotidien',
                ],
                'weekly_report' => [
                    'title' => 'Générer un rapport hebdomadaire',
                    'description' => 'Complétez une semaine d\'activité pour générer le bilan hebdomadaire',
                    'priority' => 'low',
                    'action' => 'Accéder aux bilans hebdomadaires',
                ],
                default => [
                    'title' => 'Critère inconnu',
                    'description' => 'Contactez l\'administrateur',
                    'priority' => 'low',
                    'action' => null,
                ],
            };
        }
        
        // Sort by priority
        usort($recommendations, function($a, $b) {
            $priorities = ['high' => 3, 'medium' => 2, 'low' => 1];
            return ($priorities[$b['priority']] ?? 0) <=> ($priorities[$a['priority']] ?? 0);
        });
        
        return $recommendations;
    }

    /**
     * Get color code for score visualization.
     * 
     * @param int $score
     * @return string
     */
    public function getScoreColor(int $score): string
    {
        return match(true) {
            $score >= 80 => '#10b981', // green
            $score >= 50 => '#f59e0b', // orange
            default => '#ef4444', // red
        };
    }
}
