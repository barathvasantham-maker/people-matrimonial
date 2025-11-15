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

interface AstrologyDropdownsProps {
  rasiId: string | null;
  nakshatraId: string | null;
  onRasiChange: (id: string | null) => void;
  onNakshatraChange: (id: string | null) => void;
  showNote?: boolean;
}

interface Rasi {
  id: string;
  name: string;
  name_tamil: string;
}

interface Nakshatra {
  id: string;
  name: string;
  name_tamil: string;
}

export const AstrologyDropdowns = ({
  rasiId,
  nakshatraId,
  onRasiChange,
  onNakshatraChange,
  showNote = false,
}: AstrologyDropdownsProps) => {
  const [rasis, setRasis] = useState<Rasi[]>([]);
  const [nakshatras, setNakshatras] = useState<Nakshatra[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadRasis();
    loadNakshatras();
  }, []);

  const loadRasis = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("rasis_new")
      .select("id, name, name_tamil")
      .eq("is_active", true)
      .order("order_index");

    if (error) {
      console.error("Error loading rasis:", error);
    } else {
      setRasis(data || []);
    }
    setLoading(false);
  };

  const loadNakshatras = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("nakshatras_new")
      .select("id, name, name_tamil")
      .eq("is_active", true)
      .order("order_index");

    if (error) {
      console.error("Error loading nakshatras:", error);
    } else {
      setNakshatras(data || []);
    }
    setLoading(false);
  };

  return (
    <div className="space-y-4">
      {showNote && (
        <p className="text-sm text-muted-foreground">
          Optional for non-Hindu profiles
        </p>
      )}
      
      <div>
        <Label htmlFor="rasi">Rasi / Moon Sign</Label>
        <Select
          value={rasiId || ""}
          onValueChange={(value) => onRasiChange(value || null)}
          disabled={loading}
        >
          <SelectTrigger id="rasi">
            <SelectValue placeholder="Select rasi" />
          </SelectTrigger>
          <SelectContent>
            {rasis.map((rasi) => (
              <SelectItem key={rasi.id} value={rasi.id}>
                {rasi.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label htmlFor="nakshatra">Nakshatra / Star</Label>
        <Select
          value={nakshatraId || ""}
          onValueChange={(value) => onNakshatraChange(value || null)}
          disabled={loading}
        >
          <SelectTrigger id="nakshatra">
            <SelectValue placeholder="Select nakshatra" />
          </SelectTrigger>
          <SelectContent>
            {nakshatras.map((nakshatra) => (
              <SelectItem key={nakshatra.id} value={nakshatra.id}>
                {nakshatra.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
};
