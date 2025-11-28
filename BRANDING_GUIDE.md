# Concur Branding Guide

**Last Updated:** November 25, 2024
**Version:** 3.0.0 - Modern Tech Theme

---

## 📋 Brand Identity

### Company Information
- **Company Name:** SSHeavy
- **Application Name:** Concur
- **Tagline:** Case Construction Dealer
- **Co-Brand Partner:** Case Construction Equipment

### Design Philosophy
**"A sleek and minimalist app design in modern tech cool gray and electric blue colors, with a focus on functionality and innovation. The bright blue hue suggests competence. This image is a digital mockup of an app interface. The design exudes elegance and efficiency, with a high-quality and polished aesthetic. Every detail is carefully crafted, showcasing a perfect blend of modernity and usability."**

### Brand Colors - Modern Tech Theme

#### Primary Colors
- **Electric Blue:** #3B82F6 (Primary accent, buttons, active states)
- **Electric Blue Dark:** #2563EB (Gradients, hover states)
- **Electric Blue Light:** #60A5FA (Highlights, borders)

#### Neutral Colors
- **Cool Gray Dark:** #1F2937 (Primary text, headings)
- **Cool Gray:** #374151 (Backgrounds, containers)
- **Cool Gray Medium:** #4B5563 (Secondary text)
- **Cool Gray Light:** #6B7280 (Tertiary text, muted elements)

#### Background Colors
- **Light Background:** #F9FAFB (Page backgrounds)
- **Card Background:** #FFFFFF (Cards, forms)
- **Border Color:** #E5E7EB (Borders, dividers)

---

## 🎯 Branding Layout Hierarchy

### Visual Structure

All applications follow a consistent branding hierarchy:

#### 1. Primary Branding Group (Most Prominent)
**Layout:** Horizontal arrangement
- **SSHeavy Logo** (Left side)
  - Size: 60-80px square
  - Border radius: 8-12px
  - Box shadow for depth
- **Brand Text** (Right of logo)
  - **"SSHeavy"** - Large, bold title (28-36px)
    - Font weight: 700
    - Color: #1F2937 (Cool Gray Dark) or #FFFFFF (on dark backgrounds)
    - Letter spacing: -0.5px
  - **"CASE CONSTRUCTION DEALER"** - Small tagline (9-11px)
    - Font weight: 500
    - Color: #6B7280 (Cool Gray Light) or rgba(255, 255, 255, 0.7)
    - Text transform: uppercase
    - Letter spacing: 0.3px

**Logo Height Rule:** SSHeavy logo height should equal the combined height of the title + tagline text

#### 2. Secondary Branding (Less Prominent)
**Layout:** Centered or left-aligned below primary branding
- **"Concur"** - Medium title (22-28px)
  - Font weight: 600
  - Color: #3B82F6 (Electric Blue)
- **"Field Agent Portal"** - Small subtitle (12-14px)
  - Font weight: 500
  - Color: #6B7280 (Cool Gray Light) or rgba(255, 255, 255, 0.8)

#### 3. Tertiary Branding (Supporting Element)
**Layout:** Bottom of branding section or sidebar
- **Case Construction Logo**
  - Max width: 140-180px
  - Opacity: 0.8-0.9
  - Filter: brightness(0) invert(1) on dark backgrounds

### Layout Example

```
┌─────────────────────────────────┐
│ [SSHeavy Logo]  SSHeavy         │ ← Large title (28-36px)
│                 CASE CONSTRUCTION│ ← Very small tagline (9-11px)
│                 DEALER           │
│                                  │
│ Concur                          │ ← Medium title (22-28px)
│ Field Agent Portal              │ ← Small subtitle (12-14px)
│                                  │
│ ─────────────────────────────── │ ← Divider
│ [Navigation Items]              │
│ ...                             │
│                                  │
│ [Case Construction Logo]        │ ← Bottom or side
└─────────────────────────────────┘
```

---

## 🎨 Logo Assets

### Primary Logos

#### 1. SSHeavy Logo
- **File:** `SSHEAVY.jpg`
- **Usage:** Login screens across all applications
- **Locations:**
  - `packages/web-admin/public/SSHEAVY.jpg`
  - `packages/mobile/assets/ssheavy-logo.jpg`
  - `packages/android-admin/assets/ssheavy-logo.jpg`
- **Sizing:** Max-width 200-250px, maintain aspect ratio
- **Context:** Primary brand identifier for user authentication

#### 2. Case Construction Logo
- **File:** `Case_Construction_logo.svg.png`
- **Usage:** Navigation sidebars/drawers
- **Locations:**
  - `packages/web-admin/public/Case_Construction_logo.svg.png`
  - `packages/android-admin/assets/case-logo.png`
- **Sizing:** Max-width 180-200px, maintain aspect ratio
- **Context:** Co-brand partner logo for navigation areas

### App Icons & Favicons

#### Web Application Favicons
- **Location:** `packages/web-admin/public/`
- **Files:**
  - `favicon.ico` - Legacy favicon format
  - `favicon-16x16.png` - Small favicon (16x16)
  - `favicon-32x32.png` - Standard favicon (32x32)
  - `apple-touch-icon.png` - iOS/Apple touch icon (180x180)
  - `android-chrome-192x192.png` - Android icon (192x192)
  - `android-chrome-512x512.png` - Android icon (512x512)
  - `site.webmanifest` - Web manifest file

#### Mobile & Android Admin App Icons
- **Location:** 
  - `packages/mobile/assets/icon.png`
  - `packages/android-admin/assets/icon.png`
- **Source:** `android-chrome-512x512.png` (512x512)
- **Format:** PNG
- **Usage:** App launcher icon for Expo apps

---

## 📱 Application-Specific Branding

### 1. Web Admin Application

**App Name:** Concur - SSHeavy Admin

**Theme:** Modern Tech - Cool Gray (#374151, #1F2937) and Electric Blue (#3B82F6, #2563EB)

**Login Screen:**
- **Primary Branding Group:** Horizontal layout
  - SSHeavy logo (80x80px, border-radius: 12px)
  - "SSHeavy" title (36px, bold, #1F2937)
  - "CASE CONSTRUCTION DEALER" tagline (11px, uppercase, #6B7280)
- **Secondary Branding:** Centered
  - "Concur" (28px, #3B82F6)
  - "Field Agent Portal" (14px, #6B7280)
- **Case Construction Logo:** Bottom, max-width 180px
- **Background:** Cool gray gradient (135deg, #374151 to #1F2937)
- **Form Card:** White with electric blue accents

**Sidebar Navigation:**
- **Width:** 300px (collapsible)
- **Background:** Cool gray gradient (180deg, #374151 to #1F2937)
- **Header:** Toggle button (electric blue border)
- **Primary Branding Group:** Horizontal layout
  - SSHeavy logo (60x60px)
  - "SSHeavy" title (28px, white)
  - "CASE CONSTRUCTION DEALER" tagline (10px, uppercase)
- **Secondary Branding:**
  - "Concur" (22px, #3B82F6)
  - "Field Agent Portal" (12px, white)
- **Divider:** Electric blue gradient
- **Navigation Items:** Electric blue active state (#3B82F6)
- **Case Construction Logo:** Bottom, max-width 160px, white filter
- **Scrollbar:** Electric blue (#3B82F6)

**Browser Tab:**
- Title: "Concur - SSHeavy Admin"
- Favicon: Multi-size favicon set

**Files Modified:**
- `packages/web-admin/index.html`
- `packages/web-admin/src/pages/Login.jsx`
- `packages/web-admin/src/pages/Login.css`
- `packages/web-admin/src/components/Sidebar.jsx`
- `packages/web-admin/src/components/Sidebar.css`
- `packages/web-admin/src/components/Layout.css`

### 2. Mobile Application

**App Name:** Concur

**Theme:** Modern Tech - Cool Gray and Electric Blue

**Package Details:**
- Bundle ID (iOS): `com.ssheavy.concur`
- Package Name (Android): `com.ssheavy.concur`
- Version: 3.0.0

**Login Screen:**
- **Background:** Light cool gray (#F9FAFB)
- **Primary Branding Group:** Horizontal layout
  - SSHeavy logo (70x70px, border-radius: 12px)
  - "SSHeavy" title (32px, bold, #1F2937)
  - "CASE CONSTRUCTION DEALER" tagline (9px, uppercase, #6B7280)
- **Secondary Branding:** Centered
  - "Concur" (26px, #3B82F6)
  - "Field Agent Portal" (13px, #6B7280)
- **Form Card:** White with shadow
- **Input Fields:** 2px border, #E5E7EB, border-radius: 10px
- **Button:** Electric blue (#3B82F6) with shadow

**Profile Screen:**
- Branding text: "Concur by SSHeavy - Case Construction Dealer"

**Files Modified:**
- `packages/mobile/app.json`
- `packages/mobile/src/screens/LoginScreen.jsx`
- `packages/mobile/src/screens/ProfileScreen.jsx`

### 3. Android Admin Application

**App Name:** Concur Admin

**Theme:** Modern Tech - Cool Gray and Electric Blue

**Package Details:**
- Package Name: `com.ssheavy.concur.admin`
- Version: 3.0.0
- Version Code: 3

**Login Screen:**
- **Background:** Light cool gray (#F9FAFB)
- **Primary Branding Group:** Horizontal layout
  - SSHeavy logo (70x70px, border-radius: 12px)
  - "SSHeavy" title (32px, bold, #1F2937)
  - "CASE CONSTRUCTION DEALER" tagline (9px, uppercase, #6B7280)
- **Secondary Branding:** Centered
  - "Concur" (26px, #3B82F6)
  - "Field Agent Portal" (13px, #6B7280)
- **Description:** "Sign in with your admin credentials" (14px, #6B7280)
- **Form Card:** White with shadow
- **Input Fields:** 2px border, #E5E7EB, border-radius: 10px
- **Button:** Electric blue (#3B82F6) with shadow

**Drawer Navigation:**
- **Background:** Cool gray (#374151)
- **Header Padding:** 24px, top: 48px
- **Border:** Electric blue accent (rgba(59, 130, 246, 0.3))
- **Primary Branding Group:** Horizontal layout
  - SSHeavy logo (60x60px, border-radius: 10px)
  - "SSHeavy" title (26px, white)
  - "CASE CONSTRUCTION DEALER" tagline (8px, uppercase)
- **Secondary Branding:** Centered
  - "Concur" (22px, #3B82F6)
  - "Field Agent Portal" (12px, white)
- **Divider:** Electric blue (rgba(59, 130, 246, 0.3))
- **Case Construction Logo:** 140x50px, white tint, opacity: 0.9
- **Active Tint:** Electric blue (#3B82F6)
- **Header Background:** Electric blue (#3B82F6)

**Files Modified:**
- `packages/android-admin/app.json`
- `packages/android-admin/App.js`
- `packages/android-admin/src/screens/LoginScreen.jsx`

---

## 🎯 Logo Usage Guidelines

### Sizing Specifications

#### Login Screen Logos (All Apps)
```css
/* Web Admin */
.login-logo {
  max-width: 250px;
  height: auto;
  margin: 0 auto 20px;
  display: block;
  border-radius: 8px;
}
```

```javascript
// Mobile & Android Admin
logoStyle: {
  width: 200,
  height: 80,
  resizeMode: 'contain',
  alignSelf: 'center',
  marginBottom: 20,
}
```

#### Sidebar/Drawer Logos

```css
/* Web Admin Sidebar */
.sidebar-logo-img {
  max-width: 180px;
  height: auto;
  margin: 0 auto 12px;
  display: block;
  filter: brightness(0) invert(1); /* White color filter */
}
```

```javascript
// Android Admin Drawer
drawerLogo: {
  width: 180,
  height: 60,
  marginBottom: 12,
  tintColor: '#FFFFFF', /* White tint */
}
```

### Spacing & Padding
- **Logo to Title:** 12-20px margin-bottom
- **Title to Tagline:** 4-8px margin-bottom
- **Tagline to Subtitle:** 4-8px margin-bottom
- **Sidebar/Drawer Padding:** 16-20px all sides

### Color Filters
- **Sidebar/Drawer Logos:** Apply white color filter/tint for visibility on blue backgrounds
- **Login Logos:** No color filter, use original colors

---

## 🔄 How to Update Branding

### Updating Logos

#### 1. Replace Logo Files
```bash
# Update SSHeavy logo
cp new-logo.jpg Images/SSHEAVY.jpg
cp Images/SSHEAVY.jpg packages/web-admin/public/
cp Images/SSHEAVY.jpg packages/mobile/assets/ssheavy-logo.jpg
cp Images/SSHEAVY.jpg packages/android-admin/assets/ssheavy-logo.jpg

# Update Case Construction logo
cp new-case-logo.png Images/Case_Construction_logo.svg.png
cp Images/Case_Construction_logo.svg.png packages/web-admin/public/
cp Images/Case_Construction_logo.svg.png packages/android-admin/assets/case-logo.png
```

#### 2. Update App Icons
```bash
# Generate new app icons (512x512 PNG recommended)
cp new-icon.png Images/android-chrome-512x512.png
cp Images/android-chrome-512x512.png packages/mobile/assets/icon.png
cp Images/android-chrome-512x512.png packages/android-admin/assets/icon.png

# Generate favicon set using https://favicon.io or similar tool
# Copy all favicon files to packages/web-admin/public/
```

### Updating App Names

#### Web Admin
```html
<!-- packages/web-admin/index.html -->
<title>New App Name - Company Name</title>
```

```jsx
// packages/web-admin/src/pages/Login.jsx
<h1>New App Name</h1>
<p className="login-tagline">New Tagline</p>
```

```jsx
// packages/web-admin/src/components/Sidebar.jsx
<h2>New App Name</h2>
<p className="sidebar-tagline">Company Name</p>
```

#### Mobile App
```json
// packages/mobile/app.json
{
  "expo": {
    "name": "New App Name",
    "slug": "new-app-slug",
    "ios": {
      "bundleIdentifier": "com.company.newapp"
    },
    "android": {
      "package": "com.company.newapp"
    }
  }
}
```

```jsx
// packages/mobile/src/screens/LoginScreen.jsx
<Text style={styles.title}>New App Name</Text>
<Text style={styles.tagline}>New Tagline</Text>
```

#### Android Admin
```json
// packages/android-admin/app.json
{
  "expo": {
    "name": "New App Name Admin",
    "slug": "new-app-admin",
    "android": {
      "package": "com.company.newapp.admin"
    }
  }
}
```

```jsx
// packages/android-admin/src/screens/LoginScreen.jsx
<Text style={styles.title}>New App Name Admin</Text>
<Text style={styles.tagline}>New Tagline</Text>
```

```jsx
// packages/android-admin/App.js (CustomDrawerContent)
<Text style={styles.drawerTitle}>New App Name Admin</Text>
<Text style={styles.drawerTagline}>Company - Tagline</Text>
```

---

## ✅ Branding Checklist

### Pre-Deployment Checklist
- [x] All logo files copied to correct directories
- [x] App icons updated (512x512 PNG)
- [x] Favicons generated and copied (web admin)
- [x] App names updated in all app.json files
- [x] Bundle IDs / Package names updated
- [x] Login screens show correct logos and taglines
- [x] Sidebar/Drawer shows correct logos
- [x] Browser tab shows correct title and favicon
- [ ] All applications compile without errors (pending verification)
- [ ] Logos display correctly on all screen sizes (pending testing)
- [x] Color filters applied correctly (white on blue backgrounds)

### Testing Checklist
- [ ] Web admin login screen displays SSHeavy logo
- [ ] Web admin sidebar displays Case Construction logo
- [ ] Web admin favicon appears in browser tab
- [ ] Mobile app login screen displays SSHeavy logo
- [ ] Mobile app icon appears on device home screen
- [ ] Android admin login screen displays SSHeavy logo
- [ ] Android admin drawer displays Case Construction logo
- [ ] Android admin icon appears on device home screen
- [ ] All logos maintain aspect ratio on different screen sizes
- [ ] Taglines and subtitles are readable and properly styled

---

## 📞 Support & Maintenance

### File Locations Reference

**Source Assets:**
- `Images/SSHEAVY.jpg` - SSHeavy company logo
- `Images/Case_Construction_logo.svg.png` - Case Construction logo
- `Images/android-chrome-512x512.png` - App icon source
- `Images/favicon-*.png` - Favicon files
- `Images/favicon.ico` - Legacy favicon

**Web Admin:**
- Public assets: `packages/web-admin/public/`
- Login component: `packages/web-admin/src/pages/Login.jsx`
- Sidebar component: `packages/web-admin/src/components/Sidebar.jsx`

**Mobile App:**
- Assets: `packages/mobile/assets/`
- Config: `packages/mobile/app.json`
- Login screen: `packages/mobile/src/screens/LoginScreen.jsx`
- Profile screen: `packages/mobile/src/screens/ProfileScreen.jsx`

**Android Admin:**
- Assets: `packages/android-admin/assets/`
- Config: `packages/android-admin/app.json`
- Main app: `packages/android-admin/App.js`
- Login screen: `packages/android-admin/src/screens/LoginScreen.jsx`

### Version History
- **v2.1.0** (Nov 25, 2024) - Rebranded to Concur by SSHeavy
- **v2.0.0** (Nov 25, 2024) - Android Admin app created
- **v1.0.0** - Initial FieldX branding

---

**For questions or assistance with branding updates, refer to this guide or contact the development team.**
