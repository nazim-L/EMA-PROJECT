import React, { useEffect } from 'react';
import uniteApi from '../../unite/services/unite.api';

const TestComponent = () => {
    useEffect(() => {
        const testFetch = async () => {
            try {
                // Test Daily
                const resDaily = await uniteApi.getConsolidated('U2CollecteDaily', {
                    date: '2026-04-07',
                    centre_id: '1',
                    commune: '1',
                });
                console.log('Daily Test API:', resDaily);
                
                // Test Travaux
                const resTravaux = await uniteApi.getConsolidated('U2CollecteTravaux', {
                    date: '2026-04-07',
                    centre_id: '1',
                    commune: '1',
                });
                console.log('Travaux Test API:', resTravaux);
                
            } catch (err) {
                console.error('API Error:', err);
            }
        };
        testFetch();
    }, []);

    return <div>Testing API, check console</div>;
};

export default TestComponent;
