import { Hono } from 'npm:hono';
import { cors } from 'npm:hono/cors';
import { logger } from 'npm:hono/logger';
import { createClient } from 'npm:@supabase/supabase-js@2';
import { buildProfileMetadataPatch, buildSignupMetadata, getTrustedUserRole } from '../../../lib/auth-policy.mjs';
import { buildServiceCreateData, buildServiceUpdatePatch } from '../../../lib/service-policy.mjs';

const app = new Hono();

// Middleware
app.use('*', cors());
app.use('*', logger(console.log));

// Create Supabase client
const getSupabaseClient = (accessToken?: string) => {
  const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
  const supabaseKey = accessToken || Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  
  return createClient(supabaseUrl, supabaseKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  });
};

// Auth Routes
app.post('/make-server-092f7182/auth/signup', async (c) => {
  try {
    const { email, password, name, department, phone } = await c.req.json();

    if (!email || !password || !name) {
      return c.json({ error: 'Missing required fields: email, password, name' }, 400);
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    // Create user in Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true, // Auto-confirm email since email server hasn't been configured
      ...buildSignupMetadata({ name, department, phone })
    });

    if (authError) {
      console.error('Signup error during user creation:', authError);
      return c.json({ error: authError.message }, 400);
    }

    return c.json({
      user: {
        id: authData.user.id,
        email: authData.user.email,
        name,
        role: getTrustedUserRole(authData.user),
        department,
        phone
      }
    });
  } catch (error) {
    console.error('Signup error:', error);
    return c.json({ error: 'Internal server error during signup' }, 500);
  }
});

// Service Request Routes
app.get('/make-server-092f7182/services', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    if (!accessToken) {
      return c.json({ error: 'Unauthorized - missing access token' }, 401);
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    // Verify user
    const { data: { user }, error: userError } = await supabase.auth.getUser(accessToken);
    if (userError || !user) {
      console.error('Get services - user verification error:', userError);
      return c.json({ error: 'Unauthorized - invalid token' }, 401);
    }

    // Get all service requests from KV store
    const allServices = await getAllServicesFromKV(supabase);

    // Filter based on user role
    const userRole = getTrustedUserRole(user);
    let filteredServices = allServices;

    if (userRole === 'employee') {
      filteredServices = allServices.filter(s => s.createdBy === user.id);
    } else if (userRole === 'technician') {
      filteredServices = allServices.filter(s => 
        s.assignedTo === user.id || s.status === 'pending'
      );
    }

    return c.json({ services: filteredServices });
  } catch (error) {
    console.error('Get services error:', error);
    return c.json({ error: 'Internal server error while fetching services' }, 500);
  }
});

app.post('/make-server-092f7182/services', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    if (!accessToken) {
      return c.json({ error: 'Unauthorized - missing access token' }, 401);
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    const { data: { user }, error: userError } = await supabase.auth.getUser(accessToken);
    if (userError || !user) {
      console.error('Create service - user verification error:', userError);
      return c.json({ error: 'Unauthorized - invalid token' }, 401);
    }

    const validation = buildServiceCreateData(await c.req.json());
    if (validation.error) {
      return c.json({ error: validation.error }, 400);
    }
    const serviceId = `srv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const service = {
      id: serviceId,
      ...validation.data,
      createdBy: user.id,
      createdByName: user.user_metadata?.name || user.email,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status: 'pending'
    };

    // Store in KV
    const { error: kvError } = await supabase
      .from('kv_store_092f7182')
      .insert({
        key: `service:${serviceId}`,
        value: service
      });

    if (kvError) {
      console.error('Create service - KV storage error:', kvError);
      return c.json({ error: 'Failed to create service request' }, 500);
    }

    return c.json({ service });
  } catch (error) {
    console.error('Create service error:', error);
    return c.json({ error: 'Internal server error while creating service' }, 500);
  }
});

app.put('/make-server-092f7182/services/:id', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    if (!accessToken) {
      return c.json({ error: 'Unauthorized - missing access token' }, 401);
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    const { data: { user }, error: userError } = await supabase.auth.getUser(accessToken);
    if (userError || !user) {
      console.error('Update service - user verification error:', userError);
      return c.json({ error: 'Unauthorized - invalid token' }, 401);
    }

    const serviceId = c.req.param('id');
    const updates = await c.req.json();

    // Get existing service
    const { data: kvData, error: kvError } = await supabase
      .from('kv_store_092f7182')
      .select('value')
      .eq('key', `service:${serviceId}`)
      .single();

    if (kvError || !kvData) {
      console.error('Update service - fetch error:', kvError);
      return c.json({ error: 'Service not found' }, 404);
    }

    const existingService = kvData.value;
    const validation = buildServiceUpdatePatch(updates, user, existingService);
    if (validation.error) {
      return c.json({ error: validation.error }, validation.status || 400);
    }

    const servicePatch = validation.data;
    if (servicePatch.status === 'completed') {
      servicePatch.completedAt = new Date().toISOString();
    } else if (servicePatch.status === 'pending' || servicePatch.status === 'in-progress') {
      servicePatch.completedAt = null;
    }
    const updatedService = {
      ...existingService,
      ...servicePatch,
      updatedAt: new Date().toISOString()
    };

    // Update in KV
    const { error: updateError } = await supabase
      .from('kv_store_092f7182')
      .update({ value: updatedService })
      .eq('key', `service:${serviceId}`);

    if (updateError) {
      console.error('Update service - KV update error:', updateError);
      return c.json({ error: 'Failed to update service request' }, 500);
    }

    return c.json({ service: updatedService });
  } catch (error) {
    console.error('Update service error:', error);
    return c.json({ error: 'Internal server error while updating service' }, 500);
  }
});

app.delete('/make-server-092f7182/services/:id', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    if (!accessToken) {
      return c.json({ error: 'Unauthorized - missing access token' }, 401);
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    const { data: { user }, error: userError } = await supabase.auth.getUser(accessToken);
    if (userError || !user) {
      console.error('Delete service - user verification error:', userError);
      return c.json({ error: 'Unauthorized - invalid token' }, 401);
    }

    const serviceId = c.req.param('id');

    // Get existing service to check permissions
    const { data: kvData } = await supabase
      .from('kv_store_092f7182')
      .select('value')
      .eq('key', `service:${serviceId}`)
      .single();

    if (kvData) {
      const existingService = kvData.value;
      const userRole = getTrustedUserRole(user);

      if (userRole === 'employee' && existingService.createdBy !== user.id) {
        return c.json({ error: 'Forbidden - you can only delete your own requests' }, 403);
      }
    }

    // Delete from KV
    const { error: deleteError } = await supabase
      .from('kv_store_092f7182')
      .delete()
      .eq('key', `service:${serviceId}`);

    if (deleteError) {
      console.error('Delete service - KV delete error:', deleteError);
      return c.json({ error: 'Failed to delete service request' }, 500);
    }

    return c.json({ success: true });
  } catch (error) {
    console.error('Delete service error:', error);
    return c.json({ error: 'Internal server error while deleting service' }, 500);
  }
});

// User Routes
app.get('/make-server-092f7182/users', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    if (!accessToken) {
      return c.json({ error: 'Unauthorized - missing access token' }, 401);
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    const { data: { user }, error: userError } = await supabase.auth.getUser(accessToken);
    if (userError || !user) {
      console.error('Get users - user verification error:', userError);
      return c.json({ error: 'Unauthorized - invalid token' }, 401);
    }

    // Only admin can list all users
    const userRole = getTrustedUserRole(user);
    if (userRole !== 'admin') {
      return c.json({ error: 'Forbidden - admin access required' }, 403);
    }

    // Get all users from Supabase Auth
    const { data: { users }, error: listError } = await supabase.auth.admin.listUsers();

    if (listError) {
      console.error('List users error:', listError);
      return c.json({ error: 'Failed to fetch users' }, 500);
    }

    const formattedUsers = users.map(u => ({
      id: u.id,
      email: u.email,
      name: u.user_metadata?.name || u.email,
      role: getTrustedUserRole(u),
      department: u.user_metadata?.department,
      phone: u.user_metadata?.phone
    }));

    return c.json({ users: formattedUsers });
  } catch (error) {
    console.error('Get users error:', error);
    return c.json({ error: 'Internal server error while fetching users' }, 500);
  }
});

app.put('/make-server-092f7182/profile', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    if (!accessToken) {
      return c.json({ error: 'Unauthorized - missing access token' }, 401);
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    const { data: { user }, error: userError } = await supabase.auth.getUser(accessToken);
    if (userError || !user) {
      console.error('Update profile - user verification error:', userError);
      return c.json({ error: 'Unauthorized - invalid token' }, 401);
    }

    const updates = await c.req.json();
    const profilePatch = buildProfileMetadataPatch(updates);
    if (!profilePatch) {
      return c.json({ error: 'Only name, department, and phone can be updated here' }, 400);
    }

    // Update user metadata
    const { data, error: updateError } = await supabase.auth.admin.updateUserById(
      user.id,
      {
        user_metadata: {
          ...user.user_metadata,
          ...profilePatch
        }
      }
    );

    if (updateError) {
      console.error('Update profile - metadata update error:', updateError);
      return c.json({ error: 'Failed to update profile' }, 500);
    }

    return c.json({
      user: {
        id: data.user.id,
        email: data.user.email,
        name: data.user.user_metadata?.name,
        role: getTrustedUserRole(data.user),
        department: data.user.user_metadata?.department,
        phone: data.user.user_metadata?.phone
      }
    });
  } catch (error) {
    console.error('Update profile error:', error);
    return c.json({ error: 'Internal server error while updating profile' }, 500);
  }
});

// Helper function to get all services from KV store
async function getAllServicesFromKV(supabase: any) {
  const { data, error } = await supabase
    .from('kv_store_092f7182')
    .select('key, value')
    .like('key', 'service:%');

  if (error) {
    console.error('Get all services from KV error:', error);
    return [];
  }

  return data ? data.map((item: any) => item.value) : [];
}

// Health check
app.get('/make-server-092f7182/health', (c) => {
  return c.json({ status: 'ok', timestamp: new Date().toISOString() });
});

Deno.serve(app.fetch);
