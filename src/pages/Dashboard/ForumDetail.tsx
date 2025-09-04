import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { useQuery } from '@tanstack/react-query';
import { useToast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";

import { 
  Forum, 
  forumsService, 
} from "@/services/forums.service";
import { ForumContentManager } from "@/components/Forums/ForumContentManager";

const ForumDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const forumId = parseInt(id || "0");
  
  const { data: forum, isLoading: loadingForum, error: forumError } = useQuery<Forum | null, Error>({
    queryKey: ['forum', forumId],
    queryFn: () => forumsService.get(forumId),
    enabled: !!forumId,
    onError: (error) => {
      console.error("Error loading forum:", error);
      toast({
        title: "Error",
        description: "Forum not found or failed to load.",
        variant: "destructive",
      });
      navigate("/dashboard/forums");
    }
  });

  useEffect(() => {
    if (forumError) {
      // Error handling is done in onError of useQuery
    }
  }, [forumError, navigate, toast]);

  const formatDate = (dateString?: string) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString();
  };

  const renderSpecialityBadges = () => {
    if (!forum?.specialities || forum.specialities.length === 0) {
      return <span className="text-muted-foreground text-sm">None</span>;
    }

    return (
      <div className="flex flex-wrap gap-1">
        {forum.specialities.map((spec) => (
          <Badge key={spec.id} variant="outline">
            {spec.name}
          </Badge>
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button
          variant="outline"
          size="icon"
          onClick={() => navigate("/dashboard/forums")}
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h2 className="text-3xl font-bold tracking-tight">
            {loadingForum ? <Skeleton className="h-9 w-48" /> : forum?.name}
          </h2>
          <p className="text-muted-foreground">
            {loadingForum ? <Skeleton className="h-5 w-64 mt-1" /> : "Manage forum details and content"}
          </p>
        </div>
      </div>

      {/* Forum Details Section */}
      {loadingForum ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-4">
            <Skeleton className="h-60 w-full" />
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-8 w-40" />
            <Skeleton className="h-16 w-full" />
          </div>
          <div>
            <Skeleton className="h-80 w-full" />
          </div>
        </div>
      ) : forum ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-6">
            <div className="aspect-[21/9] bg-gray-100 rounded-md flex items-center justify-center relative overflow-hidden">
              {forum.banner_image_url ? (
                <img 
                  src={forum.banner_image_url} 
                  alt={forum.name} 
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <div className="text-xl font-bold text-gray-400">{forum.name}</div>
                </div>
              )}
            </div>
            
            <div>
              <h3 className="text-xl font-semibold mb-2">{forum.name}</h3>
              <p className="text-muted-foreground whitespace-pre-wrap">
                {forum.description}
              </p>
            </div>
            
            <div>
              <h4 className="text-lg font-medium mb-2">Specialities</h4>
              {renderSpecialityBadges()}
            </div>
            
            <Separator />
            
            <div className="flex gap-4">
              <Button
                variant="outline"
                onClick={() => alert("Edit functionality not implemented yet.")}
              >
                Edit Forum Details (Coming Soon)
              </Button>
            </div>
          </div>
          
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Forum Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="text-sm font-medium mb-1">Status</div>
                  <div className="flex items-center">
                    {forum.is_active ? (
                      <>
                        <CheckCircle2 className="h-4 w-4 text-green-500 mr-1" />
                        <span>Active</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="h-4 w-4 text-gray-500 mr-1" />
                        <span>Inactive</span>
                      </>
                    )}
                  </div>
                </div>
                
                <div>
                  <div className="text-sm font-medium mb-1">Created</div>
                  <div>{formatDate(forum.created_at)}</div>
                </div>
                
                <div>
                  <div className="text-sm font-medium mb-1">Last Updated</div>
                  <div>{formatDate(forum.updated_at)}</div>
                </div>
                
                {forum.slug && (
                  <div>
                    <div className="text-sm font-medium mb-1">URL Slug</div>
                    <div className="font-mono text-sm bg-muted p-1 rounded break-all">{forum.slug}</div>
                  </div>
                )}
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Forum Media</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="text-sm font-medium mb-1">Logo</div>
                  {forum.logo_url ? (
                    <div className="w-16 h-16 bg-gray-100 rounded-md overflow-hidden">
                      <img 
                        src={forum.logo_url} 
                        alt="Forum logo" 
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="text-muted-foreground text-sm">No logo</div>
                  )}
                </div>
                
                <div>
                  <div className="text-sm font-medium mb-1">Thumbnail</div>
                  {forum.thumbnail_image_url ? (
                    <div className="w-20 h-12 bg-gray-100 rounded-md overflow-hidden">
                      <img 
                        src={forum.thumbnail_image_url} 
                        alt="Forum thumbnail" 
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="text-muted-foreground text-sm">No thumbnail</div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      ) : (
        <div className="text-center p-6">
          {!forumError && <Loader2 className="h-8 w-8 animate-spin text-muted-foreground mx-auto" />}
        </div>
      )}

      {/* Content Management Section - Uses the new component */}
      {forum && <ForumContentManager forumId={forum.id} />}
    </div>
  );
};

export default ForumDetailPage; 