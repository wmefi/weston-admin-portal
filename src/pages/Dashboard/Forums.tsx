import { useState, useEffect } from "react";
import { Plus, Search, Pencil, Trash2, Eye, ListFilter, CheckCircle, XCircle } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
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
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { Forum, forumsService } from "@/services/forums.service";
import { specialitiesService } from "@/services/specialities.service";
import { ForumForm } from "@/components/Forums/ForumForm";
import { Skeleton } from "@/components/ui/skeleton";

interface Speciality {
  id: number;
  name: string;
}

const ForumsPage = () => {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [forums, setForums] = useState<Forum[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentForum, setCurrentForum] = useState<Forum | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isPreviewDialogOpen, setIsPreviewDialogOpen] = useState(false);
  const [specialities, setSpecialities] = useState<Speciality[]>([]);
  const [selectedSpeciality, setSelectedSpeciality] = useState<string>("");
  const [activeFilter, setActiveFilter] = useState<string>("");

  useEffect(() => {
    loadForums();
    loadSpecialities();
  }, []);

  const loadForums = async (filters = {}) => {
    setLoading(true);
    try {
      const result = await forumsService.list(filters);
      setForums(result);
    } catch (error) {
      console.error("Error loading forums:", error);
      toast({
        title: "Error",
        description: "Failed to load forums. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const loadSpecialities = async () => {
    try {
      const result = await specialitiesService.list();
      setSpecialities(result);
    } catch (error) {
      console.error("Error loading specialities:", error);
    }
  };

  const handleFilterChange = () => {
    const filters: { speciality_id?: number; is_active?: boolean } = {};
    
    if (selectedSpeciality && selectedSpeciality !== "all") {
      filters.speciality_id = parseInt(selectedSpeciality);
    }
    
    if (activeFilter && activeFilter !== "all") {
      filters.is_active = activeFilter === "active";
    }
    
    loadForums(filters);
  };

  const resetFilters = () => {
    setSelectedSpeciality("");
    setActiveFilter("all");
    loadForums();
  };

  const handleAddForum = async (forumData: any) => {
    try {
      const newForum = await forumsService.create(forumData);
      if (newForum) {
        setForums([...forums, newForum]);
        toast({
          title: "Forum added",
          description: `"${newForum.name}" has been added successfully.`,
        });
      }
    } catch (error) {
      console.error("Error adding forum:", error);
      toast({
        title: "Error",
        description: "Failed to add forum. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleUpdateForum = async (forumData: any) => {
    try {
      const updatedForum = await forumsService.update(forumData);
      if (updatedForum) {
        setForums(
          forums.map((f) => (f.id === updatedForum.id ? updatedForum : f))
        );
        toast({
          title: "Forum updated",
          description: `"${updatedForum.name}" has been updated successfully.`,
        });
      }
    } catch (error) {
      console.error(`Error updating forum with id ${forumData.id}:`, error);
      toast({
        title: "Error",
        description: "Failed to update forum. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleDeleteForum = (forum: Forum) => {
    setCurrentForum(forum);
    setIsDeleteDialogOpen(true);
  };

  const confirmDeleteForum = async () => {
    if (currentForum) {
      try {
        await forumsService.delete(currentForum.id);
        setForums(forums.filter((f) => f.id !== currentForum.id));
        toast({
          title: "Forum deleted",
          description: `"${currentForum.name}" has been deleted successfully.`,
        });
      } catch (error) {
        console.error(`Error deleting forum with id ${currentForum.id}:`, error);
        toast({
          title: "Error",
          description: "Failed to delete forum. Please try again.",
          variant: "destructive",
        });
      } finally {
        setIsDeleteDialogOpen(false);
        setCurrentForum(null);
      }
    }
  };

  const handlePreviewForum = async (id: number) => {
    try {
      const forum = await forumsService.get(id);
      if (forum) {
        setCurrentForum(forum);
        setIsPreviewDialogOpen(true);
      }
    } catch (error) {
      console.error(`Error loading forum details for id ${id}:`, error);
      toast({
        title: "Error",
        description: "Failed to load forum details. Please try again.",
        variant: "destructive",
      });
    }
  };

  const filteredForums = forums.filter((forum) =>
    forum && forum.name ? forum.name.toLowerCase().includes(searchQuery.toLowerCase()) : false
  );

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const navigateToForumDetail = (id: number) => {
    window.location.href = `/dashboard/forums/${id}`;
  };

  const renderSpecialityBadges = (forum: Forum) => {
    if (!forum.specialities || forum.specialities.length === 0) {
      return <span className="text-muted-foreground text-sm">None</span>;
    }

    const displayedSpecialities = forum.specialities.slice(0, 2);
    const remaining = forum.specialities.length - 2;

    return (
      <div className="flex flex-wrap gap-1">
        {displayedSpecialities.map((spec) => (
          <Badge key={spec.id} variant="outline">
            {spec.name}
          </Badge>
        ))}
        {remaining > 0 && (
          <Badge variant="outline">+{remaining} more</Badge>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Forums</h2>
          <p className="text-muted-foreground">
            Manage discussion forums for medical professionals
          </p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button className="gap-1">
              <Plus className="h-4 w-4" /> Add Forum
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[700px]">
            <ForumForm 
              onSubmit={handleAddForum} 
              specialities={specialities}
              buttonText="Add Forum"
            />
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex flex-col space-y-4 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
        <div className="flex items-center gap-2 max-w-sm">
          <Search className="h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search forums..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="max-w-sm"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <Select value={selectedSpeciality} onValueChange={setSelectedSpeciality}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select speciality" />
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
          
          <Select value={activeFilter} onValueChange={setActiveFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
            </SelectContent>
          </Select>
          
          <Button 
            variant="outline" 
            onClick={handleFilterChange}
            className="gap-1"
          >
            <ListFilter className="h-4 w-4" />
            Filter
          </Button>
          
          <Button 
            variant="ghost" 
            onClick={resetFilters}
            size="sm"
            className="gap-1"
          >
            Reset
          </Button>
        </div>
      </div>

      <div className="border rounded-md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[60px]">ID</TableHead>
              <TableHead>Name</TableHead>
              <TableHead className="hidden md:table-cell">Specialities</TableHead>
              <TableHead className="hidden md:table-cell">Created</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              Array.from({ length: 5 }).map((_, index) => (
                <TableRow key={`loading-${index}`}>
                  <TableCell><Skeleton className="h-4 w-8" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-40" /></TableCell>
                  <TableCell className="hidden md:table-cell"><Skeleton className="h-4 w-28" /></TableCell>
                  <TableCell className="hidden md:table-cell"><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                  <TableCell className="text-right"><Skeleton className="h-8 w-24 ml-auto" /></TableCell>
                </TableRow>
              ))
            ) : filteredForums.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-6 text-muted-foreground">
                  No forums found
                </TableCell>
              </TableRow>
            ) : (
              filteredForums.map((forum) => (
                <TableRow key={forum.id}>
                  <TableCell>{forum.id}</TableCell>
                  <TableCell>
                    <div>
                      <div className="font-medium">{forum.name}</div>
                      <div className="text-sm text-muted-foreground line-clamp-1">
                        {forum.description}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    {renderSpecialityBadges(forum)}
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    {forum.created_at ? formatDate(forum.created_at) : "N/A"}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center">
                      {forum.is_active ? (
                        <Badge variant="default" className="bg-green-500">Active</Badge>
                      ) : (
                        <Badge variant="outline">Inactive</Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handlePreviewForum(forum.id)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setCurrentForum(forum)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-[700px]">
                          <ForumForm
                            forum={forum}
                            onSubmit={handleUpdateForum}
                            specialities={specialities}
                            buttonText="Update Forum"
                          />
                        </DialogContent>
                      </Dialog>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive"
                        onClick={() => handleDeleteForum(forum)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                          >
                            <span className="sr-only">Open menu</span>
                            <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg" className="h-4 w-4">
                              <path d="M3.625 7.5C3.625 8.12132 3.12132 8.625 2.5 8.625C1.87868 8.625 1.375 8.12132 1.375 7.5C1.375 6.87868 1.87868 6.375 2.5 6.375C3.12132 6.375 3.625 6.87868 3.625 7.5ZM8.625 7.5C8.625 8.12132 8.12132 8.625 7.5 8.625C6.87868 8.625 6.375 8.12132 6.375 7.5C6.375 6.87868 6.87868 6.375 7.5 6.375C8.12132 6.375 8.625 6.87868 8.625 7.5ZM13.625 7.5C13.625 8.12132 13.1213 8.625 12.5 8.625C11.8787 8.625 11.375 8.12132 11.375 7.5C11.375 6.87868 11.8787 6.375 12.5 6.375C13.1213 6.375 13.625 6.87868 13.625 7.5Z" fill="currentColor" fillRule="evenodd" clipRule="evenodd"></path>
                            </svg>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => navigateToForumDetail(forum.id)}>
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => navigateToForumDetail(forum.id)}>
                            Manage Content
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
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
              Are you sure you want to delete the forum "{currentForum?.name}"? This
              action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground"
              onClick={confirmDeleteForum}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={isPreviewDialogOpen} onOpenChange={setIsPreviewDialogOpen}>
        <DialogContent className="sm:max-w-[700px]">
          <DialogHeader>
            <DialogTitle>Forum Preview</DialogTitle>
            <DialogDescription>
              {currentForum?.name}
            </DialogDescription>
          </DialogHeader>
          {currentForum && (
            <div className="py-4">
              <div className="aspect-[16/9] bg-gray-100 rounded-md flex items-center justify-center relative overflow-hidden">
                {currentForum.banner_image_url ? (
                  <img 
                    src={currentForum.banner_image_url} 
                    alt={currentForum.name} 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <div className="text-xl font-bold text-gray-400">{currentForum.name}</div>
                  </div>
                )}
              </div>
              
              <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="md:col-span-3">
                  <h3 className="text-lg font-semibold">{currentForum.name}</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    {currentForum.description}
                  </p>
                  
                  <div className="mt-4">
                    <h4 className="text-sm font-medium mb-2">Specialities</h4>
                    <div className="flex flex-wrap gap-1">
                      {currentForum.specialities && currentForum.specialities.length > 0 ? (
                        currentForum.specialities.map((spec) => (
                          <Badge key={spec.id} variant="outline">
                            {spec.name}
                          </Badge>
                        ))
                      ) : (
                        <span className="text-muted-foreground text-sm">No specialities assigned</span>
                      )}
                    </div>
                  </div>
                </div>
                
                <div className="border rounded-md p-4 space-y-4 md:col-span-1">
                  <div>
                    <h4 className="text-sm font-medium">Status</h4>
                    <div className="flex items-center mt-1">
                      {currentForum.is_active ? (
                        <>
                          <CheckCircle className="h-4 w-4 text-green-500 mr-1" />
                          <span className="text-sm">Active</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="h-4 w-4 text-gray-500 mr-1" />
                          <span className="text-sm">Inactive</span>
                        </>
                      )}
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="text-sm font-medium">Created</h4>
                    <p className="text-sm text-muted-foreground">
                      {currentForum.created_at ? formatDate(currentForum.created_at) : "N/A"}
                    </p>
                  </div>
                  
                  <div>
                    <h4 className="text-sm font-medium">Last Updated</h4>
                    <p className="text-sm text-muted-foreground">
                      {currentForum.updated_at ? formatDate(currentForum.updated_at) : "N/A"}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button 
              variant="outline" 
              type="button" 
              onClick={() => currentForum && navigateToForumDetail(currentForum.id)}
            >
              View Details
            </Button>
            <DialogClose asChild>
              <Button type="button">Close</Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ForumsPage;
