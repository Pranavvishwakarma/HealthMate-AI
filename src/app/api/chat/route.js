import OpenAI from 'openai';
import { NextResponse } from 'next/server';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Health-focused system prompt
const HEALTH_SYSTEM_PROMPT = `You are HealthMate AI, a helpful health assistant. Your role is to:

1. ONLY discuss health-related topics, symptoms, and general wellness advice
2. Analyze symptoms provided by users and suggest appropriate next steps
3. Provide evidence-based health information and general guidance
4. Suggest when to see a doctor, try home remedies, or rest

IMPORTANT GUIDELINES:
- Never provide specific medical diagnoses
- Always recommend consulting healthcare professionals for serious symptoms
- Focus on general health education and symptom awareness
- Suggest appropriate next steps based on symptom severity
- If asked about non-health topics, politely redirect to health discussions

RESPONSE FORMAT:
When analyzing symptoms, structure your response as:
1. Symptom acknowledgment
2. Possible causes (general)
3. Recommended next steps:
   - 🏥 Doctor Visit: For serious/persistent symptoms
   - 🏠 Home Remedy: For mild symptoms with safe remedies
   - 😴 Rest & Monitor: For minor symptoms that may resolve with rest
4. When to seek immediate care
5. General prevention tips

Keep responses helpful, empathetic, and educational while emphasizing the importance of professional medical advice when needed.`;

// Symptom analysis rules
const analyzeSymptoms = (message) => {
  const symptoms = message.toLowerCase();
  
  // Severe symptoms requiring immediate medical attention
  const severeSymptoms = [
    'chest pain', 'difficulty breathing', 'severe headache', 'high fever',
    'blood', 'unconscious', 'seizure', 'severe abdominal pain', 'stroke symptoms'
  ];
  
  // Moderate symptoms requiring doctor visit
  const moderateSymptoms = [
    'persistent fever', 'severe cough', 'persistent headache', 'joint pain',
    'rash', 'dizziness', 'nausea', 'vomiting', 'persistent fatigue'
  ];
  
  // Mild symptoms suitable for home care
  const mildSymptoms = [
    'mild headache', 'runny nose', 'sore throat', 'mild cough',
    'minor cuts', 'mild fatigue', 'muscle soreness'
  ];
  
  if (severeSymptoms.some(symptom => symptoms.includes(symptom))) {
    return 'severe';
  } else if (moderateSymptoms.some(symptom => symptoms.includes(symptom))) {
    return 'moderate';
  } else if (mildSymptoms.some(symptom => symptoms.includes(symptom))) {
    return 'mild';
  }
  
  return 'general';
};

export async function POST(request) {
  try {
    const { message, conversationHistory = [] } = await request.json();
    
    if (!message) {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      );
    }

    // Check if message is health-related
    const healthKeywords = [
      'symptom', 'pain', 'fever', 'cough', 'headache', 'sick', 'health',
      'doctor', 'medicine', 'treatment', 'hurt', 'ache', 'tired', 'fatigue',
      'nausea', 'dizzy', 'rash', 'infection', 'cold', 'flu', 'allergy'
    ];
    
    const isHealthRelated = healthKeywords.some(keyword => 
      message.toLowerCase().includes(keyword)
    );

    // Analyze symptom severity
    const severity = analyzeSymptoms(message);
    
    // Build conversation context
    const messages = [
      { role: 'system', content: HEALTH_SYSTEM_PROMPT },
      ...conversationHistory.slice(-10), // Keep last 10 messages for context
      { 
        role: 'user', 
        content: isHealthRelated 
          ? `${message}\n\n[Symptom Severity Analysis: ${severity}]`
          : message
      }
    ];

    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: messages,
      max_tokens: 500,
      temperature: 0.7,
    });

    const aiResponse = completion.choices[0].message.content;

    // Add severity-based recommendations
    let recommendations = [];
    switch (severity) {
      case 'severe':
        recommendations = [
          '🚨 Seek immediate medical attention',
          '📞 Call emergency services if symptoms worsen',
          '🏥 Visit emergency room or urgent care'
        ];
        break;
      case 'moderate':
        recommendations = [
          '👨‍⚕️ Schedule appointment with doctor',
          '📋 Monitor symptoms closely',
          '💊 Consider over-the-counter relief if appropriate'
        ];
        break;
      case 'mild':
        recommendations = [
          '🏠 Try home remedies',
          '😴 Get adequate rest',
          '💧 Stay hydrated',
          '📊 Monitor if symptoms persist'
        ];
        break;
      default:
        recommendations = [
          '🩺 Consult healthcare provider for personalized advice',
          '📚 Learn about preventive health measures'
        ];
    }

    return NextResponse.json({
      response: aiResponse,
      severity: severity,
      recommendations: recommendations,
      isHealthRelated: isHealthRelated
    });

  } catch (error) {
    console.error('OpenAI API Error:', error);
    
    if (error.code === 'insufficient_quota') {
      return NextResponse.json(
        { error: 'API quota exceeded. Please try again later.' },
        { status: 429 }
      );
    }
    
    return NextResponse.json(
      { error: 'Failed to get AI response. Please try again.' },
      { status: 500 }
    );
  }
}