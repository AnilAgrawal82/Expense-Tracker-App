#!/bin/bash

# 🚀 One-Click Web Deployment Script
# This script helps you deploy your Financial App to the web quickly

echo "🌟 Financial App - Web Deployment Helper"
echo "========================================="
echo ""

# Check if build exists
if [ ! -d "dist" ]; then
    echo "📦 Building the app for production..."
    npm run build
    echo "✅ Build completed!"
    echo ""
fi

echo "🌐 Choose your deployment method:"
echo ""
echo "1. 🔥 Netlify (Recommended - Free & Easy)"
echo "2. ⚡ Vercel (Developer-friendly)"
echo "3. 📖 GitHub Pages (Free with GitHub)"
echo "4. 🖥️  Local Preview (Test before deploy)"
echo ""

read -p "Enter your choice (1-4): " choice

case $choice in
    1)
        echo ""
        echo "🔥 Deploying to Netlify..."
        echo ""
        echo "Option A: Quick Deploy (Drag & Drop)"
        echo "1. Go to https://app.netlify.com/"
        echo "2. Sign up (free)"
        echo "3. Drag your 'dist' folder to the deploy area"
        echo "4. Your app is live!"
        echo ""
        echo "Option B: CLI Deploy"
        echo "Run these commands:"
        echo "  npm install -g netlify-cli"
        echo "  netlify login"
        echo "  netlify deploy --prod --dir=dist"
        ;;
    2)
        echo ""
        echo "⚡ Deploying to Vercel..."
        echo ""
        echo "Run these commands:"
        echo "  npm install -g vercel"
        echo "  vercel login"
        echo "  vercel --prod"
        echo ""
        echo "Your app will be live at: https://[project-name].vercel.app"
        ;;
    3)
        echo ""
        echo "📖 Deploying to GitHub Pages..."
        echo ""
        echo "1. Push your code to GitHub"
        echo "2. Go to repository Settings > Pages"
        echo "3. Select 'GitHub Actions' as source"
        echo "4. See GITHUB_PAGES_DEPLOY.md for workflow setup"
        ;;
    4)
        echo ""
        echo "🖥️  Starting local preview..."
        npm run preview
        ;;
    *)
        echo ""
        echo "❌ Invalid choice. Please run the script again."
        ;;
esac

echo ""
echo "📚 For detailed instructions, check:"
echo "  - NETLIFY_DEPLOY.md"
echo "  - VERCEL_DEPLOY.md"
echo "  - GITHUB_PAGES_DEPLOY.md"
echo "  - DEPLOYMENT.md"
echo ""
echo "🎉 Happy deploying!"
