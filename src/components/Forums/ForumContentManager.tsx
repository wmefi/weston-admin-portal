import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ForumContentType } from '@/services/forums.service';
import { AttachedContentSection } from './AttachedContentSection';

interface ForumContentManagerProps {
  forumId: number;
}

const contentTypes: { type: ForumContentType; label: string }[] = [
  { type: 'video', label: 'Videos' },
  { type: 'article', label: 'Articles' },
  { type: 'case_study', label: 'Case Studies' },
  { type: 'live_event', label: 'Live Events' },
];

export function ForumContentManager({ forumId }: ForumContentManagerProps) {
  return (
    <div className="mt-8">
      <h3 className="text-2xl font-semibold mb-4">Manage Forum Content</h3>
      <Tabs defaultValue={contentTypes[0].type}>
        <TabsList className="grid w-full grid-cols-4 mb-4">
          {contentTypes.map(({ type, label }) => (
            <TabsTrigger key={type} value={type}>{label}</TabsTrigger>
          ))}
        </TabsList>
        
        {contentTypes.map(({ type, label }) => (
          <TabsContent key={type} value={type}>
            <AttachedContentSection 
              forumId={forumId} 
              contentType={type} 
              contentLabel={label} 
            />
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
} 