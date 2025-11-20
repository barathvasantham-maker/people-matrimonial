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
import { Badge } from "@/components/ui/badge";

interface LocationDropdownsProps {
  countryId: string | null;
  stateId: string | null;
  districtId: string | null;
  localBodyId: string | null;
  onCountryChange: (id: string | null) => void;
  onStateChange: (id: string | null) => void;
  onDistrictChange: (id: string | null) => void;
  onLocalBodyChange: (id: string | null) => void;
  onNRIChange: (isNRI: boolean) => void;
}

interface Country {
  id: string;
  name: string;
}

interface State {
  id: string;
  name: string;
  is_union_territory: boolean;
}

interface District {
  id: string;
  name: string;
}

interface LocalBody {
  id: string;
  name: string;
  type: string;
}

export const LocationDropdowns = ({
  countryId,
  stateId,
  districtId,
  localBodyId,
  onCountryChange,
  onStateChange,
  onDistrictChange,
  onLocalBodyChange,
  onNRIChange,
}: LocationDropdownsProps) => {
  const [countries, setCountries] = useState<Country[]>([]);
  const [states, setStates] = useState<State[]>([]);
  const [districts, setDistricts] = useState<District[]>([]);
  const [localBodies, setLocalBodies] = useState<LocalBody[]>([]);
  const [loading, setLoading] = useState(false);

  // Load countries on mount
  useEffect(() => {
    loadCountries();
  }, []);

  // Load states when country changes
  useEffect(() => {
    if (countryId) {
      loadStates(countryId);
      
      // Check if NRI (not India)
      const country = countries.find(c => c.id === countryId);
      if (country) {
        onNRIChange(country.name !== 'India');
      }
    } else {
      setStates([]);
      setDistricts([]);
      setLocalBodies([]);
    }
  }, [countryId, countries]);

  // Load districts when state changes
  useEffect(() => {
    if (stateId) {
      loadDistricts(stateId);
    } else {
      setDistricts([]);
      setLocalBodies([]);
    }
  }, [stateId]);

  // Load local bodies when district changes
  useEffect(() => {
    if (districtId) {
      loadLocalBodies(districtId);
    } else {
      setLocalBodies([]);
    }
  }, [districtId]);

  const loadCountries = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("countries_new")
      .select("id, name")
      .eq("is_active", true)
      .order("name");

    if (error) {
      console.error("Error loading countries:", error);
    } else {
      setCountries(data || []);
    }
    setLoading(false);
  };

  const loadStates = async (countryId: string) => {
    setLoading(true);
    const { data, error } = await supabase
      .from("states")
      .select("id, name, is_union_territory")
      .eq("country_id", countryId)
      .eq("is_active", true)
      .order("name");

    if (error) {
      console.error("Error loading states:", error);
    } else {
      setStates(data || []);
    }
    setLoading(false);
  };

  const loadDistricts = async (stateId: string) => {
    setLoading(true);
    const { data, error } = await supabase
      .from("districts")
      .select("id, name")
      .eq("state_id", stateId)
      .eq("is_active", true)
      .order("name");

    if (error) {
      console.error("Error loading districts:", error);
    } else {
      setDistricts(data || []);
    }
    setLoading(false);
  };

  const loadLocalBodies = async (districtId: string) => {
    setLoading(true);
    const { data, error } = await supabase
      .from("local_bodies")
      .select("id, name, type")
      .eq("district_id", districtId)
      .eq("is_active", true)
      .order("name");

    if (error) {
      console.error("Error loading local bodies:", error);
    } else {
      setLocalBodies(data || []);
    }
    setLoading(false);
  };

  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="country">Country *</Label>
        <Select
          value={countryId || ""}
          onValueChange={(value) => {
            onCountryChange(value || null);
            onStateChange(null);
            onDistrictChange(null);
            onLocalBodyChange(null);
          }}
          disabled={loading}
        >
          <SelectTrigger id="country">
            <SelectValue placeholder="Select country" />
          </SelectTrigger>
          <SelectContent className="z-50 bg-background">
            {countries.map((country) => (
              <SelectItem key={country.id} value={country.id}>
                {country.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {countryId && states.length > 0 && (
        <div>
          <Label htmlFor="state">State / Union Territory</Label>
          <Select
            value={stateId || ""}
            onValueChange={(value) => {
              onStateChange(value || null);
              onDistrictChange(null);
              onLocalBodyChange(null);
            }}
            disabled={loading}
          >
            <SelectTrigger id="state">
              <SelectValue placeholder="Select state" />
            </SelectTrigger>
            <SelectContent className="z-50 bg-background">
              {states.map((state) => (
                <SelectItem key={state.id} value={state.id}>
                  {state.name}
                  {state.is_union_territory && (
                    <Badge variant="secondary" className="ml-2">
                      UT
                    </Badge>
                  )}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {stateId && (
        <div>
          <Label htmlFor="district">District</Label>
          <Select
            value={districtId || ""}
            onValueChange={(value) => {
              onDistrictChange(value || null);
              onLocalBodyChange(null);
            }}
            disabled={loading || districts.length === 0}
          >
            <SelectTrigger id="district">
              <SelectValue placeholder={loading ? "Loading districts..." : districts.length === 0 ? "No districts available" : "Select district"} />
            </SelectTrigger>
            <SelectContent className="z-50 bg-background">
              {districts.map((district) => (
                <SelectItem key={district.id} value={district.id}>
                  {district.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {districtId && (
        <div>
          <Label htmlFor="localBody">City / Town / Panchayat</Label>
          <Select
            value={localBodyId || ""}
            onValueChange={(value) => onLocalBodyChange(value || null)}
            disabled={loading || localBodies.length === 0}
          >
            <SelectTrigger id="localBody">
              <SelectValue placeholder={loading ? "Loading local bodies..." : localBodies.length === 0 ? "No local bodies available" : "Select local body"} />
            </SelectTrigger>
            <SelectContent className="z-50 bg-background">
              {localBodies.map((lb) => (
                <SelectItem key={lb.id} value={lb.id}>
                  <div className="flex items-center gap-2">
                    <span>{lb.name}</span>
                    <Badge variant="outline" className="text-xs">
                      {lb.type}
                    </Badge>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}
    </div>
  );
};
