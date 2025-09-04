import { useState, useEffect } from "react";
import { Plus, Search, Pencil, Trash2, X, Check, Calendar, Clock, Users, ToggleLeft, ToggleRight, Eye, UserRound } from "lucide-react";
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
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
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
import { useToast } from "@/components/ui/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";

import { LiveEvent, CreateLiveEventData, UpdateLiveEventData, liveEventsService, EventRegistration } from "@/services/live-events.service";
import { specialitiesService } from "@/services/specialities.service";

const EventsPage = () => {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [events, setEvents] = useState<LiveEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentEvent, setCurrentEvent] = useState<LiveEvent | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isPreviewDialogOpen, setIsPreviewDialogOpen] = useState(false);
  const [isRegistrationsDialogOpen, setIsRegistrationsDialogOpen] = useState(false);
  const [registrations, setRegistrations] = useState<EventRegistration[]>([]);
  const [loadingRegistrations, setLoadingRegistrations] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);

  useEffect(() => {
    loadEvents();
  }, []);

  const loadEvents = async () => {
    setLoading(true);
    try {
      const result = await liveEventsService.list();
      setEvents(result);
    } catch (error) {
      console.error("Error loading events:", error);
      toast({
        title: "Error",
        description: "Failed to load events. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleToggleLive = async (id: number) => {
    try {
      // In a real implementation, we'd make an API call to toggle the active status
      // For now, just update the UI
      setEvents(
        events.map((event) =>
          event.id === id ? { ...event, is_active: !event.is_active } : event
        )
      );
      
      const event = events.find((event) => event.id === id);
      if (event) {
        toast({
          title: event.is_active ? "Event set as inactive" : "Event set as active",
          description: `"${event.title}" has been updated.`,
        });
      }
    } catch (error) {
      console.error(`Error toggling live status for event ${id}:`, error);
      toast({
        title: "Error",
        description: "Failed to update event status. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleAddEvent = async (eventData: CreateLiveEventData) => {
    setIsSubmitting(true);
    try {
      const newEvent = await liveEventsService.create(eventData);
      if (newEvent) {
        setEvents([...events, newEvent]);
        toast({
          title: "Event added",
          description: `"${newEvent.title}" has been added successfully.`,
        });
        setIsAddDialogOpen(false);
      }
    } catch (error) {
      console.error("Error adding event:", error);
      toast({
        title: "Error",
        description: "Failed to add event. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateEvent = async (eventData: UpdateLiveEventData) => {
    setIsSubmitting(true);
    try {
      const updatedEvent = await liveEventsService.update(eventData);
      if (updatedEvent) {
        setEvents(
          events.map((e) => (e.id === updatedEvent.id ? updatedEvent : e))
        );
        toast({
          title: "Event updated",
          description: `"${updatedEvent.title}" has been updated successfully.`,
        });
        setIsEditDialogOpen(false);
        setCurrentEvent(null);
      }
    } catch (error) {
      console.error(`Error updating event with id ${eventData.id}:`, error);
      toast({
        title: "Error",
        description: "Failed to update event. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteEvent = (event: LiveEvent) => {
    setCurrentEvent(event);
    setIsDeleteDialogOpen(true);
  };

  const confirmDeleteEvent = async () => {
    if (currentEvent) {
      try {
        await liveEventsService.delete(currentEvent.id);
        setEvents(events.filter((e) => e.id !== currentEvent.id));
        toast({
          title: "Event deleted",
          description: `"${currentEvent.title}" has been deleted successfully.`,
        });
      } catch (error) {
        console.error(`Error deleting event with id ${currentEvent.id}:`, error);
        toast({
          title: "Error",
          description: "Failed to delete event. Please try again.",
          variant: "destructive",
        });
      } finally {
        setIsDeleteDialogOpen(false);
        setCurrentEvent(null);
      }
    }
  };

  const handlePreviewEvent = (id: number) => {
    const eventToPreview = events.find((e) => e.id === id);
    if (eventToPreview) {
      setCurrentEvent(eventToPreview);
      setIsPreviewDialogOpen(true);
    }
  };

  const handleViewRegistrations = async (eventId: number) => {
    setLoadingRegistrations(true);
    try {
      const eventToView = events.find(e => e.id === eventId);
      if (eventToView) {
        setCurrentEvent(eventToView);
        const result = await liveEventsService.getRegistrations(eventId);
        setRegistrations(result);
        setIsRegistrationsDialogOpen(true);
      }
    } catch (error) {
      console.error(`Error loading registrations for event ${eventId}:`, error);
      toast({
        title: "Error",
        description: "Failed to load registrations. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoadingRegistrations(false);
    }
  };

  const formatDateTime = (dateStr: string, timeStr: string) => {
    try {
      // Combine date and time
      const dateTimeStr = `${dateStr.split('T')[0]}T${timeStr}:00`;
      const date = new Date(dateTimeStr);
      
      // Check if date is valid
      if (isNaN(date.getTime())) {
        return "Invalid date";
      }
      
      return new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      }).format(date);
    } catch (error) {
      console.error("Error formatting date/time:", error);
      return "Invalid date";
    }
  };

  const filteredEvents = events.filter((event) =>
    event.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Live Events</h2>
          <p className="text-muted-foreground">
            Manage webinars and live educational events.
          </p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-1">
              <Plus className="h-4 w-4" /> Add Event
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <EventForm 
              onSubmit={handleAddEvent} 
              buttonText="Add Event" 
              isSubmitting={isSubmitting}
            />
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex items-center gap-2">
        <Search className="h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search events..."
          className="max-w-sm"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="border rounded-md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead className="hidden md:table-cell">Date & Time</TableHead>
              <TableHead className="hidden md:table-cell">Speciality</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="hidden md:table-cell">Registrations</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredEvents.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-6 text-muted-foreground">
                  No events found
                </TableCell>
              </TableRow>
            ) : (
              filteredEvents.map((event) => (
                <TableRow key={event.id}>
                  <TableCell>
                    <div>
                      <div className="font-medium">{event.title}</div>
                      <div className="text-sm text-muted-foreground line-clamp-1">
                        {event.description}
                      </div>
                      {event.is_paid && (
                        <Badge variant="outline" className="mt-1">
                          {event.price} {event.currency}
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    <div className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-muted-foreground mr-1" />
                      <span>{formatDateTime(event.event_date, event.start_time)}</span>
                    </div>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    <div className="flex items-center gap-1">
                      <Users className="h-3.5 w-3.5 text-muted-foreground mr-1" />
                      <span>{event.speciality?.name || "Unknown"}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Badge
                        variant={event.is_active ? "default" : "outline"}
                        className={event.is_active ? "bg-red-500" : ""}
                      >
                        {event.is_active ? "Live Now" : "Inactive"}
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => handleToggleLive(event.id)}
                      >
                        {event.is_active ? (
                          <ToggleRight className="h-5 w-5 text-red-500" />
                        ) : (
                          <ToggleLeft className="h-5 w-5 text-gray-400" />
                        )}
                      </Button>
                    </div>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    <div className="text-sm">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="gap-1 h-7 px-2"
                        onClick={() => handleViewRegistrations(event.id)}
                      >
                        <UserRound className="h-3.5 w-3.5" />
                        <span>{event.registrations_count || 0}</span>
                      </Button>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handlePreviewEvent(event.id)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Dialog open={isEditDialogOpen && currentEvent?.id === event.id} onOpenChange={(open) => {
                        if (!open) {
                          setIsEditDialogOpen(false);
                          setCurrentEvent(null);
                        }
                      }}>
                        <DialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setCurrentEvent(event);
                              setIsEditDialogOpen(true);
                            }}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-[600px]">
                          <EventForm
                            event={currentEvent}
                            onSubmit={handleUpdateEvent}
                            buttonText="Update Event"
                            isSubmitting={isSubmitting}
                          />
                        </DialogContent>
                      </Dialog>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive"
                        onClick={() => handleDeleteEvent(event)}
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

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Deletion</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete the event "{currentEvent?.title}"? This
              action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground"
              onClick={confirmDeleteEvent}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={isPreviewDialogOpen} onOpenChange={setIsPreviewDialogOpen}>
        <DialogContent className="sm:max-w-[700px]">
          <DialogHeader>
            <DialogTitle>Event Preview</DialogTitle>
            <DialogDescription>
              {currentEvent?.title}
            </DialogDescription>
          </DialogHeader>
          {currentEvent && (
            <div className="py-4">
              <div className="aspect-[16/9] bg-gray-100 rounded-md flex items-center justify-center relative overflow-hidden">
                {currentEvent.banner_image_url ? (
                  <img 
                    src={currentEvent.banner_image_url} 
                    alt={currentEvent.title} 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    {currentEvent.is_active && (
                      <Badge variant="default" className="mb-2 bg-red-500">LIVE</Badge>
                    )}
                    <Calendar className="h-12 w-12 text-gray-400" />
                  </div>
                )}
              </div>
              
              <div className="mt-4">
                <Tabs defaultValue="details">
                  <TabsList className="w-full">
                    <TabsTrigger value="details">Details</TabsTrigger>
                    <TabsTrigger value="payment">Payment</TabsTrigger>
                    <TabsTrigger value="stream">Stream</TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="details" className="mt-4">
                    <h3 className="text-lg font-semibold">{currentEvent.title}</h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      {currentEvent.description}
                    </p>
                    
                    <div className="grid grid-cols-2 gap-4 mt-4">
                      <div>
                        <p className="text-sm font-medium">Start Date & Time</p>
                        <p className="text-sm text-muted-foreground">
                          {formatDateTime(currentEvent.event_date, currentEvent.start_time)}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm font-medium">End Date & Time</p>
                        <p className="text-sm text-muted-foreground">
                          {currentEvent.end_date ? formatDateTime(currentEvent.end_date, currentEvent.end_time) : "N/A"}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm font-medium">Speciality</p>
                        <p className="text-sm text-muted-foreground">
                          {currentEvent.speciality?.name || "Unknown"}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm font-medium">Status</p>
                        <p className="text-sm text-muted-foreground">
                          {currentEvent.is_active ? "Live Now" : "Inactive"}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm font-medium">Created At</p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(currentEvent.created_at || "").toLocaleDateString()}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm font-medium">Registrations</p>
                        <p className="text-sm text-muted-foreground">
                          {currentEvent.registrations_count || 0} attendee(s)
                        </p>
                      </div>
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="payment" className="mt-4">
                    <div className="space-y-4">
                      <div>
                        <p className="text-sm font-medium">Event Type</p>
                        <p className="text-sm text-muted-foreground">
                          {currentEvent.is_paid ? 'Paid Event' : 'Free Event'}
                        </p>
                      </div>
                      
                      {currentEvent.is_paid && (
                        <>
                          <div>
                            <p className="text-sm font-medium">Price</p>
                            <p className="text-sm text-muted-foreground">
                              {currentEvent.price} {currentEvent.currency}
                            </p>
                          </div>
                          
                          {currentEvent.early_bird_enabled && (
                            <div>
                              <p className="text-sm font-medium">Early Bird Price</p>
                              <div className="text-sm text-muted-foreground">
                                <p>{currentEvent.early_bird_price} {currentEvent.currency}</p>
                                <p className="text-xs">
                                  Valid until: {new Date(currentEvent.early_bird_end_date || "").toLocaleDateString()}
                                </p>
                              </div>
                            </div>
                          )}
                          
                          {currentEvent.max_attendees && (
                            <div>
                              <p className="text-sm font-medium">Maximum Attendees</p>
                              <p className="text-sm text-muted-foreground">
                                {currentEvent.max_attendees}
                              </p>
                            </div>
                          )}
                          
                          <div>
                            <p className="text-sm font-medium">Payment Gateway</p>
                            <p className="text-sm text-muted-foreground">
                              {currentEvent.payment_gateway || 'Not specified'}
                            </p>
                          </div>
                          
                          {currentEvent.payment_info && (
                            <div>
                              <p className="text-sm font-medium">Payment Instructions</p>
                              <p className="text-sm text-muted-foreground">
                                {currentEvent.payment_info}
                              </p>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="stream" className="mt-4">
                    <div className="space-y-4">
                      {currentEvent.stream_url ? (
                        <>
                          <div>
                            <p className="text-sm font-medium">Stream URL</p>
                            <p className="text-sm text-muted-foreground break-all">
                              <a href={currentEvent.stream_url} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">
                                {currentEvent.stream_url}
                              </a>
                            </p>
                          </div>
                          
                          <div>
                            <p className="text-sm font-medium">Stream Type</p>
                            <p className="text-sm text-muted-foreground">
                              {currentEvent.is_iframe_stream ? 'Embedded (iframe)' : 'External Link'}
                            </p>
                          </div>
                          
                          {currentEvent.is_iframe_stream && (
                            <div className="border rounded-md p-2 h-40 overflow-hidden">
                              <p className="text-xs text-muted-foreground mb-2">Stream Preview:</p>
                              <iframe 
                                src={currentEvent.stream_url} 
                                title={currentEvent.title}
                                className="w-full h-full border-0"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                                allowFullScreen
                              ></iframe>
                            </div>
                          )}
                        </>
                      ) : (
                        <p className="text-sm text-muted-foreground">No stream URL provided</p>
                      )}
                      
                      {currentEvent.stream_instructions && (
                        <div>
                          <p className="text-sm font-medium">Stream Instructions</p>
                          <p className="text-sm text-muted-foreground">
                            {currentEvent.stream_instructions}
                          </p>
                        </div>
                      )}
                    </div>
                  </TabsContent>
                </Tabs>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button type="button" onClick={() => setIsPreviewDialogOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isRegistrationsDialogOpen} onOpenChange={setIsRegistrationsDialogOpen}>
        <DialogContent className="sm:max-w-[800px]">
          <DialogHeader>
            <DialogTitle>Registrations</DialogTitle>
            <DialogDescription>
              {currentEvent?.title} - {registrations.length} registrations
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            {loadingRegistrations ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
              </div>
            ) : registrations.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No registrations found for this event.
              </div>
            ) : (
              <div className="border rounded-md">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Attendee</TableHead>
                      <TableHead>Registration Date</TableHead>
                      <TableHead>Status</TableHead>
                      {currentEvent?.is_paid && <TableHead>Payment</TableHead>}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {registrations.map((registration) => (
                      <TableRow key={registration.id}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <div className="h-8 w-8 rounded-full bg-gray-100 flex items-center justify-center">
                              {registration.doctor?.profile_picture ? (
                                <img 
                                  src={registration.doctor.profile_picture} 
                                  alt={registration.doctor?.name}
                                  className="h-8 w-8 rounded-full object-cover"
                                />
                              ) : (
                                <UserRound className="h-4 w-4 text-gray-400" />
                              )}
                            </div>
                            <div>
                              <div className="font-medium">{registration.doctor?.name || 'Unknown'}</div>
                              <div className="text-xs text-muted-foreground">{registration.doctor?.email}</div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          {new Date(registration.registration_date).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          <Badge 
                            variant={registration.is_cancelled ? "destructive" : "default"}
                            className={registration.is_cancelled ? "" : "bg-green-500"}
                          >
                            {registration.is_cancelled ? "Cancelled" : "Registered"}
                          </Badge>
                        </TableCell>
                        {currentEvent?.is_paid && (
                          <TableCell>
                            {registration.payment_status ? (
                              <div>
                                <Badge 
                                  variant={registration.payment_status === 'paid' ? "default" : "outline"}
                                  className={registration.payment_status === 'paid' ? "bg-green-500" : ""}
                                >
                                  {registration.payment_status.toUpperCase()}
                                </Badge>
                                {registration.payment_status === 'paid' && (
                                  <div className="text-xs text-muted-foreground mt-1">
                                    {registration.payment_amount} {currentEvent.currency} via {registration.payment_method}
                                  </div>
                                )}
                              </div>
                            ) : (
                              <Badge variant="outline">No payment</Badge>
                            )}
                          </TableCell>
                        )}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button type="button" onClick={() => setIsRegistrationsDialogOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

interface EventFormProps {
  event?: LiveEvent;
  onSubmit: (eventData: CreateLiveEventData | UpdateLiveEventData) => void;
  buttonText: string;
  isSubmitting?: boolean;
}

const EventForm = ({ event, onSubmit, buttonText, isSubmitting = false }: EventFormProps) => {
  const { toast } = useToast();
  const [title, setTitle] = useState(event?.title || "");
  const [description, setDescription] = useState(event?.description || "");
  const [eventDate, setEventDate] = useState(event?.event_date ? new Date(event.event_date).toISOString().slice(0, 16) : "");
  const [endDate, setEndDate] = useState(event?.end_date ? new Date(event.end_date).toISOString().slice(0, 16) : "");
  const [startTime, setStartTime] = useState(event?.start_time || "");
  const [endTime, setEndTime] = useState(event?.end_time || "");
  const [specialityId, setSpecialityId] = useState<number | undefined>(event?.speciality_id);
  const [bannerImageFile, setBannerImageFile] = useState<File | null>(null);
  const [thumbnailImageFile, setThumbnailImageFile] = useState<File | null>(null);
  const [specialities, setSpecialities] = useState<any[]>([]);
  const [loadingSpecialities, setLoadingSpecialities] = useState(false);
  const [isActive, setIsActive] = useState(event?.is_active || true);
  const [isPaid, setIsPaid] = useState(event?.is_paid || false);
  const [price, setPrice] = useState(event?.price || "");
  const [currency, setCurrency] = useState(event?.currency || "INR");
  const [maxAttendees, setMaxAttendees] = useState(event?.max_attendees || "");
  const [paymentGateway, setPaymentGateway] = useState(event?.payment_gateway || "");
  const [paymentInfo, setPaymentInfo] = useState(event?.payment_info || "");
  const [earlyBirdEnabled, setEarlyBirdEnabled] = useState(event?.early_bird_enabled || false);
  const [earlyBirdPrice, setEarlyBirdPrice] = useState(event?.early_bird_price || "");
  const [earlyBirdEndDate, setEarlyBirdEndDate] = useState(event?.early_bird_end_date ? new Date(event.early_bird_end_date).toISOString().slice(0, 16) : "");
  const [streamUrl, setStreamUrl] = useState(event?.stream_url || "");
  const [isIframeStream, setIsIframeStream] = useState(event?.is_iframe_stream || false);
  const [streamInstructions, setStreamInstructions] = useState(event?.stream_instructions || "");
  
  useEffect(() => {
    const fetchSpecialities = async () => {
      setLoadingSpecialities(true);
      try {
        const response = await specialitiesService.list();
        setSpecialities(response);
      } catch (error) {
        console.error("Failed to fetch specialities:", error);
        toast.error("Failed to load specialities");
      } finally {
        setLoadingSpecialities(false);
      }
    };
    
    fetchSpecialities();
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!specialityId) {
      toast.error("Please select a speciality");
      return;
    }
    
    if (!startTime || !endTime) {
      toast.error("Please provide start and end times");
      return;
    }
    
    const formData: CreateLiveEventData | UpdateLiveEventData = {
      // Basic event details
      title,
      description,
      event_date: eventDate,
      end_date: endDate || undefined,
      start_time: startTime,
      end_time: endTime,
      speciality_id: specialityId,
      is_active: isActive,
      
      // Payment related fields
      is_paid: isPaid,
      currency: isPaid ? currency : undefined,
      payment_gateway: isPaid ? paymentGateway : undefined,
      payment_info: isPaid ? paymentInfo : undefined,
      
      // Add numeric fields only if they have values
      ...(isPaid && price !== "" && { price: parseFloat(price as string) }),
      ...(isPaid && maxAttendees !== "" && { max_attendees: parseInt(maxAttendees as string, 10) }),
      
      // Early bird settings
      early_bird_enabled: isPaid && earlyBirdEnabled,
      ...(isPaid && earlyBirdEnabled && earlyBirdPrice !== "" && { 
        early_bird_price: parseFloat(earlyBirdPrice as string) 
      }),
      ...(isPaid && earlyBirdEnabled && earlyBirdEndDate && {
        early_bird_end_date: earlyBirdEndDate
      }),
      
      // Stream settings
      stream_url: streamUrl,
      is_iframe_stream: isIframeStream,
      stream_instructions: streamInstructions,
    };
    
    // Add image files if provided
    if (bannerImageFile) {
      formData.banner_image = bannerImageFile;
    }
    
    if (thumbnailImageFile) {
      formData.thumbnail_image = thumbnailImageFile;
    }
    
    // Add ID for updates
    if (event?.id) {
      (formData as UpdateLiveEventData).id = event.id;
    }
    
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit}>
      <DialogHeader>
        <DialogTitle>{event ? "Edit Event" : "Add Event"}</DialogTitle>
        <DialogDescription>
          {event ? "Update event details" : "Schedule a new live educational event."}
        </DialogDescription>
      </DialogHeader>
      <div className="py-4">
        <Tabs defaultValue="details">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="details">Event Details</TabsTrigger>
            <TabsTrigger value="payment">Payment Settings</TabsTrigger>
            <TabsTrigger value="stream">Stream Options</TabsTrigger>
            <TabsTrigger value="media">Media</TabsTrigger>
          </TabsList>
          <TabsContent value="details" className="space-y-4 pt-4">
            <div className="grid gap-4">
              <div className="grid gap-2">
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  placeholder="Event title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Brief description for the event"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                  className="min-h-[100px]"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="eventDate">Event Date</Label>
                  <Input
                    id="eventDate"
                    type="date"
                    value={eventDate.split('T')[0]}
                    onChange={(e) => setEventDate(e.target.value)}
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="endDate">End Date (Optional)</Label>
                  <Input
                    id="endDate"
                    type="date"
                    value={endDate?.split('T')[0] || ''}
                    onChange={(e) => setEndDate(e.target.value)}
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="startTime">Start Time</Label>
                  <Input
                    id="startTime"
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="endTime">End Time</Label>
                  <Input
                    id="endTime"
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="speciality">Speciality</Label>
                <Select 
                  value={specialityId?.toString()} 
                  onValueChange={(value) => setSpecialityId(Number(value))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a speciality" />
                  </SelectTrigger>
                  <SelectContent>
                    {loadingSpecialities ? (
                      <SelectItem value="loading" disabled>Loading...</SelectItem>
                    ) : (
                      specialities.map((speciality) => (
                        <SelectItem key={speciality.id} value={speciality.id.toString()}>
                          {speciality.name}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox 
                  id="isActive" 
                  checked={isActive}
                  onCheckedChange={(checked) => setIsActive(checked as boolean)}
                />
                <Label htmlFor="isActive" className="cursor-pointer">Active (visible to users)</Label>
              </div>
            </div>
          </TabsContent>
          
          <TabsContent value="payment" className="space-y-4 pt-4">
            <div className="grid gap-4">
              <div className="flex items-center gap-2">
                <Checkbox 
                  id="isPaid" 
                  checked={isPaid}
                  onCheckedChange={(checked) => setIsPaid(checked as boolean)}
                />
                <Label htmlFor="isPaid" className="cursor-pointer">This is a paid event</Label>
              </div>
              
              {isPaid && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="price">Price</Label>
                      <Input
                        id="price"
                        type="number"
                        min="0"
                        step="0.01"
                        placeholder="Price amount"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        required={isPaid}
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="currency">Currency</Label>
                      <Select 
                        value={currency} 
                        onValueChange={setCurrency}
                        defaultValue="INR"
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select currency" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="INR">INR</SelectItem>
                          <SelectItem value="USD">USD</SelectItem>
                          <SelectItem value="EUR">EUR</SelectItem>
                          <SelectItem value="GBP">GBP</SelectItem>
                          <SelectItem value="AED">AED</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  <div className="grid gap-2">
                    <Label htmlFor="maxAttendees">Maximum Attendees (Optional)</Label>
                    <Input
                      id="maxAttendees"
                      type="number"
                      min="1"
                      placeholder="Leave empty for unlimited"
                      value={maxAttendees}
                      onChange={(e) => setMaxAttendees(e.target.value)}
                    />
                  </div>
                  
                  <div className="grid gap-2">
                    <Label htmlFor="paymentGateway">Payment Gateway</Label>
                    <Select 
                      value={paymentGateway} 
                      onValueChange={setPaymentGateway}
                      required={isPaid}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select payment gateway" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="stripe">Stripe</SelectItem>
                        <SelectItem value="paypal">PayPal</SelectItem>
                        <SelectItem value="manual">Manual/Offline</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="grid gap-2">
                    <Label htmlFor="paymentInfo">Payment Instructions</Label>
                    <Textarea
                      id="paymentInfo"
                      placeholder="Additional payment information or instructions"
                      value={paymentInfo}
                      onChange={(e) => setPaymentInfo(e.target.value)}
                      className="min-h-[80px]"
                    />
                  </div>
                  
                  <div className="border-t pt-4">
                    <div className="flex items-center gap-2">
                      <Checkbox 
                        id="earlyBirdEnabled" 
                        checked={earlyBirdEnabled}
                        onCheckedChange={(checked) => setEarlyBirdEnabled(checked as boolean)}
                      />
                      <Label htmlFor="earlyBirdEnabled" className="cursor-pointer">Enable Early Bird Price</Label>
                    </div>
                    
                    {earlyBirdEnabled && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                        <div className="grid gap-2">
                          <Label htmlFor="earlyBirdPrice">Early Bird Price</Label>
                          <Input
                            id="earlyBirdPrice"
                            type="number"
                            min="0"
                            step="0.01"
                            placeholder="Early bird price"
                            value={earlyBirdPrice}
                            onChange={(e) => setEarlyBirdPrice(e.target.value)}
                            required={earlyBirdEnabled}
                          />
                        </div>
                        <div className="grid gap-2">
                          <Label htmlFor="earlyBirdEndDate">Early Bird End Date</Label>
                          <Input
                            id="earlyBirdEndDate"
                            type="date"
                            value={earlyBirdEndDate?.split('T')[0] || ''}
                            onChange={(e) => setEarlyBirdEndDate(e.target.value)}
                            required={earlyBirdEnabled}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </TabsContent>
          
          <TabsContent value="stream" className="space-y-4 pt-4">
            <div className="grid gap-4">
              <div className="grid gap-2">
                <Label htmlFor="streamUrl">Stream URL</Label>
                <Input
                  id="streamUrl"
                  type="url"
                  placeholder="URL for live stream (YouTube, Zoom, etc.)"
                  value={streamUrl}
                  onChange={(e) => setStreamUrl(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  Enter the URL where attendees can access the live stream
                </p>
              </div>
              
              <div className="flex items-center gap-2">
                <Checkbox 
                  id="isIframeStream" 
                  checked={isIframeStream}
                  onCheckedChange={(checked) => setIsIframeStream(checked as boolean)}
                />
                <Label htmlFor="isIframeStream" className="cursor-pointer">Embed stream in an iframe</Label>
              </div>
              
              <div className="grid gap-2">
                <Label htmlFor="streamInstructions">Stream Instructions</Label>
                <Textarea
                  id="streamInstructions"
                  placeholder="Instructions for attendees to join the stream"
                  value={streamInstructions}
                  onChange={(e) => setStreamInstructions(e.target.value)}
                  className="min-h-[100px]"
                />
                <p className="text-xs text-muted-foreground">
                  Provide details on how to access the stream, requirements, etc.
                </p>
              </div>
            </div>
          </TabsContent>
          
          <TabsContent value="media" className="space-y-4 pt-4">
            <div className="grid gap-4">
              <div className="grid gap-2">
                <Label htmlFor="bannerImage">Banner Image</Label>
                <div className="flex items-center gap-4">
                  {event?.banner_image_url && !bannerImageFile && (
                    <div className="w-16 h-10 bg-gray-100 rounded overflow-hidden">
                      <img 
                        src={event.banner_image_url} 
                        alt="Current banner image" 
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  {bannerImageFile && (
                    <div className="relative w-16 h-10">
                      <div className="w-16 h-10 bg-gray-100 rounded flex items-center justify-center">
                        <Check className="h-6 w-6 text-green-500" />
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute -top-2 -right-2 h-5 w-5 rounded-full bg-gray-200"
                        onClick={() => setBannerImageFile(null)}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  )}
                  <Input
                    id="bannerImage"
                    type="file"
                    className="max-w-xs"
                    onChange={(e) => e.target.files && setBannerImageFile(e.target.files[0])}
                    accept="image/*"
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  Banner image for event header (recommended: 1920x600px)
                </p>
              </div>
              
              <div className="grid gap-2">
                <Label htmlFor="thumbnailImage">Thumbnail Image</Label>
                <div className="flex items-center gap-4">
                  {event?.thumbnail_image_url && !thumbnailImageFile && (
                    <div className="w-16 h-10 bg-gray-100 rounded overflow-hidden">
                      <img 
                        src={event.thumbnail_image_url} 
                        alt="Current thumbnail image" 
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  {thumbnailImageFile && (
                    <div className="relative w-16 h-10">
                      <div className="w-16 h-10 bg-gray-100 rounded flex items-center justify-center">
                        <Check className="h-6 w-6 text-green-500" />
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute -top-2 -right-2 h-5 w-5 rounded-full bg-gray-200"
                        onClick={() => setThumbnailImageFile(null)}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  )}
                  <Input
                    id="thumbnailImage"
                    type="file"
                    className="max-w-xs"
                    onChange={(e) => e.target.files && setThumbnailImageFile(e.target.files[0])}
                    accept="image/*"
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  Thumbnail for event listings (recommended: 640x360px)
                </p>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
      <DialogFooter>
        <DialogClose asChild>
          <Button type="button" variant="outline" disabled={isSubmitting}>
            Cancel
          </Button>
        </DialogClose>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              {event ? 'Updating...' : 'Adding...'}
            </>
          ) : (
            buttonText
          )}
        </Button>
      </DialogFooter>
    </form>
  );
};

export default EventsPage;
