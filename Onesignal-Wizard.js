#!/usr/bin/env node

const https = require('https');
const fs = require('fs');
const path = require('path');

// Load environment variables
require('dotenv').config();

// Configuration
const CONFIG_FILE = path.join(__dirname, 'onesignal-config.json');
const DEFAULT_CONFIG = {
  appId: process.env.ONESIGNAL_APP_ID || "your_app_id_here",
  apiKey: process.env.ONESIGNAL_API_KEY || "your_rest_api_key_here",
  baseUrl: process.env.ONESIGNAL_BASE_URL || "https://api.onesignal.com/notifications?c=push"
};

// Platform-specific settings
const PLATFORMS = {
  ios: {
    name: "iOS",
    filters: [{ field: "tag", key: "device_type", relation: "=", value: "iOS" }]
  },
  android: {
    name: "Android", 
    filters: [{ field: "tag", key: "device_type", relation: "=", value: "Android" }]
  },
  web: {
    name: "Web",
    filters: [{ field: "tag", key: "device_type", relation: "=", value: "Web" }]
  },
  all: {
    name: "All Platforms",
    filters: []
  }
};

class OneSignalNotifier {
  constructor(config = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  async sendNotification(notificationData) {
    return new Promise((resolve, reject) => {
      const headers = {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${this.config.apiKey}`
      };

      const options = {
        hostname: "api.onesignal.com",
        port: 443,
        path: "/notifications?c=push",
        method: "POST",
        headers: headers
      };

      const req = https.request(options, (res) => {
        let data = '';
        
        res.on('data', (chunk) => {
          data += chunk;
        });
        
        res.on('end', () => {
          try {
            const response = JSON.parse(data);
            if (res.statusCode >= 200 && res.statusCode < 300) {
              console.log('✅ Notification sent successfully!');
              console.log('Response:', JSON.stringify(response, null, 2));
              resolve(response);
            } else {
              console.error('❌ Error sending notification:');
              console.error('Status:', res.statusCode);
              console.error('Response:', JSON.stringify(response, null, 2));
              reject(new Error(`HTTP ${res.statusCode}: ${response.errors ? response.errors.join(', ') : 'Unknown error'}`));
            }
          } catch (error) {
            console.error('❌ Error parsing response:', error.message);
            reject(error);
          }
        });
      });

      req.on('error', (error) => {
        console.error('❌ Request error:', error.message);
        reject(error);
      });

      req.write(JSON.stringify(notificationData));
      req.end();
    });
  }

  createNotification(options) {
    const {
      title = "Test Notification",
      message = "This is a test notification",
      targetType = "subscription_ids", // subscription_ids, external_user_ids, segments, filters
      targetValue = [],
      platform = "all",
      data = {},
      url = null,
      imageUrl = null
    } = options;

    const notification = {
      app_id: this.config.appId,
      headings: { en: title },
      contents: { en: message }
    };

    // Add platform-specific targeting
    if (platform !== "all" && PLATFORMS[platform]) {
      notification.filters = PLATFORMS[platform].filters;
    }

    // Add targeting based on type
    switch (targetType) {
      case "subscription_ids":
        if (targetValue.length > 0) {
          notification.include_subscription_ids = targetValue;
        }
        break;
      case "external_user_ids":
        if (targetValue.length > 0) {
          notification.include_aliases = {
            external_id: targetValue
          };
        }
        break;
      case "segments":
        if (targetValue.length > 0) {
          notification.included_segments = targetValue;
        }
        break;
      case "filters":
        if (targetValue.length > 0) {
          notification.filters = targetValue;
        }
        break;
    }

    // Add optional fields
    if (url) {
      notification.url = url;
    }
    
    if (imageUrl) {
      notification.big_picture = imageUrl;
    }

    if (Object.keys(data).length > 0) {
      notification.data = data;
    }

    return notification;
  }
}

// CLI Interface
function parseArguments() {
  const args = process.argv.slice(2);
  const options = {
    title: "Test Notification",
    message: "This is a test notification",
    targetType: "subscription_ids",
    targetValue: [],
    platform: "all",
    config: null,
    help: false
  };

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    
    switch (arg) {
      case '--title':
      case '-t':
        options.title = args[++i];
        break;
      case '--message':
      case '-m':
        options.message = args[++i];
        break;
      case '--subscription-ids':
      case '-s':
        options.targetType = "subscription_ids";
        options.targetValue = args[++i].split(',').map(id => id.trim());
        break;
      case '--external-ids':
      case '-e':
        options.targetType = "external_user_ids";
        options.targetValue = args[++i].split(',').map(id => id.trim());
        break;
      case '--segments':
      case '-g':
        options.targetType = "segments";
        options.targetValue = args[++i].split(',').map(id => id.trim());
        break;
      case '--platform':
        options.platform = args[++i];
        break;
      case '--config':
      case '-c':
        options.config = args[++i];
        break;
      case '--url':
      case '-u':
        options.url = args[++i];
        break;
      case '--image':
      case '-i':
        options.imageUrl = args[++i];
        break;
      case '--help':
      case '-h':
        options.help = true;
        break;
      default:
        if (arg.startsWith('-')) {
          console.error(`Unknown option: ${arg}`);
          process.exit(1);
        }
    }
  }

  return options;
}

function showHelp() {
  console.log(`
OneSignal Push Notification Sender

Usage: node Onesignal-Wizard.js [options]

Options:
  -t, --title <text>        Notification title (default: "Test Notification")
  -m, --message <text>      Notification message (default: "This is a test notification")
  -s, --subscription-ids <ids> Comma-separated subscription IDs to target
  -e, --external-ids <ids>  Comma-separated external user IDs to target
  -g, --segments <segments> Comma-separated segment names to target
  --platform <platform>     Target platform: ios, android, web, all (default: all)
  -c, --config <file>       Path to config file (default: onesignal-config.json)
  -u, --url <url>           URL to open when notification is clicked
  -i, --image <url>         Image URL for the notification
  -h, --help                Show this help message

Examples:
  # Send to specific subscription IDs
  node Onesignal-Wizard.js -s "e7ebf9cb-ef2d-4f57-a4dd-53d4482a0369" -t "Hello" -m "Test message"

  # Send to all iOS users
  node Onesignal-Wizard.js --platform ios -t "iOS Update" -m "New iOS features available"

  # Send to external user IDs
  node Onesignal-Wizard.js -e "user123,user456" -t "Welcome" -m "Welcome to our app"

  # Send with custom config
  node Onesignal-Wizard.js -c my-config.json -s "sub1,sub2" -t "Custom" -m "Custom message"
`);
}

function loadConfig(configPath) {
  if (!fs.existsSync(configPath)) {
    console.log(`Config file not found: ${configPath}`);
    console.log('Using default configuration...');
    return DEFAULT_CONFIG;
  }

  try {
    const configData = fs.readFileSync(configPath, 'utf8');
    const config = JSON.parse(configData);
    console.log(`✅ Loaded config from: ${configPath}`);
    // Merge config file with environment variables (env vars take precedence)
    const mergedConfig = { ...DEFAULT_CONFIG, ...config };
    // Override with environment variables if they exist
    if (process.env.ONESIGNAL_APP_ID) {
      mergedConfig.appId = process.env.ONESIGNAL_APP_ID;
      console.log('🔑 Using App ID from environment variable');
    }
    if (process.env.ONESIGNAL_API_KEY) {
      mergedConfig.apiKey = process.env.ONESIGNAL_API_KEY;
      console.log('🔑 Using API Key from environment variable');
    }
    if (process.env.ONESIGNAL_BASE_URL) {
      mergedConfig.baseUrl = process.env.ONESIGNAL_BASE_URL;
      console.log('🔑 Using Base URL from environment variable');
    }
    // Preserve config file specific properties
    if (config.defaults) mergedConfig.defaults = config.defaults;
    if (config.targets) mergedConfig.targets = config.targets;
    return mergedConfig;
  } catch (error) {
    console.error(`❌ Error loading config file: ${error.message}`);
    console.log('Using default configuration...');
    return DEFAULT_CONFIG;
  }
}

async function main() {
  const options = parseArguments();

  if (options.help) {
    showHelp();
    return;
  }

  // Load configuration
  const configPath = options.config || CONFIG_FILE;
  const config = loadConfig(configPath);
  
  // Create notifier instance
  const notifier = new OneSignalNotifier(config);

  // Validate platform
  if (options.platform !== "all" && !PLATFORMS[options.platform]) {
    console.error(`❌ Invalid platform: ${options.platform}`);
    console.error(`Available platforms: ${Object.keys(PLATFORMS).join(', ')}`);
    process.exit(1);
  }

  // Create notification
  const notification = notifier.createNotification({
    title: options.title,
    message: options.message,
    targetType: options.targetType,
    targetValue: options.targetValue,
    platform: options.platform,
    url: options.url,
    imageUrl: options.imageUrl
  });

  console.log('📱 Sending notification...');
  console.log('Configuration:', JSON.stringify(notification, null, 2));
  console.log('---');

  try {
    await notifier.sendNotification(notification);
  } catch (error) {
    console.error('❌ Failed to send notification:', error.message);
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  main().catch(error => {
    console.error('❌ Unexpected error:', error.message);
    process.exit(1);
  });
}

module.exports = { OneSignalNotifier, PLATFORMS };