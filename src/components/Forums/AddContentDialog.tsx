import React, { useState, useEffect, useMemo } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Command, CommandInput, CommandList, CommandItem, CommandEmpty, CommandGroup } from '@/components/ui/command';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/components/ui/use-toast';
import { forumsService, ForumContentType, AttachContentData } from '@/services/forums.service';
import { videosService, Video } from '@/services/videos.service';
import { articlesService, Article } from '@/services/articles.service';
import { casesService, Case } from '@/services/cases.service';
import { liveEventsService, LiveEvent } from '@/services/live-events.service';
import debounce from 'lodash/debounce';
import { Skeleton } from '@/components/ui/skeleton';
import { Check } from 'lucide-react';

type ContentItem = Video | Article | Case | LiveEvent;

interface AddContentDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  forumId: number;
  contentType: ForumContentType;
  contentLabel: string;
  onContentAttached: () => void;
}

export function AddContentDialog({ 
  isOpen, 
  onOpenChange, 
  forumId, 
  contentType, 
  contentLabel, 
  onContentAttached 
}: AddContentDialogProps) {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedContentId, setSelectedContentId] = useState<number | null>(null);
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');

  const debouncedSetSearch = useMemo(
    () => debounce((value: string) => setDebouncedSearchQuery(value), 300),
    []
  );

  useEffect(() => {
    debouncedSetSearch(searchQuery);
    // Cleanup debounce on unmount
    return () => debouncedSetSearch.cancel();
  }, [searchQuery, debouncedSetSearch]);

  const getFetchFunction = (type: ForumContentType) => {
    switch (type) {
      case 'video': return (params?: { search?: string }) => videosService.list(params);
      case 'article': return (params?: { search?: string }) => articlesService.list(params);
      case 'case_study': return (params?: { search?: string }) => casesService.list(params);
      case 'live_event': return (params?: { search?: string }) => liveEventsService.list(params);
      default: throw new Error('Invalid content type');
    }
  };

  const { data: contentItems = [], isLoading, error } = useQuery<ContentItem[], Error>({
    queryKey: ['searchContent', contentType, debouncedSearchQuery],
    queryFn: async () => {
      const fetchFn = getFetchFunction(contentType);
      const results = await fetchFn({ search: debouncedSearchQuery });
      // Ensure results is always an array
      return Array.isArray(results) ? results : [];
    },
    enabled: isOpen && debouncedSearchQuery.length > 0, // Only fetch when dialog is open and query exists
    keepPreviousData: true,
  });

  const attachMutation = useMutation<boolean, Error, AttachContentData>({
    mutationFn: (data) => forumsService.attachContent(forumId, data),
    onSuccess: () => {
      toast({ title: 'Success', description: `${contentLabel.slice(0, -1)} attached successfully.` });
      onContentAttached();
      onOpenChange(false); // Close dialog on success
      setSearchQuery('');
      setSelectedContentId(null);
    },
    onError: (error) => {
      toast({ title: 'Error', description: `Failed to attach content: ${error.message}`, variant: 'destructive' });
    },
  });

  const handleAttach = () => {
    if (selectedContentId) {
      attachMutation.mutate({ content_type: contentType, content_id: selectedContentId });
    }
  };

  const handleSelect = (contentId: number) => {
    setSelectedContentId(contentId);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Add {contentLabel.slice(0, -1)} to Forum</DialogTitle>
          <DialogDescription asChild>
            <span>
              Search for and select a {contentLabel.slice(0, -1).toLowerCase()} to attach to this forum.
            </span>
          </DialogDescription>
        </DialogHeader>
        
        <Command shouldFilter={false} className="mt-4">
          <CommandInput 
            placeholder={`Search ${contentLabel.toLowerCase()}...`}
            value={searchQuery}
            onValueChange={setSearchQuery}
          />
          <ScrollArea className="h-[300px]">
            <CommandList>
              <CommandEmpty>
                {isLoading && debouncedSearchQuery ? 'Searching...' : 
                 !debouncedSearchQuery ? 'Type to search...' : 'No results found.'}
              </CommandEmpty>
              {error && (
                <div className="p-4 text-center text-sm text-destructive">
                  Error fetching content: {error.message}
                </div>
              )}
              {isLoading && debouncedSearchQuery && (
                <CommandGroup heading="Loading...">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <CommandItem key={`loading-${i}`} className="flex justify-between items-center">
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-4 w-1/4" />
                    </CommandItem>
                  ))}
                </CommandGroup>
              )}
              {!isLoading && contentItems.length > 0 && (
                <CommandGroup heading="Results">
                  {contentItems.map((item) => (
                    <CommandItem
                      key={item.id}
                      value={item.id.toString()} // value needed for Command navigation
                      onSelect={() => handleSelect(item.id)}
                      className="flex justify-between items-center cursor-pointer"
                    >
                      <span>{item.title || `Item ID: ${item.id}`}</span>
                      {selectedContentId === item.id && <Check className="h-4 w-4 text-primary" />}
                    </CommandItem>
                  ))}
                </CommandGroup>
              )}
            </CommandList>
          </ScrollArea>
        </Command>

        <DialogFooter className="mt-4">
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button 
            onClick={handleAttach} 
            disabled={!selectedContentId || attachMutation.isPending}
          >
            {attachMutation.isPending ? 'Attaching...' : 'Attach Selected'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
} 