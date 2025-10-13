import { useAuth } from '../contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { 
  ClipboardList, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  TrendingUp 
} from 'lucide-react';
import { ServiceRequest } from '../lib/types';

interface DashboardProps {
  services: ServiceRequest[];
}

export function Dashboard({ services }: DashboardProps) {
  const { user } = useAuth();

  // Filter services based on user role
  const userServices = user?.role === 'employee'
    ? services.filter(s => s.createdBy === user.id)
    : user?.role === 'technician'
    ? services.filter(s => s.assignedTo === user.id || s.status === 'pending')
    : services;

  const pendingCount = userServices.filter(s => s.status === 'pending').length;
  const inProgressCount = userServices.filter(s => s.status === 'in-progress').length;
  const completedCount = userServices.filter(s => s.status === 'completed').length;
  const highPriorityCount = userServices.filter(s => s.priority === 'high' && s.status !== 'completed').length;

  const stats = [
    {
      title: 'Pending Requests',
      value: pendingCount,
      description: 'Awaiting assignment',
      icon: Clock,
      color: 'text-yellow-600 dark:text-yellow-500',
      bgColor: 'bg-yellow-100 dark:bg-yellow-950'
    },
    {
      title: 'In Progress',
      value: inProgressCount,
      description: 'Currently being worked on',
      icon: TrendingUp,
      color: 'text-blue-600 dark:text-blue-500',
      bgColor: 'bg-blue-100 dark:bg-blue-950'
    },
    {
      title: 'Completed',
      value: completedCount,
      description: 'Successfully resolved',
      icon: CheckCircle2,
      color: 'text-green-600 dark:text-green-500',
      bgColor: 'bg-green-100 dark:bg-green-950'
    },
    {
      title: 'High Priority',
      value: highPriorityCount,
      description: 'Requires urgent attention',
      icon: AlertCircle,
      color: 'text-red-600 dark:text-red-500',
      bgColor: 'bg-red-100 dark:bg-red-950'
    }
  ];

  const recentServices = userServices
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-500';
      case 'in-progress': return 'bg-blue-500';
      case 'completed': return 'bg-green-500';
      case 'cancelled': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'destructive';
      case 'medium': return 'default';
      case 'low': return 'secondary';
      default: return 'default';
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1>Welcome back, {user?.name}!</h1>
        <p className="text-muted-foreground">
          Here's an overview of the service requests
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm">{stat.title}</CardTitle>
              <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                <stat.icon className={`h-4 w-4 ${stat.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl">{stat.value}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {stat.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Service Requests</CardTitle>
          <CardDescription>
            Latest service requests that need attention
          </CardDescription>
        </CardHeader>
        <CardContent>
          {recentServices.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <ClipboardList className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p>No service requests yet</p>
            </div>
          ) : (
            <div className="space-y-4">
              {recentServices.map((service) => (
                <div
                  key={service.id}
                  className="flex items-start gap-4 p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
                >
                  <div className={`w-2 h-2 rounded-full mt-2 ${getStatusColor(service.status)}`} />
                  <div className="flex-1 space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1">
                        <h4>{service.applianceName}</h4>
                        <p className="text-sm text-muted-foreground">
                          {service.location}
                        </p>
                      </div>
                      <Badge variant={getPriorityColor(service.priority)}>
                        {service.priority}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {service.description}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span>Created by {service.createdByName}</span>
                      <span>•</span>
                      <span>{new Date(service.createdAt).toLocaleDateString()}</span>
                      {service.assignedToName && (
                        <>
                          <span>•</span>
                          <span>Assigned to {service.assignedToName}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
