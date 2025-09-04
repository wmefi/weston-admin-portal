import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { 
  ArrowLeft, 
  Search, 
  Download, 
  Trash2,
  Filter
} from "lucide-react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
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
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { 
  getSurveyById, 
  getSurveyResponses, 
  getDoctorResponses,
  deleteResponse,
  exportResponses,
  SurveyResponse
} from "@/services/surveys.service";

export default function SurveyResponsesPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [survey, setSurvey] = useState<any>(null);
  const [responses, setResponses] = useState<SurveyResponse[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [exportLoading, setExportLoading] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState<any>(null);
  const [showDoctorResponses, setShowDoctorResponses] = useState(false);
  const [doctorResponses, setDoctorResponses] = useState<any[]>([]);
  const [loadingDoctorResponses, setLoadingDoctorResponses] = useState(false);

  // Fetch survey and responses data
  useEffect(() => {
    const fetchData = async () => {
      if (!id) return;
      
      setLoading(true);
      try {
        const [surveyResponse, responsesResponse] = await Promise.all([
          getSurveyById(parseInt(id)),
          getSurveyResponses(parseInt(id))
        ]);
        
        setSurvey(surveyResponse.data);
        setResponses(responsesResponse.data.data || []);
      } catch (error) {
        console.error("Error fetching survey data:", error);
        setError("Failed to load survey responses. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  const handleViewDoctorResponses = async (doctor: any) => {
    if (!id) return;
    
    setSelectedDoctor(doctor);
    setLoadingDoctorResponses(true);
    
    try {
      const response = await getDoctorResponses(parseInt(id), doctor.id);
      setDoctorResponses(response.data.data || []);
      setShowDoctorResponses(true);
    } catch (error) {
      console.error("Error fetching doctor responses:", error);
      toast({
        title: "Error",
        description: "Failed to load doctor's responses. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoadingDoctorResponses(false);
    }
  };

  const handleDeleteResponse = async (responseId: number) => {
    try {
      await deleteResponse(responseId);
      
      // Remove from local state
      setResponses(prev => prev.filter(r => r.id !== responseId));
      
      // If viewing doctor responses, also update that list
      if (showDoctorResponses) {
        setDoctorResponses(prev => prev.filter((r: any) => r.id !== responseId));
      }
      
      toast({
        title: "Success",
        description: "Response deleted successfully",
      });
    } catch (error) {
      console.error("Error deleting response:", error);
      toast({
        title: "Error",
        description: "Failed to delete response. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleExportResponses = async () => {
    if (!id) return;
    
    setExportLoading(true);
    try {
      const blob = await exportResponses(parseInt(id));
      
      // Create a download link
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = `survey-${id}-responses.csv`;
      document.body.appendChild(a);
      a.click();
      
      // Clean up
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast({
        title: "Success",
        description: "Survey responses exported successfully",
      });
    } catch (error) {
      console.error("Error exporting responses:", error);
      toast({
        title: "Error",
        description: "Failed to export survey responses. Please try again.",
        variant: "destructive",
      });
    } finally {
      setExportLoading(false);
    }
  };

  // Group responses by doctor
  const responsesByDoctor = responses.reduce<{ [key: string]: any[] }>((acc, response) => {
    const doctorId = response.doctor_id.toString();
    if (!acc[doctorId]) {
      acc[doctorId] = [];
    }
    acc[doctorId].push(response);
    return acc;
  }, {});

  // Get unique doctors who have responded
  const uniqueDoctors = Object.values(responsesByDoctor).map(doctorResponses => {
    const sampleResponse = doctorResponses[0];
    return {
      id: sampleResponse.doctor_id,
      name: sampleResponse.doctor.name,
      email: sampleResponse.doctor.email,
      responses: doctorResponses.length,
      last_response: new Date(Math.max(...doctorResponses.map(r => new Date(r.created_at).getTime())))
    };
  });

  // Filter doctors based on search query
  const filteredDoctors = uniqueDoctors.filter(doctor => 
    doctor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    doctor.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-8">
        <Alert variant="destructive">
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
        <Button 
          className="mt-4" 
          variant="outline" 
          onClick={() => navigate("/dashboard/surveys")}
        >
          Back to Surveys
        </Button>
      </div>
    );
  }

  if (!survey) {
    return (
      <div className="py-8">
        <Alert variant="destructive">
          <AlertTitle>Not Found</AlertTitle>
          <AlertDescription>The survey you're looking for doesn't exist.</AlertDescription>
        </Alert>
        <Button 
          className="mt-4" 
          variant="outline" 
          onClick={() => navigate("/dashboard/surveys")}
        >
          Back to Surveys
        </Button>
      </div>
    );
  }

  // No responses yet
  if (responses.length === 0) {
    return (
      <div className="space-y-6">
        <div className="flex items-center">
          <Button
            variant="ghost"
            onClick={() => navigate(`/dashboard/surveys/${id}`)}
            className="mr-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <h2 className="text-3xl font-bold">Survey Responses</h2>
        </div>
        
        <Card>
          <CardHeader>
            <CardTitle>{survey.title}</CardTitle>
            {survey.description && (
              <CardDescription>{survey.description}</CardDescription>
            )}
          </CardHeader>
          <CardContent className="pt-4 text-center py-8">
            <div className="text-4xl font-bold mb-2">0</div>
            <p className="text-muted-foreground">
              No responses yet. Check back after doctors have completed the survey.
            </p>
            <div className="flex justify-center mt-6">
              <Button 
                variant="outline" 
                onClick={() => navigate(`/dashboard/surveys/${id}`)}
              >
                Edit Survey
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <Button
            variant="ghost"
            onClick={() => navigate(`/dashboard/surveys/${id}`)}
            className="mr-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <h2 className="text-3xl font-bold">Survey Responses</h2>
        </div>
        
        <Button
          variant="outline"
          onClick={handleExportResponses}
          disabled={exportLoading}
        >
          <Download className="h-4 w-4 mr-2" />
          {exportLoading ? "Exporting..." : "Export All Responses"}
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{survey.title}</CardTitle>
          {survey.description && (
            <CardDescription>{survey.description}</CardDescription>
          )}
        </CardHeader>
        <CardContent>
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-2">
              <Badge className="px-2 py-1">
                {uniqueDoctors.length} doctors
              </Badge>
              <Badge variant="outline" className="px-2 py-1">
                {responses.length} total responses
              </Badge>
            </div>
            
            <div className="relative w-64">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
              <Input
                placeholder="Search doctors..."
                className="pl-8"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
          
          <Tabs defaultValue="doctors" className="w-full">
            <TabsList className="mb-4">
              <TabsTrigger value="doctors">By Doctor</TabsTrigger>
              <TabsTrigger value="all">All Responses</TabsTrigger>
            </TabsList>
            
            <TabsContent value="doctors">
              <div className="border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Doctor</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Responses</TableHead>
                      <TableHead>Last Response</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredDoctors.length > 0 ? (
                      filteredDoctors.map((doctor) => (
                        <TableRow key={doctor.id}>
                          <TableCell className="font-medium">{doctor.name}</TableCell>
                          <TableCell>{doctor.email}</TableCell>
                          <TableCell>{doctor.responses}</TableCell>
                          <TableCell>{format(new Date(doctor.last_response), "MMM d, yyyy HH:mm")}</TableCell>
                          <TableCell className="text-right">
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => handleViewDoctorResponses(doctor)}
                            >
                              View Responses
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-6 text-muted-foreground">
                          No doctors found matching your search.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>
            
            <TabsContent value="all">
              <div className="border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Doctor</TableHead>
                      <TableHead>Question</TableHead>
                      <TableHead>Response</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {responses.slice(0, 100).map((response) => {
                      // Find the question text (in a real app, you would get this from the API)
                      const questionText = survey.questions?.find((q: any) => q.id === response.question_id)?.question_text || "Unknown Question";
                      
                      // Determine the response value based on type
                      let responseValue = "N/A";
                      if (response.response_text) {
                        responseValue = response.response_text;
                      } else if (response.rating_value) {
                        responseValue = `Rating: ${response.rating_value}`;
                      } else if (response.option_id) {
                        // In a real app, you would get the option text from the API
                        responseValue = `Selected option ID: ${response.option_id}`;
                      }
                      
                      return (
                        <TableRow key={response.id}>
                          <TableCell>{response.doctor.name}</TableCell>
                          <TableCell className="max-w-[200px] truncate" title={questionText}>
                            {questionText}
                          </TableCell>
                          <TableCell className="max-w-[200px] truncate" title={responseValue}>
                            {responseValue}
                          </TableCell>
                          <TableCell>{format(new Date(response.created_at), "MMM d, yyyy HH:mm")}</TableCell>
                          <TableCell className="text-right">
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive">
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Delete Response</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Are you sure you want to delete this response? This action cannot be undone.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => handleDeleteResponse(response.id)}
                                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                  >
                                    Delete
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                    {responses.length > 100 && (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-3 text-muted-foreground">
                          Showing 100 of {responses.length} responses. Export to see all responses.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Doctor Responses Dialog */}
      <Dialog open={showDoctorResponses} onOpenChange={setShowDoctorResponses}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-auto">
          <DialogHeader>
            <DialogTitle>
              Responses from {selectedDoctor?.name}
            </DialogTitle>
            <DialogDescription>
              Viewing all responses from this doctor for {survey.title}
            </DialogDescription>
          </DialogHeader>
          
          {loadingDoctorResponses ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : (
            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Question</TableHead>
                    <TableHead>Response</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="w-[60px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {doctorResponses.length > 0 ? (
                    doctorResponses.map((response: any) => {
                      // Find the question text (in a real app, you would get this from the API)
                      const questionText = survey.questions?.find((q: any) => q.id === response.question_id)?.question_text || "Unknown Question";
                      
                      // Determine the response value based on type
                      let responseValue = "N/A";
                      if (response.response_text) {
                        responseValue = response.response_text;
                      } else if (response.rating_value) {
                        responseValue = `Rating: ${response.rating_value}`;
                      } else if (response.option_id) {
                        responseValue = `Selected option ID: ${response.option_id}`;
                      }
                      
                      return (
                        <TableRow key={response.id}>
                          <TableCell>{questionText}</TableCell>
                          <TableCell>{responseValue}</TableCell>
                          <TableCell>{format(new Date(response.created_at), "MMM d, yyyy HH:mm")}</TableCell>
                          <TableCell>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive">
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Delete Response</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Are you sure you want to delete this response? This action cannot be undone.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => handleDeleteResponse(response.id)}
                                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                  >
                                    Delete
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  ) : (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-6 text-muted-foreground">
                        No responses found for this doctor.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          )}
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDoctorResponses(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
} 