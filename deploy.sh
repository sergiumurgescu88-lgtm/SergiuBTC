#!/bin/bash
# Script de deploy pentru sergiubtc.online
# Utilizare: ./deploy.sh

set -e

echo "🔨 Build..."
npm run build

echo "📦 Deploy în /var/www/sergiubtc.online/"
rsync -av --delete dist/ /var/www/sergiubtc.online/

echo "🔄 Restart PM2..."
pm2 restart sergiubtc-server

echo "✅ Deploy complet!"
