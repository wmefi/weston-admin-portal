import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { 
  Users, 
  BarChart, 
  BookOpen, 
  Calendar, 
  Clock,
  CheckCircle2,
  XCircle,
  MapPin,
  GraduationCap,
  FileCheck,
  Star,
  User,
  Building,
  Mail,
  Phone
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/components/ui/use-toast";

import { Doctor, DoctorActivity, doctorsService } from "@/services/doctors.service";

interface DoctorDetailProps {
  doctor: Doctor;
}

export const DoctorDetail = ({ doctor }: DoctorDetailProps) => {
  const { toast } = useToast();
  const [currentTab, setCurrentTab] = useState("profile");
  
  // Fetch additional data for the doctor
  const { data: activityLog = [], isLoading: isLoadingActivity } = useQuery({
    queryKey: ['doctorActivity', doctor.id],
    queryFn: () => doctorsService.getActivityLog(doctor.id),
    enabled: currentTab === 'activity'
  });
  
  const formatDate = (dateStr: string | undefined) => {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };
  
  const formatDateTime = (dateStr: string | undefined) => {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };
  
  const handleVerificationToggle = async () => {
    try {
      await doctorsService.updateVerification(doctor.id, !doctor.is_verified);
      toast({
        title: "Success",
        description: `Doctor ${!doctor.is_verified ? 'verified' : 'unverified'} successfully`,
      });
      // Here we would reload doctor data or update the UI
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update verification status",
        variant: "destructive",
      });
    }
  };
  
  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'case_created':
        return <FileCheck className="h-4 w-4 text-blue-500" />;
      case 'case_comment':
      case 'comment':
        return <BookOpen className="h-4 w-4 text-green-500" />;
      case 'like':
        return <Star className="h-4 w-4 text-yellow-500" />;
      case 'survey_response':
        return <BarChart className="h-4 w-4 text-purple-500" />;
      case 'event_registration':
        return <Calendar className="h-4 w-4 text-red-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };
  
  const getActivityLabel = (activity: DoctorActivity) => {
    switch (activity.activity_type) {
      case 'case_created':
        return `Created a case: ${activity.title}`;
      case 'case_comment':
        return `Commented on a case`;
      case 'comment':
        return `Commented on ${activity.commentable_type?.replace('App\\Models\\', '')}`;
      case 'like':
        return `Liked ${activity.likeable_type?.replace('App\\Models\\', '')}`;
      case 'survey_response':
        return 'Responded to a survey';
      case 'event_registration':
        return 'Registered for an event';
      default:
        return 'Performed an action';
    }
  };

  return (
    <div className="space-y-6">
      {/* Doctor profile header */}
      <div className="flex items-center gap-4">
        <div className="h-24 w-24 rounded-full overflow-hidden bg-muted">
          <Avatar className="h-24 w-24">
            <AvatarImage 
              src={doctor.profile_image ? (
                doctor.profile_image.startsWith('http') 
                  ? doctor.profile_image 
                  : `${import.meta.env.VITE_API_BASE_URL}/storage/doctors/${doctor.profile_image}`
              ) : ''}
              alt={doctor.name}
              onError={(e) => {
                (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${doctor.name}&size=96&background=random`;
              }}
            />
            <AvatarFallback>{doctor.name.split(' ').map(n => n[0]).join('').toUpperCase()}</AvatarFallback>
          </Avatar>
        </div>
        
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-bold">{doctor.name}</h2>
            {doctor.is_verified ? (
              <Badge variant="success" className="gap-1">
                <CheckCircle2 className="h-3 w-3" /> Verified
              </Badge>
            ) : (
              <Badge variant="secondary" className="gap-1">
                <XCircle className="h-3 w-3" /> Unverified
              </Badge>
            )}
            {doctor.is_demo && (
              <Badge variant="outline">Demo Account</Badge>
            )}
          </div>
          
          <div className="flex items-center gap-2 text-muted-foreground">
            <div className="flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" />
              <span className="text-sm">
                {[doctor.city, doctor.state, doctor.country].filter(Boolean).join(', ') || 'Location not specified'}
              </span>
            </div>
          </div>
          
          <div className="flex flex-wrap gap-2 mt-2">
            {doctor.specialities?.map((speciality) => (
              <Badge key={speciality.id} variant="outline">{speciality.name}</Badge>
            ))}
          </div>
        </div>
      </div>

      <Tabs value={currentTab} onValueChange={setCurrentTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="activity">Activity</TabsTrigger>
          <TabsTrigger value="stats">Statistics</TabsTrigger>
          <TabsTrigger value="verification">Verification</TabsTrigger>
        </TabsList>
        
        <TabsContent value="profile" className="space-y-6 pt-4">
          {/* Contact Information */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Contact Information</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="grid grid-cols-2 gap-4">
                <div>
                  <dt className="text-sm font-medium text-muted-foreground flex items-center gap-1">
                    <Mail className="h-3.5 w-3.5" /> Email
                  </dt>
                  <dd className="mt-1">{doctor.email}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-muted-foreground flex items-center gap-1">
                    <Phone className="h-3.5 w-3.5" /> Phone
                  </dt>
                  <dd className="mt-1">{doctor.phone}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-muted-foreground flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" /> Country
                  </dt>
                  <dd className="mt-1">{doctor.country || 'Not specified'}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-muted-foreground flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" /> State/City
                  </dt>
                  <dd className="mt-1">
                    {[doctor.city, doctor.state].filter(Boolean).join(', ') || 'Not specified'}
                  </dd>
                </div>
              </dl>
            </CardContent>
          </Card>
          
          {/* Professional Information */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Professional Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <dl className="grid grid-cols-2 gap-4">
                  <div>
                    <dt className="text-sm font-medium text-muted-foreground flex items-center gap-1">
                      <Building className="h-3.5 w-3.5" /> Workplace
                    </dt>
                    <dd className="mt-1">{doctor.workplace || 'Not specified'}</dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-muted-foreground flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" /> Experience
                    </dt>
                    <dd className="mt-1">
                      {doctor.experience_years ? `${doctor.experience_years} years` : 'Not specified'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-muted-foreground flex items-center gap-1">
                      <FileCheck className="h-3.5 w-3.5" /> Medical Registration ID
                    </dt>
                    <dd className="mt-1">{doctor.medical_registration_id || 'Not provided'}</dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-muted-foreground flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" /> Registration Country
                    </dt>
                    <dd className="mt-1">{doctor.medical_registration_country || 'Not specified'}</dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="text-sm font-medium text-muted-foreground flex items-center gap-1">
                      <GraduationCap className="h-3.5 w-3.5" /> Higher Education
                    </dt>
                    <dd className="mt-1">{doctor.higher_education || 'Not provided'}</dd>
                  </div>
                </dl>
                
                <div>
                  <h4 className="text-sm font-medium text-muted-foreground mb-2">Biography</h4>
                  <p className="text-sm">{doctor.bio || 'No biography provided.'}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          {/* Registration Certificate */}
          {doctor.medical_registration_certificate && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Registration Certificate</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm">Certificate on file</p>
                    {doctor.medical_registration_certificate.endsWith('.pdf') ? (
                      <Button variant="outline" size="sm" className="mt-2" asChild>
                        <a 
                          href={`${import.meta.env.VITE_API_BASE_URL}/storage/doctor_certificates/${doctor.medical_registration_certificate}`} 
                          target="_blank" 
                          rel="noopener noreferrer"
                        >
                          View PDF
                        </a>
                      </Button>
                    ) : (
                      <div className="mt-2 max-w-md">
                        <img 
                          src={`${import.meta.env.VITE_API_BASE_URL}/storage/doctor_certificates/${doctor.medical_registration_certificate}`} 
                          alt="Registration Certificate" 
                          className="max-w-full rounded-md"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = 'https://placehold.co/400x300?text=Certificate+Not+Available';
                          }}
                        />
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
        
        <TabsContent value="activity" className="pt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Recent Activity</CardTitle>
              <CardDescription>
                Recent actions taken by {doctor.name}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoadingActivity ? (
                <div className="text-center py-4">Loading activity...</div>
              ) : activityLog.length === 0 ? (
                <div className="text-center py-4 text-muted-foreground">
                  No recent activity found for this doctor.
                </div>
              ) : (
                <ScrollArea className="h-[400px]">
                  <div className="space-y-4">
                    {activityLog.map((activity) => (
                      <div key={`${activity.id}-${activity.activity_type}`} className="flex gap-3">
                        <div className="flex-none mt-0.5">
                          <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center">
                            {getActivityIcon(activity.activity_type)}
                          </div>
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium">{getActivityLabel(activity)}</p>
                          <p className="text-xs text-muted-foreground">
                            {formatDateTime(activity.created_at)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="stats" className="space-y-4 pt-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Cases</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{doctor.case_count || 0}</div>
                <p className="text-xs text-muted-foreground">Total cases created</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Followers</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{doctor.follower_count || 0}</div>
                <p className="text-xs text-muted-foreground">Doctors following this profile</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Following</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{doctor.following_count || 0}</div>
                <p className="text-xs text-muted-foreground">Profiles this doctor follows</p>
              </CardContent>
            </Card>
          </div>
          
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Activity Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Summary of doctor's participation on the platform.
              </p>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Metric</TableHead>
                    <TableHead className="text-right">Count</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell>Registration Date</TableCell>
                    <TableCell className="text-right">{formatDate(doctor.created_at)}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Days on Platform</TableCell>
                    <TableCell className="text-right">
                      {Math.floor((new Date().getTime() - new Date(doctor.created_at).getTime()) / (1000 * 60 * 60 * 24))}
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Cases Created</TableCell>
                    <TableCell className="text-right">{doctor.case_count || 0}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Total Network</TableCell>
                    <TableCell className="text-right">{(doctor.follower_count || 0) + (doctor.following_count || 0)}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="verification" className="pt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Verification Status</CardTitle>
              <CardDescription>
                Manage doctor's verification status
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {doctor.is_verified ? (
                      <>
                        <CheckCircle2 className="h-5 w-5 text-green-500" />
                        <div>
                          <p className="font-medium">Verified Doctor</p>
                          <p className="text-sm text-muted-foreground">
                            This doctor account has been verified by an administrator.
                          </p>
                        </div>
                      </>
                    ) : (
                      <>
                        <XCircle className="h-5 w-5 text-amber-500" />
                        <div>
                          <p className="font-medium">Unverified Doctor</p>
                          <p className="text-sm text-muted-foreground">
                            This doctor account has not been verified yet.
                          </p>
                        </div>
                      </>
                    )}
                  </div>
                  <Button 
                    onClick={handleVerificationToggle}
                    variant={doctor.is_verified ? "outline" : "default"}
                  >
                    {doctor.is_verified ? "Mark as Unverified" : "Mark as Verified"}
                  </Button>
                </div>
                
                <Separator />
                
                <div>
                  <h3 className="text-sm font-medium mb-2">Verification Requirements</h3>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <div className={`h-4 w-4 rounded-full ${doctor.medical_registration_id ? 'bg-green-500' : 'bg-amber-500'}`}></div>
                      <p className="text-sm">Valid Medical Registration ID</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className={`h-4 w-4 rounded-full ${doctor.medical_registration_certificate ? 'bg-green-500' : 'bg-amber-500'}`}></div>
                      <p className="text-sm">Registration Certificate</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className={`h-4 w-4 rounded-full ${doctor.medical_registration_country ? 'bg-green-500' : 'bg-amber-500'}`}></div>
                      <p className="text-sm">Registration Country</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className={`h-4 w-4 rounded-full ${doctor.workplace ? 'bg-green-500' : 'bg-amber-500'}`}></div>
                      <p className="text-sm">Workplace Information</p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}; 