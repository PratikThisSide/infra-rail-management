import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { SidebarProvider } from './components/ui/sidebar';
import { LoginPage } from './components/LoginPage';
import { AppSidebar } from './components/AppSidebar';
import { Dashboard } from './components/Dashboard';
import { ServiceRequests } from './components/ServiceRequests';
import { ProfileSettings } from './components/ProfileSettings';
import { TechniciansPage } from './components/TechniciansPage';
import { UsersPage } from './components/UsersPage';
import { Toaster } from './components/ui/sonner';
import { ServiceRequest, User } from './lib/types';
import * as api from './lib/api';
import { toast } from 'sonner@2.0.3';

function MainApp() {
  const { user, accessToken } = useAuth();
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [services, setServices] = useState<ServiceRequest[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user && accessToken) {
      loadData();
    }
  }, [user, accessToken]);

  const loadData = async () => {
    if (!accessToken) return;

    setIsLoading(true);
    
    // Load services
    const servicesResult = await api.getServices(accessToken);
    if (servicesResult.data) {
      setServices(servicesResult.data.services);
    } else if (servicesResult.error) {
      console.error('Failed to load services:', servicesResult.error);
      toast.error('Failed to load service requests');
    }

    // Load users (admin only)
    if (user?.role === 'admin') {
      const usersResult = await api.getUsers(accessToken);
      if (usersResult.data) {
        setUsers(usersResult.data.users);
      } else if (usersResult.error) {
        console.error('Failed to load users:', usersResult.error);
      }
    }

    setIsLoading(false);
  };

  const handleAddService = async (newService: Omit<ServiceRequest, 'id' | 'createdAt' | 'updatedAt' | 'createdBy' | 'createdByName' | 'status'>) => {
    if (!accessToken) return;

    const result = await api.createService(newService, accessToken);
    if (result.data) {
      setServices([...services, result.data.service]);
      toast.success('Service request created successfully');
    } else if (result.error) {
      console.error('Failed to create service:', result.error);
      toast.error(result.error);
    }
  };

  const handleUpdateService = async (id: string, updates: Partial<ServiceRequest>) => {
    if (!accessToken) return;

    const result = await api.updateService(id, updates, accessToken);
    if (result.data) {
      setServices(services.map(s => s.id === id ? result.data!.service : s));
    } else if (result.error) {
      console.error('Failed to update service:', result.error);
      toast.error(result.error);
    }
  };

  const handleDeleteService = async (id: string) => {
    if (!accessToken) return;

    const result = await api.deleteService(id, accessToken);
    if (result.data?.success) {
      setServices(services.filter(s => s.id !== id));
    } else if (result.error) {
      console.error('Failed to delete service:', result.error);
      toast.error(result.error);
    }
  };

  if (!user) {
    return <LoginPage />;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading data...</p>
        </div>
      </div>
    );
  }

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        <AppSidebar currentPage={currentPage} onNavigate={setCurrentPage} />
        <main className="flex-1 overflow-auto">
          <div className="container mx-auto p-6 lg:p-8">
            {currentPage === 'dashboard' && <Dashboard services={services} />}
            {currentPage === 'services' && (
              <ServiceRequests
                services={services}
                onAddService={handleAddService}
                onUpdateService={handleUpdateService}
                onDeleteService={handleDeleteService}
              />
            )}
            {currentPage === 'technicians' && <TechniciansPage users={users} />}
            {currentPage === 'users' && <UsersPage users={users} />}
            {currentPage === 'profile' && <ProfileSettings />}
          </div>
        </main>
      </div>
      <Toaster />
    </SidebarProvider>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <MainApp />
      </AuthProvider>
    </ThemeProvider>
  );
}
