// src/components/search/FilterPanel.tsx
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import ReligionCasteDropdowns from "@/components/profile/ReligionCasteDropdowns";
import HoroscopeFields from "@/components/profile/HoroscopeFields";

export default function FilterPanel({ onApply }: { onApply: (f: any) => void }) {
  const [ageMin, setAgeMin] = useState(18);
  const [ageMax, setAgeMax] = useState(40);
  const [location, setLocation] = useState("");
  const [religion, setReligion] = useState("");
  const [caste, setCaste] = useState("");
  const [rasi, setRasi] = useState("");
  const [star, setStar] = useState("");
  const [dosham, setDosham] = useState("");

  const apply = () => onApply({ ageMin, ageMax, location: location.trim(), religion, caste, rasi, star, dosham });

  return (
    <div className="w-full md:w-80 bg-white border-r p-5 space-y-5 overflow-y-auto h-screen">
      <h2 className="text-xl font-bold text-orange-700">Refine Search</h2>
      <div><Label>Location</Label><Input placeholder="Chennai, Coimbatore..." value={location} onChange={e => setLocation(e.target.value)} /></div>
      <div className="grid grid-cols-2 gap-3">
        <div><Label>Age From</Label><Input type="number" value={ageMin} onChange={e => setAgeMin(+e.target.value)} /></div>
        <div><Label>Age To</Label><Input type="number" value={ageMax} onChange={e => setAgeMax(+e.target.value)} /></div>
      </div>
      <ReligionCasteDropdowns religion={religion} setReligion={setReligion} caste={caste} setCaste={setCaste} />
      <HoroscopeFields rasi={rasi} setRasi={setRasi} star={star} setStar={setStar} lagnam="" setLagnam={() => {}} dosham={dosham} setDosham={setDosham} />
      <Button onClick={apply} className="w-full bg-orange-600 hover:bg-orange-700">Apply Filters</Button>
    </div>
  );
}