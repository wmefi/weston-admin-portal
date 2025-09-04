import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { 
  Bell, 
  Calendar, 
  Check, 
  ChevronLeft, 
  Info,
  Loader2,
  X
} from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import { notificationsService, Notification, CreateNotificationData } from '@/services/notifications.service';
import { doctorsService, Doctor } from '@/services/doctors.service';
import { specialitiesService, Speciality } from '@/services/specialities.service';
import { videosService } from '@/services/videos.service';
import { casesService } from '@/services/cases.service';
import { articlesService } from '@/services/articles.service';
import { forumsService } from '@/services/forums.service';
import { liveEventsService } from '@/services/live-events.service';
import surveysService from '@/services/surveys.service';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';

interface ContentOption {
  id: number;
  title: string;
}

const formSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters').max(100, 'Title cannot exceed 100 characters'),
  content: z.string().min(10, 'Content must be at least 10 characters').max(500, 'Content cannot exceed 500 characters'),
  content_type: z.enum(['video', 'case', 'article', 'event', 'forum', 'survey']),
  content_id: z.number().min(1, 'Please select content'),
  scheduled_at: z.date({
    required_error: "Please select a date and time",
  }).min(new Date(), 'Schedule time must be in the future'),
  send_to_specialities: z.boolean().default(false),
  send_to_doctors: z.boolean().default(false),
  specialities: z.array(z.number()).optional(),
  doctors: z.array(z.number()).optional(),
}).refine(data => {
  // Ensure at least one recipient is selected
  if (data.send_to_specialities && (!data.specialities || data.specialities.length === 0)) {
    return false;
  }
  if (data.send_to_doctors && (!data.doctors || data.doctors.length === 0)) {
    return false;
  }
  // If neither option is selected, that's also invalid
  if (!data.send_to_specialities && !data.send_to_doctors) {
    return false;
  }
  return true;
}, {
  message: "Please select at least one doctor or speciality",
  path: ["doctors"],
});

type FormValues = z.infer<typeof formSchema>;

const NotificationForm = () => {
  const { id } = useParams<{ id: string }>();
  const isEditing = !!id;
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(isEditing);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [specialities, setSpecialities] = useState<Speciality[]>([]);
  const [contentOptions, setContentOptions] = useState<ContentOption[]>([]);
  const [loadingContent, setLoadingContent] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: '',
      content: '',
      content_type: 'video',
      content_id: 0,
      scheduled_at: new Date(Date.now() + 3600 * 1000), // Default to 1 hour from now
      send_to_specialities: false,
      send_to_doctors: false,
      specialities: [],
      doctors: [],
    },
  });

  // Load doctors and specialities
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [doctorsData, specialitiesData] = await Promise.all([
          doctorsService.list(),
          specialitiesService.list(),
        ]);
        setDoctors(doctorsData);
        setSpecialities(specialitiesData);
      } catch (error) {
        console.error('Error loading form data:', error);
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Failed to load doctors and specialities.',
        });
      }
    };

    fetchData();
  }, [toast]);

  // Load existing notification data if editing
  useEffect(() => {
    if (isEditing) {
      const fetchNotification = async () => {
        setInitialLoading(true);
        try {
          const notification = await notificationsService.get(Number(id));
          
          if (notification) {
            // Load content options for the selected content type
            await loadContentOptions(notification.content_type);
            
            // Set form values
            form.setValue('title', notification.title);
            form.setValue('content', notification.content);
            form.setValue('content_type', notification.content_type);
            form.setValue('content_id', notification.content_id);
            form.setValue('scheduled_at', new Date(notification.scheduled_at));
            
            // Set recipient information
            if (notification.recipients) {
              if (notification.recipients.specialities && notification.recipients.specialities.length > 0) {
                form.setValue('send_to_specialities', true);
                form.setValue('specialities', notification.recipients.specialities);
              }
              
              if (notification.recipients.doctors && notification.recipients.doctors.length > 0) {
                form.setValue('send_to_doctors', true);
                form.setValue('doctors', notification.recipients.doctors);
              }
            }
          } else {
            toast({
              variant: 'destructive',
              title: 'Error',
              description: 'Notification not found',
            });
            navigate('/dashboard/notifications');
          }
        } catch (error) {
          console.error('Error loading notification:', error);
          toast({
            variant: 'destructive',
            title: 'Error',
            description: 'Failed to load notification data',
          });
        } finally {
          setInitialLoading(false);
        }
      };
      
      fetchNotification();
    }
  }, [isEditing, id, navigate, toast, form]);

  // Watch for content type changes to load appropriate content options
  const watchContentType = form.watch('content_type');
  
  useEffect(() => {
    loadContentOptions(watchContentType);
  }, [watchContentType]);

  // Load content options based on selected type
  const loadContentOptions = async (contentType: string) => {
    setLoadingContent(true);
    try {
      let data: ContentOption[] = [];
      
      switch (contentType) {
        case 'video':
          const videos = await videosService.list();
          data = videos.map(v => ({ id: v.id, title: v.title }));
          break;
        case 'case':
          const cases = await casesService.list();
          data = cases.map(c => ({ id: c.id, title: c.title }));
          break;
        case 'article':
          const articles = await articlesService.list();
          data = articles.map(a => ({ id: a.id, title: a.title }));
          break;
        case 'event':
          const events = await liveEventsService.list();
          data = events.map(e => ({ id: e.id, title: e.title }));
          break;
        case 'forum':
          const forums = await forumsService.list();
          data = forums.map(f => ({ id: f.id, title: f.title }));
          break;
        case 'survey':
          const surveys = await surveysService.list();
          data = surveys.map(s => ({ id: s.id, title: s.title }));
          break;
      }
      
      setContentOptions(data);
    } catch (error) {
      console.error(`Error loading ${contentType} options:`, error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: `Failed to load ${contentType} content options`,
      });
    } finally {
      setLoadingContent(false);
    }
  };

  const onSubmit = async (data: FormValues) => {
    setLoading(true);
    
    try {
      // Prepare recipients data
      const recipients: { doctors?: number[]; specialities?: number[] } = {};
      
      if (data.send_to_doctors && data.doctors && data.doctors.length > 0) {
        recipients.doctors = data.doctors;
      }
      
      if (data.send_to_specialities && data.specialities && data.specialities.length > 0) {
        recipients.specialities = data.specialities;
      }
      
      // Prepare payload
      const notificationData: CreateNotificationData = {
        title: data.title,
        content: data.content,
        content_type: data.content_type,
        content_id: data.content_id,
        scheduled_at: data.scheduled_at.toISOString(),
        recipients,
      };
      
      if (isEditing) {
        await notificationsService.update({
          id: Number(id),
          ...notificationData,
        });
        
        toast({
          title: 'Success',
          description: 'Notification updated successfully',
        });
      } else {
        await notificationsService.create(notificationData);
        
        toast({
          title: 'Success',
          description: 'Notification created successfully',
        });
      }
      
      navigate('/dashboard/notifications');
    } catch (error) {
      console.error('Error saving notification:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: `Failed to ${isEditing ? 'update' : 'create'} notification`,
      });
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-2">Loading notification data...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate('/dashboard/notifications')}
          className="mr-4"
        >
          <ChevronLeft className="h-4 w-4 mr-1" />
          Back
        </Button>
        <Bell className="h-6 w-6 mr-2" />
        <h1 className="text-2xl font-bold">
          {isEditing ? 'Edit Notification' : 'Create Notification'}
        </h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{isEditing ? 'Edit Notification' : 'Create Notification'}</CardTitle>
          <CardDescription>
            Schedule a notification to send to doctors or specialities
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-6">
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Notification Title</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter notification title..." {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="content"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Notification Content</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Enter notification content..."
                            className="min-h-[120px]"
                            {...field}
                          />
                        </FormControl>
                        <FormDescription>
                          This will be displayed in the notification body
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="scheduled_at"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>Schedule Date and Time</FormLabel>
                        <Popover>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                variant={"outline"}
                                className={cn(
                                  "pl-3 text-left font-normal",
                                  !field.value && "text-muted-foreground"
                                )}
                              >
                                {field.value ? (
                                  format(field.value, "PPP HH:mm:ss")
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
                              selected={field.value}
                              onSelect={(date) => {
                                if (date) {
                                  // Create new date with same time as current value
                                  const currentValue = field.value || new Date();
                                  date.setHours(currentValue.getHours());
                                  date.setMinutes(currentValue.getMinutes());
                                  date.setSeconds(currentValue.getSeconds());
                                  field.onChange(date);
                                }
                              }}
                              initialFocus
                            />
                            <div className="p-3 border-t border-border">
                              <div className="flex items-center justify-between">
                                <FormLabel>Time:</FormLabel>
                                <Input
                                  type="time"
                                  step="1"
                                  className="w-32"
                                  value={
                                    field.value
                                      ? `${field.value.getHours().toString().padStart(2, '0')}:${field.value.getMinutes().toString().padStart(2, '0')}:${field.value.getSeconds().toString().padStart(2, '0')}`
                                      : ''
                                  }
                                  onChange={(e) => {
                                    if (e.target.value) {
                                      const [hours, minutes, seconds] = e.target.value.split(':').map(Number);
                                      const newDate = new Date(field.value || new Date());
                                      newDate.setHours(hours || 0);
                                      newDate.setMinutes(minutes || 0);
                                      newDate.setSeconds(seconds || 0);
                                      field.onChange(newDate);
                                    }
                                  }}
                                />
                              </div>
                            </div>
                          </PopoverContent>
                        </Popover>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="space-y-6">
                  <FormField
                    control={form.control}
                    name="content_type"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Content Type</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                          value={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select content type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="video">Video</SelectItem>
                            <SelectItem value="case">Case</SelectItem>
                            <SelectItem value="article">Article</SelectItem>
                            <SelectItem value="event">Live Event</SelectItem>
                            <SelectItem value="forum">Forum</SelectItem>
                            <SelectItem value="survey">Survey</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormDescription>
                          What type of content are you notifying about?
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="content_id"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Select Content</FormLabel>
                        <Select
                          onValueChange={(value) => field.onChange(parseInt(value))}
                          value={field.value ? field.value.toString() : ''}
                          disabled={loadingContent}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder={loadingContent ? "Loading..." : "Select content"} />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {contentOptions.map((option) => (
                              <SelectItem key={option.id} value={option.id.toString()}>
                                {option.title}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormDescription>
                          The specific content users will be directed to
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="space-y-4 border rounded-md p-4">
                    <div className="flex items-center">
                      <h3 className="text-md font-medium">Recipients</h3>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger>
                            <Info className="h-4 w-4 ml-2 text-muted-foreground" />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p className="max-w-xs">
                              Select doctors or specialities to receive this notification.
                              You must select at least one recipient group.
                            </p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>

                    <FormField
                      control={form.control}
                      name="send_to_specialities"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                          <div className="space-y-1 leading-none">
                            <FormLabel>Send to Specialities</FormLabel>
                          </div>
                        </FormItem>
                      )}
                    />

                    {form.watch('send_to_specialities') && (
                      <FormField
                        control={form.control}
                        name="specialities"
                        render={({ field }) => (
                          <FormItem>
                            <FormControl>
                              <Select
                                onValueChange={(value) => {
                                  if (value === 'all') {
                                    field.onChange(specialities.map(s => s.id));
                                  } else {
                                    field.onChange([...field.value || [], parseInt(value)]);
                                  }
                                }}
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="Select specialities" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="all">All Specialities</SelectItem>
                                  {specialities.map((speciality) => (
                                    <SelectItem key={speciality.id} value={speciality.id.toString()}>
                                      {speciality.name}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </FormControl>
                            <div className="mt-2 flex flex-wrap gap-2">
                              {field.value?.map((specialityId) => {
                                const speciality = specialities.find(s => s.id === specialityId);
                                return speciality ? (
                                  <div key={speciality.id} className="flex items-center bg-secondary rounded-full px-3 py-1">
                                    <span className="text-sm">{speciality.name}</span>
                                    <Button 
                                      type="button"
                                      variant="ghost" 
                                      size="sm" 
                                      className="h-5 w-5 p-0 ml-1"
                                      onClick={() => {
                                        field.onChange(field.value?.filter(id => id !== specialityId));
                                      }}
                                    >
                                      <X className="h-3 w-3" />
                                    </Button>
                                  </div>
                                ) : null;
                              })}
                            </div>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    )}

                    <FormField
                      control={form.control}
                      name="send_to_doctors"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                          <div className="space-y-1 leading-none">
                            <FormLabel>Send to Doctors</FormLabel>
                          </div>
                        </FormItem>
                      )}
                    />

                    {form.watch('send_to_doctors') && (
                      <FormField
                        control={form.control}
                        name="doctors"
                        render={({ field }) => (
                          <FormItem>
                            <FormControl>
                              <Select
                                onValueChange={(value) => {
                                  if (value === 'all') {
                                    field.onChange(doctors.map(d => d.id));
                                  } else {
                                    field.onChange([...field.value || [], parseInt(value)]);
                                  }
                                }}
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="Select doctors" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="all">All Doctors</SelectItem>
                                  {doctors.map((doctor) => (
                                    <SelectItem key={doctor.id} value={doctor.id.toString()}>
                                      {doctor.name}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </FormControl>
                            <div className="mt-2 flex flex-wrap gap-2">
                              {field.value?.map((doctorId) => {
                                const doctor = doctors.find(d => d.id === doctorId);
                                return doctor ? (
                                  <div key={doctor.id} className="flex items-center bg-secondary rounded-full px-3 py-1">
                                    <span className="text-sm">{doctor.name}</span>
                                    <Button 
                                      type="button"
                                      variant="ghost" 
                                      size="sm" 
                                      className="h-5 w-5 p-0 ml-1"
                                      onClick={() => {
                                        field.onChange(field.value?.filter(id => id !== doctorId));
                                      }}
                                    >
                                      <X className="h-3 w-3" />
                                    </Button>
                                  </div>
                                ) : null;
                              })}
                            </div>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    )}
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate('/dashboard/notifications')}
                  disabled={loading}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {isEditing ? 'Update' : 'Create'} Notification
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
};

export default NotificationForm; 