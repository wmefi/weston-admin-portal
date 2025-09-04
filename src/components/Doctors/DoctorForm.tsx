import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DialogFooter } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQuery } from "@tanstack/react-query";

import { Doctor, CreateDoctorData, doctorsService, LocationData } from "@/services/doctors.service";

interface DoctorFormProps {
  doctor?: Doctor;
  onSubmit: (data: CreateDoctorData | any) => void;
}

export const DoctorForm = ({ doctor, onSubmit }: DoctorFormProps) => {
  // Basic info
  const [name, setName] = useState(doctor?.name || "");
  const [email, setEmail] = useState(doctor?.email || "");
  const [phone, setPhone] = useState(doctor?.phone || "");
  const [experienceYears, setExperienceYears] = useState<number | undefined>(doctor?.experience_years);
  const [workplace, setWorkplace] = useState(doctor?.workplace || "");
  const [bio, setBio] = useState(doctor?.bio || "");
  const [selectedSpecialities, setSelectedSpecialities] = useState<number[]>(
    doctor?.specialities?.map(s => s.id) || []
  );

  // Location info
  const [countryId, setCountryId] = useState<number | null>(null);
  const [stateId, setStateId] = useState<number | null>(null);
  const [cityId, setCityId] = useState<number | null>(null);
  const [country, setCountry] = useState(doctor?.country || "");
  const [state, setState] = useState(doctor?.state || "");
  const [city, setCity] = useState(doctor?.city || "");
  const [countryCode, setCountryCode] = useState(doctor?.country_code || "");

  // Medical registration
  const [medRegId, setMedRegId] = useState(doctor?.medical_registration_id || "");
  const [medRegCountry, setMedRegCountry] = useState(doctor?.medical_registration_country || "");
  const [higherEducation, setHigherEducation] = useState(doctor?.higher_education || "");
  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [medRegCertificate, setMedRegCertificate] = useState<File | null>(null);
  
  // Status
  const [isVerified, setIsVerified] = useState(doctor?.is_verified === 1);
  const [isDemo, setIsDemo] = useState(doctor?.is_demo || false);
  
  // Location data queries
  const { data: countries = [] } = useQuery({
    queryKey: ['countries'],
    queryFn: doctorsService.getCountries
  });
  
  const { data: states = [], refetch: refetchStates } = useQuery({
    queryKey: ['states', countryId],
    queryFn: () => countryId ? doctorsService.getStatesByCountry(countryId) : Promise.resolve([]),
    enabled: !!countryId
  });
  
  const { data: cities = [], refetch: refetchCities } = useQuery({
    queryKey: ['cities', stateId],
    queryFn: () => stateId ? doctorsService.getCitiesByState(stateId) : Promise.resolve([]),
    enabled: !!stateId
  });
  
  // Dummy specialities for now - in a real implementation, these would come from an API call
  const specialities = [
    { id: 1, name: "Cardiology" },
    { id: 2, name: "Neurology" },
    { id: 3, name: "Pediatrics" },
    { id: 4, name: "Dermatology" },
    { id: 5, name: "Orthopedics" },
    { id: 6, name: "Gynecology" },
    { id: 7, name: "Oncology" },
    { id: 8, name: "Urology" },
    { id: 9, name: "Psychiatry" },
    { id: 10, name: "General Medicine" },
  ];
  
  // Initialize location IDs based on doctor data
  useEffect(() => {
    if (doctor && countries.length > 0) {
      // Find country ID by name
      const foundCountry = countries.find(c => c.name === doctor.country);
      if (foundCountry) {
        setCountryId(foundCountry.id);
      }
    }
  }, [doctor, countries]);
  
  // Fetch states when country is selected
  useEffect(() => {
    if (countryId && states.length > 0 && doctor) {
      // Find state ID by name
      const foundState = states.find(s => s.name === doctor.state);
      if (foundState) {
        setStateId(foundState.id);
      }
    }
  }, [countryId, states, doctor]);
  
  // Fetch cities when state is selected
  useEffect(() => {
    if (stateId && cities.length > 0 && doctor) {
      // Find city ID by name
      const foundCity = cities.find(c => c.name === doctor.city);
      if (foundCity) {
        setCityId(foundCity.id);
      }
    }
  }, [stateId, cities, doctor]);
  
  // Handle country change
  const handleCountryChange = (countryId: string) => {
    const id = parseInt(countryId);
    setCountryId(id);
    setStateId(null);
    setCityId(null);
    setState("");
    setCity("");
    
    // Find country name
    const selectedCountry = countries.find(c => c.id === id);
    if (selectedCountry) {
      setCountry(selectedCountry.name);
    }
  };
  
  // Handle state change
  const handleStateChange = (stateId: string) => {
    const id = parseInt(stateId);
    setStateId(id);
    setCityId(null);
    setCity("");
    
    // Find state name
    const selectedState = states.find(s => s.id === id);
    if (selectedState) {
      setState(selectedState.name);
    }
  };
  
  // Handle city change
  const handleCityChange = (cityId: string) => {
    const id = parseInt(cityId);
    setCityId(id);
    
    // Find city name
    const selectedCity = cities.find(c => c.id === id);
    if (selectedCity) {
      setCity(selectedCity.name);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const formData: any = {
      name,
      email,
      phone,
      bio,
      experience_years: experienceYears,
      workplace,
      country,
      country_code: countryCode,
      state,
      city,
      medical_registration_id: medRegId,
      medical_registration_country: medRegCountry,
      higher_education: higherEducation,
      is_verified: isVerified,
      is_demo: isDemo,
      specialities: selectedSpecialities,
    };

    if (profileImage) {
      formData.profile_image = profileImage;
    }

    if (medRegCertificate) {
      formData.medical_registration_certificate = medRegCertificate;
    }

    if (doctor) {
      formData.id = doctor.id;
    }

    onSubmit(formData);
  };

  const handleSpecialityToggle = (specialityId: number) => {
    setSelectedSpecialities(prev => {
      if (prev.includes(specialityId)) {
        return prev.filter(id => id !== specialityId);
      } else {
        return [...prev, specialityId];
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Tabs defaultValue="basic" className="w-full">
        <TabsList className="grid grid-cols-3 mb-4">
          <TabsTrigger value="basic">Basic Information</TabsTrigger>
          <TabsTrigger value="professional">Professional Details</TabsTrigger>
          <TabsTrigger value="verification">Verification & Status</TabsTrigger>
        </TabsList>
        
        <TabsContent value="basic" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              <Input
                id="phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="experience">Years of Experience</Label>
              <Input
                id="experience"
                type="number"
                min="0"
                value={experienceYears !== undefined ? experienceYears : ""}
                onChange={(e) => setExperienceYears(e.target.valueAsNumber)}
              />
            </div>
            
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="workplace">Current Workplace</Label>
              <Input
                id="workplace"
                value={workplace}
                onChange={(e) => setWorkplace(e.target.value)}
              />
            </div>
            
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="bio">Biography</Label>
              <Textarea
                id="bio"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="min-h-[120px]"
              />
            </div>
            
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="profile-image">Profile Image</Label>
              <div className="flex items-center gap-4">
                {doctor?.profile_image && !profileImage && (
                  <div className="h-16 w-16 rounded-full overflow-hidden bg-muted">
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
                  </div>
                )}
                <Input
                  id="profile-image"
                  type="file"
                  onChange={(e) => e.target.files && setProfileImage(e.target.files[0])}
                  accept="image/*"
                />
              </div>
            </div>
          </div>
        </TabsContent>
        
        <TabsContent value="professional" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2 md:col-span-2">
              <Label>Specialities</Label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2 p-4 border rounded-md max-h-[200px] overflow-y-auto">
                {specialities.map(speciality => (
                  <div key={speciality.id} className="flex items-center gap-2">
                    <Checkbox 
                      id={`speciality-${speciality.id}`}
                      checked={selectedSpecialities.includes(speciality.id)}
                      onCheckedChange={() => handleSpecialityToggle(speciality.id)}
                    />
                    <Label htmlFor={`speciality-${speciality.id}`} className="text-sm">
                      {speciality.name}
                    </Label>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="country">Country</Label>
              <Select 
                value={countryId?.toString() || ""}
                onValueChange={handleCountryChange}
              >
                <SelectTrigger id="country">
                  <SelectValue placeholder="Select a country" />
                </SelectTrigger>
                <SelectContent>
                  {countries.map(country => (
                    <SelectItem key={country.id} value={country.id.toString()}>
                      {country.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="country-code">Country Code</Label>
              <Input
                id="country-code"
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
                placeholder="e.g., US, UK, IN"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="state">State/Province</Label>
              <Select 
                value={stateId?.toString() || ""}
                onValueChange={handleStateChange}
                disabled={!countryId}
              >
                <SelectTrigger id="state">
                  <SelectValue placeholder={countryId ? "Select a state" : "Select a country first"} />
                </SelectTrigger>
                <SelectContent>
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
                value={cityId?.toString() || ""}
                onValueChange={handleCityChange}
                disabled={!stateId}
              >
                <SelectTrigger id="city">
                  <SelectValue placeholder={stateId ? "Select a city" : "Select a state first"} />
                </SelectTrigger>
                <SelectContent>
                  {cities.map(city => (
                    <SelectItem key={city.id} value={city.id.toString()}>
                      {city.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="medical-reg-id">Medical Registration ID</Label>
              <Input
                id="medical-reg-id"
                value={medRegId}
                onChange={(e) => setMedRegId(e.target.value)}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="medical-reg-country">Registration Country</Label>
              <Select 
                value={medRegCountry} 
                onValueChange={setMedRegCountry}
              >
                <SelectTrigger id="medical-reg-country">
                  <SelectValue placeholder="Select a country" />
                </SelectTrigger>
                <SelectContent>
                  {countries.map(country => (
                    <SelectItem key={`reg-${country.id}`} value={country.name}>
                      {country.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="higher-education">Higher Education</Label>
              <Input
                id="higher-education"
                value={higherEducation}
                onChange={(e) => setHigherEducation(e.target.value)}
                placeholder="e.g., MD, PhD in Cardiology"
              />
            </div>
            
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="medical-reg-certificate">Medical Registration Certificate</Label>
              <div className="flex items-center gap-4">
                {doctor?.medical_registration_certificate && !medRegCertificate && (
                  <div className="text-sm text-blue-600">
                    Certificate on file
                  </div>
                )}
                <Input
                  id="medical-reg-certificate"
                  type="file"
                  onChange={(e) => e.target.files && setMedRegCertificate(e.target.files[0])}
                  accept=".pdf,.jpg,.jpeg,.png"
                />
              </div>
              <p className="text-xs text-muted-foreground">
                PDF, JPG, or PNG files only. Max 5MB.
              </p>
            </div>
          </div>
        </TabsContent>
        
        <TabsContent value="verification" className="space-y-4">
          <div className="space-y-6">
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="is-verified" 
                checked={isVerified}
                onCheckedChange={(checked) => setIsVerified(!!checked)}
              />
              <div>
                <Label htmlFor="is-verified">Verified Doctor</Label>
                <p className="text-sm text-muted-foreground">
                  Mark this doctor as verified, which gives them additional privileges.
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="is-demo" 
                checked={isDemo}
                onCheckedChange={(checked) => setIsDemo(!!checked)}
              />
              <div>
                <Label htmlFor="is-demo">Demo Account</Label>
                <p className="text-sm text-muted-foreground">
                  This is a demo account for testing or showcase purposes.
                </p>
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
      
      <DialogFooter>
        <Button type="submit">
          {doctor ? "Update Doctor" : "Add Doctor"}
        </Button>
      </DialogFooter>
    </form>
  );
}; 