import fetch from 'node-fetch';  // ES module import syntax for Node.js >=16

const url = 'https://nyzaruqixduuegcpxixq.supabase.co/functions/v1/sendEmail';

// Replace with your actual valid Resend API key
const apiKey = 're_LpdoTHx6_6zmcdkDGP2x2ipT8vHxThkBN';  // Ensure this key is valid

const data = {
    to: 'recipient@example.com',
    subject: 'Test Email from Supabase Function',
    text: 'This is a test email sent from Supabase Edge Function.',
    html: '<p>This is a test email sent from Supabase Edge Function.</p>',
};

fetch(url, {
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,  // Include the correct API key in Authorization header
    },
    body: JSON.stringify(data),
})
    .then(response => response.json())
    .then(data => {
        console.log('Success:', data);
    })
    .catch((error) => {
        console.error('Error:', error);
    });
