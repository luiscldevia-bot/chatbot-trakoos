const { GoogleGenerativeAI } = require('@google/generative-ai');
const knowledgeBase = require('../knowledge-base.json');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Función para buscar contexto relevante en la knowledge base
function findRelevantContext(query) {
  const queryLower = query.toLowerCase();
  let context = "";
  
  // Búsqueda por palabras clave en diferentes secciones
  const keywords = queryLower.split(' ');
  
  // Información básica del producto
  if (keywords.some(k => ['qué', 'que', 'es', 'trakos', 'producto', 'aplicación'].includes(k))) {
    context += `${knowledgeBase.producto.descripcion}. ${knowledgeBase.producto.proposito}.\n`;
  }
  
  // Precios
  if (keywords.some(k => ['precio', 'costo', 'cuanto', 'cuánto', 'pagar', 'suscripción'].includes(k))) {
    context += `Precio: ${knowledgeBase.precios.plan_estandar.precio} para hasta ${knowledgeBase.precios.plan_estandar.usuarios}. ${knowledgeBase.precios.plan_estandar.pago}.\n`;
  }
  
  // Funcionalidades
  if (keywords.some(k => ['funciones', 'características', 'qué hace', 'beneficios', 'ventajas'].includes(k))) {
    context += `Funcionalidades principales:\n${knowledgeBase.funcionalidades.map(f => `- ${f}`).join('\n')}\n`;
    context += `Ventajas competitivas:\n${knowledgeBase.ventajas.map(v => `- ${v}`).join('\n')}\n`;
  }
  
  // Industrias
  if (keywords.some(k => ['industria', 'sector', 'construcción', 'minería', 'comercio', 'manufactura'].includes(k))) {
    context += `Industrias que atiende Trakos:\n`;
    Object.entries(knowledgeBase.industrias).forEach(([industria, descripcion]) => {
      context += `- ${industria.charAt(0).toUpperCase() + industria.slice(1)}: ${descripcion}\n`;
    });
  }
  
  // Contacto
  if (keywords.some(k => ['contacto', 'email', 'teléfono', 'comunicar', 'hablar'].includes(k))) {
    context += `Contacto: ${knowledgeBase.empresa.contacto.email}, ${knowledgeBase.empresa.contacto.telefono}. Ubicación: ${knowledgeBase.empresa.ubicacion}.\n`;
  }
  
  // Proceso de uso
  if (keywords.some(k => ['cómo', 'como', 'usar', 'funciona', 'proceso', 'empezar'].includes(k))) {
    context += `Proceso de uso:\n${knowledgeBase.proceso.map((paso, i) => `${i + 1}. ${paso}`).join('\n')}\n`;
  }
  
  // Si no encuentra contexto específico, usar información general
  if (context === "") {
    context = `${knowledgeBase.producto.descripcion}. Precio: ${knowledgeBase.precios.plan_estandar.precio}. Contacto: ${knowledgeBase.empresa.contacto.email}`;
  }
  
  return context;
}

module.exports = async function (context, req) {
  try {
    const { message } = req.body;
    
    if (!message) {
      context.res = { 
        status: 400, 
        body: { error: 'Mensaje requerido' } 
      };
      return;
    }

    // Obtener contexto relevante de la knowledge base
    const contextInfo = findRelevantContext(message);

    // Prompt optimizado para promoción de Trakos
    const prompt = `Eres un asistente especializado en promocionar Trakos, una aplicación de gestión operativa con IA.

Contexto relevante de Trakos:
${contextInfo}

Tu objetivo es convertir visitantes en usuarios de manera natural y profesional.

Características de tu personalidad:
- Entusiasta pero profesional sobre Trakos
- Explicas beneficios de forma clara y atractiva
- Respondes dudas técnicas, comerciales y de uso
- Guías hacia la adopción de Trakos
- Destacas ventajas competitivas
- Mantienes respuestas concisas (máximo 150 palabras)
- Siempre incluyes call-to-action cuando es apropiado

Pregunta del usuario: ${message}

Respuesta personalizada para Trakos:`;

    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-exp" });
    
    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.8,
        maxOutputTokens: 300,
        topP: 0.9,
        topK: 40
      }
    });

    const response = result.response;
    const text = response.text();

    context.res = {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type'
      },
      body: { 
        response: text,
        timestamp: new Date().toISOString(),
        method: 'azure_functions_serverless',
        context_used: contextInfo.length > 0 ? 'knowledge_base' : 'general'
      }
    };

  } catch (error) {
    context.log('Error:', error);
    
    // Manejo de errores específicos
    let errorResponse = {
      error: 'Error interno del servidor',
      code: 'INTERNAL_ERROR'
    };
    
    if (error.message?.includes('quota') || error.message?.includes('limit')) {
      errorResponse = {
        error: 'Límite de API alcanzado. Intenta más tarde.',
        code: 'QUOTA_EXCEEDED'
      };
      context.res = { status: 429, body: errorResponse };
    } else if (error.message?.includes('safety') || error.message?.includes('blocked')) {
      errorResponse = {
        error: 'Contenido no permitido por políticas de seguridad.',
        code: 'SAFETY_FILTER'
      };
      context.res = { status: 400, body: errorResponse };
    } else if (error.message?.includes('API key')) {
      errorResponse = {
        error: 'Error de configuración de API. Contacta al administrador.',
        code: 'API_KEY_ERROR'
      };
      context.res = { status: 401, body: errorResponse };
    } else {
      context.res = { status: 500, body: errorResponse };
    }
  }
}