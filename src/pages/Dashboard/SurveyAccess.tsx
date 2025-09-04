import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { 
  ArrowLeft, 
  Search, 
  Upload, 
  AlertTriangle,
  UserPlus,
  X
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/components/ui/use-toast";
import { Label } from "@/components/ui/label";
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
  DialogTrigger,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

import { getSurveyById, updateDoctorAccess } from "@/services/surveys.service";

export default function SurveyAccess() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [survey, setSurvey] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isReplaceExisting, setIsReplaceExisting] = useState(false);
  const [selectedDoctorIds, setSelectedDoctorIds] = useState<number[]>([]);
  const [availableDoctors, setAvailableDoctors] = useState<any[]>([]);
  const [showAddDoctorDialog, setShowAddDoctorDialog] = useState(false);

  // Fetch survey and authorized doctor data
  useEffect(() => {
    const fetchData = async () => {
      if (!id) return;
      
      setLoading(true);
      try {
        const surveyResponse = await getSurveyById(parseInt(id));
        setSurvey(surveyResponse.data);
        
        // For demo, we'll mock some available doctors
        // In a real app, you'd fetch this from an API
        setAvailableDoctors([
          { id: 1, name: "Dr. John Smith", email: "john.smith@example.com", speciality: "Cardiology" },
          { id: 2, name: "Dr. Sarah Johnson", email: "sarah.j@example.com", speciality: "Neurology" },
          { id: 3, name: "Dr. Michael Wong", email: "m.wong@example.com", speciality: "Pediatrics" },
          { id: 4, name: "Dr. Emily Chen", email: "e.chen@example.com", speciality: "Oncology" },
          { id: 5, name: "Dr. Robert Brown", email: "r.brown@example.com", speciality: "Orthopedics" },
        ]);
      } catch (error) {
        console.error("Error fetching survey:", error);
        setError("Failed to load survey details. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!id) return;
    if (!file && selectedDoctorIds.length === 0) {
      toast({
        title: "Error",
        description: "Please upload a CSV file or select doctors to add.",
        variant: "destructive",
      });
      return;
    }
    
    setIsSubmitting(true);
    try {
      const formData = new FormData();
      
      if (file) {
        formData.append("doctor_csv", file);
      }
      
      if (selectedDoctorIds.length > 0) {
        selectedDoctorIds.forEach((docId, index) => {
          formData.append(`doctor_ids[${index}]`, docId.toString());
        });
      }
      
      formData.append("replace_existing", isReplaceExisting ? "1" : "0");
      
      await updateDoctorAccess(parseInt(id), formData);
      
      toast({
        title: "Success",
        description: "Doctor access updated successfully",
      });
      
      // Refresh the survey data
      const surveyResponse = await getSurveyById(parseInt(id));
      setSurvey(surveyResponse.data);
      
      // Reset form
      setFile(null);
      setSelectedDoctorIds([]);
      setIsReplaceExisting(false);
      
      if (showAddDoctorDialog) {
        setShowAddDoctorDialog(false);
      }
    } catch (error) {
      console.error("Error updating doctor access:", error);
      toast({
        title: "Error",
        description: "Failed to update doctor access. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleDoctorSelection = (doctorId: number) => {
    setSelectedDoctorIds(prev => 
      prev.includes(doctorId)
        ? prev.filter(id => id !== doctorId)
        : [...prev, doctorId]
    );
  };

  const filteredDoctors = availableDoctors.filter(doctor => 
    doctor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    doctor.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    doctor.speciality.toLowerCase().includes(searchQuery.toLowerCase())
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

  // For non-protected surveys, show an info message
  if (!survey.is_protected) {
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
          <h2 className="text-3xl font-bold">Survey Access Control</h2>
        </div>
        
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>This survey is not protected</AlertTitle>
          <AlertDescription>
            This survey is public and accessible to all doctors. To restrict access, create a new survey with the "Restricted Access" option enabled.
          </AlertDescription>
        </Alert>
        
        <div className="flex gap-3">
          <Button 
            variant="outline" 
            onClick={() => navigate(`/dashboard/surveys/${id}`)}
          >
            Edit Survey
          </Button>
          <Button
            onClick={() => navigate("/dashboard/surveys/create")}
          >
            Create Protected Survey
          </Button>
        </div>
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
          <h2 className="text-3xl font-bold">Survey Access Control</h2>
        </div>
        <div>
          <Dialog open={showAddDoctorDialog} onOpenChange={setShowAddDoctorDialog}>
            <DialogTrigger asChild>
              <Button>
                <UserPlus className="h-4 w-4 mr-2" />
                Add Doctors
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl">
              <DialogHeader>
                <DialogTitle>Add Doctors to Survey</DialogTitle>
                <DialogDescription>
                  Select doctors to grant access to this survey
                </DialogDescription>
              </DialogHeader>
              
              <div className="py-4">
                <div className="relative mb-4">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                  <Input
                    placeholder="Search doctors..."
                    className="pl-8"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                
                <div className="border rounded-md max-h-[300px] overflow-y-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[50px]"></TableHead>
                        <TableHead>Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Speciality</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredDoctors.length > 0 ? (
                        filteredDoctors.map((doctor) => (
                          <TableRow 
                            key={doctor.id}
                            className={selectedDoctorIds.includes(doctor.id) ? "bg-muted/50" : ""}
                            onClick={() => toggleDoctorSelection(doctor.id)}
                          >
                            <TableCell>
                              <input
                                type="checkbox"
                                checked={selectedDoctorIds.includes(doctor.id)}
                                onChange={() => toggleDoctorSelection(doctor.id)}
                                className="h-4 w-4"
                              />
                            </TableCell>
                            <TableCell>{doctor.name}</TableCell>
                            <TableCell>{doctor.email}</TableCell>
                            <TableCell>{doctor.speciality}</TableCell>
                          </TableRow>
                        ))
                      ) : (
                        <TableRow>
                          <TableCell colSpan={4} className="text-center py-6 text-muted-foreground">
                            No doctors found matching your search.
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
                
                <div className="mt-4 flex items-center">
                  <div className="flex-1">
                    <div className="text-sm">
                      {selectedDoctorIds.length} doctors selected
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <div className="flex items-center space-x-2">
                      <Switch
                        id="replace"
                        checked={isReplaceExisting}
                        onCheckedChange={setIsReplaceExisting}
                      />
                      <Label htmlFor="replace">Replace existing access</Label>
                    </div>
                  </div>
                </div>
              </div>
              
              <DialogFooter>
                <Button variant="outline" onClick={() => setShowAddDoctorDialog(false)}>
                  Cancel
                </Button>
                <Button 
                  onClick={handleSubmit}
                  disabled={selectedDoctorIds.length === 0 || isSubmitting}
                >
                  {isSubmitting ? "Adding..." : "Add Selected Doctors"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Manage Doctor Access</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Restricted Access Survey</AlertTitle>
            <AlertDescription>
              This survey is only accessible to authorized doctors. Use the tools below to manage access.
            </AlertDescription>
          </Alert>
          
          <div className="flex flex-col md:flex-row gap-6">
            <div className="flex-1">
              <h3 className="font-medium mb-3">Upload CSV File</h3>
              <div className="border rounded-lg p-4 space-y-4">
                <div className="text-sm text-muted-foreground">
                  Upload a CSV file with doctor emails or phone numbers to grant access.
                </div>
                
                <Input
                  type="file"
                  accept=".csv"
                  onChange={handleFileChange}
                  className="max-w-md"
                />
                
                {file && (
                  <div className="flex items-center bg-muted px-3 py-2 rounded-md text-sm">
                    <span className="flex-1">File selected: {file.name}</span>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => setFile(null)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </div>
              
              <div className="flex items-center mt-4 space-x-2">
                <Switch
                  id="replace-existing"
                  checked={isReplaceExisting}
                  onCheckedChange={setIsReplaceExisting}
                />
                <Label htmlFor="replace-existing">
                  Replace existing access permissions
                </Label>
              </div>
              
              <Button
                className="mt-4"
                disabled={!file || isSubmitting}
                onClick={handleSubmit}
              >
                <Upload className="h-4 w-4 mr-2" />
                {isSubmitting ? "Uploading..." : "Upload and Update Access"}
              </Button>
            </div>
            
            <div className="flex-1">
              <h3 className="font-medium mb-3">Currently Authorized Doctors</h3>
              <div className="border rounded-lg overflow-hidden">
                {survey.authorizedDoctors && survey.authorizedDoctors.length > 0 ? (
                  <div className="max-h-[320px] overflow-y-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Name</TableHead>
                          <TableHead>Email</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {/* Mocked authorized doctors for demo */}
                        {[
                          { id: 1, name: "Dr. John Smith", email: "john.smith@example.com" },
                          { id: 3, name: "Dr. Michael Wong", email: "m.wong@example.com" },
                        ].map((doctor) => (
                          <TableRow key={doctor.id}>
                            <TableCell>{doctor.name}</TableCell>
                            <TableCell>{doctor.email}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                ) : (
                  <div className="py-8 text-center text-muted-foreground">
                    No doctors have been authorized yet.
                  </div>
                )}
              </div>
              <div className="text-sm text-muted-foreground mt-3">
                <Badge className="mr-2">
                  {survey.authorizedDoctors?.length || 0} doctors
                </Badge>
                have access to this survey
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
} 