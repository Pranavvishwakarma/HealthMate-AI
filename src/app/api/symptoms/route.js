import { NextResponse } from 'next/server';
import connectDB from '@/utils/mongodb';
import SymptomData from '@/models/SymptomData';
import User from '@/models/User';
import jwt from 'jsonwebtoken';

// Middleware to verify JWT token
async function verifyToken(request) {
  const authHeader = request.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }

  const token = authHeader.substring(7);
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    return decoded.id;
  } catch (error) {
    return null;
  }
}

// GET - Retrieve user's symptom data
export async function GET(request) {
  try {
    await connectDB();

    const userId = await verifyToken(request);
    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit')) || 10;
    const page = parseInt(searchParams.get('page')) || 1;
    const skip = (page - 1) * limit;

    const symptoms = await SymptomData.find({ userId })
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip)
      .populate('userId', 'name email');

    const total = await SymptomData.countDocuments({ userId });

    return NextResponse.json({
      success: true,
      data: symptoms,
      pagination: {
        current: page,
        total: Math.ceil(total / limit),
        count: symptoms.length,
        totalRecords: total,
      },
    });

  } catch (error) {
    console.error('Get symptoms error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST - Create new symptom data
export async function POST(request) {
  try {
    await connectDB();

    const userId = await verifyToken(request);
    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const data = await request.json();
    const { symptoms, overallSeverity, analysis, notes } = data;

    // Validation
    if (!symptoms || !Array.isArray(symptoms) || symptoms.length === 0) {
      return NextResponse.json(
        { error: 'Please provide at least one symptom' },
        { status: 400 }
      );
    }

    if (!overallSeverity || overallSeverity < 1 || overallSeverity > 10) {
      return NextResponse.json(
        { error: 'Overall severity must be between 1 and 10' },
        { status: 400 }
      );
    }

    // Create symptom data
    const symptomData = await SymptomData.create({
      userId,
      symptoms,
      overallSeverity,
      analysis,
      notes,
      status: 'analyzed',
    });

    const populatedData = await SymptomData.findById(symptomData._id)
      .populate('userId', 'name email');

    return NextResponse.json({
      success: true,
      message: 'Symptom data saved successfully',
      data: populatedData,
    }, { status: 201 });

  } catch (error) {
    console.error('Create symptom data error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}