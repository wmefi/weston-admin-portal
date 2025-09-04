import { useState } from "react";
import { Check, X } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import {
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Forum, CreateForumData, UpdateForumData } from "@/services/forums.service";

interface ForumFormProps {
  forum?: Forum;
  onSubmit: (data: CreateForumData | UpdateForumData) => void;
  specialities: { id: number; name: string }[];
  buttonText: string;
}

export function ForumForm({ forum, onSubmit, specialities, buttonText }: ForumFormProps) {
  const { toast } = useToast();
  const [name, setName] = useState(forum?.name || forum?.title || "");
  const [description, setDescription] = useState(forum?.description || "");
  const [isActive, setIsActive] = useState(forum?.is_active ?? true);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [bannerFile, setBannerFile] = useState<File | null>(null);
  const [bannerImageFile, setBannerImageFile] = useState<File | null>(null);
  const [thumbnailImageFile, setThumbnailImageFile] = useState<File | null>(null);
  const [selectedSpecialityId, setSelectedSpecialityId] = useState<number | undefined>(
    forum?.speciality_id
  );
  const [selectedSpecialities, setSelectedSpecialities] = useState<number[]>(
    forum?.specialities?.map(s => s.id) || []
  );

  const handleSpecialityChange = (id: number) => {
    setSelectedSpecialities(prev => 
      prev.includes(id) 
        ? prev.filter(s => s !== id) 
        : [...prev, id]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim() || !description.trim()) {
      toast({
        title: "Validation Error",
        description: "Name and description are required fields.",
        variant: "destructive",
      });
      return;
    }
    
    const formData: CreateForumData | UpdateForumData = {
      name,
      description,
      is_active: isActive,
      speciality_id: selectedSpecialityId,
      speciality_ids: selectedSpecialities.length > 0 ? selectedSpecialities : undefined,
    };
    
    if (logoFile) {
      formData.logo = logoFile;
    }
    
    if (bannerFile) {
      formData.banner = bannerFile;
    }
    
    if (bannerImageFile) {
      formData.banner_image = bannerImageFile;
    }
    
    if (thumbnailImageFile) {
      formData.thumbnail_image = thumbnailImageFile;
    }
    
    if (forum?.id) {
      (formData as UpdateForumData).id = forum.id;
    }
    
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit}>
      <DialogHeader>
        <DialogTitle>{forum ? "Edit Forum" : "Add Forum"}</DialogTitle>
        <DialogDescription>
          {forum ? "Update forum details" : "Create a new forum for medical professionals to discuss topics."}
        </DialogDescription>
      </DialogHeader>
      
      <div className="py-4">
        <Tabs defaultValue="details">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="details">Basic Details</TabsTrigger>
            <TabsTrigger value="specialities">Specialities</TabsTrigger>
            <TabsTrigger value="media">Media</TabsTrigger>
          </TabsList>
          
          <TabsContent value="details" className="space-y-4 pt-4">
            <div className="grid gap-4">
              <div className="grid gap-2">
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  placeholder="Forum name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              
              <div className="grid gap-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Brief description for the forum"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                  className="min-h-[100px]"
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="speciality">Primary Speciality</Label>
                <Select 
                  value={selectedSpecialityId?.toString()} 
                  onValueChange={(value) => setSelectedSpecialityId(parseInt(value))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select primary speciality" />
                  </SelectTrigger>
                  <SelectContent>
                    {specialities.map((speciality) => (
                      <SelectItem key={speciality.id} value={speciality.id.toString()}>
                        {speciality.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  The primary speciality for this forum
                </p>
              </div>
              
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="active"
                  checked={isActive}
                  onCheckedChange={(checked) => setIsActive(checked as boolean)}
                />
                <Label 
                  htmlFor="active"
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  Active (visible to users)
                </Label>
              </div>
            </div>
          </TabsContent>
          
          <TabsContent value="specialities" className="space-y-4 pt-4">
            <div className="grid gap-4">
              <Label htmlFor="specialities-select">Assign Specialities</Label>
              <p className="text-sm text-muted-foreground mb-4">
                Select the relevant specialities for this forum to help doctors find content relevant to their practice.
              </p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                {specialities.map((speciality) => (
                  <div 
                    key={speciality.id} 
                    className="flex items-center space-x-2 border rounded-md p-2 hover:bg-muted cursor-pointer"
                  >
                    <Checkbox 
                      id={`speciality-${speciality.id}`}
                      checked={selectedSpecialities.includes(speciality.id)}
                      onCheckedChange={() => handleSpecialityChange(speciality.id)}
                    />
                    <Label 
                      htmlFor={`speciality-${speciality.id}`}
                      className="text-sm font-medium leading-none cursor-pointer"
                    >
                      {speciality.name}
                    </Label>
                  </div>
                ))}
              </div>
              
              {specialities.length === 0 && (
                <div className="text-center p-4 border rounded-md">
                  <p className="text-muted-foreground">No specialities available</p>
                </div>
              )}
            </div>
          </TabsContent>
          
          <TabsContent value="media" className="space-y-4 pt-4">
            <div className="grid gap-6">
              <div className="grid gap-2">
                <Label htmlFor="logo">Logo</Label>
                {forum?.logo_url && !logoFile && (
                  <div className="w-12 h-12 bg-gray-100 rounded-md overflow-hidden">
                    <img 
                      src={forum.logo_url} 
                      alt="Current logo" 
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                {logoFile && (
                  <div className="relative w-12 h-12">
                    <div className="w-12 h-12 bg-gray-100 rounded-md flex items-center justify-center">
                      <Check className="h-6 w-6 text-green-500" />
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute -top-2 -right-2 h-5 w-5 rounded-full bg-gray-200"
                      onClick={() => setLogoFile(null)}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                )}
                <Input
                  id="logo"
                  type="file"
                  className="max-w-xs"
                  onChange={(e) => e.target.files && setLogoFile(e.target.files[0])}
                  accept="image/*"
                />
              </div>
              
              <div className="grid gap-2">
                <Label htmlFor="banner">Banner</Label>
                <div className="flex items-center gap-4">
                  {forum?.banner && !bannerFile && (
                    <div className="w-20 h-10 bg-gray-100 rounded-md overflow-hidden">
                      <img 
                        src={forum.banner} 
                        alt="Current banner" 
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  {bannerFile && (
                    <div className="relative w-20 h-10">
                      <div className="w-20 h-10 bg-gray-100 rounded-md flex items-center justify-center">
                        <Check className="h-6 w-6 text-green-500" />
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute -top-2 -right-2 h-5 w-5 rounded-full bg-gray-200"
                        onClick={() => setBannerFile(null)}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  )}
                  <Input
                    id="banner"
                    type="file"
                    className="max-w-xs"
                    onChange={(e) => e.target.files && setBannerFile(e.target.files[0])}
                    accept="image/*"
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  Banner displayed at top of forum (recommended: 1200x400px)
                </p>
              </div>
              
              <div className="grid gap-2">
                <Label htmlFor="bannerImage">Banner Image</Label>
                <div className="flex items-center gap-4">
                  {forum?.banner_image_url && !bannerImageFile && (
                    <div className="w-20 h-10 bg-gray-100 rounded-md overflow-hidden">
                      <img 
                        src={forum.banner_image_url} 
                        alt="Current banner" 
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  {bannerImageFile && (
                    <div className="relative w-20 h-10">
                      <div className="w-20 h-10 bg-gray-100 rounded-md flex items-center justify-center">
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
                  Banner displayed at top of forum (recommended: 1200x400px)
                </p>
              </div>
              
              <div className="grid gap-2">
                <Label htmlFor="thumbnailImage">Thumbnail Image</Label>
                <div className="flex items-center gap-4">
                  {forum?.thumbnail_image_url && !thumbnailImageFile && (
                    <div className="w-16 h-10 bg-gray-100 rounded-md overflow-hidden">
                      <img 
                        src={forum.thumbnail_image_url} 
                        alt="Current thumbnail" 
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  {thumbnailImageFile && (
                    <div className="relative w-16 h-10">
                      <div className="w-16 h-10 bg-gray-100 rounded-md flex items-center justify-center">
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
                  Thumbnail for forum listings (recommended: 400x300px)
                </p>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
      
      <DialogFooter>
        <DialogClose asChild>
          <Button type="button" variant="outline">
            Cancel
          </Button>
        </DialogClose>
        <Button type="submit">{buttonText}</Button>
      </DialogFooter>
    </form>
  );
} 