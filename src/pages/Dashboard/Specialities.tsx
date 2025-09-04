import { useState, useEffect } from "react";
import { Plus, Search, Pencil, Trash2, X, Check } from "lucide-react";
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
import { specialitiesService, Speciality, CreateSpecialityData, UpdateSpecialityData } from "@/services/specialities.service";

const SpecialitiesPage = () => {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [specialities, setSpecialities] = useState<Speciality[]>([]);
  const [currentSpeciality, setCurrentSpeciality] = useState<Speciality | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadSpecialities();
  }, [searchQuery]);

  const loadSpecialities = async () => {
    try {
      setIsLoading(true);
      const data = await specialitiesService.list(searchQuery);
      console.log('Loaded specialities:', data);
      
      // Ensure we have an array before setting state
      if (Array.isArray(data)) {
        setSpecialities(data);
      } else {
        console.error('Expected array of specialities but got:', data);
        setSpecialities([]);
        toast({
          title: "Data Error",
          description: "Received unexpected data format from server.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Error loading specialities:', error);
      setSpecialities([]);
      toast({
        title: "Error",
        description: "Failed to load specialities. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddSpeciality = async (data: CreateSpecialityData) => {
    try {
      await specialitiesService.create(data);
      toast({
        title: "Success",
        description: "Speciality has been added successfully.",
      });
      loadSpecialities();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to add speciality. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleUpdateSpeciality = async (data: UpdateSpecialityData) => {
    try {
      await specialitiesService.update(data);
      toast({
        title: "Success",
        description: "Speciality has been updated successfully.",
      });
      loadSpecialities();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update speciality. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleDeleteSpeciality = (id: number) => {
    const specialityToDelete = specialities.find((s) => s.id === id);
    if (specialityToDelete) {
      setCurrentSpeciality(specialityToDelete);
      setIsDeleteDialogOpen(true);
    }
  };

  const confirmDeleteSpeciality = async () => {
    if (currentSpeciality) {
      try {
        await specialitiesService.delete(currentSpeciality.id);
        toast({
          title: "Success",
          description: "Speciality has been deleted successfully.",
        });
        loadSpecialities();
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to delete speciality. Please try again.",
          variant: "destructive",
        });
      } finally {
        setIsDeleteDialogOpen(false);
        setCurrentSpeciality(null);
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Specialities</h2>
          <p className="text-muted-foreground">
            Manage medical specialities offered in your educational platform.
          </p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button className="gap-1">
              <Plus className="h-4 w-4" /> Add Speciality
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[525px]">
            <SpecialityForm
              onSubmit={handleAddSpeciality}
              buttonText="Add Speciality"
            />
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex items-center gap-2">
        <Search className="h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search specialities..."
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
              <TableHead className="hidden md:table-cell">Description</TableHead>
              <TableHead>Color</TableHead>
              <TableHead className="hidden md:table-cell">Files</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-6">
                  Loading...
                </TableCell>
              </TableRow>
            ) : !specialities || specialities.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-6 text-muted-foreground">
                  No specialities found
                </TableCell>
              </TableRow>
            ) : (
              specialities.map((speciality) => (
                <TableRow key={speciality.id}>
                  <TableCell className="font-medium">{speciality.name}</TableCell>
                  <TableCell className="hidden md:table-cell max-w-[300px] truncate">
                    {speciality.description}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div
                        className="h-4 w-4 rounded-full"
                        style={{ backgroundColor: speciality.color || '#cccccc' }}
                      />
                      <span className="text-xs">{speciality.color || 'No color'}</span>
                    </div>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    <div className="flex items-center gap-2">
                      {speciality.logo ? (
                        <Badge variant="outline" className="bg-gray-100">Logo</Badge>
                      ) : (
                        <span className="text-xs text-muted-foreground">No logo</span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setCurrentSpeciality(speciality)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-[525px]">
                          <SpecialityForm
                            speciality={speciality}
                            onSubmit={handleUpdateSpeciality}
                            buttonText="Update Speciality"
                          />
                        </DialogContent>
                      </Dialog>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeleteSpeciality(speciality.id)}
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
              speciality "{currentSpeciality?.name}".
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDeleteSpeciality}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

interface SpecialityFormProps {
  speciality?: Speciality;
  onSubmit: (data: CreateSpecialityData | UpdateSpecialityData) => void;
  buttonText: string;
}

const SpecialityForm = ({
  speciality,
  onSubmit,
  buttonText,
}: SpecialityFormProps) => {
  const { toast } = useToast();
  const [name, setName] = useState(speciality?.name || "");
  const [description, setDescription] = useState(speciality?.description || "");
  const [color, setColor] = useState(speciality?.color || "#2A8BF2");
  const [logoFile, setLogoFile] = useState<File | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // For existing specialities with files, don't require uploads if they already have files
    const isUpdate = !!speciality;
    const needsLogo = isUpdate ? !speciality.logo && !logoFile : !logoFile;
    
    if (needsLogo) {
      toast({
        title: "Error",
        description: "Please upload a logo for the speciality.",
        variant: "destructive",
      });
      return;
    }

    // Only include files in the form data if they've been selected
    const formData: any = {
      ...(speciality ? { id: speciality.id } : {}),
      name,
      description,
      color,
    };
    
    // Only add logo file if it's actually selected
    if (logoFile) {
      formData.logo = logoFile;
    }
    
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <DialogHeader>
        <DialogTitle>{buttonText}</DialogTitle>
        <DialogDescription>
          Add a new medical speciality to your platform.
        </DialogDescription>
      </DialogHeader>

      <Tabs defaultValue="details" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="details">Details</TabsTrigger>
          <TabsTrigger value="files">Files</TabsTrigger>
        </TabsList>

        <TabsContent value="details" className="space-y-4 pt-4">
          <div className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter speciality name"
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Enter speciality description"
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="color">Color</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="color"
                  type="color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="w-12 h-12 p-1"
                />
                <Input
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  placeholder="#000000"
                  className="font-mono"
                />
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="files" className="space-y-4 pt-4">
          <div className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="logo">Speciality Logo</Label>
              <div className="flex items-center gap-4">
                {speciality?.logo && !logoFile && (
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
                  onChange={(e) =>
                    e.target.files && setLogoFile(e.target.files[0])
                  }
                  accept="image/*"
                  required={!speciality?.logo}
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Upload a logo image for this speciality (PNG or JPG recommended)
              </p>
            </div>
          </div>
        </TabsContent>
      </Tabs>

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

export default SpecialitiesPage;
