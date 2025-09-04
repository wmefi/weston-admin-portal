import { useState, useEffect } from "react";
import { 
  Users, UserCheck, UserX, ArrowLeft, 
  ArrowDownUp, MapPin, Award, Activity
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";

import { doctorsService, DoctorAnalytics } from "@/services/doctors.service";

// This is a placeholder component for charts - in a real app, you'd use a charting library
const LineChart = ({ data, className }: { data: Record<string, number>, className?: string }) => {
  const entries = Object.entries(data);
  const maxValue = Math.max(...Object.values(data));
  
  return (
    <div className={`w-full h-64 bg-background rounded-md border p-4 ${className}`}>
      <div className="h-full flex items-end">
        {entries.map(([month, value], i) => (
          <div key={i} className="flex-1 flex flex-col items-center justify-end h-full mr-1">
            <div 
              className="w-full bg-primary rounded-t-sm" 
              style={{ height: `${(value / maxValue) * 100}%` }}
            ></div>
            <div className="text-xs text-muted-foreground mt-2 rotate-45 origin-left">
              {month}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const BarChart = ({ 
  data, 
  className, 
  labelKey = "name",
  valueKey = "doctor_count"
}: { 
  data: Array<Record<string, any>>,
  className?: string,
  labelKey?: string,
  valueKey?: string
}) => {
  const maxValue = Math.max(...data.map(item => item[valueKey] || 0));
  
  return (
    <div className={`w-full rounded-md border p-4 ${className}`}>
      <div className="space-y-3">
        {data.map((item, i) => (
          <div key={i} className="space-y-1">
            <div className="flex justify-between text-sm">
              <span>{item[labelKey]}</span>
              <span className="font-medium">{item[valueKey]}</span>
            </div>
            <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
              <div 
                className="bg-primary h-2 rounded-full" 
                style={{ width: `${(item[valueKey] / maxValue) * 100}%` }}
              ></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const DoctorsAnalyticsPage = () => {
  const navigate = useNavigate();
  
  const { data: analytics, isLoading } = useQuery({
    queryKey: ['doctorAnalytics'],
    queryFn: doctorsService.getAnalytics
  });
  
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <Button 
            variant="ghost" 
            className="gap-1 mb-2" 
            onClick={() => navigate('/dashboard/doctors')}
          >
            <ArrowLeft className="h-4 w-4" /> Back to Doctors
          </Button>
          <h2 className="text-3xl font-bold tracking-tight">Doctor Analytics</h2>
          <p className="text-muted-foreground">
            Insights and statistics about doctors on the platform
          </p>
        </div>
      </div>
      
      {isLoading ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map(i => (
              <Card key={i}>
                <CardHeader className="pb-2">
                  <Skeleton className="h-4 w-24" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-8 w-16 mb-1" />
                  <Skeleton className="h-3 w-32" />
                </CardContent>
              </Card>
            ))}
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="md:col-span-1">
              <CardHeader>
                <Skeleton className="h-5 w-32 mb-1" />
                <Skeleton className="h-3 w-48" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-64 w-full" />
              </CardContent>
            </Card>
            
            <Card className="md:col-span-1">
              <CardHeader>
                <Skeleton className="h-5 w-36 mb-1" />
                <Skeleton className="h-3 w-40" />
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[1, 2, 3, 4, 5].map(i => (
                    <div key={i} className="space-y-2">
                      <div className="flex justify-between">
                        <Skeleton className="h-4 w-20" />
                        <Skeleton className="h-4 w-8" />
                      </div>
                      <Skeleton className="h-2 w-full" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </>
      ) : (
        <>
          {/* Summary metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Total Doctors</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex justify-between items-center">
                  <div>
                    <div className="text-2xl font-bold">{analytics?.total_doctors.toLocaleString()}</div>
                    <p className="text-xs text-muted-foreground">Registered on platform</p>
                  </div>
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Users className="h-5 w-5 text-primary" />
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Verified Doctors</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex justify-between items-center">
                  <div>
                    <div className="text-2xl font-bold">{analytics?.verified_doctors.toLocaleString()}</div>
                    <p className="text-xs text-muted-foreground">{analytics?.verification_rate}% verification rate</p>
                  </div>
                  <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
                    <UserCheck className="h-5 w-5 text-green-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Unverified Doctors</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex justify-between items-center">
                  <div>
                    <div className="text-2xl font-bold">{analytics?.unverified_doctors.toLocaleString()}</div>
                    <p className="text-xs text-muted-foreground">Waiting for verification</p>
                  </div>
                  <div className="h-10 w-10 rounded-full bg-amber-100 flex items-center justify-center">
                    <UserX className="h-5 w-5 text-amber-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Active Doctors</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex justify-between items-center">
                  <div>
                    <div className="text-2xl font-bold">{analytics?.active_users.toLocaleString()}</div>
                    <p className="text-xs text-muted-foreground">{analytics?.active_rate}% activity rate</p>
                  </div>
                  <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                    <Activity className="h-5 w-5 text-blue-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Registration trends */}
            <Card className="md:col-span-1">
              <CardHeader>
                <CardTitle className="text-lg">Registration Trends</CardTitle>
                <CardDescription>
                  New doctor registrations over the past 12 months
                </CardDescription>
              </CardHeader>
              <CardContent>
                {analytics?.registrations_by_month && 
                  Object.keys(analytics.registrations_by_month).length > 0 ? (
                    <LineChart data={analytics.registrations_by_month} />
                  ) : (
                    <div className="h-64 flex items-center justify-center text-muted-foreground">
                      No registration data available
                    </div>
                  )
                }
              </CardContent>
            </Card>
            
            {/* Top Countries/Top Specialities */}
            <div className="space-y-6">
              {/* Top Countries */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Top Countries</CardTitle>
                  <CardDescription>
                    Countries with the most doctors
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {analytics?.top_countries && analytics.top_countries.length > 0 ? (
                    <BarChart 
                      data={analytics.top_countries.slice(0, 5)} 
                      labelKey="country"
                      valueKey="doctor_count"
                    />
                  ) : (
                    <div className="text-center py-4 text-muted-foreground">
                      No country data available
                    </div>
                  )}
                </CardContent>
              </Card>
              
              {/* Top Specialities */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Top Specialities</CardTitle>
                  <CardDescription>
                    Most common doctor specialities
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {analytics?.top_specialities && analytics.top_specialities.length > 0 ? (
                    <BarChart 
                      data={analytics.top_specialities.slice(0, 5)} 
                      labelKey="name"
                      valueKey="doctor_count"
                    />
                  ) : (
                    <div className="text-center py-4 text-muted-foreground">
                      No speciality data available
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default DoctorsAnalyticsPage; 