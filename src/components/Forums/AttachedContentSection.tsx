import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { forumsService, ForumContentType, ForumContent } from '@/services/forums.service';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { Trash2, Plus } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { AddContentDialog } from './AddContentDialog';

interface AttachedContentSectionProps {
  forumId: number;
  contentType: ForumContentType;
  contentLabel: string;
}

export function AttachedContentSection({ forumId, contentType, contentLabel }: AttachedContentSectionProps) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);

  const queryKey = ['forumContent', forumId, contentType];

  const { data: attachedContent = [], isLoading } = useQuery<ForumContent[], Error>({
    queryKey: queryKey,
    queryFn: () => forumsService.getContent(forumId, { content_type: contentType }) as Promise<ForumContent[]>,
    enabled: !!forumId,
  });

  const detachMutation = useMutation<boolean, Error, { content_id: number }>({
    mutationFn: ({ content_id }) => 
      forumsService.detachContent(forumId, { content_type: contentType, content_id }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKey });
      toast({ title: 'Success', description: `${contentLabel.slice(0, -1)} detached successfully.` });
    },
    onError: (error) => {
      toast({ title: 'Error', description: `Failed to detach content: ${error.message}`, variant: 'destructive' });
    },
  });

  const handleDetach = (contentId: number) => {
    detachMutation.mutate({ content_id: contentId });
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={() => setIsAddDialogOpen(true)} className="gap-1">
          <Plus className="h-4 w-4" /> Add {contentLabel.slice(0, -1)}
        </Button>
      </div>

      <div className="border rounded-md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>Title</TableHead>
              <TableHead>Type</TableHead> 
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 3 }).map((_, index) => (
                <TableRow key={`loading-${index}`}>
                  <TableCell><Skeleton className="h-4 w-8" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-40" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                  <TableCell className="text-right"><Skeleton className="h-8 w-8 ml-auto" /></TableCell>
                </TableRow>
              ))
            ) : attachedContent.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-6 text-muted-foreground">
                  No {contentLabel.toLowerCase()} attached yet.
                </TableCell>
              </TableRow>
            ) : (
              attachedContent.map((content) => (
                <TableRow key={content.id}>
                  <TableCell>{content.id}</TableCell>
                  <TableCell>{content.title || 'N/A'}</TableCell>
                  <TableCell>{content.type || contentType}</TableCell> 
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-destructive"
                      onClick={() => handleDetach(content.id)}
                      disabled={detachMutation.isLoading}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <AddContentDialog
        isOpen={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        forumId={forumId}
        contentType={contentType}
        contentLabel={contentLabel}
        onContentAttached={() => queryClient.invalidateQueries(queryKey)}
      />
    </div>
  );
} 