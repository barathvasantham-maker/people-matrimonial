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
  christianSubdivision: string | null;
  muslimSubdivision: string | null;
  onReligionChange: (id: string | null) => void;
  onCasteChange: (id: string | null) => void;
  onSubCasteChange: (id: string | null) => void;
  onChristianSubdivisionChange: (id: string | null) => void;
  onMuslimSubdivisionChange: (id: string | null) => void;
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
  christianSubdivision,
  muslimSubdivision,
  onReligionChange,
  onCasteChange,
  onSubCasteChange,
  onChristianSubdivisionChange,
  onMuslimSubdivisionChange,
}: ReligionCasteDropdownsProps) => {
  const [religions, setReligions] = useState<Religion[]>([]);
  const [castes, setCastes] = useState<Caste[]>([]);
  const [subCastes, setSubCastes] = useState<Caste[]>([]);
  const [christianSubdivisions, setChristianSubdivisions] = useState<Subdivision[]>([]);
  const [muslimSubdivisions, setMuslimSubdivisions] = useState<Subdivision[]>([]);
  const [selectedReligionName, setSelectedReligionName] = useState<string>("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadReligions();
    loadChristianSubdivisions();
    loadMuslimSubdivisions();
  }, []);

  useEffect(() => {
    if (religionId) {
      loadCastes(religionId);
      // Get religion name
      const religion = religions.find(r => r.id === religionId);
      setSelectedReligionName(religion?.name || "");
    } else {
      setCastes([]);
      setSubCastes([]);
      setSelectedReligionName("");
    }
  }, [religionId, religions]);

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

  const loadChristianSubdivisions = async () => {
    const { data, error } = await supabase
      .from("christian_subdivisions")
      .select("id, name")
      .order("name");

    if (error) {
      console.error("Error loading Christian subdivisions:", error);
    } else {
      setChristianSubdivisions(data || []);
    }
  };

  const loadMuslimSubdivisions = async () => {
    const { data, error } = await supabase
      .from("muslim_subdivisions")
      .select("id, name")
      .order("name");

    if (error) {
      console.error("Error loading Muslim subdivisions:", error);
    } else {
      setMuslimSubdivisions(data || []);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="religion">Religion</Label>
        <Select
          value={religionId || ""}
          onValueChange={(value) => {
            onReligionChange(value || null);
            onCasteChange(null);
            onSubCasteChange(null);
            onChristianSubdivisionChange(null);
            onMuslimSubdivisionChange(null);
          }}
          disabled={loading}
        >
          <SelectTrigger id="religion">
            <SelectValue placeholder="Select religion" />
          </SelectTrigger>
          <SelectContent className="z-[80]">
            {religions.map((religion) => (
              <SelectItem key={religion.id} value={religion.id}>
                {religion.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {religionId && selectedReligionName.toLowerCase().includes("christian") && (
        <div>
          <Label htmlFor="christianSubdivision">Christian Subdivision</Label>
          <Select
            value={christianSubdivision || ""}
            onValueChange={(value) => onChristianSubdivisionChange(value || null)}
            disabled={loading}
          >
            <SelectTrigger id="christianSubdivision">
              <SelectValue placeholder="Select subdivision" />
            </SelectTrigger>
            <SelectContent className="z-[80]">
              {christianSubdivisions.map((subdivision) => (
                <SelectItem key={subdivision.id} value={subdivision.id}>
                  {subdivision.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {religionId && selectedReligionName.toLowerCase().includes("muslim") && (
        <div>
          <Label htmlFor="muslimSubdivision">Muslim Subdivision</Label>
          <Select
            value={muslimSubdivision || ""}
            onValueChange={(value) => onMuslimSubdivisionChange(value || null)}
            disabled={loading}
          >
            <SelectTrigger id="muslimSubdivision">
              <SelectValue placeholder="Select subdivision" />
            </SelectTrigger>
            <SelectContent className="z-[80]">
              {muslimSubdivisions.map((subdivision) => (
                <SelectItem key={subdivision.id} value={subdivision.id}>
                  {subdivision.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {religionId && selectedReligionName.toLowerCase().includes("hindu") && castes.length > 0 && (
        <div>
          <Label htmlFor="caste">Caste / Community</Label>
          <Select
            value={casteId || ""}
            onValueChange={(value) => {
              onCasteChange(value || null);
              onSubCasteChange(null);
            }}
            disabled={loading}
          >
            <SelectTrigger id="caste">
              <SelectValue placeholder="Select caste" />
            </SelectTrigger>
            <SelectContent className="z-[80]">
              {castes.map((caste) => (
                <SelectItem key={caste.id} value={caste.id}>
                  {caste.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {casteId && subCastes.length > 0 && (
        <div>
          <Label htmlFor="subCaste">Sub-Caste</Label>
          <Select
            value={subCasteId || ""}
            onValueChange={(value) => onSubCasteChange(value || null)}
            disabled={loading}
          >
            <SelectTrigger id="subCaste">
              <SelectValue placeholder="Select sub-caste" />
            </SelectTrigger>
            <SelectContent className="z-[80]">
              {subCastes.map((subCaste) => (
                <SelectItem key={subCaste.id} value={subCaste.id}>
                  {subCaste.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}
    </div>
  );
};
