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

interface EducationDropdownProps {
  educationId: string | null;
  additionalDetails: string;
  onEducationChange: (id: string | null) => void;
  onAdditionalDetailsChange: (details: string) => void;
}

interface Education {
  id: string;
  name: string;
  group_name: string;
}

export const EducationDropdown = ({
  educationId,
  additionalDetails,
  onEducationChange,
  onAdditionalDetailsChange,
}: EducationDropdownProps) => {
  const [educationLevels, setEducationLevels] = useState<Education[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadEducationLevels();
  }, []);

  const loadEducationLevels = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("education_levels")
      .select("id, name, group_name")
      .eq("is_active", true)
      .order("sort_order");

    if (error) {
      console.error("Error loading education levels:", error);
    } else {
      setEducationLevels(data || []);
    }
    setLoading(false);
  };

  // Group education levels by group_name
  const groupedEducation = educationLevels.reduce((acc, edu) => {
    if (!acc[edu.group_name]) {
      acc[edu.group_name] = [];
    }
    acc[edu.group_name].push(edu);
    return acc;
  }, {} as Record<string, Education[]>);

  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="education">Education Level</Label>
        <Select
          value={educationId || ""}
          onValueChange={(value) => onEducationChange(value || null)}
          disabled={loading}
        >
          <SelectTrigger id="education">
            <SelectValue placeholder="Select education level" />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(groupedEducation).map(([groupName, items]) => (
              <SelectGroup key={groupName}>
                <SelectLabel>{groupName}</SelectLabel>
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
        <Label htmlFor="educationDetails">Specialization / University</Label>
        <Input
          id="educationDetails"
          type="text"
          placeholder="e.g., Computer Science, IIT Delhi"
          value={additionalDetails}
          onChange={(e) => onAdditionalDetailsChange(e.target.value)}
        />
      </div>
    </div>
  );
};
