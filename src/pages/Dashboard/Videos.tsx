import { useState, useEffect } from "react";
import { Plus, Search, Pencil, Trash2, X, Check, Play, ToggleLeft, ToggleRight, Eye, ThumbsUp, MessagesSquare, ChevronDown } from "lucide-react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Command, CommandInput, CommandList, CommandEmpty, CommandGroup, CommandItem } from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useQuery } from "@tanstack/react-query";
import { ForumSelector } from "@/components/Forums/ForumSelector";

import { Video, CreateVideoData, UpdateVideoData, videosService } from "@/services/videos.service";
import { forumsService, Forum } from "@/services/forums.service";
import { doctorsService, Doctor } from "@/services/doctors.service";

// Add a helper function to ensure tags are always handled as arrays
const parseTags = (tags: string | string[]): string[] => {
  if (Array.isArray(tags)) {
    return tags;
  }
  
  try {
    // If it's a string like '["tag1","tag2"]', parse it
    return JSON.parse(tags);
  } catch (e) {
    // If parsing fails, fall back to empty array
    console.error('Failed to parse tags:', tags);
    return [];
  }
};

const VideosPage = () => {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentVideo, setCurrentVideo] = useState<Video | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isPreviewDialogOpen, setIsPreviewDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);

  useEffect(() => {
    loadVideos();
  }, []);

  const loadVideos = async () => {
    setLoading(true);
    try {
      const result = await videosService.list();
      // Process videos to ensure tags are arrays
      const processedVideos = result.map(video => ({
        ...video,
        tags: parseTags(video.tags as any)
      }));
      setVideos(processedVideos);
    } catch (error) {
      console.error("Error loading videos:", error);
      toast({
        title: "Error",
        description: "Failed to load videos. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleToggleActive = (id: string) => {
    setVideos(
      videos.map((video) =>
        video.id === id ? { ...video, isActive: !video.isActive } : video
      )
    );
    const video = videos.find((video) => video.id === id);
    if (video) {
      toast({
        title: video.isActive ? "Video deactivated" : "Video activated",
        description: `"${video.title}" has been ${video.isActive ? "deactivated" : "activated"}.`,
      });
    }
  };

  const handleAddVideo = async (videoData: CreateVideoData) => {
    setIsSubmitting(true);
    try {
      const newVideo = await videosService.create(videoData);
      if (newVideo) {
        setVideos([...videos, newVideo]);
        toast({
          title: "Video added",
          description: `"${newVideo.title}" has been added successfully.`,
        });
        setIsAddDialogOpen(false);
      }
    } catch (error) {
      console.error("Error adding video:", error);
      toast({
        title: "Error",
        description: "Failed to add video. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateVideo = async (videoData: UpdateVideoData) => {
    setIsSubmitting(true);
    try {
      const updatedVideo = await videosService.update(videoData);
      if (updatedVideo) {
        setVideos(
          videos.map((v) => (v.id === updatedVideo.id ? updatedVideo : v))
        );
        toast({
          title: "Video updated",
          description: `"${updatedVideo.title}" has been updated successfully.`,
        });
        setIsEditDialogOpen(false);
        setCurrentVideo(null);
      }
    } catch (error) {
      console.error(`Error updating video with id ${videoData.id}:`, error);
      toast({
        title: "Error",
        description: "Failed to update video. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteVideo = (video: Video) => {
    setCurrentVideo(video);
    setIsDeleteDialogOpen(true);
  };

  const confirmDeleteVideo = async () => {
    if (currentVideo) {
      try {
        await videosService.delete(currentVideo.id);
        setVideos(videos.filter((v) => v.id !== currentVideo.id));
        toast({
          title: "Video deleted",
          description: `"${currentVideo.title}" has been deleted successfully.`,
        });
      } catch (error) {
        console.error(`Error deleting video with id ${currentVideo.id}:`, error);
        toast({
          title: "Error",
          description: "Failed to delete video. Please try again.",
          variant: "destructive",
        });
      } finally {
        setIsDeleteDialogOpen(false);
        setCurrentVideo(null);
      }
    }
  };

  const handlePreviewVideo = (id: number) => {
    const videoToPreview = videos.find((v) => v.id === id);
    if (videoToPreview) {
      setCurrentVideo(videoToPreview);
      setIsPreviewDialogOpen(true);
    }
  };

  const getVideoEmbedUrl = (video: Video): string => {
    if (video.video_type === 'youtube') {
      // Convert YouTube watch URL to embed URL
      const videoId = video.video_url.match(/(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/);
      return videoId ? `https://www.youtube.com/embed/${videoId[1]}` : video.video_url;
    } else if (video.video_type === 'vimeo') {
      // Convert Vimeo URL to embed URL
      const vimeoId = video.video_url.match(/vimeo\.com\/([0-9]+)/);
      return vimeoId ? `https://player.vimeo.com/video/${vimeoId[1]}` : video.video_url;
    }
    return video.video_url;
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    }).format(date);
  };

  const filteredVideos = videos.filter((video) =>
    video.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Videos</h2>
          <p className="text-muted-foreground">
            Manage educational videos for your platform.
          </p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-1">
              <Plus className="h-4 w-4" /> Add Video
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <VideoForm 
              onSubmit={handleAddVideo} 
              buttonText="Add Video" 
              isSubmitting={isSubmitting}
            />
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex items-center gap-2">
        <Search className="h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search videos..."
          className="max-w-sm"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <Button variant="outline" onClick={loadVideos}>
          Refresh
        </Button>
      </div>

      <div className="border rounded-md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead className="hidden md:table-cell">Author</TableHead>
              <TableHead className="hidden md:table-cell">Type</TableHead>
              <TableHead className="hidden md:table-cell">Views</TableHead>
              <TableHead>Engagement</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-10">
                  Loading videos...
                </TableCell>
              </TableRow>
            ) : filteredVideos.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-6 text-muted-foreground">
                  No videos found
                </TableCell>
              </TableRow>
            ) : (
              filteredVideos.map((video) => (
                <TableRow key={video.id}>
                  <TableCell>
                    <div>
                      <div className="font-medium">{video.title}</div>
                      <div className="text-sm text-muted-foreground line-clamp-1">
                        {video.description}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    {video.doctor?.name || "Unknown"}
                  </TableCell>
                  <TableCell className="hidden md:table-cell capitalize">
                    {video.video_type}
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    {video.views.toLocaleString()}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      <span className="flex items-center gap-1">
                        <ThumbsUp className="h-4 w-4 text-muted-foreground" />
                        {video.likes_count}
                      </span>
                      <span className="flex items-center gap-1">
                        <MessagesSquare className="h-4 w-4 text-muted-foreground" />
                        {video.comments_count}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handlePreviewVideo(video.id)}
                      >
                        <Play className="h-4 w-4" />
                      </Button>
                      <Dialog open={isEditDialogOpen && currentVideo?.id === video.id} onOpenChange={(open) => {
                        if (!open) {
                          setIsEditDialogOpen(false);
                          setCurrentVideo(null);
                        }
                      }}>
                        <DialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setCurrentVideo(video);
                              setIsEditDialogOpen(true);
                            }}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-[600px]">
                          <VideoForm
                            video={currentVideo}
                            onSubmit={handleUpdateVideo}
                            buttonText="Update Video"
                            isSubmitting={isSubmitting}
                          />
                        </DialogContent>
                      </Dialog>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive"
                        onClick={() => handleDeleteVideo(video)}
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
              Are you sure you want to delete the video "{currentVideo?.title}"? This
              action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground"
              onClick={confirmDeleteVideo}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={isPreviewDialogOpen} onOpenChange={setIsPreviewDialogOpen}>
        <DialogContent className="sm:max-w-[800px]">
          <DialogHeader>
            <DialogTitle>Video Preview</DialogTitle>
            <DialogDescription>
              {currentVideo?.title}
            </DialogDescription>
          </DialogHeader>
          {currentVideo && (
            <div className="py-4">
              <div className="aspect-video bg-black rounded-md overflow-hidden">
                <iframe
                  className="w-full h-full"
                  src={getVideoEmbedUrl(currentVideo)}
                  title={currentVideo.title}
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                ></iframe>
              </div>
              <div className="mt-4">
                <h3 className="text-lg font-semibold">{currentVideo.title}</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  {currentVideo.description}
                </p>
                <div className="grid grid-cols-2 gap-4 mt-4">
                  <div>
                    <p className="text-sm font-medium">Author</p>
                    <p className="text-sm text-muted-foreground">
                      {currentVideo.doctor?.name || "Unknown"}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Published</p>
                    <p className="text-sm text-muted-foreground">
                      {formatDate(currentVideo.created_at)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Type</p>
                    <p className="text-sm text-muted-foreground capitalize">
                      {currentVideo.video_type}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Views</p>
                    <p className="text-sm text-muted-foreground">
                      {currentVideo.views.toLocaleString()}
                    </p>
                  </div>
                </div>

                {currentVideo.tags && currentVideo.tags.length > 0 && (
                  <div className="mt-4">
                    <p className="text-sm font-medium mb-1">Tags</p>
                    <div className="flex flex-wrap gap-1">
                      {currentVideo.tags.map((tag, index) => (
                        <Badge key={index} variant="secondary">{tag}</Badge>
                      ))}
                    </div>
                  </div>
                )}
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
    </div>
  );
};

interface VideoFormProps {
  video?: Video;
  onSubmit: (video: CreateVideoData | UpdateVideoData) => void;
  buttonText: string;
  isSubmitting?: boolean;
}

const VideoForm = ({ video, onSubmit, buttonText, isSubmitting = false }: VideoFormProps) => {
  const [title, setTitle] = useState(video?.title || "");
  const [description, setDescription] = useState(video?.description || "");
  const [videoType, setVideoType] = useState<'youtube' | 'vimeo' | 'cdn'>(
    video?.video_type || "youtube"
  );
  const [videoUrl, setVideoUrl] = useState(video?.video_url || "");
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [tagsInput, setTagsInput] = useState(() => {
    // Ensure tags are handled as array when initializing
    const tags = video ? parseTags(video.tags as any) : [];
    return tags.join(", ");
  });
  const [selectedForumId, setSelectedForumId] = useState<number | null>(video?.forum_id || null);
  const [selectedDoctorId, setSelectedDoctorId] = useState<number | null>(video?.doctor_id || null);
  const [doctorsSearchQuery, setDoctorsSearchQuery] = useState('');
  const [debouncedDoctorsSearch, setDebouncedDoctorsSearch] = useState('');

  // Update form fields when video prop changes or on initial load
  useEffect(() => {
    if (video) {
      setTitle(video.title || "");
      setDescription(video.description || "");
      setVideoType(video.video_type || "youtube");
      setVideoUrl(video.video_url || "");
      setThumbnailFile(null);
      setTagsInput(video.tags ? parseTags(video.tags as any).join(", ") : "");
      setSelectedForumId(video.forum_id || null);
      setSelectedDoctorId(video.doctor_id || null);
      setDoctorsSearchQuery('');
    } else {
      // Reset to defaults for new video
      setTitle("");
      setDescription("");
      setVideoType("youtube");
      setVideoUrl("");
      setThumbnailFile(null);
      setTagsInput("");
      setSelectedForumId(null);
      setSelectedDoctorId(null);
      setDoctorsSearchQuery('');
    }
  }, [video]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedDoctorsSearch(doctorsSearchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [doctorsSearchQuery]);

  // Fetch doctors list (optional)
  const { data: doctors = [], isLoading: isLoadingDoctors } = useQuery<Doctor[], Error>({
    queryKey: ['doctors', debouncedDoctorsSearch],
    queryFn: () => doctorsService.list({ search: debouncedDoctorsSearch }),
    enabled: debouncedDoctorsSearch !== '' || selectedDoctorId !== null,
  });
  
  // Get selected doctor details
  const selectedDoctor = doctors.find(doctor => doctor.id === selectedDoctorId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Check if forum is selected since it's mandatory
    if (!selectedForumId) {
      alert("Please select a forum for this video.");
      return;
    }
    
    // Process tags from comma-separated string to array
    const tags = tagsInput.split(',').map(tag => tag.trim()).filter(tag => tag !== '');
    
    if (video) {
      // Update existing video
      const updateData: UpdateVideoData = {
        id: video.id,
        title,
        description,
        video_type: videoType,
        video_url: videoUrl,
        tags,
        forum_id: selectedForumId,
        doctor_id: selectedDoctorId || undefined,
        thumbnail_file: thumbnailFile || undefined
      };
      onSubmit(updateData);
    } else {
      // Create new video
      const createData: CreateVideoData = {
        title,
        description,
        video_type: videoType,
        video_url: videoUrl,
        tags,
        forum_id: selectedForumId,
        doctor_id: selectedDoctorId || undefined,
        thumbnail_file: thumbnailFile || undefined
      };
      onSubmit(createData);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <DialogHeader>
        <DialogTitle>{video ? "Edit Video" : "Add Video"}</DialogTitle>
        <DialogDescription>
          {video ? "Update video details" : "Add a new educational video to the platform."}
        </DialogDescription>
      </DialogHeader>
      <div className="py-4">
        <Tabs defaultValue="details">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="details">Basic Details</TabsTrigger>
            <TabsTrigger value="media">Media & Tags</TabsTrigger>
            <TabsTrigger value="assignment">Assignment</TabsTrigger>
          </TabsList>
          <TabsContent value="details" className="space-y-4 pt-4">
            <div className="grid gap-4">
              <div className="grid gap-2">
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  placeholder="Video title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Brief description for the video"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                  className="min-h-[100px]"
                />
              </div>
            </div>
          </TabsContent>
          <TabsContent value="media" className="space-y-4 pt-4">
            <div className="grid gap-4">
              <div className="grid gap-2">
                <Label htmlFor="videoType">Video Source</Label>
                <Select 
                  value={videoType} 
                  onValueChange={(val: 'youtube' | 'vimeo' | 'cdn') => setVideoType(val)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select video source" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="youtube">YouTube</SelectItem>
                    <SelectItem value="vimeo">Vimeo</SelectItem>
                    <SelectItem value="cdn">CDN / Custom URL</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="grid gap-2">
                <Label htmlFor="videoUrl">Video URL</Label>
                <Input
                  id="videoUrl"
                  placeholder={`Enter ${videoType} video URL`}
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  required
                />
                <p className="text-xs text-muted-foreground">
                  {videoType === "youtube" 
                    ? "Enter a valid YouTube URL (e.g., https://www.youtube.com/watch?v=...)" 
                    : videoType === "vimeo"
                    ? "Enter a valid Vimeo URL (e.g., https://vimeo.com/...)"
                    : "Enter the URL of your hosted video"}
                </p>
              </div>
              
              <div className="grid gap-2">
                <Label htmlFor="tags">Tags (comma-separated)</Label>
                <Input
                  id="tags"
                  placeholder="medical, education, cardiology"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                />
              </div>
              
              <div className="grid gap-2">
                <Label htmlFor="thumbnail">Thumbnail Image</Label>
                <div className="flex items-center gap-4">
                  {video?.thumbnail && !thumbnailFile && (
                    <div className="relative w-16 h-10 overflow-hidden rounded">
                      <img 
                        src={video.thumbnail.startsWith('http') ? video.thumbnail : `${import.meta.env.VITE_API_BASE_URL}/${video.thumbnail}`} 
                        alt="Current thumbnail"
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = 'https://placehold.co/320x180?text=No+Image';
                        }}
                      />
                    </div>
                  )}
                  {thumbnailFile && (
                    <div className="relative w-16 h-10">
                      <div className="w-16 h-10 bg-gray-100 rounded flex items-center justify-center">
                        <Check className="h-6 w-6 text-green-500" />
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute -top-2 -right-2 h-5 w-5 rounded-full bg-gray-200"
                        onClick={() => setThumbnailFile(null)}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  )}
                  <Input
                    id="thumbnail"
                    type="file"
                    className="max-w-xs"
                    onChange={(e) => e.target.files && setThumbnailFile(e.target.files[0])}
                    accept="image/*"
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  Recommended dimensions: 1280x720px (16:9 aspect ratio)
                </p>
              </div>
            </div>
          </TabsContent>
          <TabsContent value="assignment" className="space-y-4 pt-4">
            <div className="grid gap-4">
              {/* Forum Selection (Required) */}
              <ForumSelector
                selectedForumId={selectedForumId}
                onChange={setSelectedForumId}
                required={true}
                label="Forum"
                helpText="The forum is mandatory and will be used as the author for this video."
              />
              
              {/* Doctor Selection (Optional) */}
              <div className="grid gap-2">
                <Label htmlFor="doctorId">Doctor (Optional)</Label>
                <div className="space-y-2">
                  <Command className="border rounded-md">
                    <div className="flex items-center border-b px-3">
                      <Search className="h-4 w-4 text-muted-foreground mr-2" />
                      <CommandInput 
                        placeholder="Search doctors..." 
                        className="border-0 focus:ring-0 px-0 h-9" 
                        value={doctorsSearchQuery}
                        onValueChange={setDoctorsSearchQuery}
                      />
                    </div>
                    <CommandList>
                      <CommandEmpty>
                        {isLoadingDoctors ? 'Loading doctors...' : 'No doctors found.'}
                      </CommandEmpty>
                      <CommandGroup>
                        {doctors.map((doctor) => (
                          <CommandItem 
                            key={doctor.id}
                            onSelect={() => setSelectedDoctorId(doctor.id)}
                            className="flex items-center justify-between gap-2 cursor-pointer"
                          >
                            <div className="flex items-center gap-2">
                              {doctor.profile_image && (
                                <div className="h-6 w-6 rounded-full overflow-hidden">
                                  <img 
                                    src={doctor.profile_image} 
                                    alt={doctor.name} 
                                    className="h-full w-full object-cover"
                                    onError={(e) => {
                                      (e.target as HTMLImageElement).src = 'https://placehold.co/24x24?text=D';
                                    }}
                                  />
                                </div>
                              )}
                              <span>{doctor.name}</span>
                            </div>
                            {selectedDoctorId === doctor.id && (
                              <Check className="h-4 w-4 text-primary" />
                            )}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                  {selectedDoctor && (
                    <div className="flex items-center gap-2 p-2 bg-muted rounded-md">
                      {selectedDoctor.profile_image && (
                        <div className="h-8 w-8 rounded-full overflow-hidden">
                          <img 
                            src={selectedDoctor.profile_image} 
                            alt={selectedDoctor.name} 
                            className="h-full w-full object-cover"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = 'https://placehold.co/32x32?text=D';
                            }}
                          />
                        </div>
                      )}
                      <div>
                        <div className="font-medium">{selectedDoctor.name}</div>
                        {selectedDoctor.speciality && (
                          <div className="text-xs text-muted-foreground">
                            {selectedDoctor.speciality}
                          </div>
                        )}
                      </div>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="ml-auto" 
                        onClick={() => setSelectedDoctorId(null)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                  <p className="text-xs text-muted-foreground">
                    Doctor selection is optional. If not selected, the forum will be the sole author.
                  </p>
                </div>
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
              {video ? 'Updating...' : 'Adding...'}
            </>
          ) : (
            buttonText
          )}
        </Button>
      </DialogFooter>
    </form>
  );
};

export default VideosPage;
