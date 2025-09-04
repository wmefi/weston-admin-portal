import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { 
  Plus, Search, Pencil, Trash2, Filter, Download, Clock, 
  CheckCircle2, XCircle, MoreHorizontal, ArrowUpDown,
  Calendar, ChevronUp, ChevronDown, RefreshCw, AreaChart
} from "lucide-react";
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/use-toast";
import { useQuery } from "@tanstack/react-query";

import { Doctor, doctorsService } from "@/services/doctors.service";
import { DoctorForm } from "@/components/Doctors/DoctorForm";
import { DoctorDetail } from "@/components/Doctors/DoctorDetail";

const DoctorsPage = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  
  // State for doctors data
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [pagination, setPagination] = useState({
    current_page: 1,
    total: 0,
    per_page: 15,
    last_page: 1
  });
  const [loading, setLoading] = useState(true);
  
  // State for current doctor and dialogs
  const [currentDoctor, setCurrentDoctor] = useState<Doctor | null>(null);
  const [selectedDoctorIds, setSelectedDoctorIds] = useState<number[]>([]);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isBulkVerifyDialogOpen, setIsBulkVerifyDialogOpen] = useState(false);
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  
  // Filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState({
    speciality_id: "",
    verified: "",
    country: "",
    state: "",
    city: "",
    date_from: "",
    date_to: "",
  });
  
  // Location state for filters
  const [countryId, setCountryId] = useState<number | null>(null);
  const [stateId, setStateId] = useState<number | null>(null);
  
  // Location data queries
  const { data: countries = [] } = useQuery({
    queryKey: ['filter-countries'],
    queryFn: doctorsService.getCountries
  });
  
  const { data: states = [] } = useQuery({
    queryKey: ['filter-states', countryId],
    queryFn: () => countryId ? doctorsService.getStatesByCountry(countryId) : Promise.resolve([]),
    enabled: !!countryId
  });
  
  const { data: cities = [] } = useQuery({
    queryKey: ['filter-cities', stateId],
    queryFn: () => stateId ? doctorsService.getCitiesByState(stateId) : Promise.resolve([]),
    enabled: !!stateId
  });
  
  // Sort state
  const [sortField, setSortField] = useState("created_at");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  
  // Fetch doctors with current filters and pagination
  const loadDoctors = async (page = 1) => {
    setLoading(true);
    try {
      // Build params object
      const params: any = {
        page,
        per_page: pagination.per_page,
        sort_by: sortField,
        sort_order: sortOrder
      };
      
      // Add search query if exists
      if (searchQuery) {
        params.search = searchQuery;
      }
      
      // Add other filters if they have values
      Object.entries(filters).forEach(([key, value]) => {
        if (value) {
          params[key] = value;
        }
      });
      
      const result = await doctorsService.list(params);
      setDoctors(result.data);
      setPagination({
        current_page: result.pagination.current_page,
        total: result.pagination.total,
        per_page: result.pagination.per_page,
        last_page: result.pagination.last_page
      });
    } catch (error) {
      console.error("Error loading doctors:", error);
      toast({
        title: "Error",
        description: "Failed to load doctors. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };
  
  // Load doctors on initial render and when filters/sort/pagination changes
  useEffect(() => {
    loadDoctors(pagination.current_page);
  }, [sortField, sortOrder, pagination.per_page]);
  
  // Handle search form submission
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    loadDoctors(1); // Reset to first page when searching
  };
  
  // Handle filter changes
  const handleFilterChange = (field: string, value: string) => {
    setFilters(prev => ({ ...prev, [field]: value }));
  };
  
  // Handle applying filters
  const applyFilters = () => {
    loadDoctors(1); // Reset to first page when filtering
    setIsFiltersOpen(false);
  };
  
  // Handle reset filters
  const resetFilters = () => {
    setFilters({
      speciality_id: "",
      verified: "",
      country: "",
      state: "",
      city: "",
      date_from: "",
      date_to: "",
    });
    setCountryId(null);
    setStateId(null);
  };
  
  // Handle pagination
  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= pagination.last_page) {
      loadDoctors(page);
    }
  };
  
  // Handle sorting
  const handleSort = (field: string) => {
    if (field === sortField) {
      // Toggle order if clicking on the same field
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      // Set new field and default to ascending order
      setSortField(field);
      setSortOrder("asc");
    }
  };
  
  // Handle adding a new doctor
  const handleAddDoctor = async (data: any) => {
    try {
      const newDoctor = await doctorsService.create(data);
      if (newDoctor) {
        toast({
          title: "Success",
          description: "Doctor added successfully",
        });
        loadDoctors(pagination.current_page);
        setIsAddDialogOpen(false);
      }
    } catch (error) {
      console.error("Error adding doctor:", error);
      toast({
        title: "Error",
        description: "Failed to add doctor",
        variant: "destructive",
      });
    }
  };
  
  // Handle updating a doctor
  const handleUpdateDoctor = async (data: any) => {
    try {
      const updatedDoctor = await doctorsService.update(data);
      if (updatedDoctor) {
        toast({
          title: "Success",
          description: "Doctor updated successfully",
        });
        // Update the doctor in the list
        setDoctors(prev => 
          prev.map(doc => doc.id === updatedDoctor.id ? updatedDoctor : doc)
        );
        setIsEditDialogOpen(false);
      }
    } catch (error) {
      console.error("Error updating doctor:", error);
      toast({
        title: "Error",
        description: "Failed to update doctor",
        variant: "destructive",
      });
    }
  };
  
  // Handle doctor verification toggle
  const handleVerificationToggle = async (id: number, isVerified: boolean) => {
    try {
      await doctorsService.updateVerification(id, isVerified);
      // Update the doctor in the list
      setDoctors(prev => 
        prev.map(doc => doc.id === id ? { ...doc, is_verified: isVerified ? 1 : 0 } : doc)
      );
      toast({
        title: "Success",
        description: `Doctor ${isVerified ? 'verified' : 'unverified'} successfully`,
      });
    } catch (error) {
      console.error("Error toggling verification:", error);
      toast({
        title: "Error",
        description: "Failed to update verification status",
        variant: "destructive",
      });
    }
  };
  
  // Handle bulk verification
  const handleBulkVerification = async (isVerified: boolean) => {
    if (selectedDoctorIds.length === 0) return;
    
    try {
      await doctorsService.bulkUpdateVerification(selectedDoctorIds, isVerified);
      // Update the doctors in the list
      setDoctors(prev => 
        prev.map(doc => selectedDoctorIds.includes(doc.id) ? { ...doc, is_verified: isVerified ? 1 : 0 } : doc)
      );
      setSelectedDoctorIds([]);
      setIsBulkVerifyDialogOpen(false);
      toast({
        title: "Success",
        description: `${selectedDoctorIds.length} doctors ${isVerified ? 'verified' : 'unverified'} successfully`,
      });
    } catch (error) {
      console.error("Error performing bulk verification:", error);
      toast({
        title: "Error",
        description: "Failed to update verification status",
        variant: "destructive",
      });
    }
  };
  
  // Handle doctor deletion
  const handleDeleteDoctor = async () => {
    if (!currentDoctor) return;
    
    try {
      await doctorsService.delete(currentDoctor.id);
      // Remove the doctor from the list
      setDoctors(prev => prev.filter(doc => doc.id !== currentDoctor.id));
      setIsDeleteDialogOpen(false);
      setCurrentDoctor(null);
      toast({
        title: "Success",
        description: "Doctor deleted successfully",
      });
    } catch (error) {
      console.error("Error deleting doctor:", error);
      toast({
        title: "Error",
        description: "Failed to delete doctor",
        variant: "destructive",
      });
    }
  };
  
  // Handle export CSV
  const handleExport = async () => {
    try {
      // Build params object for export
      const params: any = {};
      if (searchQuery) params.search = searchQuery;
      
      // Add other filters if they have values
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params[key] = value;
      });
      
      const downloadUrl = await doctorsService.exportDoctors(params);
      
      // Create a temporary link element and click it to download
      const a = document.createElement('a');
      a.href = downloadUrl;
      a.download = `doctors-export-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      
      toast({
        title: "Export Started",
        description: "Your export has been initiated",
      });
    } catch (error) {
      console.error("Error exporting doctors:", error);
      toast({
        title: "Error",
        description: "Failed to export doctors",
        variant: "destructive",
      });
    }
  };
  
  // Handle row selection for bulk actions
  const handleSelectRow = (doctorId: number, isSelected: boolean) => {
    if (isSelected) {
      setSelectedDoctorIds(prev => [...prev, doctorId]);
    } else {
      setSelectedDoctorIds(prev => prev.filter(id => id !== doctorId));
    }
  };
  
  // Handle select all rows
  const handleSelectAllRows = (isSelected: boolean) => {
    if (isSelected) {
      setSelectedDoctorIds(doctors.map(doc => doc.id));
    } else {
      setSelectedDoctorIds([]);
    }
  };
  
  // View doctor details
  const handleViewDoctor = (doctor: Doctor) => {
    setCurrentDoctor(doctor);
    setIsDetailDialogOpen(true);
  };
  
  // View analytics dashboard
  const handleOpenAnalytics = () => {
    navigate('/dashboard/doctors-analytics');
  };
  
  // Format date for display
  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString();
  };
  
  // Check if filters are active
  const hasActiveFilters = useMemo(() => {
    return Object.values(filters).some(val => !!val);
  }, [filters]);
  
  // Calculate pagination information
  const from = ((pagination.current_page - 1) * pagination.per_page) + 1;
  const to = Math.min(from + pagination.per_page - 1, pagination.total);
  
  // Generate page numbers for pagination UI
  const pageNumbers = useMemo(() => {
    const pages = [];
    const totalPages = pagination.last_page;
    const currentPage = pagination.current_page;
    
    // Always show first page
    pages.push(1);
    
    // Calculate range
    let start = Math.max(2, currentPage - 1);
    let end = Math.min(totalPages - 1, currentPage + 1);
    
    // Add ellipsis after first page if needed
    if (start > 2) {
      pages.push('...');
    }
    
    // Add pages in range
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    
    // Add ellipsis before last page if needed
    if (end < totalPages - 1) {
      pages.push('...');
    }
    
    // Add last page if not already added
    if (totalPages > 1) {
      pages.push(totalPages);
    }
    
    return pages;
  }, [pagination.current_page, pagination.last_page]);

  // Handle filter country change
  const handleFilterCountryChange = (value: string) => {
    if (value) {
      const id = parseInt(value);
      setCountryId(id);
      setStateId(null);
      
      // Find country name
      const selectedCountry = countries.find(c => c.id === id);
      if (selectedCountry) {
        handleFilterChange('country', selectedCountry.name);
      }
      
      // Reset dependent fields
      handleFilterChange('state', '');
      handleFilterChange('city', '');
    } else {
      setCountryId(null);
      setStateId(null);
      handleFilterChange('country', '');
      handleFilterChange('state', '');
      handleFilterChange('city', '');
    }
  };
  
  // Handle filter state change
  const handleFilterStateChange = (value: string) => {
    if (value) {
      const id = parseInt(value);
      setStateId(id);
      
      // Find state name
      const selectedState = states.find(s => s.id === id);
      if (selectedState) {
        handleFilterChange('state', selectedState.name);
      }
      
      // Reset city
      handleFilterChange('city', '');
    } else {
      setStateId(null);
      handleFilterChange('state', '');
      handleFilterChange('city', '');
    }
  };
  
  // Handle filter city change
  const handleFilterCityChange = (value: string) => {
    if (value) {
      // Find city name
      const selectedCity = cities.find(c => c.id === parseInt(value));
      if (selectedCity) {
        handleFilterChange('city', selectedCity.name);
      }
    } else {
      handleFilterChange('city', '');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Doctors</h2>
          <p className="text-muted-foreground">
            Manage doctor profiles, credentials, and verification status.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleExport} className="gap-1">
            <Download className="h-4 w-4" /> Export
          </Button>
          <Button variant="outline" onClick={handleOpenAnalytics} className="gap-1">
            <AreaChart className="h-4 w-4" /> Analytics
          </Button>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-1">
                <Plus className="h-4 w-4" /> Add Doctor
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Add New Doctor</DialogTitle>
                <DialogDescription>
                  Create a new doctor profile with all required information.
                </DialogDescription>
              </DialogHeader>
              <DoctorForm onSubmit={handleAddDoctor} />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="flex justify-between items-center gap-4">
        <form onSubmit={handleSearch} className="flex-1 flex items-center gap-2">
          <div className="relative flex-1 max-w-lg">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by name, email, phone or registration ID..."
              className="pl-9"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Button type="submit" variant="outline">Search</Button>
          
          <Popover open={isFiltersOpen} onOpenChange={setIsFiltersOpen}>
            <PopoverTrigger asChild>
              <Button variant="outline" className="gap-2">
                <Filter className="h-4 w-4" />
                Filters
                {hasActiveFilters && (
                  <Badge variant="secondary" className="ml-1 px-1 rounded-full">
                    {Object.values(filters).filter(Boolean).length}
                  </Badge>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[350px] p-4" align="start">
              <div className="space-y-4">
                <h4 className="font-medium">Filter Doctors</h4>
                
                <div className="space-y-2">
                  <Label htmlFor="verification">Verification Status</Label>
                  <Select
                    value={filters.verified}
                    onValueChange={(value) => handleFilterChange('verified', value)}
                  >
                    <SelectTrigger id="verification">
                      <SelectValue placeholder="All Statuses" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">All Statuses</SelectItem>
                      <SelectItem value="true">Verified</SelectItem>
                      <SelectItem value="false">Unverified</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="country">Country</Label>
                  <Select
                    value={countryId?.toString() || ""}
                    onValueChange={handleFilterCountryChange}
                  >
                    <SelectTrigger id="country">
                      <SelectValue placeholder="All Countries" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">All Countries</SelectItem>
                      {countries.map(country => (
                        <SelectItem key={country.id} value={country.id.toString()}>
                          {country.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="state">State/Province</Label>
                  <Select
                    value={stateId?.toString() || ""}
                    onValueChange={handleFilterStateChange}
                    disabled={!countryId}
                  >
                    <SelectTrigger id="state">
                      <SelectValue placeholder={countryId ? "All States" : "Select a country first"} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">All States</SelectItem>
                      {states.map(state => (
                        <SelectItem key={state.id} value={state.id.toString()}>
                          {state.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="city">City</Label>
                  <Select
                    value={filters.city ? cities.find(c => c.name === filters.city)?.id.toString() || "" : ""}
                    onValueChange={handleFilterCityChange}
                    disabled={!stateId}
                  >
                    <SelectTrigger id="city">
                      <SelectValue placeholder={stateId ? "All Cities" : "Select a state first"} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">All Cities</SelectItem>
                      {cities.map(city => (
                        <SelectItem key={city.id} value={city.id.toString()}>
                          {city.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label>Registration Date Range</Label>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <Label htmlFor="date_from" className="text-xs">From</Label>
                      <Input
                        id="date_from"
                        type="date"
                        value={filters.date_from}
                        onChange={(e) => handleFilterChange('date_from', e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="date_to" className="text-xs">To</Label>
                      <Input
                        id="date_to"
                        type="date"
                        value={filters.date_to}
                        onChange={(e) => handleFilterChange('date_to', e.target.value)}
                      />
                    </div>
                  </div>
                </div>
                
                <div className="flex justify-between pt-2">
                  <Button variant="ghost" onClick={resetFilters} type="button">
                    Reset
                  </Button>
                  <Button onClick={applyFilters} type="button">
                    Apply Filters
                  </Button>
                </div>
              </div>
            </PopoverContent>
          </Popover>
        </form>
        
        <div className="flex items-center gap-2">
          <Label htmlFor="per-page" className="text-sm whitespace-nowrap">Show:</Label>
          <Select
            value={pagination.per_page.toString()}
            onValueChange={(value) => setPagination({...pagination, per_page: parseInt(value)})}
          >
            <SelectTrigger id="per-page" className="h-9 w-[70px]">
              <SelectValue placeholder="15" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="10">10</SelectItem>
              <SelectItem value="15">15</SelectItem>
              <SelectItem value="25">25</SelectItem>
              <SelectItem value="50">50</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      
      {/* Bulk actions */}
      {selectedDoctorIds.length > 0 && (
        <div className="bg-muted p-2 rounded-md flex items-center justify-between">
          <div className="text-sm">
            {selectedDoctorIds.length} {selectedDoctorIds.length === 1 ? 'doctor' : 'doctors'} selected
          </div>
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setIsBulkVerifyDialogOpen(true)}
            >
              <CheckCircle2 className="h-4 w-4 mr-1" /> Verify
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setSelectedDoctorIds([])}
            >
              Cancel
            </Button>
          </div>
        </div>
      )}

      <div className="border rounded-md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[30px]">
                <Checkbox 
                  checked={doctors.length > 0 && selectedDoctorIds.length === doctors.length}
                  onCheckedChange={handleSelectAllRows}
                />
              </TableHead>
              <TableHead className="w-[250px]">
                <button 
                  className="flex items-center gap-1" 
                  onClick={() => handleSort('name')}
                >
                  Name
                  {sortField === 'name' && (
                    sortOrder === 'asc' ? 
                    <ChevronUp className="h-4 w-4" /> : 
                    <ChevronDown className="h-4 w-4" />
                  )}
                </button>
              </TableHead>
              <TableHead>Contact</TableHead>
              <TableHead>
                <button 
                  className="flex items-center gap-1" 
                  onClick={() => handleSort('experience_years')}
                >
                  Experience
                  {sortField === 'experience_years' && (
                    sortOrder === 'asc' ? 
                    <ChevronUp className="h-4 w-4" /> : 
                    <ChevronDown className="h-4 w-4" />
                  )}
                </button>
              </TableHead>
              <TableHead className="w-[120px]">
                <button 
                  className="flex items-center gap-1" 
                  onClick={() => handleSort('is_verified')}
                >
                  Status
                  {sortField === 'is_verified' && (
                    sortOrder === 'asc' ? 
                    <ChevronUp className="h-4 w-4" /> : 
                    <ChevronDown className="h-4 w-4" />
                  )}
                </button>
              </TableHead>
              <TableHead className="w-[140px]">
                <button 
                  className="flex items-center gap-1" 
                  onClick={() => handleSort('created_at')}
                >
                  Registered
                  {sortField === 'created_at' && (
                    sortOrder === 'asc' ? 
                    <ChevronUp className="h-4 w-4" /> : 
                    <ChevronDown className="h-4 w-4" />
                  )}
                </button>
              </TableHead>
              <TableHead className="text-right w-[80px]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              // Loading state with skeleton rows
              Array.from({ length: 5 }).map((_, index) => (
                <TableRow key={`skeleton-${index}`}>
                  <TableCell><Skeleton className="h-4 w-4" /></TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Skeleton className="h-10 w-10 rounded-full" />
                      <div className="space-y-1">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-3 w-24" />
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-24 mt-1" />
                  </TableCell>
                  <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-16" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-8 rounded-full ml-auto" /></TableCell>
                </TableRow>
              ))
            ) : doctors.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                  {hasActiveFilters ? "No doctors match your filters" : "No doctors found"}
                </TableCell>
              </TableRow>
            ) : (
              doctors.map((doctor) => (
                <TableRow key={doctor.id}>
                  <TableCell>
                    <Checkbox 
                      checked={selectedDoctorIds.includes(doctor.id)}
                      onCheckedChange={(checked) => handleSelectRow(doctor.id, !!checked)}
                    />
                  </TableCell>
                  <TableCell>
                    <div className="flex items-start gap-2">
                      <div className="h-10 w-10 rounded-full overflow-hidden bg-muted flex items-center justify-center">
                        {doctor.profile_image ? (
                          <img
                            src={doctor.profile_image.startsWith('http') 
                              ? doctor.profile_image 
                              : `${import.meta.env.VITE_API_BASE_URL}/storage/doctors/${doctor.profile_image}`}
                            alt={doctor.name}
                            className="h-full w-full object-cover"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${doctor.name}&background=random`;
                            }}
                          />
                        ) : (
                          <img
                            src={`https://ui-avatars.com/api/?name=${doctor.name}&background=random`}
                            alt={doctor.name}
                            className="h-full w-full object-cover"
                          />
                        )}
                      </div>
                      <div>
                        <div className="font-medium">{doctor.name}</div>
                        <div className="text-sm text-muted-foreground">
                          {doctor.specialities && doctor.specialities.length > 0
                            ? doctor.specialities.map(s => s.name).join(', ')
                            : "No speciality"}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">{doctor.email}</div>
                    <div className="text-sm text-muted-foreground">{doctor.phone}</div>
                  </TableCell>
                  <TableCell>
                    {doctor.experience_years > 0 
                      ? `${doctor.experience_years} years` 
                      : "Not specified"}
                  </TableCell>
                  <TableCell>
                    {doctor.is_verified ? (
                      <Badge variant="success" className="gap-1">
                        <CheckCircle2 className="h-3 w-3" /> Verified
                      </Badge>
                    ) : (
                      <Badge variant="secondary" className="gap-1">
                        <XCircle className="h-3 w-3" /> Unverified
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      {formatDate(doctor.created_at)}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleViewDoctor(doctor)}>
                          View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => {
                            setCurrentDoctor(doctor);
                            setIsEditDialogOpen(true);
                          }}
                        >
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onClick={() => handleVerificationToggle(doctor.id, !doctor.is_verified)}
                        >
                          {doctor.is_verified ? "Mark as Unverified" : "Mark as Verified"}
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          className="text-destructive"
                          onClick={() => {
                            setCurrentDoctor(doctor);
                            setIsDeleteDialogOpen(true);
                          }}
                        >
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination controls */}
      {pagination.total > 0 && (
        <div className="flex justify-between items-center text-sm">
          <div className="text-muted-foreground">
            Showing {from} to {to} of {pagination.total} doctors
          </div>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon"
              onClick={() => handlePageChange(pagination.current_page - 1)}
              disabled={pagination.current_page === 1}
            >
              <ChevronUp className="h-4 w-4 rotate-90" />
            </Button>
            
            {pageNumbers.map((page, i) => (
              typeof page === 'number' ? (
                <Button
                  key={i}
                  variant={page === pagination.current_page ? "default" : "outline"}
                  size="sm"
                  onClick={() => handlePageChange(page)}
                >
                  {page}
                </Button>
              ) : (
                <div key={i} className="px-2 text-muted-foreground">
                  {page}
                </div>
              )
            ))}
            
            <Button
              variant="outline"
              size="icon"
              onClick={() => handlePageChange(pagination.current_page + 1)}
              disabled={pagination.current_page === pagination.last_page}
            >
              <ChevronDown className="h-4 w-4 rotate-90" />
            </Button>
          </div>
        </div>
      )}

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Doctor</DialogTitle>
            <DialogDescription>
              Update doctor profile information
            </DialogDescription>
          </DialogHeader>
          <DoctorForm
            doctor={currentDoctor}
            onSubmit={handleUpdateDoctor}
          />
        </DialogContent>
      </Dialog>

      {/* Detail Dialog */}
      <Dialog open={isDetailDialogOpen} onOpenChange={setIsDetailDialogOpen}>
        <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Doctor Details</DialogTitle>
          </DialogHeader>
          {currentDoctor && <DoctorDetail doctor={currentDoctor} />}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Deletion</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete {currentDoctor?.name}? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteDoctor}
              className="bg-destructive text-destructive-foreground"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Bulk Verification Dialog */}
      <AlertDialog open={isBulkVerifyDialogOpen} onOpenChange={setIsBulkVerifyDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Bulk Verification</AlertDialogTitle>
            <AlertDialogDescription>
              Apply verification status to {selectedDoctorIds.length} selected doctors.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="flex justify-around py-4">
            <Button
              variant="outline"
              onClick={() => handleBulkVerification(true)}
              className="gap-1"
            >
              <CheckCircle2 className="h-4 w-4" /> Mark as Verified
            </Button>
            <Button
              variant="outline"
              onClick={() => handleBulkVerification(false)}
              className="gap-1"
            >
              <XCircle className="h-4 w-4" /> Mark as Unverified
            </Button>
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default DoctorsPage;
