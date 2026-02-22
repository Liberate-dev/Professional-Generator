import React, { useState, useEffect } from 'react';
import { Bot, AlertCircle, Clock } from 'lucide-react';

export default function ApiQuotaBadge() {
    const [timeLeft, setTimeLeft] = useState('');
    const [isFree, setIsFree] = useState(true);

    useEffect(() => {
        // Initial check to OpenRouter backend to see if key works
        fetch('/api/usage')
            .then(res => res.json())
            .then(data => {
                if (data.available !== undefined) {
                    setIsFree(data.is_free_tier !== false);
                }
            })
            .catch(err => console.error("Quota check offline"));
    }, []);

    useEffect(() => {
        const updateTimer = () => {
            const now = new Date();
            // Free limits reset at 0:00 UTC
            const nextMidnightUTC = new Date(Date.UTC(
                now.getUTCFullYear(),
                now.getUTCMonth(),
                now.getUTCDate() + 1,
                0, 0, 0
            ));

            const diff = nextMidnightUTC - now;
            const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

            setTimeLeft(`${hours}h ${minutes}m`);
        };

        updateTimer();
        const interval = setInterval(updateTimer, 60000); // update every minute
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="quota-badge safe" title="OpenRouter Free Models: Soft limit of 200 requests per day. Resets every midnight UTC.">
            <Bot size={13} />
            <div className="quota-text" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '2px' }}>
                <span className="quota-amount" style={{ fontSize: '12px' }}>
                    Free Quota: <span style={{ opacity: 0.8 }}>200/day</span>
                </span>
                <span className="quota-limit" style={{ display: 'flex', alignItems: 'center', gap: '3px', fontSize: '10px' }}>
                    <Clock size={10} /> Resets in {timeLeft}
                </span>
            </div>
        </div>
    );
}
