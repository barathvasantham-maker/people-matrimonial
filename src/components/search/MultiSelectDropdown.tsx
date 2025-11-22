import { useMemo, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';

interface MultiSelectDropdownProps {
  options: Array<{ id: string; name: string }>;
  selectedIds: string[];
  onChange: (ids: string[]) => void;
  placeholder?: string;
  label?: string;
}

export const MultiSelectDropdown = ({
  options,
  selectedIds,
  onChange,
  placeholder = 'Select...',
  label
}: MultiSelectDropdownProps) => {
  const [open, setOpen] = useState(false);

  // Group options by normalized name to avoid duplicates in the UI
  const { displayOptions, idsByNameKey } = useMemo(() => {
    const map = new Map<string, { id: string; name: string }>();
    const idsMap = new Map<string, string[]>();

    options.forEach((opt) => {
      // Skip options with undefined/null name
      if (!opt.name) return;
      
      const key = opt.name.trim().toLowerCase();
      if (!map.has(key)) {
        map.set(key, opt); // keep first as representative
        idsMap.set(key, [opt.id]);
      } else {
        idsMap.get(key)!.push(opt.id);
      }
    });

    // Sort alphabetically for consistent UX
    const sorted = Array.from(map.entries())
      .sort((a, b) => a[1].name.localeCompare(b[1].name))
      .map(([_, value]) => value);

    return { displayOptions: sorted, idsByNameKey: idsMap };
  }, [options]);

  // Determine selection by name (any id under the same name counts as selected)
  const selectedNameKeys = useMemo(() => {
    const keys = new Set<string>();
    idsByNameKey.forEach((ids, key) => {
      if (ids.some((id) => selectedIds.includes(id))) keys.add(key);
    });
    return keys;
  }, [idsByNameKey, selectedIds]);

  const handleToggleByName = (name: string) => {
    const key = name.trim().toLowerCase();
    const idsForName = idsByNameKey.get(key) || [];

    const anySelected = idsForName.some((id) => selectedIds.includes(id));
    if (anySelected) {
      // Remove all ids that share this name
      onChange(selectedIds.filter((id) => !idsForName.includes(id)));
    } else {
      // Add the representative id only (first one)
      const rep = idsForName[0];
      if (!rep) return;
      onChange([...selectedIds, rep]);
    }
  };

  const selectedBadges = useMemo(() => {
    return displayOptions
      .filter((opt) => selectedNameKeys.has(opt.name.trim().toLowerCase()))
      .map((opt) => opt.name);
  }, [displayOptions, selectedNameKeys]);

  return (
    <div className="space-y-2">
      {label && <label className="text-sm font-medium">{label}</label>}
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-full justify-between h-auto min-h-10 bg-background"
          >
            <div className="flex flex-wrap gap-1 flex-1 text-left">
              {selectedBadges.length > 0 ? (
                selectedBadges.map((name, idx) => (
                  <Badge key={idx} variant="secondary" className="text-xs">
                    {name}
                  </Badge>
                ))
              ) : (
                <span className="text-muted-foreground">{placeholder}</span>
              )}
            </div>
            <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="z-[9999] w-[var(--radix-popover-trigger-width)] p-0 bg-background border shadow-lg" align="start">
          <ScrollArea className="max-h-80 h-80">
            <div className="p-2">
              {displayOptions.length === 0 ? (
                <div className="text-sm text-muted-foreground p-2">No options</div>
              ) : (
                displayOptions.map((option) => {
                  const key = option.name.trim().toLowerCase();
                  const isSelected = selectedNameKeys.has(key);
                  return (
                    <div
                      key={key}
                      className="flex items-center space-x-2 p-2 cursor-pointer hover:bg-accent rounded-sm"
                      onClick={() => handleToggleByName(option.name)}
                    >
                      <div
                        className={cn(
                          'flex h-4 w-4 items-center justify-center rounded-sm border border-primary',
                          isSelected ? 'bg-primary text-primary-foreground' : 'opacity-50'
                        )}
                      >
                        {isSelected && <Check className="h-3 w-3" />}
                      </div>
                      <span className="text-sm">{option.name}</span>
                    </div>
                  );
                })
              )}
            </div>
          </ScrollArea>
        </PopoverContent>
      </Popover>
    </div>
  );
};
