import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Bell, 
  Plus, 
  Search, 
  Filter, 
  Trash2, 
  Edit, 
  Send,
  Calendar,
  CheckCircle,
  Clock
} from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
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
} from '@/components/ui/alert-dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Notification, notificationsService } from '@/services/notifications.service';

const NotificationsPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [contentTypeFilter, setContentTypeFilter] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [notificationToDelete, setNotificationToDelete] = useState<number | null>(null);

  useEffect(() => {
    fetchNotifications();
  }, [contentTypeFilter, statusFilter]);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const params: {
        search?: string;
        content_type?: string;
        is_sent?: boolean;
      } = {};

      if (searchQuery) {
        params.search = searchQuery;
      }

      if (contentTypeFilter) {
        params.content_type = contentTypeFilter;
      }

      if (statusFilter) {
        params.is_sent = statusFilter === 'sent';
      }

      const data = await notificationsService.list(params);
      setNotifications(data);
    } catch (error) {
      console.error('Error fetching notifications:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to load notifications. Please try again.',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchNotifications();
  };

  const handleDeleteNotification = async () => {
    if (!notificationToDelete) return;

    try {
      await notificationsService.delete(notificationToDelete);
      setNotifications(notifications.filter(n => n.id !== notificationToDelete));
      toast({
        title: 'Success',
        description: 'Notification deleted successfully',
      });
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to delete notification',
      });
    } finally {
      setNotificationToDelete(null);
    }
  };

  const handleSendNow = async (id: number) => {
    try {
      const updatedNotification = await notificationsService.sendNow(id);
      
      if (updatedNotification) {
        setNotifications(notifications.map(n => 
          n.id === id ? { ...n, is_sent: true } : n
        ));
        
        toast({
          title: 'Success',
          description: 'Notification sent successfully',
        });
      }
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to send notification',
      });
    }
  };

  const getContentTypeLabel = (type: string) => {
    switch(type) {
      case 'video': return 'Video';
      case 'case': return 'Case';
      case 'article': return 'Article';
      case 'event': return 'Event';
      case 'forum': return 'Forum';
      case 'survey': return 'Survey';
      default: return type;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center">
          <Bell className="h-6 w-6 mr-2" />
          <h1 className="text-2xl font-bold">Notifications</h1>
        </div>
        <Button onClick={() => navigate('/dashboard/notifications/create')}>
          <Plus className="h-4 w-4 mr-2" />
          Create Notification
        </Button>
      </div>

      {/* Filters and Search */}
      <div className="flex flex-col md:flex-row gap-4">
        <form onSubmit={handleSearch} className="flex flex-1 gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search notifications..."
              className="pl-8"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Button type="submit">Search</Button>
        </form>

        <div className="flex gap-2">
          <Select
            value={contentTypeFilter}
            onValueChange={setContentTypeFilter}
          >
            <SelectTrigger className="w-full md:w-[150px]">
              <SelectValue placeholder="Content Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">All Types</SelectItem>
              <SelectItem value="video">Videos</SelectItem>
              <SelectItem value="case">Cases</SelectItem>
              <SelectItem value="article">Articles</SelectItem>
              <SelectItem value="event">Events</SelectItem>
              <SelectItem value="forum">Forums</SelectItem>
              <SelectItem value="survey">Surveys</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={statusFilter}
            onValueChange={setStatusFilter}
          >
            <SelectTrigger className="w-full md:w-[150px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">All Status</SelectItem>
              <SelectItem value="sent">Sent</SelectItem>
              <SelectItem value="scheduled">Scheduled</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Notifications List */}
      {loading ? (
        <div className="flex justify-center py-8">
          <p>Loading notifications...</p>
        </div>
      ) : notifications.length === 0 ? (
        <Card className="bg-muted/40">
          <CardContent className="flex flex-col items-center justify-center py-10 text-center">
            <Bell className="h-10 w-10 mb-4 text-muted-foreground" />
            <h3 className="text-lg font-semibold mb-2">No notifications found</h3>
            <p className="text-muted-foreground max-w-md">
              {searchQuery || contentTypeFilter || statusFilter 
                ? "Try adjusting your filters or search query."
                : "Create your first notification to get started."
              }
            </p>
            {!searchQuery && !contentTypeFilter && !statusFilter && (
              <Button 
                className="mt-4" 
                onClick={() => navigate('/dashboard/notifications/create')}
              >
                <Plus className="h-4 w-4 mr-2" />
                Create Notification
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {notifications.map((notification) => (
            <Card key={notification.id} className="overflow-hidden">
              <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle>{notification.title}</CardTitle>
                    <CardDescription className="mt-1 line-clamp-2">
                      {notification.content}
                    </CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Badge variant={notification.is_sent ? "default" : "outline"} className="flex items-center">
                      {notification.is_sent ? (
                        <>
                          <CheckCircle className="h-3 w-3 mr-1" /> Sent
                        </>
                      ) : (
                        <>
                          <Clock className="h-3 w-3 mr-1" /> Scheduled
                        </>
                      )}
                    </Badge>
                    <Badge variant="secondary" className="capitalize">
                      {getContentTypeLabel(notification.content_type)}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pb-2">
                <div className="flex items-center text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4 mr-1" />
                  {notification.is_sent 
                    ? `Sent on ${formatDate(notification.updated_at)}`
                    : `Scheduled for ${formatDate(notification.scheduled_at)}`
                  }
                </div>
              </CardContent>
              <CardFooter className="flex justify-end pt-2">
                {!notification.is_sent && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="mr-2"
                    onClick={() => handleSendNow(notification.id)}
                  >
                    <Send className="h-4 w-4 mr-2" />
                    Send Now
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  className="mr-2"
                  onClick={() => navigate(`/dashboard/notifications/${notification.id}`)}
                >
                  <Edit className="h-4 w-4 mr-2" />
                  Edit
                </Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setNotificationToDelete(notification.id)}
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Confirm Deletion</AlertDialogTitle>
                      <AlertDialogDescription>
                        Are you sure you want to delete this notification? This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel onClick={() => setNotificationToDelete(null)}>
                        Cancel
                      </AlertDialogCancel>
                      <AlertDialogAction onClick={handleDeleteNotification}>
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default NotificationsPage; 