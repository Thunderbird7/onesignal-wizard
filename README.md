# OneSignal Push Notification Sender

A flexible, CLI-based tool for sending push notifications through OneSignal's REST API v2.

## Features

- ✅ **Easy CLI usage** - Run with simple command line arguments
- ✅ **Secure configuration** - Uses environment variables for sensitive data
- ✅ **Multiple targeting options** - Support for subscription IDs, external user IDs, segments, and platform targeting
- ✅ **Platform-specific targeting** - Target iOS, Android, Web, or all platforms
- ✅ **Configuration file support** - Store settings in JSON config files
- ✅ **Latest OneSignal API** - Uses OneSignal REST API v2
- ✅ **Error handling** - Comprehensive error handling and validation

## Quick Start

1. **Clone and install:**
   ```bash
   git clone <your-repo-url>
   cd onesignal-push-notifier
   npm install
   ```

2. **Setup environment variables:**
   ```bash
   npm run setup
   # Edit .env file with your OneSignal credentials
   ```

3. **Send a test notification:**
   ```bash
   node Onesignal-Wizard.js -s "your-subscription-id" -t "Hello" -m "Test message"
   ```

## Configuration

### Environment Variables (Recommended)

Create a `.env` file in the project root:

```bash
# Copy the example file
cp .env.example .env

# Edit with your credentials
nano .env
```

Required variables:
- `ONESIGNAL_APP_ID` - Your OneSignal App ID
- `ONESIGNAL_API_KEY` - Your OneSignal REST API Key

### Configuration File (Optional)

You can also use a JSON configuration file for non-sensitive settings like defaults and targets:

```bash
# Copy the example file
cp onesignal-config.example.json onesignal-config.json

# Edit with your preferences (no sensitive data needed)
nano onesignal-config.json
```

**Note:** The config file is now safe for public repositories as it only contains non-sensitive configuration like default messages and target groups. API keys and app IDs are always loaded from environment variables.

### Getting Your OneSignal Credentials

1. Go to [OneSignal Dashboard](https://app.onesignal.com/)
2. Select your app
3. Navigate to **Settings** > **Keys & IDs**
4. Copy your **App ID** and **REST API Key**

## Usage

### Basic Commands

```bash
# Send to specific subscription IDs
node Onesignal-Wizard.js -s "e7ebf9cb-ef2d-4f57-a4dd-53d4482a0369" -t "Hello" -m "Test message"

# Send to all iOS users
node Onesignal-Wizard.js --platform ios -t "iOS Update" -m "New iOS features available"

# Send to external user IDs
node Onesignal-Wizard.js -e "user123,user456" -t "Welcome" -m "Welcome to our app"

# Send to segments
node Onesignal-Wizard.js -g "Premium Users,Active Users" -t "Special Offer" -m "Exclusive deal for you"

# Send with custom config
node Onesignal-Wizard.js -c my-config.json -s "sub1,sub2" -t "Custom" -m "Custom message"
```

### Command Line Options

| Option | Short | Description | Example |
|--------|-------|-------------|---------|
| `--title` | `-t` | Notification title | `-t "Hello World"` |
| `--message` | `-m` | Notification message | `-m "This is a test"` |
| `--player-ids` | `-p` | Comma-separated player IDs | `-p "id1,id2,id3"` |
| `--external-ids` | `-e` | Comma-separated external user IDs | `-e "user1,user2"` |
| `--segments` | `-s` | Comma-separated segment names | `-s "iOS Users,Premium"` |
| `--platform` | | Target platform (ios/android/web/all) | `--platform ios` |
| `--config` | `-c` | Path to config file | `-c my-config.json` |
| `--url` | `-u` | URL to open when clicked | `-u "https://example.com"` |
| `--image` | `-i` | Image URL for notification | `-i "https://example.com/image.jpg"` |
| `--help` | `-h` | Show help message | `-h` |

### Platform Targeting

- `ios` - Target only iOS devices
- `android` - Target only Android devices  
- `web` - Target only web browsers
- `all` - Target all platforms (default)

### Configuration File

Create a `onesignal-config.json` file to store your settings:

```json
{
  "appId": "your-app-id",
  "apiKey": "your-api-key",
  "defaults": {
    "title": "Default Title",
    "message": "Default Message",
    "platform": "all"
  },
  "targets": {
    "test_users": {
      "type": "player_ids",
      "ids": ["player-id-1", "player-id-2"]
    },
    "external_test": {
      "type": "external_user_ids",
      "ids": ["user123", "user456"]
    }
  }
}
```

## Examples

### 1. Send to Test Users
```bash
node Onesignal-Wizard.js -p "e7ebf9cb-ef2d-4f57-a4dd-53d4482a0369" -t "Test" -m "Testing push notifications"
```

### 2. Send to All iOS Users
```bash
node Onesignal-Wizard.js --platform ios -t "iOS Update" -m "New features available for iOS users"
```

### 3. Send with Rich Content
```bash
node Onesignal-Wizard.js -p "player-id" -t "Special Offer" -m "50% off today only!" -u "https://example.com/offer" -i "https://example.com/offer.jpg"
```

### 4. Send to Segments
```bash
node Onesignal-Wizard.js -s "Premium Users" -t "VIP Access" -m "Exclusive content now available"
```

## NPM Scripts

Add these to your `package.json` for quick access:

```json
{
  "scripts": {
    "send:test": "node Onesignal-Wizard.js -p \"your-player-id\" -t \"Test\" -m \"Hello from CLI\"",
    "send:ios": "node Onesignal-Wizard.js --platform ios -t \"iOS Update\" -m \"New features available\"",
    "send:android": "node Onesignal-Wizard.js --platform android -t \"Android Update\" -m \"New features available\""
  }
}
```

Then run:
```bash
npm run send:test
npm run send:ios
npm run send:android
```

## Error Handling

The tool includes comprehensive error handling:
- ✅ Validates command line arguments
- ✅ Checks API responses and shows detailed error messages
- ✅ Handles network errors gracefully
- ✅ Validates configuration files

## Requirements

- Node.js 12.0.0 or higher
- OneSignal account with app ID and API key
- Internet connection

## Troubleshooting

1. **"Invalid platform" error**: Make sure you're using one of: `ios`, `android`, `web`, `all`

2. **"Config file not found"**: The tool will use default configuration if no config file is found

3. **API errors**: Check your OneSignal app ID and API key in the configuration

4. **No recipients**: Make sure you're targeting valid player IDs, external user IDs, or segments
