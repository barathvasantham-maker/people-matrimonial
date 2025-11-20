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
import { Input } from "@/components/ui/input";

interface AstrologyDropdownsProps {
  rasiId: string | null;
  nakshatraId: string | null;
  doshamId: string | null;
  astrologyChartUrl: string | null;
  isHindu: boolean;
  onRasiChange: (id: string | null) => void;
  onNakshatraChange: (id: string | null) => void;
  onDoshamChange: (id: string | null) => void;
  onAstrologyChartChange: (url: string | null) => void;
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

interface Dosham {
  id: string;
  dosham_name: string;
}

export const AstrologyDropdowns = ({
  rasiId,
  nakshatraId,
  doshamId,
  astrologyChartUrl,
  isHindu,
  onRasiChange,
  onNakshatraChange,
  onDoshamChange,
  onAstrologyChartChange,
  showNote = false,
}: AstrologyDropdownsProps) => {
  const [rasis, setRasis] = useState<Rasi[]>([]);
  const [nakshatras, setNakshatras] = useState<Nakshatra[]>([]);
  const [doshams, setDoshams] = useState<Dosham[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (isHindu) {
      loadRasis();
      loadNakshatras();
      loadDoshams();
    }
  }, [isHindu]);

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

  const loadDoshams = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("dosham_master")
      .select("id, dosham_name")
      .eq("is_active", true)
      .order("dosham_name");

    if (error) {
      console.error("Error loading doshams:", error);
    } else {
      setDoshams(data || []);
    }
    setLoading(false);
  };

  const handleChartUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const filePath = `astrology-charts/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('profile-photos-public')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('profile-photos-public')
        .getPublicUrl(filePath);

      onAstrologyChartChange(publicUrl);
    } catch (error) {
      console.error('Error uploading chart:', error);
    } finally {
      setUploading(false);
    }
  };

  if (!isHindu) {
    return null;
  }

  return (
    <div className="space-y-4">
      {showNote && (
        <p className="text-sm text-muted-foreground">
          Astrology fields (Hindu only)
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

      <div>
        <Label htmlFor="dosham">Dosham</Label>
        <Select
          value={doshamId || ""}
          onValueChange={(value) => onDoshamChange(value || null)}
          disabled={loading}
        >
          <SelectTrigger id="dosham">
            <SelectValue placeholder="Select dosham" />
          </SelectTrigger>
          <SelectContent>
            {doshams.map((dosham) => (
              <SelectItem key={dosham.id} value={dosham.id}>
                {dosham.dosham_name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label htmlFor="astrology-chart">Astrology Chart (Optional)</Label>
        <Input
          id="astrology-chart"
          type="file"
          accept=".pdf,.jpg,.jpeg,.png"
          onChange={handleChartUpload}
          disabled={uploading}
        />
        {astrologyChartUrl && (
          <p className="text-sm text-muted-foreground mt-1">
            Chart uploaded successfully
          </p>
        )}
      </div>
    </div>
  );
};
