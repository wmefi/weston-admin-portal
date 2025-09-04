import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Check, ChevronDown, Search, X } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Command, CommandInput, CommandList, CommandEmpty, CommandGroup, CommandItem } from '@/components/ui/command';
import { forumsService, Forum } from '@/services/forums.service';
import { Label } from '@/components/ui/label';

interface ForumSelectorProps {
  selectedForumId: number | null;
  onChange: (forumId: number | null) => void;
  required?: boolean;
  label?: string;
  helpText?: string;
}

// Helper function to get forum display data safely
const getForumDisplayData = (forum: any) => {
  if (!forum) return null;
  return {
    id: forum.id,
    name: forum.name,
    logo_url: 'logo_url' in forum ? forum.logo_url : undefined,
    description: 'description' in forum ? forum.description : undefined
  };
};

export function ForumSelector({ 
  selectedForumId, 
  onChange, 
  required = true, 
  label = 'Forum', 
  helpText = 'The forum is mandatory and will be used as the author for this content.'
}: ForumSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Clear search when forum is selected
  useEffect(() => {
    if (selectedForumId) {
      setSearchQuery('');
    }
  }, [selectedForumId]);

  // Fetch forums list
  const { data: forums = [], isLoading } = useQuery<Forum[], Error>({
    queryKey: ['forums', debouncedSearch],
    queryFn: () => forumsService.list(),
    enabled: true, // Always fetch forums when the component is mounted
  });

  // Get selected forum details - prioritize the full forum object from forums list
  const selectedForum = forums.find(forum => forum.id === selectedForumId);
  const forumDisplayData = getForumDisplayData(selectedForum);

  return (
    <div className="grid gap-2">
      <Label htmlFor="forumId" className="flex items-center">
        {label} {required && <span className="text-red-500 ml-1">*</span>}
      </Label>
      <div className="space-y-2">
        <Popover open={isOpen} onOpenChange={setIsOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              role="combobox"
              className="w-full justify-between"
              data-testid="forum-selector-trigger"
            >
              {forumDisplayData ? (
                <div className="flex items-center gap-2">
                  {forumDisplayData.logo_url && (
                    <div className="h-4 w-4 rounded overflow-hidden">
                      <img 
                        src={forumDisplayData.logo_url} 
                        alt={forumDisplayData.name} 
                        className="h-full w-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = 'https://placehold.co/16x16?text=F';
                        }}
                      />
                    </div>
                  )}
                  <span className="truncate">{forumDisplayData.name}</span>
                </div>
              ) : (
                "Select a forum..."
              )}
              <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-[--radix-popover-trigger-width] max-h-[300px] p-0">
            <Command>
              <div className="flex items-center border-b px-3">
                <Search className="h-4 w-4 text-muted-foreground mr-2" />
                <CommandInput 
                  placeholder="Search forums..." 
                  className="border-0 focus:ring-0 px-0 h-9" 
                  value={searchQuery}
                  onValueChange={setSearchQuery}
                />
              </div>
              <CommandList>
                <CommandEmpty>
                  {isLoading ? 'Loading forums...' : 'No forums found.'}
                </CommandEmpty>
                <CommandGroup>
                  {forums
                    .filter(forum => 
                      forum.name.toLowerCase().includes(searchQuery.toLowerCase())
                    )
                    .map((forum) => (
                      <CommandItem 
                        key={forum.id}
                        onSelect={() => {
                          onChange(forum.id);
                          setSearchQuery(''); // Clear search after selection
                          setIsOpen(false); // Close the dropdown after selection
                        }}
                        className="flex items-center justify-between gap-2 cursor-pointer"
                      >
                        <div className="flex items-center gap-2">
                          {forum.logo_url && (
                            <div className="h-6 w-6 rounded overflow-hidden">
                              <img 
                                src={forum.logo_url} 
                                alt={forum.name} 
                                className="h-full w-full object-cover"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src = 'https://placehold.co/24x24?text=F';
                                }}
                              />
                            </div>
                          )}
                          <span>{forum.name}</span>
                        </div>
                        {selectedForumId === forum.id && (
                          <Check className="h-4 w-4 text-primary" />
                        )}
                      </CommandItem>
                    ))}
                </CommandGroup>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>
        {forumDisplayData && (
          <div className="flex items-center gap-2 p-2 bg-muted rounded-md">
            {forumDisplayData.logo_url && (
              <div className="h-8 w-8 rounded overflow-hidden">
                <img 
                  src={forumDisplayData.logo_url} 
                  alt={forumDisplayData.name} 
                  className="h-full w-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = 'https://placehold.co/32x32?text=F';
                  }}
                />
              </div>
            )}
            <div>
              <div className="font-medium">{forumDisplayData.name}</div>
              {forumDisplayData.description && (
                <div className="text-xs text-muted-foreground line-clamp-1">
                  {forumDisplayData.description}
                </div>
              )}
            </div>
            <Button 
              variant="ghost" 
              size="icon" 
              className="ml-auto" 
              onClick={(e) => {
                e.preventDefault();
                onChange(null);
              }}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        )}
        <p className="text-xs text-muted-foreground">
          {helpText}
        </p>
      </div>
    </div>
  );
} 