#!/bin/bash

# Script de deployment para Azure Functions - Trakos Chatbot
# Asegúrate de tener Azure CLI y Azure Functions Core Tools instalados

echo "🚀 Iniciando deployment de Trakos Chatbot a Azure Functions..."

# Verificar que Azure CLI esté instalado
if ! command -v az &> /dev/null; then
    echo "❌ Azure CLI no está instalado. Instálalo desde: https://docs.microsoft.com/en-us/cli/azure/install-azure-cli"
    exit 1
fi

# Verificar que Azure Functions Core Tools esté instalado
if ! command -v func &> /dev/null; then
    echo "❌ Azure Functions Core Tools no está instalado. Ejecuta: npm install -g azure-functions-core-tools@4 --unsafe-perm true"
    exit 1
fi

# Variables (personaliza estos valores)
RESOURCE_GROUP="trakos-chatbot-rg"
FUNCTION_APP_NAME="trakos-chatbot-functions"
STORAGE_ACCOUNT="trakoschatbotstorage"
LOCATION="eastus"

echo "📋 Configuración:"
echo "   Resource Group: $RESOURCE_GROUP"
echo "   Function App: $FUNCTION_APP_NAME"
echo "   Storage Account: $STORAGE_ACCOUNT"
echo "   Location: $LOCATION"
echo ""

# Login a Azure (si no está logueado)
echo "🔐 Verificando login en Azure..."
az account show > /dev/null 2>&1
if [ $? -ne 0 ]; then
    echo "Por favor, inicia sesión en Azure:"
    az login
fi

# Crear Resource Group
echo "📁 Creando Resource Group..."
az group create --name $RESOURCE_GROUP --location $LOCATION

# Crear Storage Account
echo "💾 Creando Storage Account..."
az storage account create \
    --name $STORAGE_ACCOUNT \
    --location $LOCATION \
    --resource-group $RESOURCE_GROUP \
    --sku Standard_LRS

# Crear Function App
echo "⚡ Creando Function App..."
az functionapp create \
    --resource-group $RESOURCE_GROUP \
    --consumption-plan-location $LOCATION \
    --runtime node \
    --runtime-version 18 \
    --functions-version 4 \
    --name $FUNCTION_APP_NAME \
    --storage-account $STORAGE_ACCOUNT \
    --os-type Linux

# Configurar variables de entorno
echo "🔧 Configurando variables de entorno..."
echo "⚠️  IMPORTANTE: Debes configurar tu GEMINI_API_KEY manualmente"
echo "   Ejecuta: az functionapp config appsettings set --name $FUNCTION_APP_NAME --resource-group $RESOURCE_GROUP --settings \"GEMINI_API_KEY=tu_api_key_aqui\""

# Instalar dependencias
echo "📦 Instalando dependencias..."
npm install

# Deploy de la función
echo "🚀 Desplegando función..."
func azure functionapp publish $FUNCTION_APP_NAME

echo ""
echo "✅ Deployment completado!"
echo ""
echo "🌐 URL de tu chatbot:"
echo "   https://$FUNCTION_APP_NAME.azurewebsites.net/api/chat"
echo ""
echo "🧪 Para probar:"
echo "   curl -X POST https://$FUNCTION_APP_NAME.azurewebsites.net/api/chat \\"
echo "        -H \"Content-Type: application/json\" \\"
echo "        -d '{\"message\": \"¿Qué es Trakos?\"}'"
echo ""
echo "⚠️  No olvides configurar tu GEMINI_API_KEY:"
echo "   az functionapp config appsettings set --name $FUNCTION_APP_NAME --resource-group $RESOURCE_GROUP --settings \"GEMINI_API_KEY=tu_api_key_aqui\""