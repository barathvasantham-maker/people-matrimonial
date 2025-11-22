import { useEffect, useState } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';

interface MotherTongueDropdownProps {
  value: string;
  onChange: (value: string) => void;
}

export function MotherTongueDropdown({ value, onChange }: MotherTongueDropdownProps) {
  const [motherTongues, setMotherTongues] = useState<Array<{ id: string; name: string }>>([]);

  useEffect(() => {
    fetchMotherTongues();
  }, []);

  const fetchMotherTongues = async () => {
    const { data } = await supabase
      .from('mother_tongue_master')
      .select('id, name')
      .eq('is_active', true)
      .order('name');
    if (data) setMotherTongues(data);
  };

  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger>
        <SelectValue placeholder="Select mother tongue" />
      </SelectTrigger>
      <SelectContent className="max-h-[300px] overflow-y-auto">
        {motherTongues.map((mt) => (
          <SelectItem key={mt.id} value={mt.id}>
            {mt.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
