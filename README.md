# WPPConnect Excel Message Sender

A script to send WhatsApp messages to multiple contacts based on an Excel file using WPPConnect.

## Features

- 📊 Read contacts from Excel file
- 📱 Send personalized messages to each contact
- ✅ Track sent status automatically
- 🔄 Resume from where it left off (skips already sent messages)
- ⏱️ Configurable delay between messages to avoid spam detection
- 📝 Auto-creates sample Excel file on first run

## Installation

1. Install Node.js if you haven't already
2. Install dependencies:
```bash
npm install
```

## Excel File Format

The script expects an Excel file named `contacts.xlsx` with the following columns:

| name | phone_number | message | has_sent |
|------|-------------|---------|----------|
| John Doe | 6282236981385 | Hello John! | false |
| Jane Smith | 6281234567890 | Hi Jane! | false |

### Column Details:
- **name**: Contact's name (for reference)
- **phone_number**: Phone number with country code (without + or @c.us)
  - Example: `6282236981385` (Indonesia)
  - Example: `5511999999999` (Brazil)
  - Example: `1234567890` (USA)
- **message**: Custom message to send to this contact
- **has_sent**: Status indicator (false = not sent, true = sent)

## Usage

1. **First Run**: If no `contacts.xlsx` exists, the script will create a sample file
   ```bash
   npm start
   ```

2. **Edit the Excel file**: Open `contacts.xlsx` and add your contacts
   - Add rows with name, phone number, and custom messages
   - Make sure `has_sent` is set to `false` for new contacts

3. **Run the script again**:
   ```bash
   npm start
   ```

4. **Scan the QR code** when it appears in the terminal

5. The script will:
   - Send messages to contacts where `has_sent` is `false`
   - Update `has_sent` to `true` after each successful send
   - Skip contacts that already have `has_sent` as `true`
   - Wait 5 seconds between messages

## Configuration

You can customize the following in `index.js`:
- `MESSAGE_DELAY`: Time to wait between messages (default: 5000ms = 5 seconds)
- `EXCEL_FILE`: Path to the Excel file (default: `contacts.xlsx`)
- `headless`: Set to `false` to see the browser window
- `session`: Session name for storing credentials

## Important Notes

⚠️ **WhatsApp Policies**: 
- Don't send spam messages
- Respect WhatsApp's terms of service
- Use reasonable delays between messages
- Don't send messages to people who haven't consented

📱 **Phone Number Format**:
- Include country code
- Remove any special characters (+, -, spaces)
- Example: `6282236981385` not `+62 822-3698-1385`

🔄 **Resume Capability**:
- If the script stops, just run it again
- It will skip contacts with `has_sent = true`
- Only unsent messages will be processed

## Troubleshooting

- **Excel file not found**: The script will create a sample file automatically
- **Message not sending**: Check the phone number format
- **Session expired**: Delete the `tokens` folder and scan QR code again

## Additional Features

WPPConnect supports many features:
- Send images, videos, documents
- Send audio messages
- Create groups
- Get contact information
- And much more!

Check the [WPPConnect documentation](https://github.com/wppconnect-team/wppconnect) for more details.
