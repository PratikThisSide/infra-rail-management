import { 
  Home, 
  Wrench, 
  Users, 
  Settings, 
  LogOut, 
  LayoutDashboard,
  ClipboardList,
  UserCircle
} from 'lucide-react';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from './ui/sidebar';
import { useAuth } from '../contexts/AuthContext';

interface AppSidebarProps {
  currentPage: string;
  onNavigate: (page: string) => void;
}

export function AppSidebar({ currentPage, onNavigate }: AppSidebarProps) {
  const { user, logout } = useAuth();

  const mainNavItems = [
    { 
      title: 'Dashboard', 
      icon: LayoutDashboard, 
      page: 'dashboard',
      roles: ['admin', 'technician', 'employee']
    },
    { 
      title: 'Service Requests', 
      icon: ClipboardList, 
      page: 'services',
      roles: ['admin', 'technician', 'employee']
    },
    { 
      title: 'Technicians', 
      icon: Wrench, 
      page: 'technicians',
      roles: ['admin']
    },
    { 
      title: 'Users', 
      icon: Users, 
      page: 'users',
      roles: ['admin']
    },
  ];

  const bottomNavItems = [
    { 
      title: 'Profile', 
      icon: UserCircle, 
      page: 'profile',
      roles: ['admin', 'technician', 'employee']
    },
  ];

  const filteredMainNav = mainNavItems.filter(item => 
    item.roles.includes(user?.role || '')
  );

  const filteredBottomNav = bottomNavItems.filter(item => 
    item.roles.includes(user?.role || '')
  );

  return (
    <Sidebar>
      <SidebarHeader className="border-b border-sidebar-border p-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-sidebar-primary rounded-lg flex items-center justify-center">
            <Home className="w-5 h-5 text-sidebar-primary-foreground" />
          </div>
          <div>
            <h2 className="text-sm">Railway Services</h2>
            <p className="text-xs text-muted-foreground capitalize">{user?.role}</p>
          </div>
        </div>
      </SidebarHeader>
      
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {filteredMainNav.map((item) => (
                <SidebarMenuItem key={item.page}>
                  <SidebarMenuButton
                    onClick={() => onNavigate(item.page)}
                    isActive={currentPage === item.page}
                  >
                    <item.icon className="w-4 h-4" />
                    <span>{item.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Account</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {filteredBottomNav.map((item) => (
                <SidebarMenuItem key={item.page}>
                  <SidebarMenuButton
                    onClick={() => onNavigate(item.page)}
                    isActive={currentPage === item.page}
                  >
                    <item.icon className="w-4 h-4" />
                    <span>{item.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border p-4">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton onClick={logout}>
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
