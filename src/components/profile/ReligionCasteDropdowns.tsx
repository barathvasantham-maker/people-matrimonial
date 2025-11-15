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
import { Checkbox } from "@/components/ui/checkbox";

interface ReligionCasteDropdownsProps {
  religionId: string | null;
  casteId: string | null;
  subCasteId: string | null;
  onReligionChange: (id: string | null) => void;
  onCasteChange: (id: string | null) => void;
  onSubCasteChange: (id: string | null) => void;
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

export const ReligionCasteDropdowns = ({
  religionId,
  casteId,
  subCasteId,
  onReligionChange,
  onCasteChange,
  onSubCasteChange,
}: ReligionCasteDropdownsProps) => {
  const [religions, setReligions] = useState<Religion[]>([]);
  const [castes, setCastes] = useState<Caste[]>([]);
  const [subCastes, setSubCastes] = useState<Caste[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadReligions();
  }, []);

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
          }}
          disabled={loading}
        >
          <SelectTrigger id="religion">
            <SelectValue placeholder="Select religion" />
          </SelectTrigger>
          <SelectContent className="z-50">
            {religions.map((religion) => (
              <SelectItem key={religion.id} value={religion.id}>
                {religion.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {religionId && castes.length > 0 && (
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
            <SelectContent className="z-50">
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
            <SelectContent className="z-50">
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
