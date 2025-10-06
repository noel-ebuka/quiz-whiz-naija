
import { NextResponse } from 'next/server';

// Using the NUBAPI.com endpoint and key as per the examples.
const apiKey = 'mnGcTv4ZAE0RPgFFCDJknqkvKv0l1AS2Kk0qmcKj86935992';
const apiUrl = 'https://nubapi.com/api/verify';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const accountNumber = searchParams.get('account_number');
    const bankCode = searchParams.get('bank_code');

    if (!accountNumber || !bankCode) {
      return NextResponse.json({ message: 'Account number and bank code are required' }, { status: 400 });
    }

    // Construct the URL with query parameters
    const fullApiUrl = `${apiUrl}?account_number=${accountNumber}&bank_code=${bankCode}`;

    const apiResponse = await fetch(fullApiUrl, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'User-Agent': 'QuizWhizNaija/1.0'
      },
    });

    // First, check if the request was successful before trying to parse JSON
    if (!apiResponse.ok) {
       const errorText = await apiResponse.text();
       let errorMessage = `API Error: ${apiResponse.statusText}`;
       try {
         const errorJson = JSON.parse(errorText);
         errorMessage = errorJson.message || errorMessage;
       } catch {
         // Not a JSON error, use the raw text if available
         if(errorText) errorMessage = errorText;
       }
       return NextResponse.json({ message: errorMessage }, { status: apiResponse.status });
    }
    
    const data = await apiResponse.json();

    // The API returns 'status: true' on success
    if (data.status === true && data.account_name) {
      // Send back a success response compatible with the frontend
      return NextResponse.json({ account_name: data.account_name });
    } else {
      // Send back a failure response compatible with the frontend
      return NextResponse.json({ message: data.message || 'Verification failed.' }, { status: 400 });
    }

  } catch (error: any) {
    console.error('Proxy verification error:', error);
    return NextResponse.json({ message: 'Internal Server Error', error: error.message }, { status: 500 });
  }
}
