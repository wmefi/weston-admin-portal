import { useState, useEffect } from "react";
import { Plus, Search, Pencil, Trash2, X, Check, Users2, ToggleLeft, ToggleRight } from "lucide-react";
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

import { Community, CreateCommunityData, UpdateCommunityData, communitiesService } from "@/services/communities.service";

const CommunitiesPage = () => {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [communities, setCommunities] = useState<Community[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentCommunity, setCurrentCommunity] = useState<Community | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  useEffect(() => {
    loadCommunities();
  }, []);

  const loadCommunities = async () => {
    setLoading(true);
    try {
      const result = await communitiesService.list();
      setCommunities(result);
    } catch (error) {
      console.error("Error loading communities:", error);
      toast({
        title: "Error",
        description: "Failed to load communities. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleToggleActive = (id: string) => {
    setCommunities(
      communities.map((community) =>
        community.id === id ? { ...community, isActive: !community.isActive } : community
      )
    );
    const community = communities.find((community) => community.id === id);
    if (community) {
      toast({
        title: community.isActive ? "Community deactivated" : "Community activated",
        description: `"${community.name}" has been ${community.isActive ? "deactivated" : "activated"}.`,
      });
    }
  };

  const handleAddCommunity = async (communityData: CreateCommunityData) => {
    try {
      const newCommunity = await communitiesService.create(communityData);
      if (newCommunity) {
        setCommunities([...communities, newCommunity]);
        toast({
          title: "Community added",
          description: `"${newCommunity.name}" has been added successfully.`,
        });
      }
    } catch (error) {
      console.error("Error adding community:", error);
      toast({
        title: "Error",
        description: "Failed to add community. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleUpdateCommunity = async (communityData: UpdateCommunityData) => {
    try {
      const updatedCommunity = await communitiesService.update(communityData);
      if (updatedCommunity) {
        setCommunities(
          communities.map((c) => (c.id === updatedCommunity.id ? updatedCommunity : c))
        );
        toast({
          title: "Community updated",
          description: `"${updatedCommunity.name}" has been updated successfully.`,
        });
      }
    } catch (error) {
      console.error(`Error updating community with id ${communityData.id}:`, error);
      toast({
        title: "Error",
        description: "Failed to update community. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleDeleteCommunity = (community: Community) => {
    setCurrentCommunity(community);
    setIsDeleteDialogOpen(true);
  };

  const confirmDeleteCommunity = async () => {
    if (currentCommunity) {
      try {
        await communitiesService.delete(currentCommunity.id);
        setCommunities(communities.filter((c) => c.id !== currentCommunity.id));
        toast({
          title: "Community deleted",
          description: `"${currentCommunity.name}" has been deleted successfully.`,
        });
      } catch (error) {
        console.error(`Error deleting community with id ${currentCommunity.id}:`, error);
        toast({
          title: "Error",
          description: "Failed to delete community. Please try again.",
          variant: "destructive",
        });
      } finally {
        setIsDeleteDialogOpen(false);
        setCurrentCommunity(null);
      }
    }
  };

  const filteredCommunities = communities.filter((community) =>
    community.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Communities</h2>
          <p className="text-muted-foreground">
            Manage your learning communities and discussion groups.
          </p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button className="gap-1">
              <Plus className="h-4 w-4" /> Add Community
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <CommunityForm onSubmit={handleAddCommunity} buttonText="Add Community" />
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex items-center gap-2">
        <Search className="h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search communities..."
          className="max-w-sm"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="border rounded-md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead className="hidden md:table-cell">Type</TableHead>
              <TableHead className="hidden md:table-cell">Members</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredCommunities.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-6 text-muted-foreground">
                  No communities found
                </TableCell>
              </TableRow>
            ) : (
              filteredCommunities.map((community) => (
                <TableRow key={community.id}>
                  <TableCell>
                    <div>
                      <div className="font-medium">{community.name}</div>
                      <div className="text-sm text-muted-foreground line-clamp-1">
                        {community.description}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    <Badge
                      variant={community.type === "private" ? "outline" : "secondary"}
                      className={
                        community.type === "public"
                          ? "bg-blue-100 text-blue-800 border-blue-200"
                          : ""
                      }
                    >
                      {community.type === "public" ? "Public" : "Private"}
                    </Badge>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    <div className="flex items-center gap-1">
                      <Users2 className="h-3.5 w-3.5 text-muted-foreground mr-1" />
                      <span>{community.memberCount}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Badge
                        variant={community.isActive ? "default" : "outline"}
                        className={community.isActive ? "bg-green-500" : ""}
                      >
                        {community.isActive ? "Active" : "Inactive"}
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => handleToggleActive(community.id)}
                      >
                        {community.isActive ? (
                          <ToggleRight className="h-5 w-5 text-green-500" />
                        ) : (
                          <ToggleLeft className="h-5 w-5 text-gray-400" />
                        )}
                      </Button>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setCurrentCommunity(community)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-[600px]">
                          <CommunityForm
                            community={community}
                            onSubmit={handleUpdateCommunity}
                            buttonText="Update Community"
                          />
                        </DialogContent>
                      </Dialog>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive"
                        onClick={() => handleDeleteCommunity(community)}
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
              Are you sure you want to delete the community "{currentCommunity?.name}"? 
              This will also delete all associated forums and discussions. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground"
              onClick={confirmDeleteCommunity}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

interface CommunityFormProps {
  community?: Community;
  onSubmit: (community: Community | Omit<Community, "id">) => void;
  buttonText: string;
}

const CommunityForm = ({ community, onSubmit, buttonText }: CommunityFormProps) => {
  const [name, setName] = useState(community?.name || "");
  const [description, setDescription] = useState(community?.description || "");
  const [type, setType] = useState<"public" | "private">(community?.type || "public");
  const [memberCount, setMemberCount] = useState(community?.memberCount?.toString() || "0");
  const [isActive, setIsActive] = useState(community?.isActive ?? true);
  const [iconFile, setIconFile] = useState<File | null>(null);
  const [logoFile, setLogoFile] = useState<File | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = {
      ...(community ? { id: community.id } : {}),
      name,
      description,
      type,
      memberCount: parseInt(memberCount) || 0,
      isActive,
      icon: iconFile ? URL.createObjectURL(iconFile) : community?.icon || "",
      logo: logoFile ? URL.createObjectURL(logoFile) : community?.logo || "",
    };
    
    onSubmit(formData as any); // In a real app we'd upload files properly
  };

  return (
    <form onSubmit={handleSubmit}>
      <DialogHeader>
        <DialogTitle>{community ? "Edit Community" : "Add Community"}</DialogTitle>
        <DialogDescription>
          {community ? "Update community details" : "Create a new learning community for medical professionals."}
        </DialogDescription>
      </DialogHeader>
      <div className="py-4">
        <Tabs defaultValue="details">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="details">Details</TabsTrigger>
            <TabsTrigger value="media">Media Files</TabsTrigger>
          </TabsList>
          <TabsContent value="details" className="space-y-4 pt-4">
            <div className="grid gap-4">
              <div className="grid gap-2">
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  placeholder="Community name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Brief description for the community"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                  className="min-h-[100px]"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="type">Community Type</Label>
                <Select value={type} onValueChange={(val: "public" | "private") => setType(val)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select community type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="public">Public</SelectItem>
                    <SelectItem value="private">Private (Members Only)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="memberCount">Member Count</Label>
                <Input
                  id="memberCount"
                  type="number"
                  value={memberCount}
                  onChange={(e) => setMemberCount(e.target.value)}
                  min="0"
                />
              </div>
              <div className="flex items-center gap-4 justify-between">
                <div>
                  <Label htmlFor="isActive" className="text-base">Active Status</Label>
                  <p className="text-sm text-muted-foreground">
                    Enable to activate this community
                  </p>
                </div>
                <div className="flex items-center">
                  <Button
                    type="button"
                    variant={isActive ? "default" : "outline"}
                    className={`${isActive ? "bg-green-500" : ""} h-8 rounded-r-none`}
                    onClick={() => setIsActive(true)}
                  >
                    Active
                  </Button>
                  <Button
                    type="button"
                    variant={!isActive ? "default" : "outline"}
                    className={`${!isActive ? "bg-gray-500" : ""} h-8 rounded-l-none`}
                    onClick={() => setIsActive(false)}
                  >
                    Inactive
                  </Button>
                </div>
              </div>
            </div>
          </TabsContent>
          <TabsContent value="media" className="space-y-4 pt-4">
            <div className="grid gap-4">
              <div className="grid gap-2">
                <Label htmlFor="icon">Community Icon</Label>
                <div className="flex items-center gap-4">
                  {community?.icon && !iconFile && (
                    <div className="w-12 h-12 bg-gray-100 rounded flex items-center justify-center">
                      <span className="text-xs text-gray-500">Icon</span>
                    </div>
                  )}
                  {iconFile && (
                    <div className="relative w-12 h-12">
                      <div className="w-12 h-12 bg-gray-100 rounded flex items-center justify-center">
                        <Check className="h-6 w-6 text-green-500" />
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute -top-2 -right-2 h-5 w-5 rounded-full bg-gray-200"
                        onClick={() => setIconFile(null)}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  )}
                  <Input
                    id="icon"
                    type="file"
                    className="max-w-xs"
                    onChange={(e) => e.target.files && setIconFile(e.target.files[0])}
                    accept="image/*"
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  Upload a small icon for this community (SVG or PNG recommended)
                </p>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="logo">Community Logo</Label>
                <div className="flex items-center gap-4">
                  {community?.logo && !logoFile && (
                    <div className="w-12 h-12 bg-gray-100 rounded flex items-center justify-center">
                      <span className="text-xs text-gray-500">Logo</span>
                    </div>
                  )}
                  {logoFile && (
                    <div className="relative w-12 h-12">
                      <div className="w-12 h-12 bg-gray-100 rounded flex items-center justify-center">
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
                <p className="text-xs text-muted-foreground">
                  Upload a larger logo image for this community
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
};

export default CommunitiesPage;
