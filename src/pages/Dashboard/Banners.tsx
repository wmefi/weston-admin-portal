import { useState, useEffect } from "react";
import { Plus, Search, Pencil, Trash2, X, Check, ToggleLeft, ToggleRight, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ChunkedFileUpload } from "@/components/ui/chunked-file-upload";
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
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/components/ui/use-toast";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { bannersService, Banner, CreateBannerData, UpdateBannerData } from "@/services/banners.service";

const BannersPage = () => {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [banners, setBanners] = useState<Banner[]>([]);
  const [currentBanner, setCurrentBanner] = useState<Banner | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isPreviewDialogOpen, setIsPreviewDialogOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);

  useEffect(() => {
    loadBanners();
  }, []);

  const loadBanners = async () => {
    try {
      setIsLoading(true);
      const data = await bannersService.list();
      console.log('Loaded banners:', data);
      
      // Ensure we have an array before setting state
      if (Array.isArray(data)) {
        setBanners(data);
      } else {
        console.error('Expected array of banners but got:', data);
        setBanners([]);
        toast({
          title: "Data Error",
          description: "Received unexpected data format from server.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Error loading banners:', error);
      setBanners([]);
      toast({
        title: "Error",
        description: "Failed to load banners. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleActive = async (id: number) => {
    try {
      const updatedBanner = await bannersService.toggleStatus(id);
      
      // Make sure banners is an array before mapping
      if (Array.isArray(banners)) {
        setBanners(
          banners.map((banner) =>
            banner.id === id ? updatedBanner : banner
          )
        );
      } else {
        // Refresh all banners if current state is not an array
        loadBanners();
      }
      
      toast({
        title: "Success",
        description: `Banner has been ${updatedBanner.is_active ? "activated" : "deactivated"}.`,
      });
    } catch (error) {
      console.error('Error toggling banner status:', error);
      toast({
        title: "Error",
        description: "Failed to update banner status. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleAddBanner = async (data: CreateBannerData) => {
    setIsSubmitting(true);
    try {
      await bannersService.create(data);
      toast({
        title: "Success",
        description: "Banner has been added successfully.",
      });
      setIsAddDialogOpen(false);
      loadBanners();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to add banner. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateBanner = async (data: UpdateBannerData) => {
    setIsSubmitting(true);
    try {
      await bannersService.update(data);
      toast({
        title: "Success",
        description: "Banner has been updated successfully.",
      });
      setIsEditDialogOpen(false);
      setCurrentBanner(null);
      loadBanners();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update banner. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteBanner = (id: number) => {
    if (!Array.isArray(banners)) {
      console.error('Banners is not an array:', banners);
      return;
    }
    
    const bannerToDelete = banners.find((b) => b.id === id);
    if (bannerToDelete) {
      setCurrentBanner(bannerToDelete);
      setIsDeleteDialogOpen(true);
    } else {
      console.error(`Banner with id ${id} not found`);
    }
  };

  const confirmDeleteBanner = async () => {
    if (currentBanner) {
      try {
        await bannersService.delete(currentBanner.id);
        toast({
          title: "Success",
          description: "Banner has been deleted successfully.",
        });
        loadBanners();
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to delete banner. Please try again.",
          variant: "destructive",
        });
      } finally {
        setIsDeleteDialogOpen(false);
        setCurrentBanner(null);
      }
    }
  };

  const handlePreviewBanner = (id: number) => {
    if (!Array.isArray(banners)) {
      console.error('Banners is not an array:', banners);
      return;
    }
    
    const bannerToPreview = banners.find((b) => b.id === id);
    if (bannerToPreview) {
      setCurrentBanner(bannerToPreview);
      setIsPreviewDialogOpen(true);
    } else {
      console.error(`Banner with id ${id} not found for preview`);
    }
  };

  // Safely create filtered banners only if banners is an array
  const filteredBanners = Array.isArray(banners) 
    ? banners.filter((banner) => 
        banner.title.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Banners</h2>
          <p className="text-muted-foreground">
            Manage promotional banners displayed on your platform.
          </p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-1">
              <Plus className="h-4 w-4" /> Add Banner
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px] max-h-[85vh] overflow-y-auto">
            <BannerForm 
              onSubmit={handleAddBanner} 
              buttonText="Add Banner" 
              isSubmitting={isSubmitting}
            />
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex items-center gap-2">
        <Search className="h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search banners..."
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
              <TableHead className="hidden md:table-cell">Position</TableHead>
              <TableHead className="hidden md:table-cell">Priority</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Home</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-6">
                  Loading...
                </TableCell>
              </TableRow>
            ) : filteredBanners.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-6 text-muted-foreground">
                  No banners found
                </TableCell>
              </TableRow>
            ) : (
              filteredBanners.map((banner) => (
                <TableRow key={banner.id}>
                  <TableCell className="font-medium">{banner.title}</TableCell>
                  <TableCell className="hidden md:table-cell">{banner.position}</TableCell>
                  <TableCell className="hidden md:table-cell">{banner.priority}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Badge
                        variant={banner.is_active ? "default" : "outline"}
                        className={banner.is_active ? "bg-green-500" : ""}
                      >
                        {banner.is_active ? "Active" : "Inactive"}
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => handleToggleActive(banner.id)}
                      >
                        {banner.is_active ? (
                          <ToggleRight className="h-5 w-5 text-green-500" />
                        ) : (
                          <ToggleLeft className="h-5 w-5 text-gray-400" />
                        )}
                      </Button>
                    </div>
                  </TableCell>
                  <TableCell>
                    {banner.is_homepage ? (
                      <Badge variant="secondary" className="bg-blue-100 text-blue-800 border-blue-200">
                        Yes
                      </Badge>
                    ) : (
                      <Badge variant="outline">No</Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handlePreviewBanner(banner.id)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Dialog open={isEditDialogOpen && currentBanner?.id === banner.id} onOpenChange={(open) => {
                        if (!open) {
                          setIsEditDialogOpen(false);
                          setCurrentBanner(null);
                        }
                      }}>
                        <DialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setCurrentBanner(banner);
                              setIsEditDialogOpen(true);
                            }}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-[600px] max-h-[85vh] overflow-y-auto">
                          <BannerForm
                            banner={currentBanner}
                            onSubmit={handleUpdateBanner}
                            buttonText="Update Banner"
                            isSubmitting={isSubmitting}
                          />
                        </DialogContent>
                      </Dialog>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeleteBanner(banner.id)}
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
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the
              banner "{currentBanner?.title}".
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDeleteBanner}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={isPreviewDialogOpen} onOpenChange={setIsPreviewDialogOpen}>
        <DialogContent className="sm:max-w-[700px] max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Banner Preview</DialogTitle>
            <DialogDescription>
              This is how the banner will appear on the site
            </DialogDescription>
          </DialogHeader>
          {currentBanner && (
            <div className="py-4">
              <div className="relative rounded-lg overflow-hidden border bg-card text-card-foreground shadow">
                <div className="aspect-[16/5] bg-gray-100 flex items-center justify-center">
                  <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-transparent"></div>
                  <div className="px-6 py-4 z-10 max-w-[60%]">
                    <h3 className="text-xl font-bold mb-2">{currentBanner.title}</h3>
                    <p className="text-sm text-gray-700 mb-4">{currentBanner.description}</p>
                    <Button size="sm" className={currentBanner.action_type === "button" ? "bg-primary" : "bg-transparent text-primary hover:bg-gray-100"}>
                      {currentBanner.action_type === "button" ? "Learn More" : "Read More →"}
                    </Button>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 mt-4 gap-4">
                <div>
                  <p className="text-sm font-medium">Status</p>
                  <p className="text-sm text-muted-foreground">
                    {currentBanner.is_active ? "Active" : "Inactive"}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium">Target URL</p>
                  <p className="text-sm text-muted-foreground truncate">
                    {currentBanner.target_url}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium">Position</p>
                  <p className="text-sm text-muted-foreground">
                    {currentBanner.position}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium">Priority</p>
                  <p className="text-sm text-muted-foreground">
                    {currentBanner.priority}
                  </p>
                </div>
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

interface BannerFormProps {
  banner?: Banner;
  onSubmit: (data: CreateBannerData | UpdateBannerData) => void;
  buttonText: string;
  isSubmitting?: boolean;
}

const BannerForm = ({ banner, onSubmit, buttonText, isSubmitting = false }: BannerFormProps) => {
  const { toast } = useToast();
  const [title, setTitle] = useState(banner?.title || "");
  const [description, setDescription] = useState(banner?.description || "");
  const [actionType, setActionType] = useState(banner?.action_type || "url"); // Default to "url"
  const [targetUrl, setTargetUrl] = useState(banner?.target_url || "");
  const [isActive, setIsActive] = useState(banner?.is_active ?? true);
  const [isHomepage, setIsHomepage] = useState(banner?.is_homepage ?? false);
  const [position, setPosition] = useState(banner?.position || 1);
  const [priority, setPriority] = useState(banner?.priority || 1);
  const [uploadedImageFilename, setUploadedImageFilename] = useState<string | null>(null);
  const [isImageUploaded, setIsImageUploaded] = useState(!!banner?.image);
  const [uploadInProgress, setUploadInProgress] = useState(false);

  // Update the handleSubmit function to check for upload status
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Check if an upload is in progress
    if (uploadInProgress) {
      toast({
        title: "Upload in progress",
        description: "Please wait for the image upload to complete before submitting.",
        variant: "destructive",
      });
      return;
    }

    // If this is a new banner (no banner prop) and no image has been uploaded
    if (!banner?.image && !uploadedImageFilename) {
      toast({
        title: "Error",
        description: "Please upload an image for the banner.",
        variant: "destructive",
      });
      return;
    }

    const formData = {
      ...(banner ? { id: banner.id } : {}),
      title,
      description,
      action_type: actionType,
      target_url: targetUrl,
      is_active: isActive,
      is_homepage: isHomepage,
      position,
      priority,
      // Use the uploaded filename as the image reference
      image_filename: uploadedImageFilename
    };
    
    onSubmit(formData as any);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <DialogHeader>
        <DialogTitle>{buttonText}</DialogTitle>
        <DialogDescription>
          Add a new promotional banner to your platform.
        </DialogDescription>
      </DialogHeader>

      <Tabs defaultValue="details" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="details">Details</TabsTrigger>
          <TabsTrigger value="display">Display</TabsTrigger>
        </TabsList>

        <TabsContent value="details" className="space-y-4 pt-4">
          <div className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter banner title"
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Enter banner description (optional)"
              />
              <p className="text-xs text-muted-foreground">
                Optional: Add a description for this banner
              </p>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="actionType">Action Type</Label>
              <Select value={actionType} onValueChange={setActionType}>
                <SelectTrigger>
                  <SelectValue placeholder="Select action type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="url">URL</SelectItem>
                  <SelectItem value="button">Button</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="targetUrl">Target URL</Label>
              <Input
                id="targetUrl"
                value={targetUrl}
                onChange={(e) => setTargetUrl(e.target.value)}
                placeholder="Enter target URL"
                required
              />
            </div>
            <div className="grid gap-2">
              <ChunkedFileUpload
                endpoint="admin/upload/banner-image"
                accept="image/*"
                maxSizeMB={50}
                label="Banner Image"
                helpText="Upload a banner image (PNG or JPG recommended). Large files up to 50MB are supported."
                onFileUploaded={(fileData) => {
                  console.log("Chunked upload complete:", fileData);
                  setUploadedImageFilename(fileData.filename);
                  setIsImageUploaded(true);
                  setUploadInProgress(false);
                  toast({
                    title: "Upload complete",
                    description: "Banner image has been uploaded successfully.",
                  });
                }}
                onUploadStatusChange={(isUploading) => {
                  setUploadInProgress(isUploading);
                }}
                showPreview={false}
              />
              
              {isImageUploaded && !uploadInProgress && (
                <div className="text-sm text-green-600 flex items-center mt-2">
                  <Check className="h-4 w-4 mr-1" />
                  {banner?.image && !uploadedImageFilename ? "Using existing image" : "Image uploaded successfully"}
                </div>
              )}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="display" className="space-y-4 pt-4">
          <div className="grid gap-4">
            <div className="flex items-center gap-4 justify-between">
              <div>
                <Label htmlFor="isActive" className="text-base">Active Status</Label>
                <p className="text-sm text-muted-foreground">
                  Enable to display this banner on the platform
                </p>
              </div>
              <Switch
                id="isActive"
                checked={isActive}
                onCheckedChange={setIsActive}
              />
            </div>
            <div className="flex items-center gap-4 justify-between">
              <div>
                <Label htmlFor="isHomepage" className="text-base">Show on Homepage</Label>
                <p className="text-sm text-muted-foreground">
                  Display this banner on the homepage
                </p>
              </div>
              <Switch
                id="isHomepage"
                checked={isHomepage}
                onCheckedChange={setIsHomepage}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="position">Position</Label>
              <Input
                id="position"
                type="number"
                value={position}
                onChange={(e) => setPosition(parseInt(e.target.value))}
                min={1}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="priority">Priority</Label>
              <Input
                id="priority"
                type="number"
                value={priority}
                onChange={(e) => setPriority(parseInt(e.target.value))}
                min={1}
                required
              />
            </div>
          </div>
        </TabsContent>
      </Tabs>

      <DialogFooter>
        <DialogClose asChild>
          <Button type="button" variant="outline" disabled={isSubmitting || uploadInProgress}>
            Cancel
          </Button>
        </DialogClose>
        <Button type="submit" disabled={isSubmitting || uploadInProgress}>
          {isSubmitting ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              {banner ? 'Updating...' : 'Adding...'}
            </>
          ) : uploadInProgress ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              Uploading...
            </>
          ) : (
            buttonText
          )}
        </Button>
      </DialogFooter>
    </form>
  );
};

export default BannersPage;
