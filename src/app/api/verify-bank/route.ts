
import { NextResponse } from 'next/server';

const apiKey = 'mnGcTv4ZAE0RPgFFCDJknqkvKv0l1AS2Kk0qmcKj86935992';
const nubanApiUrl = 'https://nubapi.com/api/verify';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const accountNumber = searchParams.get('account_number');
    const bankCode = searchParams.get('bank_code');

    if (!accountNumber || !bankCode) {
      return NextResponse.json({ message: 'Account number and bank code are required' }, { status: 400 });
    }

    const apiUrl = `${nubanApiUrl}?account_number=${accountNumber}&bank_code=${bankCode}`;

    const apiResponse = await fetch(apiUrl, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'User-Agent': 'QuizWhizNaija/1.0'
      },
    });

    if (!apiResponse.ok) {
       const errorData = await apiResponse.json().catch(() => ({ message: 'An unknown API error occurred' }));
       return NextResponse.json({ message: errorData.message || `API Error: ${apiResponse.statusText}` }, { status: apiResponse.status });
    }

    const data = await apiResponse.json();
    
    return NextResponse.json(data);

  } catch (error: any) {
    console.error('Proxy verification error:', error);
    return NextResponse.json({ message: 'Internal Server Error', error: error.message }, { status: 500 });
  }
}
