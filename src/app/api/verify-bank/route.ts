
import { NextResponse } from 'next/server';

// New RapidAPI details
const rapidApiKey = '8adaf13aaamsh75a590349835580p115927jsn99cd149ffd33';
const rapidApiHost = 'nigeria-bank-account-validation.p.rapidapi.com';
const rapidApiUrl = 'https://nigeria-bank-account-validation.p.rapidapi.com/';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const accountNumber = searchParams.get('account_number');
    const bankCode = searchParams.get('bank_code');

    if (!accountNumber || !bankCode) {
      return NextResponse.json({ message: 'Account number and bank code are required' }, { status: 400 });
    }

    // Correctly construct the API URL without the extra slash
    const apiUrl = `${rapidApiUrl}?account_number=${accountNumber}&bank_code=${bankCode}`;

    const apiResponse = await fetch(apiUrl, {
      method: 'GET',
      headers: {
        'x-rapidapi-key': rapidApiKey,
        'x-rapidapi-host': rapidApiHost,
      },
    });

    // First, check if the request was successful before trying to parse JSON
    if (!apiResponse.ok) {
       const errorBody = await apiResponse.text();
       // Try to parse error JSON, but fall back to text if it fails
       try {
         const errorJson = JSON.parse(errorBody);
         return NextResponse.json({ message: errorJson.message || `API Error: ${apiResponse.statusText}` }, { status: apiResponse.status });
       } catch {
         return NextResponse.json({ message: `API Error: ${apiResponse.statusText}`, details: errorBody }, { status: apiResponse.status });
       }
    }
    
    const data = await apiResponse.json();

    // Handle the structure of the new API response
    if (data.status === 'success' && data.data && data.data.account_name) {
      // Send back a success response compatible with the frontend
      return NextResponse.json({ account_name: data.data.account_name });
    } else {
      // Send back a failure response compatible with the frontend
      return NextResponse.json({ message: data.message || 'Verification failed.' }, { status: 400 });
    }

  } catch (error: any) {
    console.error('Proxy verification error:', error);
    return NextResponse.json({ message: 'Internal Server Error', error: error.message }, { status: 500 });
  }
}
