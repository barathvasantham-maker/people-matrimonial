import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

interface OccupationDropdownProps {
  occupationId: string | null;
  occupationDetails: string;
  annualIncomeRange: string;
  onOccupationChange: (id: string | null) => void;
  onOccupationDetailsChange: (details: string) => void;
  onAnnualIncomeRangeChange: (range: string) => void;
}

interface Occupation {
  id: string;
  name: string;
  category: string;
}

const incomeRanges = [
  "< 3 Lakh",
  "3 - 5 Lakh",
  "5 - 10 Lakh",
  "10 - 15 Lakh",
  "15 - 20 Lakh",
  "20 - 30 Lakh",
  "30 - 50 Lakh",
  "> 50 Lakh",
  "Confidential",
];

export const OccupationDropdown = ({
  occupationId,
  occupationDetails,
  annualIncomeRange,
  onOccupationChange,
  onOccupationDetailsChange,
  onAnnualIncomeRangeChange,
}: OccupationDropdownProps) => {
  const [occupations, setOccupations] = useState<Occupation[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadOccupations();
  }, []);

  const loadOccupations = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("occupations")
      .select("id, name, category")
      .eq("is_active", true)
      .order("category, name");

    if (error) {
      console.error("Error loading occupations:", error);
    } else {
      setOccupations(data || []);
    }
    setLoading(false);
  };

  // Group occupations by category
  const groupedOccupations = occupations.reduce((acc, occ) => {
    if (!acc[occ.category]) {
      acc[occ.category] = [];
    }
    acc[occ.category].push(occ);
    return acc;
  }, {} as Record<string, Occupation[]>);

  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="occupation">Occupation</Label>
        <Select
          value={occupationId || ""}
          onValueChange={(value) => onOccupationChange(value || null)}
          disabled={loading}
        >
          <SelectTrigger id="occupation">
            <SelectValue placeholder="Select occupation" />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(groupedOccupations).map(([category, items]) => (
              <SelectGroup key={category}>
                <SelectLabel>{category}</SelectLabel>
                {items.map((item) => (
                  <SelectItem key={item.id} value={item.id}>
                    {item.name}
                  </SelectItem>
                ))}
              </SelectGroup>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label htmlFor="occupationDetails">Company / Organization</Label>
        <Input
          id="occupationDetails"
          type="text"
          placeholder="e.g., TCS, Self-employed"
          value={occupationDetails}
          onChange={(e) => onOccupationDetailsChange(e.target.value)}
        />
      </div>

      <div>
        <Label htmlFor="income">Annual Income Range</Label>
        <Select
          value={annualIncomeRange}
          onValueChange={onAnnualIncomeRangeChange}
        >
          <SelectTrigger id="income">
            <SelectValue placeholder="Select income range" />
          </SelectTrigger>
          <SelectContent>
            {incomeRanges.map((range) => (
              <SelectItem key={range} value={range}>
                {range}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
};
