import { User } from '../lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Avatar, AvatarFallback } from './ui/avatar';
import { Badge } from './ui/badge';
import { Mail, Phone, Wrench } from 'lucide-react';

interface TechniciansPageProps {
  users: User[];
}

export function TechniciansPage({ users }: TechniciansPageProps) {
  const technicians = users.filter(u => u.role === 'technician');

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1>Technicians</h1>
        <p className="text-muted-foreground">
          View all service technicians
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {technicians.map((tech) => (
          <Card key={tech.id}>
            <CardHeader>
              <div className="flex items-center gap-4">
                <Avatar className="w-12 h-12">
                  <AvatarFallback>
                    {getInitials(tech.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <CardTitle className="text-base">{tech.name}</CardTitle>
                  <Badge variant="secondary" className="mt-1">
                    <Wrench className="w-3 h-3 mr-1" />
                    Technician
                  </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Mail className="w-4 h-4" />
                <span>{tech.email}</span>
              </div>
              {tech.phone && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Phone className="w-4 h-4" />
                  <span>{tech.phone}</span>
                </div>
              )}
              {tech.department && (
                <div className="pt-2 border-t">
                  <p className="text-sm text-muted-foreground">{tech.department}</p>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {technicians.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Wrench className="w-12 h-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground">No technicians found</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
