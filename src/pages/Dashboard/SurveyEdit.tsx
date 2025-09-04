import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm, useFieldArray, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { 
  ArrowLeft, 
  Calendar,
  Save,
  LinkIcon,
  Plus,
  X,
  FileText
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { format } from "date-fns";
import { useToast } from "@/components/ui/use-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

import { getSurveyById, updateSurvey, Survey, updateForumAssociations, getAgreement, SurveyAgreement } from "@/services/surveys.service";
import { forumsService, Forum } from "@/services/forums.service";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

// Validation schema
const surveyEditSchema = z.object({
  title: z.string().min(3, { message: "Title must be at least 3 characters" }),
  description: z.string().optional(),
  is_active: z.boolean(),
  starts_at: z.date().nullable().optional(),
  ends_at: z.date().nullable().optional(),
  is_protected: z.boolean(),
  agreement_text: z.string().optional(),
});

type SurveyEditFormValues = z.infer<typeof surveyEditSchema>;

export default function SurveyEdit() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [survey, setSurvey] = useState<Survey | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [agreementFile, setAgreementFile] = useState<File | null>(null);
  const [currentAgreement, setCurrentAgreement] = useState<SurveyAgreement | null>(null);
  
  // Forum management states
  const [availableForums, setAvailableForums] = useState<Forum[]>([]);
  const [selectedForumIds, setSelectedForumIds] = useState<number[]>([]);
  const [isForumDialogOpen, setIsForumDialogOpen] = useState(false);
  const [loadingForums, setLoadingForums] = useState(false);
  const [updatingForums, setUpdatingForums] = useState(false);

  const form = useForm<SurveyEditFormValues>({
    resolver: zodResolver(surveyEditSchema),
    defaultValues: {
      title: "",
      description: "",
      is_active: false,
      starts_at: null,
      ends_at: null,
      is_protected: false,
      agreement_text: "",
    },
  });

  useEffect(() => {
    const fetchSurvey = async () => {
      if (!id) return;
      
      setLoading(true);
      try {
        const response = await getSurveyById(parseInt(id));
        setSurvey(response.data);
        
        // Set form values
        form.reset({
          title: response.data.title,
          description: response.data.description || "",
          is_active: response.data.is_active,
          starts_at: response.data.starts_at ? new Date(response.data.starts_at) : null,
          ends_at: response.data.ends_at ? new Date(response.data.ends_at) : null,
          is_protected: response.data.is_protected,
          agreement_text: response.data.agreement_text || "",
        });
        
        // Set associated forum IDs if available
        if (response.data.forums && Array.isArray(response.data.forums)) {
          setSelectedForumIds(response.data.forums.map(forum => forum.id));
        }
        
        // Fetch agreement details
        try {
          const agreementResponse = await getAgreement(parseInt(id));
          setCurrentAgreement(agreementResponse.data);
        } catch (agreementError) {
          console.error("Error fetching agreement:", agreementError);
        }
      } catch (error) {
        console.error("Error fetching survey:", error);
        setError("Failed to load survey details. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchSurvey();
    
    // Fetch available forums
    const fetchForums = async () => {
      try {
        const forums = await forumsService.list();
        setAvailableForums(forums);
      } catch (error) {
        console.error("Error fetching forums:", error);
      }
    };
    
    fetchForums();
  }, [id, form]);

  const onSubmit = async (values: SurveyEditFormValues) => {
    if (!id) return;
    
    setIsSubmitting(true);
    try {
      // Prepare form data for multipart/form-data
      const formData = new FormData();
      
      // Add basic details
      formData.append("title", values.title);
      if (values.description) formData.append("description", values.description);
      formData.append("is_active", values.is_active ? "1" : "0");
      formData.append("is_protected", values.is_protected ? "1" : "0");
      
      // Add dates
      if (values.starts_at) {
        formData.append("starts_at", format(values.starts_at, "yyyy-MM-dd"));
      }
      
      if (values.ends_at) {
        formData.append("ends_at", format(values.ends_at, "yyyy-MM-dd"));
      }
      
      // Add agreement text
      if (values.agreement_text) {
        formData.append("agreement_text", values.agreement_text);
      }
      
      // Add agreement file if provided
      if (agreementFile) {
        formData.append("agreement_file", agreementFile);
      }
      
      // Add forum IDs
      if (selectedForumIds.length > 0) {
        selectedForumIds.forEach((forumId, index) => {
          formData.append(`forum_ids[${index}]`, forumId.toString());
        });
      }
      
      // Laravel convention for PUT requests
      formData.append("_method", "PUT");
      
      // Use the updateSurvey function but pass formData
      await updateSurvey(parseInt(id), formData);
      
      toast({
        title: "Success",
        description: "Survey updated successfully",
      });
      
      // Refresh the survey data if needed
      const updatedResponse = await getSurveyById(parseInt(id));
      setSurvey(updatedResponse.data);
      
      // Refresh agreement details
      try {
        const agreementResponse = await getAgreement(parseInt(id));
        setCurrentAgreement(agreementResponse.data);
      } catch (agreementError) {
        console.error("Error fetching updated agreement:", agreementError);
      }
    } catch (error) {
      console.error("Error updating survey:", error);
      toast({
        title: "Error",
        description: "Failed to update survey. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForumAction = async (action: 'attach' | 'detach' | 'sync', forumIds: number[]) => {
    if (!id || forumIds.length === 0) return;
    
    setUpdatingForums(true);
    try {
      await updateForumAssociations(parseInt(id), action, forumIds);
      
      // Update local state based on the action
      if (action === 'attach') {
        setSelectedForumIds(prev => [...new Set([...prev, ...forumIds])]);
      } else if (action === 'detach') {
        setSelectedForumIds(prev => prev.filter(id => !forumIds.includes(id)));
      } else if (action === 'sync') {
        setSelectedForumIds(forumIds);
      }
      
      toast({
        title: "Success",
        description: "Forum associations updated successfully",
      });
    } catch (error) {
      console.error("Error updating forum associations:", error);
      toast({
        title: "Error",
        description: "Failed to update forum associations",
        variant: "destructive",
      });
    } finally {
      setUpdatingForums(false);
      setIsForumDialogOpen(false);
    }
  };
  
  const handleAgreementFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setAgreementFile(e.target.files[0]);
    }
  };

  const handleToggleForumSelection = (forumId: number) => {
    if (selectedForumIds.includes(forumId)) {
      setSelectedForumIds(prev => prev.filter(id => id !== forumId));
    } else {
      setSelectedForumIds(prev => [...prev, forumId]);
    }
  };

  if (loading) {
    return <div>Loading survey details...</div>;
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <Button
            variant="ghost"
            onClick={() => navigate("/dashboard/surveys")}
            className="mr-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Surveys
          </Button>
          <h2 className="text-3xl font-bold">Edit Survey</h2>
        </div>
      </div>

      <div className="flex flex-col space-y-4 md:flex-row md:space-y-0 md:space-x-4">
        <div className="md:w-2/3 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Survey Details</CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="basic">
                <TabsList className="mb-4">
                  <TabsTrigger value="basic">Basic Info</TabsTrigger>
                  <TabsTrigger value="access">Access & Agreement</TabsTrigger>
                  <TabsTrigger value="forums">Forums</TabsTrigger>
                </TabsList>
                
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)}>
                    <TabsContent value="basic" className="space-y-4">
                      <FormField
                        control={form.control}
                        name="title"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Survey Title</FormLabel>
                            <FormControl>
                              <Input {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="description"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Description</FormLabel>
                            <FormControl>
                              <Textarea {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="starts_at"
                          render={({ field }) => (
                            <FormItem className="flex flex-col">
                              <FormLabel>Start Date</FormLabel>
                              <Popover>
                                <PopoverTrigger asChild>
                                  <FormControl>
                                    <Button
                                      variant={"outline"}
                                      className={`w-full pl-3 text-left font-normal ${!field.value ? "text-muted-foreground" : ""}`}
                                    >
                                      {field.value ? (
                                        format(field.value, "PPP")
                                      ) : (
                                        <span>Pick a date</span>
                                      )}
                                      <Calendar className="ml-auto h-4 w-4 opacity-50" />
                                    </Button>
                                  </FormControl>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0" align="start">
                                  <CalendarComponent
                                    mode="single"
                                    selected={field.value || undefined}
                                    onSelect={field.onChange}
                                    initialFocus
                                  />
                                </PopoverContent>
                              </Popover>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={form.control}
                          name="ends_at"
                          render={({ field }) => (
                            <FormItem className="flex flex-col">
                              <FormLabel>End Date</FormLabel>
                              <Popover>
                                <PopoverTrigger asChild>
                                  <FormControl>
                                    <Button
                                      variant={"outline"}
                                      className={`w-full pl-3 text-left font-normal ${!field.value ? "text-muted-foreground" : ""}`}
                                    >
                                      {field.value ? (
                                        format(field.value, "PPP")
                                      ) : (
                                        <span>Pick a date</span>
                                      )}
                                      <Calendar className="ml-auto h-4 w-4 opacity-50" />
                                    </Button>
                                  </FormControl>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0" align="start">
                                  <CalendarComponent
                                    mode="single"
                                    selected={field.value || undefined}
                                    onSelect={field.onChange}
                                    initialFocus
                                  />
                                </PopoverContent>
                              </Popover>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </TabsContent>
                    
                    <TabsContent value="access" className="space-y-4">
                      <FormField
                        control={form.control}
                        name="is_active"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                            <div className="space-y-0.5">
                              <FormLabel className="text-base">
                                Survey Status
                              </FormLabel>
                              <FormDescription>
                                {field.value ? "Survey is active and visible to eligible doctors" : "Survey is currently inactive"}
                              </FormDescription>
                            </div>
                            <FormControl>
                              <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="is_protected"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                            <div className="space-y-0.5">
                              <FormLabel className="text-base">
                                Access Restriction
                              </FormLabel>
                              <FormDescription>
                                {field.value 
                                  ? "Limited to selected doctors only" 
                                  : "Available to all doctors"}
                              </FormDescription>
                            </div>
                            <div className="flex items-center gap-2">
                              <FormControl>
                                <Switch
                                  checked={field.value}
                                  onCheckedChange={field.onChange}
                                />
                              </FormControl>
                              {field.value && (
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="outline"
                                  onClick={() => navigate(`/dashboard/surveys/${id}/access`)}
                                >
                                  Manage Access
                                </Button>
                              )}
                            </div>
                          </FormItem>
                        )}
                      />
                      
                      <div className="border rounded-lg p-4 space-y-4">
                        <div className="font-medium">Survey Agreement</div>
                        <div className="text-sm text-muted-foreground">
                          Add consent or legal agreement text for participants
                        </div>
                        
                        <FormField
                          control={form.control}
                          name="agreement_text"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Agreement Text</FormLabel>
                              <FormControl>
                                <Textarea 
                                  placeholder="Enter agreement text..." 
                                  {...field} 
                                  className="min-h-[100px]"
                                />
                              </FormControl>
                              <FormDescription>
                                This text will be shown to users before they take the survey
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <div className="space-y-2">
                          <Label>Agreement Document (PDF)</Label>
                          
                          {currentAgreement?.agreement_file_url && (
                            <div className="flex items-center gap-2 mb-2">
                              <FileText className="h-4 w-4" />
                              <a 
                                href={currentAgreement.agreement_file_url} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="text-sm text-blue-600 hover:underline"
                              >
                                View current agreement file
                              </a>
                            </div>
                          )}
                          
                          <div className="flex items-center gap-2">
                            <Input
                              type="file"
                              accept=".pdf"
                              onChange={handleAgreementFileChange}
                              className="max-w-md"
                            />
                          </div>
                          {agreementFile && (
                            <div className="text-sm flex items-center space-x-2">
                              <FileText className="h-4 w-4" />
                              <span>New file selected: {agreementFile.name}</span>
                            </div>
                          )}
                          <p className="text-xs text-muted-foreground">
                            Upload a new PDF to replace the current agreement file
                          </p>
                        </div>
                      </div>
                    </TabsContent>
                    
                    <TabsContent value="forums" className="space-y-4">
                      <div className="border rounded-lg p-4 space-y-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="font-medium">Associated Forums</div>
                            <div className="text-sm text-muted-foreground">
                              Make this survey available in specific forums
                            </div>
                          </div>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setIsForumDialogOpen(true)}
                          >
                            <Plus className="h-4 w-4 mr-2" />
                            Manage Forums
                          </Button>
                        </div>
                        
                        <div className="flex flex-wrap gap-2">
                          {selectedForumIds.length === 0 ? (
                            <div className="text-sm text-muted-foreground">
                              No forums associated with this survey
                            </div>
                          ) : (
                            selectedForumIds.map(forumId => {
                              const forum = availableForums.find(f => f.id === forumId);
                              return forum ? (
                                <Badge key={forum.id} variant="secondary">
                                  {forum.name}
                                </Badge>
                              ) : null;
                            })
                          )}
                        </div>
                      </div>
                    </TabsContent>
                    
                    <div className="mt-6 flex justify-end">
                      <Button
                        type="submit"
                        disabled={isSubmitting}
                      >
                        {isSubmitting ? (
                          "Saving..."
                        ) : (
                          <>
                            <Save className="mr-2 h-4 w-4" />
                            Save Changes
                          </>
                        )}
                      </Button>
                    </div>
                  </form>
                </Form>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </div>
      
      {/* Forum Dialog */}
      <Dialog open={isForumDialogOpen} onOpenChange={setIsForumDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Manage Forum Associations</DialogTitle>
            <DialogDescription>
              Select the forums where this survey should be available.
            </DialogDescription>
          </DialogHeader>
          
          <div className="max-h-[300px] overflow-y-auto py-4">
            <div className="space-y-3">
              {availableForums.map(forum => (
                <div key={forum.id} className="flex items-start space-x-2">
                  <Checkbox
                    id={`forum-${forum.id}`}
                    checked={selectedForumIds.includes(forum.id)}
                    onCheckedChange={() => handleToggleForumSelection(forum.id)}
                  />
                  <div className="grid gap-1">
                    <Label
                      htmlFor={`forum-${forum.id}`}
                      className="font-medium peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                    >
                      {forum.name}
                    </Label>
                    {forum.description && (
                      <p className="text-sm text-muted-foreground">
                        {forum.description.length > 100
                          ? `${forum.description.substring(0, 100)}...`
                          : forum.description}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsForumDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={() => handleForumAction('sync', selectedForumIds)}
              disabled={updatingForums}
            >
              {updatingForums ? "Saving..." : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
} 