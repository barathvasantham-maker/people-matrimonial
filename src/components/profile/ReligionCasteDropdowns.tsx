import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";

interface ReligionCasteDropdownsProps {
  religionId: string | null;
  casteId: string | null;
  subCasteId: string | null;
  christianDenominationId: string | null;
  muslimSubdivisionId: string | null;
  jainSubcasteId: string | null;
  parsiJewishId: string | null;
  selectedReligionName?: string;
  religions?: Religion[]; // Optional: pass from parent to avoid duplicate loading
  onReligionChange: (id: string | null) => void;
  onCasteChange: (id: string | null) => void;
  onSubCasteChange: (id: string | null) => void;
  onChristianDenominationChange: (id: string | null) => void;
  onMuslimSubdivisionChange: (id: string | null) => void;
  onJainSubcasteChange: (id: string | null) => void;
  onParsiJewishChange: (id: string | null) => void;
}

interface Religion {
  id: string;
  name: string;
}

interface Caste {
  id: string;
  name: string;
  parent_caste_id: string | null;
}

interface Subdivision {
  id: string;
  name: string;
}

export const ReligionCasteDropdowns = ({
  religionId,
  casteId,
  subCasteId,
  christianDenominationId,
  muslimSubdivisionId,
  jainSubcasteId,
  parsiJewishId,
  selectedReligionName = "",
  religions: religionsProp,
  onReligionChange,
  onCasteChange,
  onSubCasteChange,
  onChristianDenominationChange,
  onMuslimSubdivisionChange,
  onJainSubcasteChange,
  onParsiJewishChange,
}: ReligionCasteDropdownsProps) => {
  const [religions, setReligions] = useState<Religion[]>([]);
  const [castes, setCastes] = useState<Caste[]>([]);
  const [subCastes, setSubCastes] = useState<Caste[]>([]);
  const [christianDenominations, setChristianDenominations] = useState<Subdivision[]>([]);
  const [muslimSubdivisions, setMuslimSubdivisions] = useState<Subdivision[]>([]);
  const [jainSubcastes, setJainSubcastes] = useState<Subdivision[]>([]);
  const [parsiJewish, setParsiJewish] = useState<Subdivision[]>([]);
  const [loading, setLoading] = useState(false);

  // Fallback: If selectedReligionName is empty but religionId exists, look it up
  const effectiveReligionName = selectedReligionName || 
    (religionId ? religions.find(r => r.id === religionId)?.name || "" : "");

  // Load religions on mount (only if not provided as prop)
  useEffect(() => {
    if (religionsProp && religionsProp.length > 0) {
      setReligions(religionsProp);
    } else {
      loadReligions();
    }
    loadChristianDenominations();
    loadMuslimSubdivisions();
    loadJainSubcastes();
    loadParsiJewish();
  }, [religionsProp]);

  useEffect(() => {
    if (religionId) {
      loadCastes(religionId);
    } else {
      setCastes([]);
      setSubCastes([]);
    }
  }, [religionId]);

  useEffect(() => {
    if (casteId) {
      loadSubCastes(casteId);
    } else {
      setSubCastes([]);
    }
  }, [casteId]);

  const loadReligions = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("religions_new")
      .select("id, name")
      .eq("is_active", true)
      .order("name");

    if (error) {
      console.error("Error loading religions:", error);
    } else {
      setReligions(data || []);
    }
    setLoading(false);
  };

  const loadCastes = async (religionId: string) => {
    setLoading(true);
    const { data, error } = await supabase
      .from("castes")
      .select("id, name, parent_caste_id")
      .eq("religion_id", religionId)
      .is("parent_caste_id", null)
      .eq("is_active", true)
      .order("name");

    if (error) {
      console.error("Error loading castes:", error);
    } else {
      setCastes(data || []);
    }
    setLoading(false);
  };

  const loadSubCastes = async (casteId: string) => {
    setLoading(true);
    const { data, error } = await supabase
      .from("castes")
      .select("id, name, parent_caste_id")
      .eq("parent_caste_id", casteId)
      .eq("is_active", true)
      .order("name");

    if (error) {
      console.error("Error loading sub-castes:", error);
    } else {
      setSubCastes(data || []);
    }
    setLoading(false);
  };

  const loadChristianDenominations = async () => {
    const { data, error } = await supabase
      .from("christian_denomination_master")
      .select("id, denomination_name")
      .eq("is_active", true)
      .order("denomination_name");

    if (error) {
      console.error("Error loading Christian denominations:", error);
    } else {
      setChristianDenominations(data?.map(d => ({ id: d.id, name: d.denomination_name })) || []);
    }
  };

  const loadMuslimSubdivisions = async () => {
    const { data, error } = await supabase
      .from("muslim_subdivision_master")
      .select("id, subdivision_name")
      .eq("is_active", true)
      .order("subdivision_name");

    if (error) {
      console.error("Error loading Muslim subdivisions:", error);
    } else {
      setMuslimSubdivisions(data?.map(d => ({ id: d.id, name: d.subdivision_name })) || []);
    }
  };

  const loadJainSubcastes = async () => {
    const { data, error } = await supabase
      .from("jain_subcaste_master")
      .select("id, subcaste_name")
      .eq("is_active", true)
      .order("subcaste_name");

    if (error) {
      console.error("Error loading Jain subcastes:", error);
    } else {
      setJainSubcastes(data?.map(d => ({ id: d.id, name: d.subcaste_name })) || []);
    }
  };

  const loadParsiJewish = async () => {
    const { data, error } = await supabase
      .from("parsi_jewish_master")
      .select("id, community_name")
      .eq("is_active", true)
      .order("community_name");

    if (error) {
      console.error("Error loading Parsi/Jewish communities:", error);
    } else {
      setParsiJewish(data?.map(d => ({ id: d.id, name: d.community_name })) || []);
    }
  };

  const isChristianSelected = effectiveReligionName.toLowerCase().includes('christian');
  const isMuslimSelected = effectiveReligionName.toLowerCase().includes('muslim');
  const isJainSelected = effectiveReligionName.toLowerCase().includes('jain');
  const isParsiSelected = effectiveReligionName.toLowerCase().includes('parsi');
  const isJewishSelected = effectiveReligionName.toLowerCase().includes('jewish');
  const isHinduSelected = effectiveReligionName.toLowerCase().includes('hindu');
  const isSikhSelected = effectiveReligionName.toLowerCase().includes('sikh');
  const isBuddhistSelected = effectiveReligionName.toLowerCase().includes('buddhist');
  
  const showCasteSubcaste = isHinduSelected || isSikhSelected || isBuddhistSelected;

  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="religion">Religion</Label>
        <Select
          value={religionId || undefined}
          onValueChange={(value) => {
            onReligionChange(value || null);
            onCasteChange(null);
            onSubCasteChange(null);
            onChristianDenominationChange(null);
            onMuslimSubdivisionChange(null);
            onJainSubcasteChange(null);
            onParsiJewishChange(null);
          }}
          disabled={loading}
        >
          <SelectTrigger id="religion">
            <SelectValue placeholder="Select religion" />
          </SelectTrigger>
          <SelectContent>
            {religions.map((religion) => (
              <SelectItem key={religion.id} value={religion.id}>
                {religion.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isChristianSelected && (
        <div>
          <Label htmlFor="christian-denomination">Christian Denomination</Label>
          <Select
            value={christianDenominationId || undefined}
            onValueChange={(value) => onChristianDenominationChange(value || null)}
            disabled={loading}
          >
            <SelectTrigger id="christian-denomination">
              <SelectValue placeholder="Select Christian Denomination" />
            </SelectTrigger>
            <SelectContent>
              {christianDenominations.map((sub) => (
                <SelectItem key={sub.id} value={sub.id}>
                  {sub.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {isMuslimSelected && (
        <div>
          <Label htmlFor="muslim-subdivision">Muslim Sub-division</Label>
          <Select
            value={muslimSubdivisionId || undefined}
            onValueChange={(value) => onMuslimSubdivisionChange(value || null)}
            disabled={loading}
          >
            <SelectTrigger id="muslim-subdivision">
              <SelectValue placeholder="Select Muslim Sub-division" />
            </SelectTrigger>
            <SelectContent>
              {muslimSubdivisions.map((sub) => (
                <SelectItem key={sub.id} value={sub.id}>
                  {sub.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {isJainSelected && (
        <div>
          <Label htmlFor="jain-subcaste">Jain Subcaste</Label>
          <Select
            value={jainSubcasteId || undefined}
            onValueChange={(value) => onJainSubcasteChange(value || null)}
            disabled={loading}
          >
            <SelectTrigger id="jain-subcaste">
              <SelectValue placeholder="Select Jain Subcaste" />
            </SelectTrigger>
            <SelectContent>
              {jainSubcastes.map((sub) => (
                <SelectItem key={sub.id} value={sub.id}>
                  {sub.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {(isParsiSelected || isJewishSelected) && (
        <div>
          <Label htmlFor="parsi-jewish">Community</Label>
          <Select
            value={parsiJewishId || undefined}
            onValueChange={(value) => onParsiJewishChange(value || null)}
            disabled={loading}
          >
            <SelectTrigger id="parsi-jewish">
              <SelectValue placeholder="Select Community" />
            </SelectTrigger>
            <SelectContent>
              {parsiJewish.map((sub) => (
                <SelectItem key={sub.id} value={sub.id}>
                  {sub.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {showCasteSubcaste && (
        <>
          <div>
            <Label htmlFor="caste">Caste</Label>
            <Select
              value={casteId || undefined}
              onValueChange={(value) => {
                onCasteChange(value || null);
                onSubCasteChange(null);
              }}
              disabled={loading}
            >
              <SelectTrigger id="caste">
                <SelectValue placeholder="Select caste" />
              </SelectTrigger>
              <SelectContent>
                {castes.map((caste) => (
                  <SelectItem key={caste.id} value={caste.id}>
                    {caste.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {casteId && (
            <div>
              <Label htmlFor="sub-caste">Sub-Caste</Label>
              <Select
                value={subCasteId || undefined}
                onValueChange={(value) => onSubCasteChange(value || null)}
                disabled={loading}
              >
                <SelectTrigger id="sub-caste">
                  <SelectValue placeholder="Select sub-caste" />
                </SelectTrigger>
                <SelectContent>
                  {subCastes.map((subcaste) => (
                    <SelectItem key={subcaste.id} value={subcaste.id}>
                      {subcaste.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </>
      )}
    </div>
  );
};