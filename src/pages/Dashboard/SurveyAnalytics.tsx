import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { 
  ArrowLeft, 
  BarChart3, 
  Download
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { 
  getSurveyById, 
  getSurveyAnalytics, 
  exportResponses,
  SurveyAnalytics
} from "@/services/surveys.service";

export default function SurveyAnalyticsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [survey, setSurvey] = useState<any>(null);
  const [analytics, setAnalytics] = useState<SurveyAnalytics | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [exportLoading, setExportLoading] = useState(false);

  // Fetch survey and analytics data
  useEffect(() => {
    const fetchData = async () => {
      if (!id) return;
      
      setLoading(true);
      try {
        const [surveyResponse, analyticsResponse] = await Promise.all([
          getSurveyById(parseInt(id)),
          getSurveyAnalytics(parseInt(id))
        ]);
        
        setSurvey(surveyResponse.data);
        setAnalytics(analyticsResponse.data.data);
      } catch (error) {
        console.error("Error fetching survey data:", error);
        setError("Failed to load survey analytics. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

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

  // Generate chart colors for consistent styling
  const getChartColor = (index: number) => {
    const colors = [
      "#2563eb", // blue-600
      "#9333ea", // purple-600
      "#e11d48", // rose-600
      "#16a34a", // green-600
      "#ea580c", // orange-600
      "#0891b2", // cyan-600
      "#4f46e5", // indigo-600
      "#0d9488", // teal-600
      "#b91c1c", // red-700
      "#7c3aed", // violet-600
    ];
    
    return colors[index % colors.length];
  };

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

  if (!survey || !analytics) {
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
  if (analytics.total_responses === 0) {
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
          <h2 className="text-3xl font-bold">Survey Analytics</h2>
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
          <h2 className="text-3xl font-bold">Survey Analytics</h2>
        </div>
        
        <Button
          variant="outline"
          onClick={handleExportResponses}
          disabled={exportLoading}
        >
          <Download className="h-4 w-4 mr-2" />
          {exportLoading ? "Exporting..." : "Export Responses"}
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
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-muted p-4 rounded-lg text-center">
              <div className="text-2xl md:text-4xl font-bold">
                {analytics.total_responses}
              </div>
              <p className="text-muted-foreground">Total Responses</p>
            </div>
            <div className="bg-muted p-4 rounded-lg text-center">
              <div className="text-2xl md:text-4xl font-bold">
                {survey.is_active ? "Active" : "Inactive"}
              </div>
              <p className="text-muted-foreground">Survey Status</p>
            </div>
            <div className="bg-muted p-4 rounded-lg text-center">
              <div className="text-2xl md:text-4xl font-bold">
                {survey.questions?.length || analytics.questions.length}
              </div>
              <p className="text-muted-foreground">Questions</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-6">
        {analytics.questions.map((question, index) => (
          <Card key={question.id} className="overflow-hidden">
            <CardHeader>
              <CardTitle className="text-lg">
                Q{index + 1}: {question.text}
              </CardTitle>
              <CardDescription>
                {question.response_count} responses
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="chart" className="w-full">
                <TabsList className="mb-4">
                  <TabsTrigger value="chart">Visualization</TabsTrigger>
                  <TabsTrigger value="data">Data</TabsTrigger>
                </TabsList>
                
                <TabsContent value="chart">
                  {question.type === "multiple_choice" && question.option_counts && (
                    <div className="space-y-4 py-2">
                      <h4 className="font-medium">{question.text}</h4>
                      <div className="space-y-4">
                        {question.option_counts.map((option, i) => (
                          <div key={option.option_text} className="space-y-1">
                            <div className="flex justify-between text-sm">
                              <span>{option.option_text}</span>
                              <span className="font-medium">{option.count} responses</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <div 
                                className="h-6 rounded" 
                                style={{
                                  width: `${Math.max(5, (option.count / question.response_count) * 100)}%`,
                                  backgroundColor: getChartColor(i)
                                }}
                              />
                              <span className="text-xs">
                                {Math.round((option.count / question.response_count) * 100)}%
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {question.type === "rating" && question.rating_distribution && (
                    <div className="space-y-4 py-2">
                      <h4 className="font-medium">
                        {question.text}
                        {question.average_rating && (
                          <span className="text-sm font-normal text-muted-foreground ml-2">
                            (Average: {question.average_rating.toFixed(1)})
                          </span>
                        )}
                      </h4>
                      <div className="space-y-4">
                        {Object.entries(question.rating_distribution)
                          .sort(([a], [b]) => Number(a) - Number(b))
                          .map(([rating, count], i) => (
                            <div key={rating} className="space-y-1">
                              <div className="flex justify-between text-sm">
                                <span>Rating: {rating}</span>
                                <span className="font-medium">{count} responses</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <div 
                                  className="h-6 rounded" 
                                  style={{
                                    width: `${Math.max(5, (count / question.response_count) * 100)}%`,
                                    backgroundColor: getChartColor(i)
                                  }}
                                />
                                <span className="text-xs">
                                  {Math.round((count / question.response_count) * 100)}%
                                </span>
                              </div>
                            </div>
                          ))
                        }
                      </div>
                    </div>
                  )}
                  
                  {question.type === "text" && (
                    <div className="text-muted-foreground">
                      Text responses can be viewed in the Data tab.
                    </div>
                  )}
                </TabsContent>
                
                <TabsContent value="data">
                  {question.type === "multiple_choice" && question.option_counts && (
                    <div className="space-y-4">
                      {question.option_counts.map((option, i) => (
                        <div key={option.option_text} className="space-y-1">
                          <div className="flex justify-between text-sm">
                            <span>{option.option_text}</span>
                            <span className="font-medium">{option.count} responses</span>
                          </div>
                          <Progress 
                            value={(option.count / question.response_count) * 100} 
                            className="h-2"
                            style={{ backgroundColor: "var(--muted)", "--progress-color": getChartColor(i) } as any}
                          />
                        </div>
                      ))}
                    </div>
                  )}
                  
                  {question.type === "rating" && question.rating_distribution && (
                    <div className="space-y-4">
                      {Object.entries(question.rating_distribution)
                        .sort(([a], [b]) => Number(a) - Number(b))
                        .map(([rating, count], i) => (
                          <div key={rating} className="space-y-1">
                            <div className="flex justify-between text-sm">
                              <span>Rating: {rating}</span>
                              <span className="font-medium">{count} responses</span>
                            </div>
                            <Progress 
                              value={(count / question.response_count) * 100}
                              className="h-2"
                              style={{ backgroundColor: "var(--muted)", "--progress-color": getChartColor(i) } as any}
                            />
                          </div>
                        ))}
                      
                      <div className="mt-4 pt-4 border-t">
                        <div className="font-medium">Average Rating: {question.average_rating?.toFixed(2) || 'N/A'}</div>
                      </div>
                    </div>
                  )}
                  
                  {question.type === "text" && question.responses && (
                    <div className="space-y-3 max-h-[400px] overflow-y-auto">
                      {question.responses.map((response, i) => (
                        <div key={i} className="p-3 bg-muted rounded-md">
                          <div className="font-medium">Response #{i+1}</div>
                          <div className="text-sm text-muted-foreground whitespace-pre-wrap mt-1">
                            {response || <em>Empty response</em>}
                          </div>
                        </div>
                      ))}
                      
                      {question.responses.length === 0 && (
                        <div className="text-center py-4 text-muted-foreground">
                          No text responses submitted yet.
                        </div>
                      )}
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
} 