# Azure Functions Chatbot - Serverless

Chatbot serverless implementado con Azure Functions y Gemini AI, utilizando knowledge base embebida para reducir costos.

## 🏗️ Arquitectura

```
Azure Functions + Knowledge Base JSON (sin Cognitive Search)
├── Función HTTP Trigger
├── Knowledge Base embebida en JSON
├── Gemini AI para generación de respuestas
└── Búsqueda inteligente por keywords
```

**Costo estimado: ~$0/mes** (solo Azure Functions gratuito + Gemini AI por uso)

## 📁 Estructura del Proyecto

```
azure-functions-chatbot/
├── ChatFunction/
│   ├── index.js           # Función principal
│   └── function.json      # Configuración de la función
├── knowledge-base.json    # Base de conocimientos
├── host.json             # Configuración global
├── package.json          # Dependencias
├── local.settings.json   # Variables de entorno locales
├── deploy.sh            # Script de deployment automático
└── README.md
```

## 🚀 Deployment Rápido

### Opción 1: Script Automático (Recomendado)

```bash
# 1. Navegar al directorio
cd azure-functions-chatbot

# 2. Ejecutar script de deployment
./deploy.sh
```

### Opción 2: Deployment Manual

```bash
# 1. Instalar herramientas
npm install -g azure-functions-core-tools@4 --unsafe-perm true

# 2. Login a Azure
az login

# 3. Crear recursos
az group create --name chatbot-rg --location eastus

az storage account create \
  --name chatbotstorage \
  --resource-group chatbot-rg \
  --sku Standard_LRS

az functionapp create \
  --resource-group chatbot-rg \
  --consumption-plan-location eastus \
  --runtime node \
  --runtime-version 18 \
  --functions-version 4 \
  --name chatbot-functions \
  --storage-account chatbotstorage

# 4. Configurar API Key
az functionapp config appsettings set \
  --name chatbot-functions \
  --resource-group chatbot-rg \
  --settings "GEMINI_API_KEY=tu_api_key_aqui"

# 5. Deploy
npm install
func azure functionapp publish chatbot-functions
```

## 🔧 Configuración Local

1. **Instalar dependencias:**
```bash
npm install
```

2. **Configurar API Key:**
Editar `local.settings.json`:
```json
{
  "Values": {
    "GEMINI_API_KEY": "tu_gemini_api_key_real"
  }
}
```

3. **Ejecutar localmente:**
```bash
func start
```

## 🧪 Testing

### Local
```bash
curl -X POST http://localhost:7071/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "Tu pregunta aquí"}'
```

### Producción
```bash
curl -X POST https://your-function-app.azurewebsites.net/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "Tu pregunta aquí"}'
```

## 🎯 Características Implementadas

### ✅ Knowledge Base Inteligente
- **Base de conocimientos completa** personalizable
- **Búsqueda por keywords** en tiempo real
- **Contexto relevante** según la consulta del usuario
- **Sin costos adicionales** (embebido en el código)

### ✅ Respuestas Optimizadas
- **Prompt especializado** personalizable
- **Personalidad consistente** configurable
- **Call-to-action automático** cuando es apropiado
- **Límite de tokens** para respuestas concisas

### ✅ Manejo de Errores Robusto
- **Errores de API** (quota, safety filter)
- **Errores de configuración** (API key)
- **Respuestas HTTP apropiadas** (400, 401, 429, 500)
- **Logging detallado** para debugging

### ✅ CORS Configurado
- **Acceso desde cualquier origen** (`*`)
- **Métodos permitidos:** POST, OPTIONS
- **Headers permitidos:** Content-Type

## 🔍 Tipos de Consultas Soportadas

La knowledge base responde inteligentemente a:

- **Información general:** preguntas sobre el producto/servicio
- **Precios:** consultas sobre costos y tarifas
- **Funcionalidades:** características y beneficios
- **Industrias:** sectores de aplicación
- **Contacto:** información de contacto
- **Proceso:** funcionamiento y primeros pasos

## 💰 Costos Comparativos

| Solución | Costo Mensual | Características |
|----------|---------------|-----------------|
| **Actual (Serverless)** | ~$0 | Functions gratis + Gemini por uso |
| Con Cognitive Search | ~$250 | Basic tier + Functions |
| Servidor tradicional | ~$50-100 | VM + mantenimiento |

## 🔄 Actualizaciones de Knowledge Base

Para actualizar la información:

1. **Editar** `knowledge-base.json`
2. **Redeploy:** `func azure functionapp publish your-function-app`
3. **Automático:** Los cambios se reflejan inmediatamente

## 📊 Monitoreo

- **Application Insights** habilitado automáticamente
- **Logs** disponibles en Azure Portal
- **Métricas** de uso y rendimiento
- **Alertas** configurables por errores

## 🛡️ Seguridad

- **API Key** almacenada como variable de entorno
- **AuthLevel anonymous** para acceso público al chatbot
- **Rate limiting** automático de Azure Functions
- **HTTPS** forzado en producción

## 📈 Escalabilidad

- **Consumo automático** según demanda
- **Cold starts** ~2-3 segundos (aceptable para chatbot)
- **Límite de timeout** 5 minutos por request
- **Concurrencia** automática hasta 200 instancias

## 🔗 URL Final

Una vez desplegado, tu chatbot estará disponible en:
```
https://your-function-app.azurewebsites.net/api/chat
```

## 📞 Soporte

Para problemas con el deployment:
1. Verificar Azure CLI: `az --version`
2. Verificar Functions Core Tools: `func --version`
3. Revisar logs en Azure Portal
4. Contactar al equipo de desarrollo