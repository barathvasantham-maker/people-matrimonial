import { useState } from 'react';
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

  const handleToggle = (id: string) => {
    if (selectedIds.includes(id)) {
      onChange(selectedIds.filter(item => item !== id));
    } else {
      onChange([...selectedIds, id]);
    }
  };

  const selectedNames = options
    .filter(opt => selectedIds.includes(opt.id))
    .map(opt => opt.name);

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
              {selectedNames.length > 0 ? (
                selectedNames.map((name, idx) => (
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
        <PopoverContent className="z-[100] w-[var(--radix-popover-trigger-width)] p-0 bg-background border shadow-lg" align="start">
          <ScrollArea className="h-72">
            <div className="p-2">
              {options.map((option) => (
                <div
                  key={option.id}
                  className="flex items-center space-x-2 p-2 cursor-pointer hover:bg-accent rounded-sm"
                  onClick={() => handleToggle(option.id)}
                >
                  <div className={cn(
                    "flex h-4 w-4 items-center justify-center rounded-sm border border-primary",
                    selectedIds.includes(option.id)
                      ? "bg-primary text-primary-foreground"
                      : "opacity-50"
                  )}>
                    {selectedIds.includes(option.id) && <Check className="h-3 w-3" />}
                  </div>
                  <span className="text-sm">{option.name}</span>
                </div>
              ))}
            </div>
          </ScrollArea>
        </PopoverContent>
      </Popover>
    </div>
  );
};
