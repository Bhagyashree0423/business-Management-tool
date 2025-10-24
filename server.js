// Load environment variables from .env file
require('dotenv').config();

// Import required modules using CommonJS syntax
const express = require('express');
const { json } = require('body-parser'); // Use require for body-parser
const twilio = require('twilio'); // Twilio for sending SMS
const cors = require('cors'); // CORS middleware

// Create an instance of Express
const app = express();
const port = process.env.PORT || 5000;

// Initialize Twilio client with environment variables
const client = new twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

// Middleware
app.use(cors()); // Enable CORS
app.use(json()); // Parse JSON request bodies

// Define the /send-sms endpoint
app.post('/send-sms', (req, res) => {
    const { message, to } = req.body;

    client.messages
        .create({
            body: message,
            from: process.env.TWILIO_PHONE_NUMBER,
            to: '+918850254477', // Replace with a dynamic phone number if needed
        })
        .then((message) => {
            console.log('Message sent:', message.sid);
            res.status(200).send('SMS sent successfully');
        })
        .catch((error) => {
            console.error('Error sending SMS:', error);
            res.status(500).send('Failed to send SMS');
        });
});

// Start the server
app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});