# 🚀 Deployment Guide - Railway Service Manager

## Complete Guide to Deploy Your App with Custom Domain

This guide will walk you through deploying your Railway Service Manager application to production with a custom domain and managing real users.

---

## 📋 Prerequisites

Before deploying, ensure you have:
- ✅ A Supabase account (already set up in this project)
- ✅ A custom domain (e.g., `railway-services.com`)
- ✅ Access to your domain's DNS settings

---

## 🎯 Deployment Steps

### Privileged account roles

Public self-signup always creates an employee account. Admin and technician roles
must be assigned through a trusted Supabase admin process in `app_metadata.role`;
roles stored in user-editable `user_metadata` are not used for authorization. Before
deploying this change, migrate any existing privileged accounts to `app_metadata`.

### Step 1: Export Your Project from Figma Make

1. **Download Project Files**
   - In Figma Make, use the export/download feature to get all your project files
   - You'll receive a zip file with your complete React application

2. **Extract the Files**
   - Extract the zip to your local machine
   - Keep the folder structure intact

### Step 2: Choose a Hosting Platform

You have several excellent options for hosting this React + Supabase application:

#### **Option A: Vercel (Recommended ⭐)**

**Why Vercel?**
- Free SSL certificates
- Automatic deployments from Git
- Built-in custom domain support
- Edge network for fast loading worldwide
- Zero configuration needed

**Deployment Steps:**

1. **Install Vercel CLI** (optional, or use web interface):
   ```bash
   npm install -g vercel
   ```

2. **Push to GitHub**:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/yourusername/railway-service-manager.git
   git push -u origin main
   ```

3. **Deploy to Vercel**:
   - Go to [vercel.com](https://vercel.com)
   - Click "New Project"
   - Import your GitHub repository
   - Vercel auto-detects it's a React app
   - Click "Deploy"
   - Your app will be live at `your-project.vercel.app` in ~2 minutes

4. **Add Custom Domain**:
   - In Vercel dashboard → Settings → Domains
   - Add your custom domain (e.g., `railway-services.com`)
   - Follow DNS configuration instructions
   - Vercel provides free SSL automatically

#### **Option B: Netlify**

**Steps:**
1. Connect your GitHub repository to Netlify
2. Build command: `npm run build`
3. Publish directory: `dist`
4. Add custom domain in Netlify settings
5. Free SSL included

#### **Option C: Cloudflare Pages**

**Steps:**
1. Push code to GitHub
2. Connect repository in Cloudflare Pages
3. Set build command: `npm run build`
4. Output directory: `dist`
5. Add custom domain (if domain is on Cloudflare, setup is automatic)

---

### Step 3: Configure DNS for Custom Domain

**For most DNS providers (GoDaddy, Namecheap, Cloudflare, etc.):**

1. **Add A Record** (or use CNAME):
   ```
   Type: A
   Name: @
   Value: [Your hosting provider's IP]
   TTL: Auto
   ```

2. **Add CNAME for www**:
   ```
   Type: CNAME
   Name: www
   Value: [your-project.vercel.app or netlify domain]
   TTL: Auto
   ```

**Vercel-specific DNS (easiest):**
```
Type: A
Name: @
Value: 76.76.21.21

Type: CNAME
Name: www
Value: cname.vercel-dns.com
```

3. **Wait for propagation** (can take 1-48 hours, usually < 1 hour)

4. **Verify SSL Certificate**:
   - Most platforms automatically provision SSL
   - Check that `https://yourdomain.com` works with the padlock icon

---

### Step 4: Configure Supabase for Production

Your Supabase backend is already set up, but let's optimize it for production:

1. **Update CORS Settings** (if needed):
   - Go to Supabase Dashboard → Edge Functions
   - Ensure your custom domain is allowed

2. **Configure Email Templates** (Optional but Recommended):
   - Supabase → Authentication → Email Templates
   - Customize signup confirmation emails
   - Add your branding and domain

3. **Set Up Email Provider** (For production):
   - Currently using auto-confirm (email_confirm: true)
   - For production, configure SMTP:
     - Supabase → Project Settings → Auth
     - Add SMTP settings (use SendGrid, AWS SES, or Mailgun)
     - Update server code to remove `email_confirm: true`

4. **Enable Row Level Security** (Advanced):
   - Currently using KV store which is already secure
   - If you expand to custom tables, enable RLS policies

---

### Step 5: Configure Environment Variables

Make sure your hosting platform has these set:

**Vercel/Netlify/Cloudflare Environment Variables:**
```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

(Note: The Figma Make project already handles this through `utils/supabase/info.tsx`)

---

### Step 6: Create Initial Admin Account

Once deployed, you need to create your first admin account:

1. **Go to your deployed site**: `https://yourdomain.com`
2. **Click "Sign Up" tab**
3. **Create admin account**:
   - Email: `admin@yourdomain.com`
   - Password: Strong password (save securely)
   - Name: Your name
   - Role: **Admin**
   - Department: IT Department
   - Phone: Your contact

4. **Create additional accounts**:
   - Create technician accounts for your maintenance team
   - Employees can self-register or you can create them

---

## 👥 Managing Real Users

### User Management Strategy

#### **Option 1: Self-Registration (Recommended for Employees)**

**Allow employees to sign up themselves:**
- Share the signup link: `https://yourdomain.com`
- Users create accounts with "Employee" role by default
- You (admin) can upgrade roles as needed

**Advantages:**
- Low maintenance
- Users choose their own passwords
- Immediate access

#### **Option 2: Admin-Created Accounts**

**Create accounts through the signup endpoint:**
- You create accounts for all users
- Provide credentials securely
- Users can update profiles later

#### **Option 3: SSO Integration** (Advanced)

For enterprise deployments, consider:
- Google Workspace SSO
- Microsoft Azure AD
- SAML integration
- Configure in Supabase → Authentication → Providers

### User Roles Explanation

**🔴 Admin Role:**
- Full system access
- Can view all service requests
- Can see all users
- Can manage technicians
- Assign and reassign tickets

**🔧 Technician Role:**
- View all pending requests
- View assigned requests
- Accept and work on tickets
- Update service status
- Add notes to tickets

**👤 Employee Role:**
- Create service requests
- View own requests only
- Track request status
- Edit own pending requests

---

## 🔒 Security Best Practices for Production

### 1. **Strong Password Policy**

Enforce in your organization:
- Minimum 8 characters
- Mix of letters, numbers, symbols
- No common passwords

### 2. **Environment Variables**

✅ Never commit `.env` files to Git
✅ Use platform environment variables
✅ Rotate keys periodically

### 3. **Regular Backups**

Supabase automatically backs up your database:
- Go to Supabase → Database → Backups
- Consider daily backups for production
- Test restore procedures

### 4. **Monitor Usage**

- Supabase Dashboard → Usage
- Set up billing alerts
- Monitor API requests
- Track storage usage

### 5. **Rate Limiting** (Optional)

Add rate limiting to prevent abuse:
- Supabase has built-in rate limiting
- Adjust in Project Settings if needed

---

## 🚀 Going Live Checklist

Before announcing to users:

- [ ] App deployed and accessible via custom domain
- [ ] SSL certificate active (https:// works)
- [ ] Admin account created and tested
- [ ] At least one test technician account created
- [ ] Test complete workflow: Create → Assign → Complete request
- [ ] Dark mode toggle works
- [ ] Profile updates save correctly
- [ ] Email notifications configured (optional)
- [ ] Domain email addresses work (e.g., admin@yourdomain.com)
- [ ] Mobile responsive design tested on phones/tablets
- [ ] Created user documentation/guide
- [ ] Backup strategy in place

---

## 📊 Monitoring & Analytics

### Built-in Monitoring

**Supabase Dashboard provides:**
- API request logs
- Error tracking
- Database queries
- Authentication attempts
- Storage usage

**Hosting Platform Analytics:**
- Page views (Vercel/Netlify Analytics)
- Load times
- Geographic distribution
- Error rates

### Optional: Add Analytics

Consider adding:
- **Google Analytics** - User behavior tracking
- **Sentry** - Error monitoring and alerting
- **LogRocket** - Session replay for debugging

---

## 📱 Mobile App Considerations

Your app is mobile-responsive, but for native apps:

### Progressive Web App (PWA)

Add PWA capabilities:
1. Create `manifest.json`
2. Add service worker
3. Users can "Add to Home Screen"
4. Works offline (with service worker caching)

### Native Mobile Apps (Future)

- Use React Native with same Supabase backend
- Share business logic
- Platform-specific UI
- Available on App Store/Play Store

---

## 🔄 Continuous Deployment

### Set Up Auto-Deployment

**With Vercel/Netlify:**
1. Push to GitHub main branch
2. Automatic build and deploy
3. Preview deployments for PR branches
4. Rollback capability if issues arise

**Recommended Git Workflow:**
```
main (production)
  ↑
staging (testing)
  ↑
develop (active development)
```

---

## 💰 Cost Estimates

### Hosting (Vercel/Netlify):
- **Free Tier**: Perfect for small teams (< 100 users)
- **Pro Plan**: $20/month (custom domains, analytics)

### Supabase:
- **Free Tier**: 500MB database, 50,000 monthly active users
- **Pro Plan**: $25/month (8GB database, 100,000 MAU)

### Domain:
- **Domain Registration**: $10-15/year (GoDaddy, Namecheap)

### Total Cost Estimate:
- **Small Team (< 50 users)**: FREE (using free tiers)
- **Medium Team (100-500 users)**: ~$45/month
- **Large Organization**: Custom pricing

---

## 🆘 Troubleshooting

### Common Issues

**1. "Failed to fetch" errors:**
- Check Supabase API keys are correct
- Verify CORS settings
- Check network inspector for exact error

**2. Custom domain not working:**
- Wait 1-24 hours for DNS propagation
- Check DNS records with [dnschecker.org](https://dnschecker.org)
- Verify A/CNAME records are correct

**3. Users can't sign up:**
- Check Supabase Auth is enabled
- Verify email confirmation settings
- Check rate limiting hasn't been triggered

**4. Service requests not saving:**
- Check backend server logs in Supabase Edge Functions
- Verify KV store is accessible
- Check browser console for errors

---

## 📞 Support Resources

- **Supabase Docs**: https://supabase.com/docs
- **Vercel Docs**: https://vercel.com/docs
- **Netlify Docs**: https://docs.netlify.com
- **React Docs**: https://react.dev

---

## 🎉 Success!

Once deployed, your organization can:
✅ Access the app from anywhere via custom domain
✅ Create and track service requests in real-time
✅ Collaborate across departments
✅ Maintain appliances efficiently
✅ Generate insights from service data

**Your app is production-ready with:**
- Secure authentication
- Role-based access control
- Persistent database
- Professional UI with dark mode
- Mobile-responsive design
- SSL encryption

---

## Next Steps After Deployment

1. **Create User Guide**: Document how employees submit requests
2. **Train Technicians**: Show them how to accept and complete work
3. **Set Expectations**: Define SLAs for response times
4. **Gather Feedback**: Improve based on real user input
5. **Scale**: Add features as your organization grows

**Need help? Check the BACKEND_INFO.md file for technical details.**

---

**Ready to launch? Let's get your Railway Service Manager live! 🚂**
