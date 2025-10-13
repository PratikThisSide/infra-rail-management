import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { ServiceRequest, ApplianceCategory } from '../lib/types';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Plus, Search, Filter, Edit, Trash2 } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface ServiceRequestsProps {
  services: ServiceRequest[];
  onAddService: (service: Omit<ServiceRequest, 'id' | 'createdAt' | 'updatedAt' | 'createdBy' | 'createdByName' | 'status'>) => void;
  onUpdateService: (id: string, updates: Partial<ServiceRequest>) => void;
  onDeleteService: (id: string) => void;
}

export function ServiceRequests({ services, onAddService, onUpdateService, onDeleteService }: ServiceRequestsProps) {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingService, setEditingService] = useState<ServiceRequest | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    applianceName: '',
    applianceCategory: 'Computer' as ApplianceCategory,
    location: '',
    description: '',
    priority: 'medium' as 'low' | 'medium' | 'high',
  });

  const handleSubmit = () => {
    if (!formData.applianceName || !formData.location || !formData.description) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (editingService) {
      onUpdateService(editingService.id, formData);
      setEditingService(null);
    } else {
      onAddService(formData);
    }

    setFormData({
      applianceName: '',
      applianceCategory: 'Computer',
      location: '',
      description: '',
      priority: 'medium',
    });
    setIsAddDialogOpen(false);
  };

  const handleEdit = (service: ServiceRequest) => {
    setEditingService(service);
    setFormData({
      applianceName: service.applianceName,
      applianceCategory: service.applianceCategory,
      location: service.location,
      description: service.description,
      priority: service.priority,
    });
    setIsAddDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this service request?')) {
      onDeleteService(id);
    }
  };

  const handleAssign = (serviceId: string, technicianId: string, technicianName: string) => {
    onUpdateService(serviceId, {
      assignedTo: technicianId,
      assignedToName: technicianName,
      status: 'in-progress',
    });
  };

  const handleStatusChange = (serviceId: string, status: ServiceRequest['status']) => {
    const updates: Partial<ServiceRequest> = { status };
    if (status === 'completed') {
      updates.completedAt = new Date().toISOString();
    }
    onUpdateService(serviceId, updates);
  };

  // Filter services
  let filteredServices = services;

  if (user?.role === 'employee') {
    filteredServices = filteredServices.filter(s => s.createdBy === user.id);
  } else if (user?.role === 'technician') {
    filteredServices = filteredServices.filter(s => s.assignedTo === user.id || s.status === 'pending');
  }

  if (searchQuery) {
    filteredServices = filteredServices.filter(s =>
      s.applianceName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.description.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }

  if (statusFilter !== 'all') {
    filteredServices = filteredServices.filter(s => s.status === statusFilter);
  }

  if (priorityFilter !== 'all') {
    filteredServices = filteredServices.filter(s => s.priority === priorityFilter);
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-500';
      case 'in-progress': return 'bg-blue-500';
      case 'completed': return 'bg-green-500';
      case 'cancelled': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getPriorityVariant = (priority: string) => {
    switch (priority) {
      case 'high': return 'destructive';
      case 'medium': return 'default';
      case 'low': return 'secondary';
      default: return 'default';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1>Service Requests</h1>
          <p className="text-muted-foreground">
            Manage electronic appliance service requests
          </p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={(open) => {
          setIsAddDialogOpen(open);
          if (!open) {
            setEditingService(null);
            setFormData({
              applianceName: '',
              applianceCategory: 'Computer',
              location: '',
              description: '',
              priority: 'medium',
            });
          }
        }}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              New Request
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {editingService ? 'Edit Service Request' : 'Create Service Request'}
              </DialogTitle>
              <DialogDescription>
                {editingService ? 'Update the service request details' : 'Fill in the details to create a new service request'}
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="applianceName">Appliance Name</Label>
                <Input
                  id="applianceName"
                  placeholder="e.g., Office Printer HP-2500"
                  value={formData.applianceName}
                  onChange={(e) => setFormData({ ...formData, applianceName: e.target.value })}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="category">Category</Label>
                <Select
                  value={formData.applianceCategory}
                  onValueChange={(value: ApplianceCategory) => setFormData({ ...formData, applianceCategory: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Computer">Computer</SelectItem>
                    <SelectItem value="Printer">Printer</SelectItem>
                    <SelectItem value="AC">AC</SelectItem>
                    <SelectItem value="Coffee Machine">Coffee Machine</SelectItem>
                    <SelectItem value="Projector">Projector</SelectItem>
                    <SelectItem value="Scanner">Scanner</SelectItem>
                    <SelectItem value="Phone System">Phone System</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="location">Location</Label>
                <Input
                  id="location"
                  placeholder="e.g., Floor 3 - Room 305"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="priority">Priority</Label>
                <Select
                  value={formData.priority}
                  onValueChange={(value: 'low' | 'medium' | 'high') => setFormData({ ...formData, priority: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Describe the issue in detail..."
                  rows={4}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => {
                setIsAddDialogOpen(false);
                setEditingService(null);
              }}>
                Cancel
              </Button>
              <Button onClick={handleSubmit}>
                {editingService ? 'Update' : 'Create'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search requests..."
                className="pl-9"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="flex gap-2">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="in-progress">In Progress</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
              <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="Priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Priority</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredServices.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <p>No service requests found</p>
              </div>
            ) : (
              filteredServices.map((service) => (
                <Card key={service.id}>
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-4">
                      <div className={`w-3 h-3 rounded-full mt-1.5 ${getStatusColor(service.status)}`} />
                      <div className="flex-1 space-y-3">
                        <div className="flex items-start justify-between gap-4">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <h3>{service.applianceName}</h3>
                              <Badge variant="outline">{service.applianceCategory}</Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">{service.location}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant={getPriorityVariant(service.priority)}>
                              {service.priority}
                            </Badge>
                            {(user?.role === 'admin' || service.createdBy === user?.id) && (
                              <div className="flex gap-1">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleEdit(service)}
                                >
                                  <Edit className="w-4 h-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleDelete(service.id)}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            )}
                          </div>
                        </div>
                        <p className="text-sm">{service.description}</p>
                        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                          <span>Created by {service.createdByName}</span>
                          <span>•</span>
                          <span>{new Date(service.createdAt).toLocaleString()}</span>
                          {service.assignedToName && (
                            <>
                              <span>•</span>
                              <span>Assigned to {service.assignedToName}</span>
                            </>
                          )}
                        </div>
                        {service.notes && (
                          <div className="p-3 bg-muted rounded-lg">
                            <p className="text-sm">Notes: {service.notes}</p>
                          </div>
                        )}
                        <div className="flex items-center gap-2 pt-2">
                          {user?.role === 'technician' && service.status === 'pending' && (
                            <Button
                              size="sm"
                              onClick={() => handleAssign(service.id, user.id, user.name)}
                            >
                              Accept Request
                            </Button>
                          )}
                          {(user?.role === 'admin' || user?.role === 'technician') && service.status !== 'completed' && (
                            <Select
                              value={service.status}
                              onValueChange={(value) => handleStatusChange(service.id, value as ServiceRequest['status'])}
                            >
                              <SelectTrigger className="w-[160px]">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="pending">Pending</SelectItem>
                                <SelectItem value="in-progress">In Progress</SelectItem>
                                <SelectItem value="completed">Completed</SelectItem>
                                <SelectItem value="cancelled">Cancelled</SelectItem>
                              </SelectContent>
                            </Select>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
