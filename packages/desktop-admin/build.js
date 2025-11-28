/**
 * FieldX Desktop Admin - Build Script
 * 
 * This script automates the build process:
 * 1. Builds the web admin React app
 * 2. Copies the build to desktop-admin/dist
 * 3. Packages the Electron app
 * 
 * @module build
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

/**
 * Execute a command and log output
 * @param {string} command - The command to execute
 * @param {string} cwd - Working directory
 */
function exec(command, cwd = process.cwd()) {
  console.log(`\n📦 Executing: ${command}`);
  console.log(`📁 Directory: ${cwd}\n`);
  
  try {
    execSync(command, {
      cwd,
      stdio: 'inherit',
      shell: true
    });
  } catch (error) {
    console.error(`\n❌ Error executing: ${command}`);
    console.error(error.message);
    process.exit(1);
  }
}

/**
 * Copy directory recursively
 * @param {string} src - Source directory
 * @param {string} dest - Destination directory
 */
function copyDir(src, dest) {
  console.log(`\n📋 Copying: ${src} → ${dest}`);
  
  // Create destination directory
  if (!fs.existsSync(dest)) {
    fs.mkdirSync(dest, { recursive: true });
  }
  
  // Read source directory
  const entries = fs.readdirSync(src, { withFileTypes: true });
  
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    
    if (entry.isDirectory()) {
      copyDir(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
  
  console.log(`✅ Copied successfully`);
}

/**
 * Main build process
 */
function build() {
  console.log('🚀 FieldX Desktop Admin - Build Process\n');
  console.log('=' .repeat(60));
  
  // Step 1: Build web admin
  console.log('\n📦 STEP 1: Building Web Admin React App');
  console.log('=' .repeat(60));
  
  const webAdminPath = path.join(__dirname, '..', 'web-admin');
  exec('npm run build', webAdminPath);
  
  // Step 2: Copy web admin build to desktop-admin/dist
  console.log('\n📋 STEP 2: Copying Web Admin Build');
  console.log('=' .repeat(60));
  
  const webAdminDistPath = path.join(webAdminPath, 'dist');
  const desktopDistPath = path.join(__dirname, 'dist');
  
  // Remove old dist folder if exists
  if (fs.existsSync(desktopDistPath)) {
    console.log('🗑️  Removing old dist folder...');
    fs.rmSync(desktopDistPath, { recursive: true, force: true });
  }
  
  // Copy new build
  copyDir(webAdminDistPath, desktopDistPath);
  
  // Step 3: Package Electron app
  console.log('\n📦 STEP 3: Packaging Electron App');
  console.log('=' .repeat(60));
  
  exec('electron-builder --win --x64', __dirname);
  
  // Success
  console.log('\n✅ BUILD COMPLETE!');
  console.log('=' .repeat(60));
  console.log('\n📦 Installer created in: packages/desktop-admin/release/');
  console.log('🎉 You can now distribute the installer to users!\n');
}

// Run build
build();

