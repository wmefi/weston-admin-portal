
import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, Video, Calendar, Users2, UserRound } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { analyticsService, DashboardCounts, DoctorsBySpeciality } from "@/services/analytics.service";

interface StatsData {
  specialities: number;
  videos: number;
  events: number;
  communities: number;
}

const DashboardOverview = () => {
  const [stats, setStats] = useState<StatsData>({
    specialities: 0,
    videos: 0,
    events: 0,
    communities: 0,
  });
  const [dashboardCounts, setDashboardCounts] = useState<DashboardCounts | null>(null);
  const [doctorsBySpeciality, setDoctorsBySpeciality] = useState<DoctorsBySpeciality[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // Fetch dashboard counts
        const counts = await analyticsService.getDashboardCounts();
        if (counts) {
          setDashboardCounts(counts);
        }

        // Fetch doctors by speciality
        const specialitiesData = await analyticsService.getDoctorsBySpeciality();
        setDoctorsBySpeciality(specialitiesData);

        // In a real app, this would fetch data from an API
        // For demo purposes, we're using mock data
        setStats({
          specialities: 12,
          videos: 45,
          events: 8,
          communities: 5,
        });
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Doctors
            </CardTitle>
            <UserRound className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dashboardCounts?.doctors.total || 0}</div>
            <p className="text-xs text-muted-foreground">
              {dashboardCounts?.doctors.verified || 0} verified doctors
            </p>
          </CardContent>
        </Card>
      
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Specialities
            </CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.specialities}</div>
            <p className="text-xs text-muted-foreground">
              Medical disciplines offered
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Articles
            </CardTitle>
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 text-muted-foreground">
              <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path>
              <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path>
            </svg>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dashboardCounts?.content.articles || 0}</div>
            <p className="text-xs text-muted-foreground">
              Published medical articles
            </p>
          </CardContent>
        </Card>

        {/* <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Cases
            </CardTitle>
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 text-muted-foreground">
              <rect x="3" y="3" width="18" height="18" rx="2"></rect>
              <path d="M8 12h8"></path>
              <path d="M12 8v8"></path>
            </svg>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dashboardCounts?.content.cases || 0}</div>
            <p className="text-xs text-muted-foreground">
              Medical case studies
            </p>
          </CardContent>
        </Card> */}
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Videos
            </CardTitle>
            <Video className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dashboardCounts?.content.videos || stats.videos}</div>
            <p className="text-xs text-muted-foreground">
              Educational videos available
            </p>
          </CardContent>
        </Card>
        
        {/* <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Events
            </CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dashboardCounts?.content.live_events || stats.events}</div>
            <p className="text-xs text-muted-foreground">
              Upcoming and past events
            </p>
          </CardContent>
        </Card> */}

        {/* <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Communities
            </CardTitle>
            <Users2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.communities}</div>
            <p className="text-xs text-muted-foreground">
              Active learning communities
            </p>
          </CardContent>
        </Card> */}
      </div>

      {/* Doctors by Speciality Card with Accordion */}
      {/* <Card className="col-span-2">
        <CardHeader>
          <CardTitle>Doctors by Speciality</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-4">Loading...</div>
          ) : doctorsBySpeciality.length === 0 ? (
            <div className="text-center py-4 text-muted-foreground">No data available</div>
          ) : (
            <Accordion type="single" collapsible className="w-full">
              {doctorsBySpeciality.map((speciality) => (
                <AccordionItem value={`item-${speciality.id}`} key={speciality.id}>
                  <AccordionTrigger className="hover:no-underline">
                    <div className="flex justify-between w-full pr-4">
                      <span>{speciality.name}</span>
                      <span className="font-bold">{speciality.doctors_count}</span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="pl-4 border-l-2 border-gray-200 ml-2">
                      <p className="text-sm text-muted-foreground mb-2">
                        {speciality.description || 'No description available'}
                      </p>
                      <div className="flex justify-between text-sm">
                        <span>Total Doctors:</span>
                        <span className="font-medium">{speciality.doctors_count}</span>
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          )}
        </CardContent>
      </Card> */}

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="col-span-1">
          <CardHeader>
            <CardTitle>Recent Activities</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center">
                <div className="mr-4 rounded-full bg-primary/10 p-2">
                  <BookOpen className="h-4 w-4 text-primary" />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium">New speciality added</p>
                  <p className="text-xs text-muted-foreground">
                    Neurosurgery was added by Admin
                  </p>
                </div>
                <div className="ml-auto text-xs text-muted-foreground">
                  1 hour ago
                </div>
              </div>
              
              <div className="flex items-center">
                <div className="mr-4 rounded-full bg-primary/10 p-2">
                  <Video className="h-4 w-4 text-primary" />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium">Video uploaded</p>
                  <p className="text-xs text-muted-foreground">
                    "Advanced Cardiac Procedures" was uploaded
                  </p>
                </div>
                <div className="ml-auto text-xs text-muted-foreground">
                  3 hours ago
                </div>
              </div>
              
              <div className="flex items-center">
                <div className="mr-4 rounded-full bg-primary/10 p-2">
                  <Calendar className="h-4 w-4 text-primary" />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium">Event scheduled</p>
                  <p className="text-xs text-muted-foreground">
                    "Medical Ethics Seminar" was scheduled
                  </p>
                </div>
                <div className="ml-auto text-xs text-muted-foreground">
                  1 day ago
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="col-span-1">
          <CardHeader>
            <CardTitle>Platform Statistics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-sm font-medium">User Engagement</span>
                  <span className="text-sm text-muted-foreground">65%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-primary/10">
                  <div className="h-full w-[65%] bg-primary" />
                </div>
              </div>
              
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-sm font-medium">Video Completion</span>
                  <span className="text-sm text-muted-foreground">48%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-primary/10">
                  <div className="h-full w-[48%] bg-primary" />
                </div>
              </div>
              
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-sm font-medium">Event Attendance</span>
                  <span className="text-sm text-muted-foreground">72%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-primary/10">
                  <div className="h-full w-[72%] bg-primary" />
                </div>
              </div>
              
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-sm font-medium">Community Activity</span>
                  <span className="text-sm text-muted-foreground">53%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-primary/10">
                  <div className="h-full w-[53%] bg-primary" />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default DashboardOverview;
