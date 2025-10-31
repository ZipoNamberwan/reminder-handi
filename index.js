const wppconnect = require('@wppconnect-team/wppconnect');
const XLSX = require('xlsx');
const fs = require('fs');
const path = require('path');

// Excel file path
const EXCEL_FILE = path.join(__dirname, 'contacts.xlsx');

// Delay between messages (in milliseconds) to avoid spam detection
const MESSAGE_DELAY = 5000; // 5 seconds

// Function to read Excel file
function readExcelFile() {
  try {
    if (!fs.existsSync(EXCEL_FILE)) {
      console.error(`Excel file not found: ${EXCEL_FILE}`);
      console.log('Creating a sample Excel file...');
      createSampleExcel();
      return [];
    }

    const workbook = XLSX.readFile(EXCEL_FILE);
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json(worksheet);

    console.log(`Loaded ${data.length} contacts from Excel file`);
    return data;
  } catch (error) {
    console.error('Error reading Excel file:', error);
    return [];
  }
}

// Function to update Excel file
function updateExcelFile(data) {
  try {
    const workbook = XLSX.readFile(EXCEL_FILE);
    const sheetName = workbook.SheetNames[0];
    const worksheet = XLSX.utils.json_to_sheet(data);
    workbook.Sheets[sheetName] = worksheet;
    XLSX.writeFile(workbook, EXCEL_FILE);
    console.log('Excel file updated successfully');
  } catch (error) {
    console.error('Error updating Excel file:', error);
  }
}

// Function to create sample Excel file
function createSampleExcel() {
  const sampleData = [
    {
      name: 'John Doe',
      phone_number: '6282236981385',
      message: 'Hello John! This is a test message.',
      has_sent: false
    },
    {
      name: 'Jane Smith',
      phone_number: '6281234567890',
      message: 'Hi Jane! How are you today?',
      has_sent: false
    }
  ];

  const worksheet = XLSX.utils.json_to_sheet(sampleData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Contacts');
  XLSX.writeFile(workbook, EXCEL_FILE);
  console.log(`Sample Excel file created: ${EXCEL_FILE}`);
  console.log('Please edit the file with your contacts and run the script again.');
}

// Function to format phone number
function formatPhoneNumber(phoneNumber) {
  // Remove any non-digit characters
  let cleaned = phoneNumber.toString().replace(/\D/g, '');
  
  // Add @c.us suffix if not present
  if (!cleaned.includes('@')) {
    cleaned = cleaned + '@c.us';
  }
  
  return cleaned;
}

// Function to sleep/delay
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Create a new session
wppconnect
  .create({
    session: 'reminder-session', // Session name
    catchQR: (base64Qrimg, asciiQR, attempts, urlCode) => {
      console.log('Number of attempts to read QR code: ', attempts);
      console.log('Terminal QR Code: ', asciiQR);
      console.log('QR Code URL: ', urlCode);
    },
    statusFind: (statusSession, session) => {
      console.log('Status Session: ', statusSession);
      console.log('Session name: ', session);
    },
    headless: true, // Set to false to see the browser
    devtools: false,
    useChrome: true,
    debug: false,
    logQR: true,
    browserArgs: ['--no-sandbox', '--disable-setuid-sandbox'],
    disableWelcome: true,
    updatesLog: true,
    autoClose: 60000,
    tokenStore: 'file'
  })
  .then((client) => start(client))
  .catch((error) => {
    console.log('Error creating session: ', error);
  });

async function start(client) {
  console.log('WhatsApp client is ready!');
  console.log('Reading contacts from Excel file...\n');

  // Read Excel file
  const contacts = readExcelFile();

  if (contacts.length === 0) {
    console.log('No contacts found or Excel file error. Exiting...');
    await client.close();
    process.exit(0);
    return;
  }

  // Filter contacts that haven't been sent
  const pendingContacts = contacts.filter(contact => !contact.has_sent);

  if (pendingContacts.length === 0) {
    console.log('All messages have been sent!');
    await client.close();
    process.exit(0);
    return;
  }

  console.log(`Found ${pendingContacts.length} pending messages to send\n`);

  // Send messages to each contact
  for (let i = 0; i < contacts.length; i++) {
    const contact = contacts[i];

    // Skip if already sent
    if (contact.has_sent) {
      console.log(`✓ Skipping ${contact.name} - already sent`);
      continue;
    }

    const phoneNumber = formatPhoneNumber(contact.phone_number);
    const message = contact.message || 'Hello!';

    try {
      console.log(`\nSending message to ${contact.name} (${phoneNumber})...`);
      await client.sendText(phoneNumber, message);
      console.log(`✓ Message sent successfully to ${contact.name}`);

      // Update has_sent status
      contacts[i].has_sent = true;

      // Update Excel file after each successful send
      updateExcelFile(contacts);

      // Wait before sending next message
      if (i < contacts.length - 1) {
        console.log(`Waiting ${MESSAGE_DELAY / 1000} seconds before next message...`);
        await sleep(MESSAGE_DELAY);
      }
    } catch (error) {
      console.error(`✗ Error sending message to ${contact.name}:`, error.message);
      // Continue to next contact even if one fails
    }
  }

  console.log('\n=== All messages processed ===');
  console.log('Check the Excel file for updated status.');
  
  // Close the session after a delay
  setTimeout(() => {
    client.close();
    console.log('Session closed');
    process.exit(0);
  }, 3000);
}
