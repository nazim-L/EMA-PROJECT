import React, { useState, useEffect } from 'react';
import { Calendar, Clock } from 'lucide-react';

export default function RealTimeClock() {
    const [date, setDate] = useState(new Date());

    useEffect(() => {
        const timer = setInterval(() => {
            setDate(new Date());
        }, 1000);

        return () => {
            clearInterval(timer);
        };
    }, []);

    // Format date: "Lundi 2 Février 2026"
    const formatDate = (date) => {
        return new Intl.DateTimeFormat('fr-FR', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        }).format(date);
    };

    // Format time: "14:30:45"
    const formatTime = (date) => {
        return new Intl.DateTimeFormat('fr-FR', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        }).format(date);
    };

    return (
        <div className="flex flex-col items-end text-right text-gray-700">
            <div className="flex items-center gap-2 text-sm font-medium">
                <Calendar className="w-4 h-4 text-emerald-600" />
                <span className="capitalize">{formatDate(date)}</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-500 font-mono mt-0.5">
                <Clock className="w-3 h-3 text-emerald-500" />
                <span>{formatTime(date)}</span>
            </div>
        </div>
    );
}
