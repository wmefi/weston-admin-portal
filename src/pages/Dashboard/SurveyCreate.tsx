import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useForm, useFieldArray, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { 
  PlusCircle, 
  Minus, 
  ArrowLeft, 
  GripVertical, 
  X, 
  Plus, 
  Calendar,
  FileText 
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { createSurvey } from "@/services/surveys.service";
import { forumsService, Forum } from "@/services/forums.service";
import { useQuery } from "@tanstack/react-query";

// Validation schema
const surveyFormSchema = z.object({
  title: z.string().min(3, { message: "Title must be at least 3 characters" }),
  description: z.string().optional(),
  is_active: z.boolean().default(false),
  starts_at: z.date().nullable().optional(),
  ends_at: z.date().nullable().optional(),
  is_protected: z.boolean().default(false),
  agreement_text: z.string().optional(),
  doctor_ids: z.array(z.number()).optional(),
  forum_ids: z.array(z.number()).optional(),
  questions: z.array(
    z.object({
      question_text: z.string().min(1, { message: "Question text is required" }),
      question_type: z.enum(["multiple_choice", "rating", "text"]),
      is_required: z.boolean().default(true),
      order: z.number().default(0),
      additional_settings: z.any().optional(),
      options: z.array(
        z.object({
          option_text: z.string().min(1, { message: "Option text is required" }),
          order: z.number().default(0),
        })
      ).optional(),
    })
  ).min(1, { message: "At least one question is required" }),
});

type SurveyFormValues = z.infer<typeof surveyFormSchema>;

export default function SurveyCreate() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [doctorFile, setDoctorFile] = useState<File | null>(null);
  const [agreementFile, setAgreementFile] = useState<File | null>(null);
  
  // Fetch available forums
  const { data: forums = [] } = useQuery({
    queryKey: ['forums'],
    queryFn: () => forumsService.list()
  });

  const form = useForm<SurveyFormValues>({
    resolver: zodResolver(surveyFormSchema),
    defaultValues: {
      title: "",
      description: "",
      is_active: false,
      starts_at: null,
      ends_at: null,
      is_protected: false,
      agreement_text: "",
      forum_ids: [],
      questions: [
        {
          question_text: "",
          question_type: "text",
          is_required: true,
          order: 0,
          options: [],
        },
      ],
    },
  });

  const { fields, append, remove, move } = useFieldArray({
    control: form.control,
    name: "questions",
  });
  
  const onSubmit = async (values: SurveyFormValues) => {
    setIsSubmitting(true);
    try {
      const formData = new FormData();
      
      // Add basic survey details
      formData.append("title", values.title);
      if (values.description) formData.append("description", values.description);
      formData.append("is_active", values.is_active ? "1" : "0");
      formData.append("is_protected", values.is_protected ? "1" : "0");
      
      // Add agreement text
      if (values.agreement_text) {
        formData.append("agreement_text", values.agreement_text);
      }
      
      // Add agreement file
      if (agreementFile) {
        formData.append("agreement_file", agreementFile);
      }
      
      if (values.starts_at) {
        formData.append("starts_at", format(values.starts_at, "yyyy-MM-dd"));
      }
      
      if (values.ends_at) {
        formData.append("ends_at", format(values.ends_at, "yyyy-MM-dd"));
      }
      
      // Add forum associations
      if (values.forum_ids && values.forum_ids.length > 0) {
        values.forum_ids.forEach((id, index) => {
          formData.append(`forum_ids[${index}]`, id.toString());
        });
      }
      
      // Add questions and options properly for Laravel array validation
      values.questions.forEach((question, questionIndex) => {
        formData.append(`questions[${questionIndex}][question_text]`, question.question_text);
        formData.append(`questions[${questionIndex}][question_type]`, question.question_type);
        formData.append(`questions[${questionIndex}][is_required]`, question.is_required ? "1" : "0");
        formData.append(`questions[${questionIndex}][order]`, questionIndex.toString());
        
        if (question.additional_settings) {
          formData.append(`questions[${questionIndex}][additional_settings]`, 
            typeof question.additional_settings === 'string' 
              ? question.additional_settings 
              : JSON.stringify(question.additional_settings)
          );
        }
        
        // Add options for multiple choice questions
        if (question.question_type === "multiple_choice" && question.options && question.options.length > 0) {
          question.options.forEach((option, optionIndex) => {
            formData.append(`questions[${questionIndex}][options][${optionIndex}][option_text]`, option.option_text);
            formData.append(`questions[${questionIndex}][options][${optionIndex}][order]`, optionIndex.toString());
          });
        }
      });
      
      // Add doctor CSV file if survey is protected
      if (values.is_protected && doctorFile) {
        formData.append("doctor_csv", doctorFile);
      }
      
      await createSurvey(formData);
      
      toast({
        title: "Success",
        description: "Survey created successfully",
      });
      
      navigate("/dashboard/surveys");
    } catch (error) {
      console.error("Error creating survey:", error);
      toast({
        title: "Error",
        description: "Failed to create survey. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddQuestion = () => {
    append({
      question_text: "",
      question_type: "text",
      is_required: true,
      order: fields.length,
      options: [],
    });
  };

  const handleDoctorFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setDoctorFile(e.target.files[0]);
    }
  };
  
  const handleAgreementFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setAgreementFile(e.target.files[0]);
    }
  };
  
  // Add these new helper functions to handle options directly
  const addOption = (questionIndex: number) => {
    const currentOptions = form.getValues(`questions.${questionIndex}.options`) || [];
    form.setValue(`questions.${questionIndex}.options`, [
      ...currentOptions,
      { option_text: "", order: currentOptions.length }
    ]);
  };
  
  const removeOption = (questionIndex: number, optionIndex: number) => {
    const currentOptions = form.getValues(`questions.${questionIndex}.options`) || [];
    form.setValue(
      `questions.${questionIndex}.options`,
      currentOptions.filter((_, i) => i !== optionIndex)
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center">
        <Button
          variant="ghost"
          onClick={() => navigate("/dashboard/surveys")}
          className="mr-4"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Surveys
        </Button>
        <h2 className="text-3xl font-bold">Create New Survey</h2>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>Survey Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Survey Title</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter survey title" {...field} />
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
                    <FormLabel>Description (Optional)</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Enter survey description" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div className="grid gap-6 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="is_active"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">Active Survey</FormLabel>
                        <FormDescription>
                          Make this survey active and available to doctors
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
                        <FormLabel className="text-base">Restricted Access</FormLabel>
                        <FormDescription>
                          Limit access to specific doctors only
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
              </div>
              
              <div className="grid gap-6 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="starts_at"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Start Date (Optional)</FormLabel>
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
                                <span>Pick a start date</span>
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
                            disabled={(date) => 
                              date < new Date(new Date().setHours(0, 0, 0, 0)) ||
                              (form.getValues("ends_at") ? date > form.getValues("ends_at")! : false)
                            }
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
                      <FormLabel>End Date (Optional)</FormLabel>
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
                                <span>Pick an end date</span>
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
                            disabled={(date) => 
                              date < new Date(new Date().setHours(0, 0, 0, 0)) ||
                              (form.getValues("starts_at") ? date < form.getValues("starts_at")! : false)
                            }
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              {/* Survey Agreement */}
              <div className="border rounded-lg p-4 space-y-4">
                <div className="font-medium">Survey Agreement</div>
                <div className="text-sm text-muted-foreground">
                  Add a consent or legal agreement that participants must accept before taking the survey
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
                        Text that will be shown to users before they can take the survey
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <div className="space-y-2">
                  <Label>Agreement Document (PDF)</Label>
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
                      <span>Selected: {agreementFile.name}</span>
                    </div>
                  )}
                  <p className="text-xs text-muted-foreground">
                    Optional PDF document with detailed agreement terms
                  </p>
                </div>
              </div>
              
              {/* Forum Associations */}
              <div className="border rounded-lg p-4 space-y-4">
                <div className="font-medium">Forum Associations</div>
                <div className="text-sm text-muted-foreground">
                  Make this survey available in specific forums
                </div>
                
                <FormField
                  control={form.control}
                  name="forum_ids"
                  render={({ field }) => (
                    <FormItem>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                        {forums.map((forum) => (
                          <div key={forum.id} className="flex items-start space-x-2">
                            <Checkbox
                              id={`forum-${forum.id}`}
                              checked={field.value?.includes(forum.id)}
                              onCheckedChange={(checked) => {
                                if (checked) {
                                  field.onChange([...field.value || [], forum.id]);
                                } else {
                                  field.onChange(
                                    field.value?.filter((id) => id !== forum.id) || []
                                  );
                                }
                              }}
                            />
                            <Label
                              htmlFor={`forum-${forum.id}`}
                              className="text-sm font-normal leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                            >
                              {forum.name}
                            </Label>
                          </div>
                        ))}
                      </div>
                      <FormDescription>
                        The survey will be visible in the selected forums
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              {form.watch("is_protected") && (
                <div className="border rounded-lg p-4 space-y-4">
                  <div className="font-medium">Doctor Access Control</div>
                  <div className="text-sm text-muted-foreground">
                    Upload a CSV file with doctor emails or phone numbers to restrict access.
                  </div>
                  
                  <Input
                    type="file"
                    accept=".csv"
                    onChange={handleDoctorFileChange}
                    className="max-w-md"
                  />
                  
                  {doctorFile && (
                    <div className="text-sm text-muted-foreground">
                      File selected: {doctorFile.name}
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Survey Questions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {fields.map((field, index) => {
                // Get options from form values directly
                const options = form.watch(`questions.${index}.options`) || [];
                
                return (
                  <div
                    key={field.id}
                    className="border rounded-lg p-5 relative space-y-4"
                  >
                    <div className="absolute top-3 right-3 flex items-center space-x-2">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => remove(index)}
                        disabled={fields.length === 1}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                    
                    <div className="font-medium">Question {index + 1}</div>
                    
                    <FormField
                      control={form.control}
                      name={`questions.${index}.question_text`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Question Text</FormLabel>
                          <FormControl>
                            <Input placeholder="Enter your question" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <div className="grid gap-6 sm:grid-cols-2">
                      <FormField
                        control={form.control}
                        name={`questions.${index}.question_type`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Question Type</FormLabel>
                            <Select 
                              onValueChange={(value) => {
                                field.onChange(value);
                                
                                // Reset options when changing question type
                                if (value === "multiple_choice") {
                                  form.setValue(`questions.${index}.options`, [
                                    { option_text: "", order: 0 },
                                    { option_text: "", order: 1 },
                                  ]);
                                }
                              }}
                              defaultValue={field.value}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select question type" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="text">Text Response</SelectItem>
                                <SelectItem value="multiple_choice">Multiple Choice</SelectItem>
                                <SelectItem value="rating">Rating Scale</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name={`questions.${index}.is_required`}
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-start space-x-3 space-y-0 pt-6">
                            <FormControl>
                              <Checkbox
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                            <div className="space-y-1 leading-none">
                              <FormLabel>Required Question</FormLabel>
                              <FormDescription>
                                Make this a required question
                              </FormDescription>
                            </div>
                          </FormItem>
                        )}
                      />
                    </div>
                    
                    {form.watch(`questions.${index}.question_type`) === "rating" && (
                      <FormField
                        control={form.control}
                        name={`questions.${index}.additional_settings`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Rating Scale (1-5)</FormLabel>
                            <FormDescription>
                              Rating questions use a 1-5 scale by default
                            </FormDescription>
                          </FormItem>
                        )}
                      />
                    )}
                    
                    {form.watch(`questions.${index}.question_type`) === "multiple_choice" && (
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <FormLabel>Answer Options</FormLabel>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => addOption(index)}
                          >
                            <Plus className="h-4 w-4 mr-2" />
                            Add Option
                          </Button>
                        </div>
                        
                        {options.length === 0 ? (
                          <div className="text-sm text-muted-foreground py-2">
                            Add answer options for your multiple choice question.
                          </div>
                        ) : (
                          <div className="space-y-2">
                            {options.map((option, optionIndex) => (
                              <div key={optionIndex} className="flex items-center space-x-2">
                                <div className="w-8 h-8 flex items-center justify-center">
                                  {optionIndex + 1}.
                                </div>
                                <FormField
                                  control={form.control}
                                  name={`questions.${index}.options.${optionIndex}.option_text`}
                                  render={({ field }) => (
                                    <div className="flex-1">
                                      <Input
                                        placeholder={`Option ${optionIndex + 1}`}
                                        {...field}
                                      />
                                      <FormMessage />
                                    </div>
                                  )}
                                />
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => removeOption(index, optionIndex)}
                                  disabled={options.length <= 2}
                                >
                                  <Minus className="h-4 w-4" />
                                </Button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
              
              <Button
                type="button"
                variant="outline"
                onClick={handleAddQuestion}
                className="w-full"
              >
                <PlusCircle className="h-4 w-4 mr-2" />
                Add Question
              </Button>
            </CardContent>
          </Card>

          <div className="flex justify-end gap-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate("/dashboard/surveys")}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Creating..." : "Create Survey"}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
} 