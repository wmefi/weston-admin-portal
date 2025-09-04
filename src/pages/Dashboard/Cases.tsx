import React, { useState, useEffect } from 'react';
import { Plus, Search, Pencil, Trash2, ThumbsUp, MessagesSquare, X, Check, Eye, CalendarIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/components/ui/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Case, CaseComment, CaseLike, casesService, CreateCaseData, UpdateCaseData } from "@/services/cases.service";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { format } from "date-fns";
import { specialitiesService } from '../../services/specialities.service';
import { ForumSelector } from '@/components/Forums/ForumSelector';
import { forumsService } from '@/services/forums.service';
import { ChunkedFileUpload } from "@/components/ui/chunked-file-upload";

const CasesPage = () => {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [cases, setCases] = useState<Case[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentCase, setCurrentCase] = useState<Case | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isViewDetailsOpen, setIsViewDetailsOpen] = useState(false);
  const [caseComments, setCaseComments] = useState<CaseComment[]>([]);
  const [caseLikes, setCaseLikes] = useState<CaseLike[]>([]);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [likesLoading, setLikesLoading] = useState(false);
  const [doctors, setDoctors] = useState<{ id: number; name: string }[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);

  useEffect(() => {
    loadCases();
    // In a real app, we'd fetch doctors from the API
    setDoctors([
      { id: 1, name: "Dr. Jane Smith" },
      { id: 2, name: "Dr. John Doe" },
      { id: 3, name: "Dr. Sarah Johnson" },
      { id: 4, name: "Dr. Michael Brown" },
      { id: 5, name: "Dr. Emily Davis" }
    ]);
  }, []);

  const loadCases = async () => {
    setLoading(true);
    try {
      const result = await casesService.list();
      console.log("Cases API response:", result);
      setCases(result);
      
      if (result.length === 0) {
        console.log("No cases returned from the API");
      }
    } catch (error) {
      console.error("Error loading cases:", error);
      toast({
        title: "Error",
        description: "Failed to load cases. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAddCase = async (data: CreateCaseData) => {
    setIsSubmitting(true);
    try {
      await casesService.create(data);
      toast({
        title: "Success",
        description: "Case created successfully",
      });
      setAddDialogOpen(false);
      getCasesList();
    } catch (error) {
      console.error("Error creating case:", error);
      toast({
        title: "Error",
        description: "Failed to create case",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleApproval = async (caseId: number, currentStatus: boolean) => {
    try {
      const updatedCase = await casesService.update({
        id: caseId,
        is_active: !currentStatus
      });
      
      if (updatedCase) {
        setCases(
          cases.map((c) => (c.id === caseId ? updatedCase : c))
        );
        
        toast({
          title: currentStatus ? "Case deactivated" : "Case activated",
          description: `Case has been ${currentStatus ? "deactivated" : "activated"} successfully.`,
        });
      }
    } catch (error) {
      console.error(`Error updating case status with id ${caseId}:`, error);
      toast({
        title: "Error",
        description: "Failed to update case status. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleDeleteCase = (caseItem: Case) => {
    setCurrentCase(caseItem);
    setIsDeleteDialogOpen(true);
  };

  const confirmDeleteCase = async () => {
    if (currentCase) {
      try {
        await casesService.delete(currentCase.id);
        setCases(cases.filter((c) => c.id !== currentCase.id));
        toast({
          title: "Case deleted",
          description: "The case has been deleted successfully.",
        });
      } catch (error) {
        console.error(`Error deleting case with id ${currentCase.id}:`, error);
        toast({
          title: "Error",
          description: "Failed to delete case. Please try again.",
          variant: "destructive",
        });
      } finally {
        setIsDeleteDialogOpen(false);
        setCurrentCase(null);
      }
    }
  };

  const handleViewDetails = async (caseItem: Case) => {
    setCurrentCase(caseItem);
    setIsViewDetailsOpen(true);
    
    // Load comments and likes
    loadCaseComments(caseItem.id);
    loadCaseLikes(caseItem.id);
  };

  const loadCaseComments = async (caseId: number) => {
    setCommentsLoading(true);
    try {
      const comments = await casesService.getComments(caseId);
      setCaseComments(comments);
    } catch (error) {
      console.error(`Error loading comments for case ${caseId}:`, error);
    } finally {
      setCommentsLoading(false);
    }
  };

  const loadCaseLikes = async (caseId: number) => {
    setLikesLoading(true);
    try {
      const likes = await casesService.getLikes(caseId);
      setCaseLikes(likes);
    } catch (error) {
      console.error(`Error loading likes for case ${caseId}:`, error);
    } finally {
      setLikesLoading(false);
    }
  };

  const handleDeleteComment = async (commentId: number) => {
    if (!currentCase) return;
    
    try {
      await casesService.deleteComment(currentCase.id, commentId);
      setCaseComments(caseComments.filter((comment) => comment.id !== commentId));
      toast({
        title: "Comment deleted",
        description: "The comment has been deleted successfully.",
      });
    } catch (error) {
      console.error(`Error deleting comment ${commentId}:`, error);
      toast({
        title: "Error",
        description: "Failed to delete comment. Please try again.",
        variant: "destructive",
      });
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    }).format(date);
  };

  const filteredCases = Array.isArray(cases) 
    ? cases.filter((caseItem) => caseItem.title.toLowerCase().includes(searchQuery.toLowerCase()))
    : [];

  const getCasesList = async () => {
    setLoading(true);
    try {
      const cases = await casesService.list();
      setCases(cases);
    } catch (error) {
      console.error("Error fetching cases:", error);
      toast({
        title: "Error",
        description: "Failed to fetch cases",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateCase = async (data: UpdateCaseData) => {
    setIsSubmitting(true);
    try {
      await casesService.update(data);
      toast({
        title: "Success",
        description: "Case updated successfully",
      });
      setEditDialogOpen(false);
      getCasesList();
    } catch (error) {
      console.error("Error updating case:", error);
      toast({
        title: "Error",
        description: "Failed to update case",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Medical Cases</h2>
          <p className="text-muted-foreground">
            Manage doctor-submitted medical cases and their approval status.
          </p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Case
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[800px] max-h-[85vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Add Medical Case</DialogTitle>
              <DialogClose>
                <Button variant="outline">Cancel</Button>
              </DialogClose>
            </DialogHeader>
            <CaseForm 
              onSubmit={handleAddCase} 
              buttonText="Add Case" 
              doctors={doctors}
            />
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex items-center gap-2">
        <Search className="h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search cases..."
          className="max-w-sm"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <Button variant="outline" onClick={loadCases}>
          Refresh
        </Button>
      </div>

      <div className="border rounded-md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead className="hidden md:table-cell">Doctor</TableHead>
              <TableHead className="hidden md:table-cell">Date</TableHead>
              <TableHead>Engagement</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-10">
                  Loading cases...
                </TableCell>
              </TableRow>
            ) : filteredCases.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-10">
                  No cases found. {searchQuery && "Try a different search term."}
                </TableCell>
              </TableRow>
            ) : (
              filteredCases.map((caseItem) => (
                <TableRow key={caseItem.id}>
                  <TableCell>
                    <div className="font-medium truncate max-w-xs">
                      {caseItem.title}
                    </div>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    {caseItem.doctor?.name || "Unknown"}
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    {formatDate(caseItem.created_at || "")}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-4">
                      <span className="flex items-center gap-1">
                        <ThumbsUp className="h-4 w-4 text-muted-foreground" />
                        {caseItem.likes_count || 0}
                      </span>
                      <span className="flex items-center gap-1">
                        <MessagesSquare className="h-4 w-4 text-muted-foreground" />
                        {caseItem.comments_count || 0}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={caseItem.is_active ? "default" : "secondary"}>
                      {caseItem.is_active ? "Active" : "Inactive"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleToggleApproval(caseItem.id, caseItem.is_active)}
                      >
                        {caseItem.is_active ? (
                          <X className="h-4 w-4" />
                        ) : (
                          <Check className="h-4 w-4" />
                        )}
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleViewDetails(caseItem)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeleteCase(caseItem)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* View Case Details Dialog */}
      <Dialog open={isViewDetailsOpen} onOpenChange={setIsViewDetailsOpen}>
        <DialogContent className="sm:max-w-[700px] max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Case Details</DialogTitle>
          </DialogHeader>
          
          {currentCase && (
            <div className="mt-4 space-y-6">
              <div>
                <h3 className="text-lg font-semibold">{currentCase.title}</h3>
                <div className="flex gap-2 mt-2">
                  <Badge variant="outline">
                    {currentCase.doctor?.name}
                  </Badge>
                  <div className="text-sm text-muted-foreground">
                    {formatDate(currentCase.created_at || "")}
                  </div>
                  <Badge variant={currentCase.is_active ? "default" : "secondary"}>
                    {currentCase.is_active ? "Active" : "Inactive"}
                  </Badge>
                </div>
              </div>
              
              <div>
                <h4 className="font-medium mb-1">Description</h4>
                <p className="text-sm whitespace-pre-line">{currentCase.description}</p>
              </div>
              
              {currentCase.images && currentCase.images.length > 0 && (
                <div>
                  <h4 className="font-medium mb-2">Case Images</h4>
                  <div className="grid grid-cols-2 gap-2">
                    {currentCase.images.map((image) => (
                      <img
                        key={image.id}
                        src={image.image_url || `${import.meta.env.VITE_API_BASE_URL}/cases/${image.image_path}`}
                        alt={`Case ${currentCase.id} image`}
                        className="rounded-md w-full h-32 object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = 'https://placehold.co/400x300?text=No+Image';
                        }}
                      />
                    ))}
                  </div>
                </div>
              )}
              
              <Tabs defaultValue="comments">
                <TabsList>
                  <TabsTrigger value="comments">
                    Comments ({caseComments.length})
                  </TabsTrigger>
                  <TabsTrigger value="likes">Likes ({caseLikes.length})</TabsTrigger>
                </TabsList>
                
                <TabsContent value="comments" className="mt-4">
                  {commentsLoading ? (
                    <div className="py-4 text-center">Loading comments...</div>
                  ) : caseComments.length === 0 ? (
                    <div className="py-4 text-center text-muted-foreground">No comments found</div>
                  ) : (
                    <div className="space-y-4 max-h-[300px] overflow-y-auto">
                      {caseComments.map((comment) => (
                        <div key={comment.id} className="p-3 bg-muted rounded-md">
                          <div className="flex justify-between items-start">
                            <div>
                              <p className="font-medium text-sm">{comment.user?.name || 'Unknown user'}</p>
                              <p className="text-xs text-muted-foreground">
                                {formatDate(comment.created_at || "")}
                              </p>
                            </div>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDeleteComment(comment.id)}
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                          <p className="mt-2 text-sm">{comment.comment}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </TabsContent>
                
                <TabsContent value="likes" className="mt-4">
                  {likesLoading ? (
                    <div className="py-4 text-center">Loading likes...</div>
                  ) : caseLikes.length === 0 ? (
                    <div className="py-4 text-center text-muted-foreground">No likes found</div>
                  ) : (
                    <div className="space-y-2 max-h-[300px] overflow-y-auto">
                      {caseLikes.map((like) => (
                        <div key={like.id} className="p-2 bg-muted rounded-md">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <ThumbsUp className="h-4 w-4 text-primary" />
                              <span>{like.user?.name || 'Unknown user'}</span>
                            </div>
                            <span className="text-xs text-muted-foreground">
                              {formatDate(like.created_at || "")}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the case
              {currentCase ? ` "${currentCase.title}"` : ""} and cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDeleteCase}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

// Add CaseForm interface and component
interface CaseFormProps {
  initialValues?: Partial<CreateCaseData> & { id?: number };
  onSubmit: (data: CreateCaseData | UpdateCaseData) => void;
  isSubmitting?: boolean;
  buttonText: string;
  doctors?: { id: number; name: string }[];
}

function CaseForm({ initialValues, onSubmit, isSubmitting = false, buttonText, doctors }: CaseFormProps) {
  const [title, setTitle] = useState(initialValues?.title || '');
  const [description, setDescription] = useState(initialValues?.description || '');
  const [specialities, setSpecialities] = useState<Array<{ id: number; name: string }>>([]);
  const [selectedSpecialities, setSelectedSpecialities] = useState<number[]>(initialValues?.specialities || []);
  const [tags, setTags] = useState<string[]>(initialValues?.tags || []);
  const [selectedForumId, setSelectedForumId] = useState<number | null>(1); // Default to forum ID 1 (Weston Medical)
  const [tagsInput, setTagsInput] = useState<string>('');
  const { toast } = useToast();
  
  // For chunked file upload
  const [uploadedImageFilenames, setUploadedImageFilenames] = useState<string[]>([]);
  const [uploadInProgress, setUploadInProgress] = useState(false);

  useEffect(() => {
    // Fetch specialities when component mounts
    const fetchSpecialities = async () => {
      try {
        const data = await specialitiesService.list();
        setSpecialities(data);
      } catch (error) {
        console.error('Error fetching specialities:', error);
      }
    };

    fetchSpecialities();
  }, []);

  const handleSpecialityChange = (specialityId: number) => {
    setSelectedSpecialities(current => 
      current.includes(specialityId)
        ? current.filter(id => id !== specialityId)
        : [...current, specialityId]
    );
  };

  const handleAddTag = () => {
    if (tagsInput.trim() && !tags.includes(tagsInput.trim())) {
      setTags([...tags, tagsInput.trim()]);
      setTagsInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Check if upload is in progress
    if (uploadInProgress) {
      toast({
        title: "Upload in progress",
        description: "Please wait for the image upload to complete before submitting.",
        variant: "destructive",
      });
      return;
    }
    
    const data: CreateCaseData = {
      title,
      description,
      specialities: selectedSpecialities.length > 0 ? selectedSpecialities : undefined,
      tags: tags.length > 0 ? tags : undefined,
      forum_id: selectedForumId || 1,  // Use Weston Medical forum by default
      image_filenames: uploadedImageFilenames.length > 0 ? uploadedImageFilenames : undefined
    };

    if (initialValues?.id) {
      (data as UpdateCaseData).id = initialValues.id;
    }

    onSubmit(data);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 gap-4">
        <div>
          <Label htmlFor="title">Title</Label>
          <Input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>
      </div>

      <div>
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
          rows={3}
        />
      </div>

      <ForumSelector 
        selectedForumId={selectedForumId}
        onChange={setSelectedForumId}
        label="Forum"
        helpText="Select a forum for this case" 
      />

      <div>
        <Label>Specialities</Label>
        <div className="mt-2 grid grid-cols-2 md:grid-cols-3 gap-2">
          {specialities.map((speciality) => (
            <div key={speciality.id} className="flex items-center space-x-2">
              <Checkbox 
                id={`speciality-${speciality.id}`} 
                checked={selectedSpecialities.includes(speciality.id)}
                onCheckedChange={() => handleSpecialityChange(speciality.id)}
              />
              <Label htmlFor={`speciality-${speciality.id}`} className="cursor-pointer">
                {speciality.name}
              </Label>
            </div>
          ))}
        </div>
      </div>

      <div>
        <Label>Tags</Label>
        <div className="flex mt-1">
          <Input
            value={tagsInput}
            onChange={(e) => setTagsInput(e.target.value)}
            placeholder="Add a tag"
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddTag();
              }
            }}
          />
          <Button 
            type="button" 
            onClick={handleAddTag} 
            variant="outline" 
            className="ml-2"
          >
            Add
          </Button>
        </div>
        <div className="mt-2 flex flex-wrap gap-2">
          {tags.map((tag) => (
            <Badge key={tag} variant="secondary" className="pl-2">
              {tag}
              <Button 
                type="button" 
                onClick={() => handleRemoveTag(tag)} 
                variant="ghost" 
                size="sm" 
                className="ml-1 h-5 w-5 p-0 rounded-full"
              >
                <X className="h-3 w-3" />
              </Button>
            </Badge>
          ))}
        </div>
      </div>

      <div>
        <Label htmlFor="images">Images (Optional)</Label>
        <div className="space-y-2">
          <ChunkedFileUpload
            endpoint="admin/upload/case-image"
            accept="image/*"
            maxSizeMB={50}
            label=""
            helpText="Upload case images (PNG or JPG recommended). Large files up to 50MB are supported."
            onFileUploaded={(fileData) => {
              console.log("Case image uploaded:", fileData);
              setUploadedImageFilenames(prev => [...prev, fileData.filename]);
            }}
            onUploadStatusChange={(isUploading) => {
              setUploadInProgress(isUploading);
            }}
            showPreview={false}
          />
          
          {uploadedImageFilenames.length > 0 && (
            <div className="mt-2">
              <p className="text-sm font-medium">Uploaded Images ({uploadedImageFilenames.length})</p>
              <div className="flex flex-wrap gap-2 mt-1">
                {uploadedImageFilenames.map((filename, index) => (
                  <Badge key={index} variant="outline" className="px-2 py-1">
                    Image {index + 1}
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="ml-1 h-4 w-4 p-0 rounded-full"
                      onClick={() => setUploadedImageFilenames(
                        uploadedImageFilenames.filter((_, i) => i !== index)
                      )}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="flex justify-end">
        <Button
          type="submit"
          disabled={isSubmitting || uploadInProgress}
        >
          {isSubmitting ? 'Saving...' : uploadInProgress ? 'Uploading...' : buttonText}
        </Button>
      </div>
    </form>
  );
}

export default CasesPage; 