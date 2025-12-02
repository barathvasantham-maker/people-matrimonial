// src/pages/search/index.tsx
"use client";

import { useState, useEffect } from "react";
import FilterPanel from "@/components/search/FilterPanel";
import ProfileCard from "@/components/search/ProfileCard";

export default function SearchPage() {
  const [profiles, setProfiles] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({});

  useEffect(() => {
    setLoading(true);
    fetch(`/api/profiles/search?${new URLSearchParams(filters as any)}`)
      .then(res => res.json())
      .then(data => {
        setProfiles(data?.profiles || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [filters]);

  return (
    <div className="flex min-h-screen bg-gray-50 relative">
      <FilterPanel onApply={setFilters} />
      <div className="flex-1 p-4 md:p-8">
        <h1 className="text-3xl font-bold text-orange-700 mb-6">
          Search Matches ({profiles.length})
        </h1>

        {loading && <p className="text-center py-10">Loading...</p>}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {profiles.map((profile) => (
            <ProfileCard key={profile.id} profile={profile} />
          ))}
        </div>

        {!loading && profiles.length === 0 && (
          <p className="text-center text-gray-500 py-20">No matches found. Try adjusting filters!</p>
        )}
      </div>

      {/* FULL SUPABASE DATA EXPORT BUTTON – CLICK ONCE & DELETE AFTER */}
      <button
        onClick={async () => {
          if (!confirm("Download FULL backup of all data (profiles, interests, shortlists, etc.)?")) return;

          const { createClient } = await import('@supabase/supabase-js');
          const supabase = createClient(
            import.meta.env.VITE_SUPABASE_URL,
            import.meta.env.VITE_SUPABASE_ANON_KEY
          );

          const tables = [
            'profiles',
            'interests_sent',
            'interests_received',
            'shortlists',
            'messages',
            'notifications',
            'chats',
            'views',
            'blocks'
          ];

          const backup: Record<string, any[]> = {};

          for (const table of tables) {
            const { data, error } = await supabase.from(table).select('*');
            if (error) {
              console.warn(`Table "${table}" not found or error:`, error.message);
              backup[table] = [];
            } else {
              backup[table] = data || [];
              console.log(`${table}: ${data?.length} rows exported`);
            }
          }

          // Add timestamp
          backup.exported_at = new Date().toISOString();
          backup.note = "Full backup from loveable.dev Supabase – now 100% yours";

          // Download file
          const json = JSON.stringify(backup, null, 2);
          const blob = new Blob([json], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `PEOPLE_MATRIMONIAL_FULL_BACKUP_${new Date().toISOString().slice(0,10)}.json`;
          a.click();

          alert("FULL BACKUP DOWNLOADED! You now own all your data forever. loveable.dev is officially dead.");
        }}
        style={{
          position: 'fixed',
          bottom: '20px',
          right: '20px',
          background: '#f97316',
          color: 'white',
          padding: '16px 24px',
          borderRadius: '50px',
          fontWeight: 'bold',
          fontSize: '16px',
          zIndex: 9999,
          border: 'none',
          cursor: 'pointer',
          boxShadow: '0 8px 25px rgba(249, 115, 22, 0.5)',
        }}
      >
        EXPORT ALL DATA NOW
      </button>
    </div>
  );
}