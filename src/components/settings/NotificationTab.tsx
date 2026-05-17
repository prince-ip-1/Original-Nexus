
import { motion } from 'framer-motion';
import { useState } from 'react';
import toast from 'react-hot-toast';




export default function NotificationTab() {
    const [prefs, setPrefs] = useState({
        taskMentions:    true,
        taskUpdates:     true,
        teamActivity:    false,
        systemAlerts:    true,
        weeklyDigest:    true,
        emailNotifs:     false,
    });
    
    const MUTED = 'rgba(229,211,179,0.45)';

    const items: Array<{ key: keyof typeof prefs; label: string; desc: string }> = [
        { key: 'taskMentions', label: '@Mentions',      desc: 'When someone mentions you in a comment' },
        { key: 'taskUpdates',  label: 'Task updates',   desc: 'When tasks you own are updated' },
        { key: 'teamActivity', label: 'Team activity',  desc: 'All team member activity (high volume)' },
        { key: 'systemAlerts', label: 'System alerts',  desc: 'Platform announcements and alerts' },
        { key: 'weeklyDigest', label: 'Weekly digest',  desc: 'Summary email every Monday morning' },
        { key: 'emailNotifs',  label: 'Email notifications', desc: 'Receive notifications via email' },
    ];

    return (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
        <div className="card divide-y" style={{ borderColor: 'rgba(198,161,91,0.1)' }}>
            {items.map(item => (
            <div key={item.key} className="flex items-center justify-between px-6 py-4">
                <div>
                <p className="text-sm font-medium text-ivory">{item.label}</p>
                <p className="text-xs mt-0.5" style={{ color: MUTED }}>{item.desc}</p>
                </div>
                {/* Toggle switch */}
                <button
                onClick={() => {
                    setPrefs(p => ({ ...p, [item.key]: !p[item.key] }));
                    toast.success('Preference updated');
                }}
                className="w-11 h-6 rounded-full transition-all relative flex-shrink-0"
                style={{
                    background: prefs[item.key] ? 'linear-gradient(90deg,#C6A15B,#D4B87A)' : 'rgba(229,211,179,0.1)',
                    border: '1px solid',
                    borderColor: prefs[item.key] ? 'rgba(198,161,91,0.4)' : 'rgba(229,211,179,0.15)',
                }}
                >
                <span className="absolute top-0.5 left-0.5 w-5 h-5 rounded-full transition-transform"
                    style={{
                    background: prefs[item.key] ? '#0F1115' : 'rgba(229,211,179,0.3)',
                    transform: prefs[item.key] ? 'translateX(20px)' : 'translateX(0)',
                    }} />
                </button>
            </div>
            ))}
        </div>
        </motion.div>
    );
}