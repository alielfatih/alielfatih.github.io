# Privacy Policy for Reading Mask

**Effective Date:** December 14, 2026

## 1. Introduction

Reading Mask is a lightweight Windows desktop overlay that highlights a clear reading slit across your screen while dimming, and optionally blurring, the surrounding area. This Privacy Policy explains how the app handles your data.

## 2. No Data Collection

- **No Personal Data:** Reading Mask does not collect or transmit any personal information (e.g., name, email, location, or device identifiers).
- **No Internet Connection:** The app operates entirely offline and does not require an internet connection.
- **No Analytics or Tracking:** We do not track or log how you use the app.

## 3. Information the App Uses While Running

The app needs the following to work. It does not record or transmit this information.

- **Cursor Position:** Used to move the reading slit in Follow Cursor mode and to place it when you drag it or pick a position on screen. A position is saved only if you lock the slit there or save it as a bookmark.
- **Keyboard and Controller Input:** Used to run shortcuts and move the slit. Shortcuts you mark as **Global** work while another app is focused. The app does not log or store what you type.
- **Screen Contents:** The mask is drawn over your screen, and the blur effect is provided by Windows. The app does not capture, record, or save what is on your screen.

## 4. Data Stored Locally

The app saves the following on your device only:

| Data | Description |
|---|---|
| Preferences | Mask color, slit size, opacity, blur level, mode, and similar settings. |
| Saved Positions | Slit positions you lock or bookmark. |
| Custom Shortcuts | Your key assignments and which ones are Global. |

These are stored in `%APPDATA%\ReadingMask\settings.json`. In the Microsoft Store version, Windows may keep this file in the app's private package folder instead.

## 5. Data Security and Control

- **No Encryption:** The settings file is not encrypted. Anyone with access to your Windows account may be able to read it.
- **Deleting Your Data:** You can reset the app's data by closing the app and deleting `settings.json`.
- **Backup:** To keep your settings and saved positions, back up `settings.json`.

## 6. Downloads and Third Parties

The app does not send your data to any third party. If you download it from the Microsoft Store or GitHub, Microsoft or GitHub may collect information about your visit or download under their own privacy policies.

## 7. Children's Privacy

The app does not collect personal information from anyone, including children.

## 8. Open Source

Reading Mask is open source and hosted on GitHub. You can review the code to verify how your data is handled.

## 9. Changes to This Policy

We may update this Privacy Policy occasionally. Any changes will be reflected in this file. Continued use of the app constitutes acceptance of the updated policy.

## 10. Contact Us

For questions or concerns about this Privacy Policy, please open an issue on the Reading Mask GitHub repository or contact us at alielfatih@hotmail.com.

## 11. License

Reading Mask is released under the MIT License. By using this app, you agree to the terms of the license.
