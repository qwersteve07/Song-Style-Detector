import Anthropic from '@anthropic-ai/sdk';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { fileName } = await request.json();

    if (!fileName) {
      return NextResponse.json(
        { error: 'File name is required' },
        { status: 400 }
      );
    }

    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'ANTHROPIC_API_KEY is not configured' },
        { status: 500 }
      );
    }

    const anthropic = new Anthropic({
      apiKey: apiKey,
    });

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      messages: [
        {
          role: 'user',
          content: `Find and analyze this song: "${fileName}"

Please follow these steps:
1. First, identify if this is a Salsa or Bachata song
2. Based on the song type identified, determine the specific style:
   - If Salsa: identify the style (e.g., Salsa Dura, Salsa Romántica, Salsa en Clave, Mambo, Timba, etc.)
   - If Bachata: identify the style (e.g., Bachata Tradicional, Bachata Moderna, Bachata Sensual, Bachata Urbana, etc.)
3. Provide detailed information in Chinese

Please provide the following information in JSON format:
{
  "songName": "the song name",
  "artist": "the artist name",
  "songType": "Salsa or Bachata",
  "style": "the specific style within that genre",
  "additionalInfo": "detailed information about the song, its history, characteristics, and why it belongs to this specific style (in Chinese)"
}

If you cannot determine accurate information, make an educated guess based on common Latin music patterns. If it's neither Salsa nor Bachata, indicate "Other Latin" in the songType field.`,
        },
      ],
    });

    const content = message.content[0];
    if (content.type === 'text') {
      // Try to extract JSON from the response
      const text = content.text;
      const jsonMatch = text.match(/\{[\s\S]*?\}/);

      if (jsonMatch) {
        const result = JSON.parse(jsonMatch[0]);
        return NextResponse.json(result);
      }

      return NextResponse.json({
        songName: 'Unknown',
        artist: 'Unknown',
        songType: 'Unknown',
        style: 'Unknown',
        additionalInfo: text,
      });
    }

    return NextResponse.json(
      { error: 'Unexpected response format' },
      { status: 500 }
    );
  } catch (error) {
    console.error('Error analyzing song:', error);
    return NextResponse.json(
      { error: 'Failed to analyze song' },
      { status: 500 }
    );
  }
}
